import { Component, OnInit } from '@angular/core';
import { ContactoService } from '../../../services/contacto.service';
import { Contacto } from '../../../models/contacto.model';
import { AlertService } from '../../../services/alert.service';

@Component({
  selector: 'app-cl-contacto',
  templateUrl: './cl-contacto.component.html',
  styleUrls: ['./cl-contacto.component.css']
})
export class ClContactoComponent implements OnInit {
  faqs = [
    {
      pregunta: '¿Cómo puedo agendar una cita con un especialista?',
      respuesta: 'Puedes agendar una cita llamando a nuestro número de atención al cliente, a través de nuestro formulario de contacto o directamente desde tu cuenta si ya estás registrado en nuestro sistema.',
      activa: false
    },
    {
      pregunta: '¿Ofrecen servicios de emergencia?',
      respuesta: 'Sí, contamos con servicio de urgencias 24/7. Para emergencias médicas, llama inmediatamente a nuestro número de emergencias: +34 900 123 456.',
      activa: false
    },
    {
      pregunta: '¿Aceptan seguros médicos?',
      respuesta: 'Trabajamos con la mayoría de las compañías de seguros médicos más importantes. Contacta con nosotros para confirmar si aceptamos tu seguro específico.',
      activa: false
    }
  ];

  contacto: Contacto = {
    nombreCompleto: '',
    email: '',
    telefono: '',
    asunto: '',
    mensaje: ''
  };

  enviado = false;
  cargando = false;

  constructor(
    private contactoService: ContactoService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {}

  enviarFormulario() {
    if (!this.contacto.nombreCompleto || !this.contacto.email || !this.contacto.asunto || !this.contacto.mensaje) {
      this.alertService.advertencia('Campos Incompletos', 'Por favor, completa todos los campos obligatorios.');
      return;
    }

    this.alertService.cargando('Enviando tu mensaje...');
    this.cargando = true;
    
    this.contactoService.crearContacto(this.contacto).subscribe({
      next: (res) => {
        console.log('Contacto enviado:', res);
        this.enviado = true;
        this.contacto = { nombreCompleto: '', email: '', telefono: '', asunto: '', mensaje: '' };
        this.cargando = false;
        this.alertService.exitoso(
          '¡Mensaje Enviado!',
          'Gracias por tu mensaje. Nos pondremos en contacto pronto.'
        );
      },
      error: (err) => {
        console.error('Error al enviar contacto:', err);
        this.cargando = false;
        this.alertService.error(
          'Error al Enviar',
          'No pudimos enviar tu mensaje. Intenta de nuevo más tarde.'
        );
      }
    });
  }
  
  toggleFaq(index: number) {
    this.faqs[index].activa = !this.faqs[index].activa;
  }
}
