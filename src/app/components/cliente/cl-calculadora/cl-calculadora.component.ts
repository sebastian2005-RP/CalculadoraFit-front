import { Component, OnInit } from '@angular/core';
import { CalculadoraService } from '../../../services/calculadora.service';
import { ResultadosaludService } from '../../../services/resultadosalud.service';
import { Calculadora } from '../../../models/calculadora.model';
import { ResultadoSalud } from '../../../models/resultadosalud.model';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-cl-calculadora',
  templateUrl: './cl-calculadora.component.html',
  styleUrls: ['./cl-calculadora.component.css']
})
export class ClCalculadoraComponent implements OnInit {

  calculadora: Calculadora = {
    genero: '',
    edad: 0,
    peso: 0,
    altura: 0,
    nivelActividad: '',
    objetivoSalud: '',
    circunferenciaCintura: undefined,
    enfermedades: '',
    horasSueno: undefined,
    usuario: { id: 0 } // 🔥 el ID del usuario que está logueado
  };

  // Variable temporal para manejar "otra enfermedad" (no se envía a BD)
  otraEnfermedadTexto: string = '';

  cargando = false;
  enviado = false;

  mostrarModal = false; // ✅ Controla si se muestra el modal
  resultados: any = {};  // ✅ Guarda resultados calculados

  constructor(
    private calculadoraService: CalculadoraService,
    private resultadosaludService: ResultadosaludService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const usuarioId = this.authService.obtenerIdUsuarioActual();
    if (usuarioId) {
      this.calculadora.usuario.id = usuarioId;
      console.log('👤 Usuario cargado desde localStorage:', usuarioId);
    } else {
      console.warn('⚠️ No hay usuario logueado');
    }
  }

  enviarFormulario() {
    if (!this.calculadora.genero || !this.calculadora.edad || !this.calculadora.peso || !this.calculadora.altura || !this.calculadora.nivelActividad || !this.calculadora.objetivoSalud) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    // 🏥 Procesar enfermedades antes de enviar
    this.procesarEnfermedades();

    this.cargando = true;
    this.calculadoraService.crearRegistro(this.calculadora).subscribe({
      next: (res) => {
        console.log('Registro creado:', res);
        this.enviado = true;
        
        // 📊 Calcular resultados
        this.calcularResultados();
        
        // 💾 Guardar resultados en la nueva tabla
        this.guardarResultados();
        
        this.cargando = false;
        this.mostrarModal = true;
        alert('Registro guardado correctamente ✅');
      },
      error: (err) => {
        console.error('Error al guardar registro:', err);
        this.cargando = false;
        alert('❌ Error al guardar');
      }
    });
  }

  calcularResultados() {
    console.log('🧮 Datos de entrada - Peso:', this.calculadora.peso, 'Altura:', this.calculadora.altura);
    
    // 🧮 Verificar si la altura está en metros o centímetros
    let alturaEnMetros: number;
    
    if (this.calculadora.altura > 3) {
      // Si altura > 3, probablemente está en centímetros (ej: 177 cm)
      alturaEnMetros = this.calculadora.altura / 100;
      console.log('📏 Altura detectada en centímetros, convirtiendo:', alturaEnMetros, 'm');
    } else {
      // Si altura <= 3, probablemente está en metros (ej: 1.77 m)
      alturaEnMetros = this.calculadora.altura;
      console.log('📏 Altura detectada en metros:', alturaEnMetros, 'm');
    }

    // ✅ Cálculos corregidos
    const imc = this.calculadora.peso / Math.pow(alturaEnMetros, 2);
    const pesoIdeal = 22.5 * Math.pow(alturaEnMetros, 2);
    const agua = this.calculadora.peso * 0.035; // 35ml por kg (más preciso)
    
    // Cálculo de calorías más preciso según género y actividad
    let caloriasBase = this.calculadora.genero === 'hombre' ? 
      (10 * this.calculadora.peso) + (6.25 * (alturaEnMetros * 100)) - (5 * this.calculadora.edad) + 5 :
      (10 * this.calculadora.peso) + (6.25 * (alturaEnMetros * 100)) - (5 * this.calculadora.edad) - 161;
    
    // Factor de actividad
    let factorActividad = 1.2; // sedentario por defecto
    if (this.calculadora.nivelActividad?.toLowerCase().includes('ligero')) factorActividad = 1.375;
    else if (this.calculadora.nivelActividad?.toLowerCase().includes('moderado')) factorActividad = 1.55;
    else if (this.calculadora.nivelActividad?.toLowerCase().includes('intenso')) factorActividad = 1.725;
    
    const calorias = caloriasBase * factorActividad;

    this.resultados = {
      imc: Number(imc.toFixed(1)),
      pesoIdeal: Number(pesoIdeal.toFixed(1)),
      agua: Number(agua.toFixed(1)),
      calorias: Math.round(calorias)
    };
    
    console.log('📊 Resultados calculados:', this.resultados);
  }

  cerrarModal() {
    this.mostrarModal = false;
  }

  // 🏥 Método para procesar enfermedades antes de enviar a BD
  procesarEnfermedades() {
    // Si seleccionó "Otra" y escribió algo, usar el texto personalizado
    if (this.calculadora.enfermedades === 'Otra' && this.otraEnfermedadTexto?.trim()) {
      this.calculadora.enfermedades = this.otraEnfermedadTexto.trim();
    }
    // Si seleccionó "Ninguna / No aplica" o está vacío, guardar como vacío
    if (!this.calculadora.enfermedades || this.calculadora.enfermedades === '') {
      this.calculadora.enfermedades = '';
    }
  }

  // 🏥 Generar diagnóstico basado en IMC
  generarDiagnostico(imc: number): string {
    if (imc < 18.5) {
      return 'Bajo peso';
    } else if (imc >= 18.5 && imc <= 24.9) {
      return 'Peso normal';
    } else if (imc >= 25 && imc <= 29.9) {
      return 'Sobrepeso';
    } else if (imc >= 30 && imc <= 34.9) {
      return 'Obesidad grado I';
    } else if (imc >= 35 && imc <= 39.9) {
      return 'Obesidad grado II';
    } else {
      return 'Obesidad grado III';
    }
  }

  // 📝 Generar recomendaciones concisas para la BD
  generarRecomendaciones(): string {
    return `IMC: ${this.resultados.imc} (${this.generarDiagnostico(this.resultados.imc)}). Meta: ${this.resultados.pesoIdeal}kg, ${this.resultados.calorias}kcal/día, ${this.resultados.agua}L agua. Consultar profesional para plan personalizado.`;
  }

  // 💾 Guardar resultados en la tabla resultado_salud
  guardarResultados() {
    console.log('🔄 Iniciando guardarResultados...');
    console.log('📊 Resultados calculados:', this.resultados);
    
    // 🔐 Obtener usuario completo desde localStorage
    const usuarioCompleto = this.authService.obtenerUsuarioActual();
    
    if (!usuarioCompleto || !usuarioCompleto.id) {
      console.error('❌ No hay usuario logueado o ID inválido');
      alert('❌ Debes estar logueado para guardar los resultados');
      return;
    }
    
    // 🔍 Validar que los resultados estén calculados correctamente
    if (!this.resultados || !this.resultados.imc || !this.resultados.pesoIdeal || 
        !this.resultados.calorias || !this.resultados.agua) {
      console.error('❌ Resultados incompletos o inválidos:', this.resultados);
      alert('❌ Error: Los cálculos no se completaron correctamente. Intenta de nuevo.');
      return;
    }
    
    // 🔍 Validar que no hay valores NaN o Infinity
    if (isNaN(this.resultados.imc) || isNaN(this.resultados.pesoIdeal) || 
        isNaN(this.resultados.calorias) || isNaN(this.resultados.agua)) {
      console.error('❌ Valores inválidos detectados (NaN):', this.resultados);
      alert('❌ Error en los cálculos. Verifica que todos los datos sean números válidos.');
      return;
    }
    
    console.log('👤 Usuario completo desde localStorage:', usuarioCompleto);
    
    // 🔍 Verificar cada campo individualmente
    console.log('🔍 Verificando campos individuales:');
    console.log('  - IMC:', this.resultados.imc, typeof this.resultados.imc);
    console.log('  - Peso Ideal:', this.resultados.pesoIdeal, typeof this.resultados.pesoIdeal);
    console.log('  - Calorías:', this.resultados.calorias, typeof this.resultados.calorias);
    console.log('  - Litros Agua:', this.resultados.agua, typeof this.resultados.agua);
    console.log('  - Usuario ID:', usuarioCompleto.id, typeof usuarioCompleto.id);
    console.log('  - Usuario completo:', usuarioCompleto);
    
    const diagnostico = this.generarDiagnostico(this.resultados.imc);
    let recomendaciones = this.generarRecomendaciones();
    
    // 📏 Limitar recomendaciones a 5000 caracteres para evitar errores en BD
    if (recomendaciones.length > 5000) {
      recomendaciones = recomendaciones.substring(0, 5000) + '... [Texto truncado por límite de caracteres]';
      console.warn('⚠️ Recomendaciones truncadas por exceder 5000 caracteres');
    }
    
    console.log('  - Diagnóstico:', diagnostico);
    console.log('  - Recomendaciones (longitud):', recomendaciones.length, 'caracteres');
    
    // 🔍 Validar que diagnóstico y recomendaciones no están vacíos
    if (!diagnostico || !recomendaciones) {
      console.error('❌ Diagnóstico o recomendaciones vacías');
      alert('❌ Error al generar diagnóstico o recomendaciones');
      return;
    }
    
    // ✅ Crear objeto SIN usuario (el usuarioId va en la URL)
    const resultado = {
      imc: this.resultados.imc,
      pesoIdeal: this.resultados.pesoIdeal,
      caloriasDiarias: this.resultados.calorias,
      litrosAgua: this.resultados.agua,
      diagnostico: diagnostico,
      recomendaciones: recomendaciones
      // ❌ NO enviamos usuario aquí, va en la URL como parámetro
    };

    console.log('📋 Objeto resultado FINAL a enviar (sin usuario):', JSON.stringify(resultado, null, 2));
    console.log('📋 Usuario ID que va en URL:', usuarioCompleto.id);

    this.resultadosaludService.guardarResultadoConUsuarioId(resultado, usuarioCompleto.id!).subscribe({
      next: (res: ResultadoSalud) => {
        console.log('✅ Resultado guardado exitosamente en BD:', res);
        alert('✅ Datos guardados en tabla resultado_salud');
      },
      error: (err: any) => {
        console.error('❌ Error al guardar resultado en BD:', err);
        console.error('📋 Detalles del error:', err.error || err.message || err);
        alert('❌ Error al guardar en tabla resultado_salud. Revisa la consola.');
      }
    });
  }

  // 🧪 Método de prueba para verificar conexión con backend
  testConexionBackend() {
    console.log('🧪 Probando conexión con backend...');
    
    // 🔐 Obtener usuario completo desde localStorage
    const usuarioCompleto = this.authService.obtenerUsuarioActual();
    
    if (!usuarioCompleto || !usuarioCompleto.id) {
      console.error('❌ No hay usuario logueado para hacer el test');
      alert('❌ Debes estar logueado para hacer el test');
      return;
    }
    
    const datosPrueba = {
      imc: 25.0,
      pesoIdeal: 70.0,
      caloriasDiarias: 2000,
      litrosAgua: 2.5,
      diagnostico: "Prueba de conexión",
      recomendaciones: "Esta es una prueba para verificar que el backend recibe los datos correctamente."
      // ❌ NO enviamos usuario, va como parámetro de URL
    };
    
    console.log('📤 Enviando datos de prueba (sin usuario):', datosPrueba);
    console.log('📤 Usuario ID en URL:', usuarioCompleto.id);
    
    this.resultadosaludService.guardarResultadoConUsuarioId(datosPrueba, usuarioCompleto.id!).subscribe({
      next: (res: ResultadoSalud) => {
        console.log('✅ Test exitoso - Backend funcionando:', res);
        alert('✅ Backend está funcionando correctamente!');
      },
      error: (err: any) => {
        console.error('❌ Test falló - Problema con backend:', err);
        alert('❌ Problema de conexión con backend. Revisa la consola.');
      }
    });
  }

  // 🎯 Control de pestañas
  pestanaActiva = 'basicos';

  cambiarPestana(pestana: string) {
    this.pestanaActiva = pestana;
  }

}
