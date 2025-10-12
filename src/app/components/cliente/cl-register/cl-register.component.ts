import { Component, OnInit } from '@angular/core';
import { UsuarioService } from '../../../services/usuario.service';
import { Usuario } from '../../../models/usuario.model';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ClLoginComponent } from '../cl-login/cl-login.component';

@Component({
  selector: 'app-cl-register',
  templateUrl: './cl-register.component.html',
  styleUrls: ['./cl-register.component.css']
})
export class ClRegisterComponent implements OnInit {

  usuario: Usuario = {
    nombres: '',
    apellidos: '',
    email: '',
    password: '',
    telefono: '',
    documento: ''
  };
  error: string = '';
  success: string = '';

  constructor(
    private usuarioService: UsuarioService,
    public dialogRef: MatDialogRef<ClRegisterComponent>,
    private router: Router,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
  }

  registrar(): void {
    this.error = '';
    this.success = '';

    // Validación mínima
    if (!this.usuario.nombres || !this.usuario.apellidos || !this.usuario.email || !this.usuario.password) {
      this.error = 'Por favor completa todos los campos obligatorios.';
      return;
    }

    this.usuarioService.crear(this.usuario).subscribe({
      next: (res) => {
        this.success = 'Usuario registrado correctamente.';
        this.dialogRef.close(res); // cerrar modal y devolver el usuario registrado
      },
      error: (err) => {
        this.error = 'Error al registrar usuario.';
        console.error(err);
      }
    });
  }

  cerrar(): void {
    this.dialogRef.close();
  }

  abrirLogin() {
    this.dialogRef.close(); // 👈 Cierra el modal de registro
    this.dialog.open(ClLoginComponent, {
      width: '400px'
    });
  }
  

}
