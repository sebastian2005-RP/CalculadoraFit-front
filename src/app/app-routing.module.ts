import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClBodyComponent } from './components/cliente/cl-body/cl-body.component';
import { ClContactoComponent } from './components/cliente/cl-contacto/cl-contacto.component';
import { ClBlogComponent } from './components/cliente/cl-blog/cl-blog.component';
import { ClCalculadoraComponent } from './components/cliente/cl-calculadora/cl-calculadora.component';
import { ClEjerciciosComponent } from './components/cliente/cl-ejercicios/cl-ejercicios.component';
import { ClDietasComponent } from './components/cliente/cl-dietas/cl-dietas.component';
import { ClLoginComponent } from './components/cliente/cl-login/cl-login.component';
import { ClHistorialComponent } from './components/cliente/cl-historial/cl-historial.component';
import { ClConfiguracionComponent } from './components/cliente/cl-configuracion/cl-configuracion.component';
import { AdmMenuComponent } from './components/admin/adm-menu/adm-menu.component';
import { AdminLayoutComponent } from './components/admin/admin-layout/admin-layout.component';
import { RoleGuard } from './guards/role.guard';
import { AdmUsuarioComponent } from './components/admin/adm-usuario/adm-usuario.component';
import { AdmResultSaludComponent } from './components/admin/adm-result-salud/adm-result-salud.component';
import { AdmMensajesComponent } from './components/admin/adm-mensajes/adm-mensajes.component';
const routes: Routes = [
  // 🏠 Rutas públicas / usuario normal (CON header y footer normales)
  { path: 'cl-body', component: ClBodyComponent },
  { path: 'cl-contacto', component: ClContactoComponent },
  { path: 'cl-blog', component: ClBlogComponent },
  { path: 'cl-calculadora', component: ClCalculadoraComponent },
  { path: 'cl-ejercicios', component: ClEjerciciosComponent },
  { path: 'cl-dietas', component: ClDietasComponent },
  { path: 'cl-login', component: ClLoginComponent },
  { path: 'cl-historial', component: ClHistorialComponent },
  { path: 'cl-configuracion', component: ClConfiguracionComponent },
  
  // 🔄 Rutas alternativas sin prefijo 'cl-' para compatibilidad
  { path: 'contacto', redirectTo: '/cl-contacto', pathMatch: 'full' },
  { path: 'blog', redirectTo: '/cl-blog', pathMatch: 'full' },
  { path: 'calculadora', redirectTo: '/cl-calculadora', pathMatch: 'full' },
  { path: 'ejercicios', redirectTo: '/cl-ejercicios', pathMatch: 'full' },
  { path: 'dietas', redirectTo: '/cl-dietas', pathMatch: 'full' },
  { path: 'historial', redirectTo: '/cl-historial', pathMatch: 'full' },
  { path: 'configuracion', redirectTo: '/cl-configuracion', pathMatch: 'full' },
  { path: 'inicio', redirectTo: '/cl-body', pathMatch: 'full' },
  { path: 'home', redirectTo: '/cl-body', pathMatch: 'full' }, // 🏠 Ruta home para compatibilidad
  { path: 'login', redirectTo: '/cl-login', pathMatch: 'full' }, // 🔑 Ruta login para compatibilidad
  
  // 👑 ÁREA DE ADMINISTRACIÓN (Layout completamente separado)
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [RoleGuard],
    data: { role: 'ADMIN' },
    children: [
      { path: 'dashboard', component: AdmMenuComponent },
      { path: 'usuarios', component: AdmUsuarioComponent }, // TODO: crear componente específico
      { path: 'resultados', component: AdmResultSaludComponent }, // TODO: crear componente específico
      { path: 'mensajes', component: AdmMensajesComponent }, // TODO: crear componente específico
      // { path: 'configuracion', component: AdmMenuComponent }, // TODO: crear componente específico
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  
  // 🔄 Compatibilidad - redirigir admin-menu al nuevo layout
  { 
    path: 'admin-menu', 
    redirectTo: '/admin/dashboard',
    pathMatch: 'full'
  },
  
  // 🔄 Ruta por defecto
  { path: '', redirectTo: '/cl-body', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
