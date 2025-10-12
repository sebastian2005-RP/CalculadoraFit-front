import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Usuario } from '../../../models/usuario.model';
import { UsuarioService } from '../../../services/usuario.service';
import { AdmModalUsuarioComponent } from '../adm-modal-usuario/adm-modal-usuario.component';


@Component({
  selector: 'app-adm-usuario',
  templateUrl: './adm-usuario.component.html',
  styleUrls: ['./adm-usuario.component.css']
})
export class AdmUsuarioComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  usuarios: Usuario[] = [];
  usuariosFiltrados: Usuario[] = [];
  usuariosPaginados: Usuario[] = [];
  cargando: boolean = false;
  terminoBusqueda: string = '';

  // 📊 Estadísticas de usuarios
  totalUsuarios: number = 0;
  usuariosAdmin: number = 0;
  usuariosNormales: number = 0;
  nuevosEsteMes: number = 0;

  // 📄 Configuración del paginador
  paginaActual: number = 0;
  elementosPorPagina: number = 5;
  opcionesPaginas: number[] = [5, 10, 25, 50];

  // 🔢 Función Math para template
  Math = Math;

  constructor(
    private usuarioService: UsuarioService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  ngAfterViewInit(): void {
    // Configurar el paginador después de que la vista esté inicializada
    this.actualizarPaginacion();
  }

  // 📋 Cargar lista de usuarios
  cargarUsuarios(): void {
    this.cargando = true;
    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.usuariosFiltrados = usuarios;
        this.calcularEstadisticas(usuarios);
        this.actualizarPaginacion();
        this.cargando = false;
        console.log('✅ Usuarios cargados:', usuarios);
      },
      error: (error) => {
        console.error('❌ Error al cargar usuarios:', error);
        this.cargando = false;
      }
    });
  }

  // 📊 Calcular estadísticas de usuarios
  calcularEstadisticas(usuarios: Usuario[]): void {
    this.totalUsuarios = usuarios.length;
    this.usuariosAdmin = usuarios.filter(u => u.rol === 'ADMIN').length;
    this.usuariosNormales = usuarios.filter(u => u.rol !== 'ADMIN').length;
    
    // Calcular nuevos este mes (si tienes campo fechaCreacion)
    const ahora = new Date();
    const primerDiaDelMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    
    this.nuevosEsteMes = usuarios.filter(usuario => {
      // Si tu modelo tiene fechaCreacion, descomenta esto:
      // const fechaCreacion = new Date(usuario.fechaCreacion);
      // return fechaCreacion >= primerDiaDelMes;
      
      // Por ahora, simulamos con un número aleatorio
      return Math.random() > 0.7; // Aproximadamente 30% serían "nuevos"
    }).length;
  }

  // 🔍 Filtrar usuarios por búsqueda
  filtrarUsuarios(): void {
    if (!this.terminoBusqueda.trim()) {
      this.usuariosFiltrados = this.usuarios;
    } else {
      const termino = this.terminoBusqueda.toLowerCase();
      this.usuariosFiltrados = this.usuarios.filter(usuario =>
        usuario.nombres.toLowerCase().includes(termino) ||
        usuario.apellidos.toLowerCase().includes(termino) ||
        usuario.email.toLowerCase().includes(termino) ||
        usuario.documento.includes(termino)
      );
    }
    
    // Reiniciar paginación y actualizar
    this.paginaActual = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.actualizarPaginacion();
  }

  // ➕ Abrir modal para crear nuevo usuario
  abrirModalCrearUsuario(): void {
    const dialogRef = this.dialog.open(AdmModalUsuarioComponent, {
      width: '600px',
      maxWidth: '90vw',
      disableClose: true,
      autoFocus: true
    });

    dialogRef.afterClosed().subscribe(resultado => {
      if (resultado) {
        console.log('✅ Usuario creado exitosamente');
        this.cargarUsuarios(); // Recargar la lista de usuarios
      }
    });
  }

  // ✏️ Editar usuario
  editarUsuario(usuario: Usuario): void {
    const dialogRef = this.dialog.open(AdmModalUsuarioComponent, {
      width: '600px',
      data: { usuario: usuario }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.cargarUsuarios();
      }
    });
  }

  // 🗑️ Eliminar usuario

  eliminarUsuario(id: number) {
    if (confirm('¿Está seguro de que desea eliminar este usuario?')) {
      this.usuarioService.eliminar(id).subscribe({
        next: () => {
          this.cargarUsuarios();
        },
        error: (error) => {
          console.error('Error al eliminar usuario:', error);
          alert('Error al eliminar el usuario');
        }
      });
    }
  }

  // 📄 Métodos de paginación
  actualizarPaginacion(): void {
    const inicio = this.paginaActual * this.elementosPorPagina;
    const fin = inicio + this.elementosPorPagina;
    this.usuariosPaginados = this.usuariosFiltrados.slice(inicio, fin);
  }

  onPaginaChange(event: PageEvent): void {
    this.paginaActual = event.pageIndex;
    this.elementosPorPagina = event.pageSize;
    this.actualizarPaginacion();
  }

  // 🎨 Obtener clase CSS según el rol
  obtenerClaseRol(rol: string): string {
    return rol === 'ADMIN' ? 'badge-admin' : 'badge-user';
  }
}
