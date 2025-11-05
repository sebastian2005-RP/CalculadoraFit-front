import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ClBodyComponent } from './components/cliente/cl-body/cl-body.component';
import { ClLoginComponent } from './components/cliente/cl-login/cl-login.component';
import { ClFootComponent } from './components/cliente/cl-foot/cl-foot.component';
import { ClHeaderComponent } from './components/cliente/cl-header/cl-header.component';
import { FormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { NgChartsModule } from 'ng2-charts';
import { ClRegisterComponent } from './components/cliente/cl-register/cl-register.component';
import { ClContactoComponent } from './components/cliente/cl-contacto/cl-contacto.component';
import { ClBlogComponent } from './components/cliente/cl-blog/cl-blog.component';
import { ClCalculadoraComponent } from './components/cliente/cl-calculadora/cl-calculadora.component';
import { ClEjerciciosComponent } from './components/cliente/cl-ejercicios/cl-ejercicios.component';
import { ClDietasComponent } from './components/cliente/cl-dietas/cl-dietas.component';
import { AdmMenuComponent } from './components/admin/adm-menu/adm-menu.component';
import { AdminLayoutComponent } from './components/admin/admin-layout/admin-layout.component';
import { AdmUsuarioComponent } from './components/admin/adm-usuario/adm-usuario.component';
import { AdmResultSaludComponent } from './components/admin/adm-result-salud/adm-result-salud.component';
import { AdmModalUsuarioComponent } from './components/admin/adm-modal-usuario/adm-modal-usuario.component';
import { AdmResultDetailComponent } from './components/admin/adm-result-detail/adm-result-detail.component';
import { AdmMensajesComponent } from './components/admin/adm-mensajes/adm-mensajes.component';
import { ClHistorialComponent } from './components/cliente/cl-historial/cl-historial.component';
import { ClConfiguracionComponent } from './components/cliente/cl-configuracion/cl-configuracion.component';


@NgModule({
  declarations: [
    AppComponent,
    ClBodyComponent,
    ClLoginComponent,
    ClFootComponent,
    ClHeaderComponent,
    ClRegisterComponent,
    ClContactoComponent,
    ClBlogComponent,
    ClCalculadoraComponent,
    ClEjerciciosComponent,
    ClDietasComponent,
    AdmMenuComponent,
    AdminLayoutComponent,
    AdmUsuarioComponent,
    AdmResultSaludComponent,
    AdmModalUsuarioComponent,
    AdmResultDetailComponent,
    AdmMensajesComponent,
    ClHistorialComponent,
    ClConfiguracionComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    BrowserAnimationsModule,
    MatDialogModule,
    MatPaginatorModule,
    NgChartsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
