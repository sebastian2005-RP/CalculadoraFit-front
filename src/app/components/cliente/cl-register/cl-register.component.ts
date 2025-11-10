import { Component, OnInit } from '@angular/core';
import { UsuarioService } from '../../../services/usuario.service';
import { Usuario } from '../../../models/usuario.model';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ClLoginComponent } from '../cl-login/cl-login.component';
import { AlertService } from '../../../services/alert.service';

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
    private alertService: AlertService,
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
      this.alertService.advertencia('Campos Incompletos', 'Por favor completa todos los campos obligatorios.');
      return;
    }

    this.alertService.cargando('Registrando usuario...');

    this.usuarioService.crear(this.usuario).subscribe({
      next: (res) => {
        this.alertService.exitoso(
          '¡Registro Exitoso!',
          `Bienvenido ${this.usuario.nombres}. Tu cuenta ha sido creada correctamente.`
        );
        this.dialogRef.close(res);
      },
      error: (err) => {
        console.error(err);
        this.alertService.error(
          'Error al Registrar',
          'Hubo un problema al crear tu cuenta. Intenta nuevamente.'
        );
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
