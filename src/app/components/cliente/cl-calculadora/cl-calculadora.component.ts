import { Component, OnInit } from '@angular/core';
import { CalculadoraService } from '../../../services/calculadora.service';
import { ResultadosaludService } from '../../../services/resultadosalud.service';
import { Calculadora } from '../../../models/calculadora.model';
import { ResultadoSalud } from '../../../models/resultadosalud.model';
import { AuthService } from '../../../services/auth.service';
import { AlertService } from '../../../services/alert.service';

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
    private authService: AuthService,
    private alertService: AlertService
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
      this.alertService.advertencia('Campos incompletos', 'Por favor completa todos los campos obligatorios');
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
        this.alertService.exitoso('Registro guardado', 'Registro guardado correctamente ✅');
      },
      error: (err) => {
        console.error('Error al guardar registro:', err);
        this.cargando = false;
        this.alertService.error('Error', 'No se pudo guardar el registro');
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

  // �️ Generar rutina de ejercicios personalizada
  generarRutina(): any {
    const imc = this.resultados.imc;
    const objetivo = this.calculadora.objetivoSalud || '';
    const actividad = this.calculadora.nivelActividad || '';
    const enfermedades = this.calculadora.enfermedades || '';

    let rutina: any = {
      duracion: '30-45 min',
      frecuencia: '3-4 veces por semana',
      ejercicios: []
    };

    // Determinar tipo de ejercicio según objetivo e IMC
    if (objetivo.includes('perder')) {
      rutina.objetivo = 'Pérdida de peso';
      rutina.intensidad = 'Moderada a Alta';
      rutina.ejercicios = [
        '🚴 Cardio: Trote, ciclismo o natación (20-25 min)',
        '⛹️ HIIT: Intervalos de alta intensidad (10-15 min)',
        '💪 Fortalecimiento: Pesas o bandas elásticas (10-15 min)'
      ];
    } else if (objetivo.includes('ganar')) {
      rutina.objetivo = 'Ganancia muscular';
      rutina.intensidad = 'Alta';
      rutina.ejercicios = [
        '💪 Levantamiento de pesas: 3-4 series x 8-12 reps',
        '🏋️ Ejercicios compuestos: Sentadillas, press de banca, peso muerto',
        '⏸️ Descanso: 60-90 segundos entre series'
      ];
    } else if (objetivo.includes('mantener')) {
      rutina.objetivo = 'Mantenimiento de peso';
      rutina.intensidad = 'Moderada';
      rutina.ejercicios = [
        '🚶 Actividad cardiovascular: 150 min/semana (caminar, nadar)',
        '💪 Fortalecimiento: 2-3 sesiones por semana',
        '🧘 Flexibilidad: Yoga o estiramientos (2-3 veces/semana)'
      ];
    } else {
      rutina.objetivo = 'Mejora general de salud';
      rutina.intensidad = 'Ligera a Moderada';
      rutina.ejercicios = [
        '🚶 Caminata diaria: 30 minutos',
        '🧘 Yoga o Pilates: 2-3 veces por semana',
        '🏃 Actividad recreativa: Deportes, baile, senderismo'
      ];
    }

    // Ajustes por condiciones médicas
    if (enfermedades && enfermedades.toLowerCase().includes('cardíaca')) {
      rutina.advertencia = '⚠️ Consulta con tu cardiólogo antes de comenzar. Evita ejercicio intenso.';
      rutina.ejercicios = ['🚶 Caminata suave', '🧘 Yoga relajante', '🏊 Natación suave'];
    } else if (enfermedades && enfermedades.toLowerCase().includes('asma')) {
      rutina.recomendacion = '💡 Prefiere ambientes cerrados. Usa inhalador si es necesario.';
    } else if (enfermedades && enfermedades.toLowerCase().includes('artritis')) {
      rutina.recomendacion = '💡 Prioriza ejercicios de bajo impacto: Natación, Tai Chi, Pilates.';
    }

    return rutina;
  }

  // 🥗 Generar plan nutricional personalizado
  generarPlanNutricional(): any {
    const imc = this.resultados.imc;
    const objetivo = this.calculadora.objetivoSalud || '';
    const calorias = this.resultados.calorias;
    const enfermedades = this.calculadora.enfermedades || '';

    const plan: any = {
      calorias: calorias,
      distribucion: {}
    };

    if (objetivo.includes('perder')) {
      plan.dieta = 'Déficit calórico (-500 kcal)';
      plan.calorias = Math.round(calorias - 500);
      plan.distribucion = {
        proteina: '30-35%',
        carbohidratos: '40-45%',
        grasas: '20-25%'
      };
      plan.alimentos = {
        proteina: ['Pollo, pavo, pescado', 'Huevos, yogur griego', 'Legumbres'],
        carbohidratos: ['Arroz integral, avena', 'Batata, pan integral', 'Frutas y verduras'],
        grasas: ['Aceite de oliva', 'Frutos secos', 'Aguacate']
      };
    } else if (objetivo.includes('ganar')) {
      plan.dieta = 'Superávit calórico (+300-500 kcal)';
      plan.calorias = Math.round(calorias + 400);
      plan.distribucion = {
        proteina: '30%',
        carbohidratos: '50%',
        grasas: '20%'
      };
      plan.alimentos = {
        proteina: ['Carnes rojas magras', 'Salmón', 'Proteína en polvo', 'Huevos'],
        carbohidratos: ['Pasta, arroz blanco', 'Pan integral', 'Plátanos, miel'],
        grasas: ['Cacahuetes, almendras', 'Aceite de coco', 'Productos lácteos']
      };
    } else {
      plan.dieta = 'Dieta equilibrada';
      plan.distribucion = {
        proteina: '25-30%',
        carbohidratos: '45-50%',
        grasas: '20-25%'
      };
      plan.alimentos = {
        proteina: ['Pescado blanco y azul', 'Legumbres', 'Pollo'],
        carbohidratos: ['Cereales integrales', 'Frutas y verduras', 'Tubérculos'],
        grasas: ['Aceites vegetales', 'Frutos secos', 'Semillas']
      };
    }

    // Recomendaciones por enfermedad
    if (enfermedades && enfermedades.toLowerCase().includes('diabetes')) {
      plan.restriccion = 'Limita azúcares simples. Prioriza carbohidratos complejos e índice glucémico bajo.';
    } else if (enfermedades && enfermedades.toLowerCase().includes('hipertensión')) {
      plan.restriccion = 'Reduce sal. Aumenta potasio (plátanos, espinaca). Evita procesados.';
    } else if (enfermedades && enfermedades.toLowerCase().includes('colesterol')) {
      plan.restriccion = 'Limita grasas saturadas. Aumenta fibra y ácidos grasos omega-3.';
    }

    return plan;
  }

  // 🎯 Generar metas semanales
  generarMetasSemanales(): any {
    const imc = this.resultados.imc;
    const objetivo = this.calculadora.objetivoSalud || '';
    const agua = this.resultados.agua;

    const metas: any = [];

    // Metas generales
    metas.push({
      titulo: '💧 Hidratación',
      meta: `Beber ${agua}L de agua al día`,
      frecuencia: 'Diariamente',
      progreso: 0
    });

    metas.push({
      titulo: '😴 Descanso',
      meta: 'Dormir 7-8 horas por noche',
      frecuencia: 'Diariamente',
      progreso: 0
    });

    // Metas según objetivo
    if (objetivo.includes('perder')) {
      metas.push({
        titulo: '⚖️ Peso',
        meta: 'Perder 0.5-1 kg por semana',
        frecuencia: 'Semanal',
        progreso: 0
      });
      metas.push({
        titulo: '🏃 Ejercicio cardio',
        meta: '150 minutos de cardio moderado',
        frecuencia: 'Por semana',
        progreso: 0
      });
    } else if (objetivo.includes('ganar')) {
      metas.push({
        titulo: '💪 Masa muscular',
        meta: 'Ganar 0.5-1 kg de masa muscular',
        frecuencia: 'Por mes',
        progreso: 0
      });
      metas.push({
        titulo: '🏋️ Fuerza',
        meta: 'Aumentar peso levantado 5-10%',
        frecuencia: 'Mensual',
        progreso: 0
      });
    }

    metas.push({
      titulo: '📊 Medidas',
      meta: 'Tomar medidas corporales',
      frecuencia: 'Cada 2 semanas',
      progreso: 0
    });

    return metas;
  }

  // 💡 Generar consejos prácticos
  generarConsejos(): string[] {
    const imc = this.resultados.imc;
    const objetivo = this.calculadora.objetivoSalud || '';
    const actividad = this.calculadora.nivelActividad || '';
    const enfermedades = this.calculadora.enfermedades || '';

    const consejos: string[] = [];

    // Consejos por IMC
    if (imc < 18.5) {
      consejos.push('📈 Aumenta tu ingesta calórica con alimentos nutritivos y densos en calorías.');
      consejos.push('💪 Enfócate en ganar masa muscular mediante entrenamiento de fuerza.');
    } else if (imc >= 25 && imc < 30) {
      consejos.push('⚖️ Realiza cambios progresivos en tu dieta: reduce azúcares y procesados.');
      consejos.push('🚴 Incrementa tu actividad física de forma gradual.');
    } else if (imc >= 30) {
      consejos.push('🚨 Considera consultar con un nutricionista profesional.');
      consejos.push('🏥 Realiza chequeos médicos regulares para descartar complicaciones.');
    }

    // Consejos por nivel de actividad
    if (actividad.toLowerCase().includes('sedentario')) {
      consejos.push('🚶 Comienza con actividad ligera: caminar 30 minutos diarios.');
      consejos.push('⏱️ Evita estar sentado por más de 1 hora seguida.');
    } else if (actividad.toLowerCase().includes('intenso') || actividad.toLowerCase().includes('activo')) {
      consejos.push('🔄 Varía tu rutina de ejercicio para evitar mesetas.');
      consejos.push('🛡️ Asegúrate de recuperarte adecuadamente (descanso y nutrición).');
    }

    // Consejos generales
    consejos.push('📱 Usa una app para registrar tus comidas y analizar patrones.');
    consejos.push('👥 Busca apoyo: un entrenador personal o grupo de motivación puede ayudarte.');
    consejos.push('📅 Haz un seguimiento mensual: peso, medidas, fotos, cómo te sientes.');
    consejos.push('🧠 Mantén una mentalidad positiva: los cambios llevan tiempo.');

    // Consejos por enfermedad
    if (enfermedades && enfermedades.toLowerCase().includes('estrés') || enfermedades && enfermedades.toLowerCase().includes('ansiedad')) {
      consejos.push('🧘 Practica meditación o técnicas de respiración profunda.');
      consejos.push('🎵 El ejercicio regular reduce significativamente el estrés y la ansiedad.');
    }

    return consejos;
  }

  // �🏥 Método para procesar enfermedades antes de enviar a BD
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
      this.alertService.advertencia('No autenticado', 'Debes iniciar sesión para guardar los resultados');
      return;
    }
    
    // 🔍 Validar que los resultados estén calculados correctamente
    if (!this.resultados || !this.resultados.imc || !this.resultados.pesoIdeal || 
        !this.resultados.calorias || !this.resultados.agua) {
      console.error('❌ Resultados incompletos o inválidos:', this.resultados);
      this.alertService.error('Cálculos incompletos', 'Los cálculos no se completaron correctamente. Intenta de nuevo.');
      return;
    }
    
    // 🔍 Validar que no hay valores NaN o Infinity
    if (isNaN(this.resultados.imc) || isNaN(this.resultados.pesoIdeal) || 
        isNaN(this.resultados.calorias) || isNaN(this.resultados.agua)) {
      console.error('❌ Valores inválidos detectados (NaN):', this.resultados);
      this.alertService.error('Valores inválidos', 'Verifica que todos los datos sean números válidos.');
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
      this.alertService.error('Error', 'No se pudo generar diagnóstico o recomendaciones');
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
        this.alertService.exitoso('Guardado', 'Datos guardados correctamente');
      },
      error: (err: any) => {
        console.error('❌ Error al guardar resultado en BD:', err);
        console.error('📋 Detalles del error:', err.error || err.message || err);
        this.alertService.error('Error al guardar', 'No se pudo guardar en resultado_salud. Revisa la consola.');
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
      this.alertService.advertencia('No autenticado', 'Debes estar logueado para hacer el test');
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
        this.alertService.exitoso('Test exitoso', 'Backend está funcionando correctamente!');
      },
      error: (err: any) => {
        console.error('❌ Test falló - Problema con backend:', err);
        this.alertService.error('Error', 'Problema de conexión con backend. Revisa la consola.');
      }
    });
  }

  // 🎯 Control de pestañas
  pestanaActiva = 'basicos';

  cambiarPestana(pestana: string) {
    this.pestanaActiva = pestana;
  }

}
