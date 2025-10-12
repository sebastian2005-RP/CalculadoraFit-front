import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Usuario } from '../../../models/usuario.model';
import { UsuarioService } from '../../../services/usuario.service';

export interface DialogData {
  usuario?: Usuario;
  esEdicion?: boolean;
}

@Component({
  selector: 'app-adm-modal-usuario',
  templateUrl: './adm-modal-usuario.component.html',
  styleUrls: ['./adm-modal-usuario.component.css']
})
export class AdmModalUsuarioComponent implements OnInit {

  usuario: Usuario = {
    nombres: '',
    apellidos: '',
    email: '',
    documento: '',
    telefono: '',
    rol: 'USER',
    password: ''
  };

  guardando: boolean = false;
  esEdicion: boolean = false;

  constructor(
    private usuarioService: UsuarioService,
    private dialogRef: MatDialogRef<AdmModalUsuarioComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) { }

  ngOnInit(): void {
    // Si se pasan datos de usuario, es modo edición
    if (this.data && this.data.usuario) {
      this.esEdicion = true;
      this.usuario = { ...this.data.usuario }; // Hacer una copia para no modificar el original
      
      // Para edición, no requerir contraseña nueva
      this.usuario.password = '';
    }
  }

  guardarUsuario(): void {
    if (!this.validarFormulario()) {
      return;
    }

    this.guardando = true;

    if (this.esEdicion) {
      // Actualizar usuario existente
      this.usuarioService.actualizar(this.usuario.id!, this.usuario).subscribe({
        next: (usuarioActualizado) => {
          console.log('✅ Usuario actualizado exitosamente:', usuarioActualizado);
          this.guardando = false;
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('❌ Error al actualizar usuario:', error);
          this.guardando = false;
          alert('Error al actualizar el usuario. Por favor intenta nuevamente.');
        }
      });
    } else {
      // Crear nuevo usuario
      this.usuarioService.crear(this.usuario).subscribe({
        next: (usuarioCreado) => {
          console.log('✅ Usuario creado exitosamente:', usuarioCreado);
          this.guardando = false;
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('❌ Error al crear usuario:', error);
          this.guardando = false;
          alert('Error al crear el usuario. Por favor intenta nuevamente.');
        }
      });
    }
  }

  validarFormulario(): boolean {
    // Validar campos básicos
    if (!this.usuario.nombres || !this.usuario.apellidos || !this.usuario.email || 
        !this.usuario.documento || !this.usuario.telefono) {
      alert('Por favor completa todos los campos obligatorios');
      return false;
    }

    // Validar contraseña solo para crear usuario nuevo
    if (!this.esEdicion) {
      if (!this.usuario.password) {
        alert('La contraseña es obligatoria para crear un usuario');
        return false;
      }
      if (this.usuario.password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres');
        return false;
      }
    } else {
      // Para edición, si se proporciona contraseña, validar longitud
      if (this.usuario.password && this.usuario.password.length < 6) {
        alert('Si cambias la contraseña, debe tener al menos 6 caracteres');
        return false;
      }
    }

    return true;
  }

  cerrar(): void {
    this.dialogRef.close(false);
  }
}
