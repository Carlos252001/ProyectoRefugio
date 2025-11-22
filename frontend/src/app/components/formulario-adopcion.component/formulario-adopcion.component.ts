import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// Servicios y modelos
import { FormularioAdopcionService } from '../../services/formulario-adopcion.service';
import { registroMascotaService } from '../../services/registroMascota.service';
import { mascota } from '../../models/mascotaModel';
import { FormularioAdopcion, EstadoFormulario } from '../../models/formulario-adopcion.model';

@Component({
  selector: 'app-formulario-adopcion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './formulario-adopcion.component.html',
  styleUrls: ['./formulario-adopcion.component.css']
})
export class FormularioAdopcionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private formularioService = inject(FormularioAdopcionService);
  private mascotaService = inject(registroMascotaService);

  formularioAdopcion: FormGroup;
  loading = false;
  pasoActual = 1;
  totalPasos = 4;
  mascotaId: string = '';
  mascota: mascota | null = null;
  compatibilidad: number = 0;
  perfilMatch: string = '';
  compatibilidadCalculada: boolean = false;

  constructor() {
    this.formularioAdopcion = this.createForm();
  }

  ngOnInit(): void {
  this.route.params.subscribe(params => {
    // VERIFICA el nombre del parámetro - podría ser 'id' en lugar de 'mascotaId'
    this.mascotaId = params['mascotaId'] || params['id'];
    console.log('🆔 Parámetros de ruta:', params);
    console.log('🆔 mascotaId extraído:', this.mascotaId);
    
    if (this.mascotaId) {
      this.cargarMascota();
    } else {
      console.error('❌ No se encontró mascotaId en los parámetros de ruta');
      alert('Error: No se pudo identificar la mascota');
    }
  });
}

private cargarMascota(): void {
  if (!this.mascotaId) {
    console.error('❌ mascotaId no definido');
    return;
  }

  console.log('🔄 Cargando mascota con ID:', this.mascotaId);
  
  this.mascotaService.getMascotaPorId(this.mascotaId).subscribe({
    next: (mascota) => {
      console.log('✅ Mascota cargada:', mascota);
      this.mascota = mascota;
    },
    error: (error) => {
      console.error('❌ Error al cargar mascota:', error);
      alert('Error al cargar la información de la mascota');
      // Opcional: redirigir a la lista de mascotas
      this.router.navigate(['/mostrarMascotasAdopcion']);
    }
  });
}

  private createForm(): FormGroup {
    return this.fb.group({
      // Datos Personales
      datosPersonales: this.fb.group({
        nombres: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
        apellidos: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
        tipoDocumento: ['', Validators.required],
        numeroDocumento: ['', [Validators.required, Validators.pattern(/^[0-9A-Za-z]{8,12}$/)]],
        email: ['', [Validators.required, Validators.email]],
        telefono: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s()]{9,15}$/)]],
        direccion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
        distrito: ['', Validators.required],
        ciudad: ['Lima', Validators.required]
      }),

      // Información del Hogar
      informacionHogar: this.fb.group({
        tipoVivienda: ['', Validators.required],
        tipoTenencia: ['', Validators.required],
        tiempoEnVivienda: ['', Validators.required],
        espacioExterior: [null, Validators.required],
        tamanoPreferido: ['Cualquiera', Validators.required]
      }),

      // Estilo de Vida (Compatibilidad)
      estiloVida: this.fb.group({
        nivelActividad: ['', Validators.required],
        horasEnCasa: ['', Validators.required],
        experienciaMascotas: ['', Validators.required],
        tieneNinos: [null, Validators.required],
        tieneOtrasMascotas: [null, Validators.required]
      }),

      // Motivación
      motivacion: this.fb.group({
        motivoAdopcion: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(500)]],
        planesCuidado: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(500)]],
        gastosVeterinarios: [false, Validators.requiredTrue],
        compromisoTiempo: [false, Validators.requiredTrue]
      }),

      // Consentimientos
      consentimientos: this.fb.group({
        privacidad: [false, Validators.requiredTrue],
        comunicaciones: [false]
      })
    });
  }

  siguientePaso(): void {
    if (this.pasoActual < this.totalPasos) {
      this.pasoActual++;
      
      // Calcular compatibilidad cuando llegamos al paso 4
      if (this.pasoActual === 4 && this.mascota) {
        this.calcularCompatibilidad();
      }
    }
  }

  pasoAnterior(): void {
    if (this.pasoActual > 1) {
      this.pasoActual--;
    }
  }

  irAPaso(paso: number): void {
    if (paso >= 1 && paso <= this.totalPasos) {
      this.pasoActual = paso;
    }
  }

  esPasoValido(paso: number): boolean {
  switch(paso) {
    case 1:
      // Verificar cada campo individual del paso 1
      const datosPersonales = this.formularioAdopcion.get('datosPersonales');
      return !!(
        datosPersonales?.get('nombres')?.valid &&
        datosPersonales?.get('apellidos')?.valid &&
        datosPersonales?.get('tipoDocumento')?.valid &&
        datosPersonales?.get('numeroDocumento')?.valid &&
        datosPersonales?.get('email')?.valid &&
        datosPersonales?.get('telefono')?.valid &&
        datosPersonales?.get('direccion')?.valid &&
        datosPersonales?.get('distrito')?.valid
      );
      
    case 2:
      // Verificar cada campo individual del paso 2
      const informacionHogar = this.formularioAdopcion.get('informacionHogar');
      return !!(
        informacionHogar?.get('tipoVivienda')?.valid &&
        informacionHogar?.get('tipoTenencia')?.valid &&
        informacionHogar?.get('tiempoEnVivienda')?.valid &&
        informacionHogar?.get('espacioExterior')?.valid
      );
      
    case 3:
      // Verificar cada campo individual del paso 3
      const estiloVida = this.formularioAdopcion.get('estiloVida');
      return !!(
        estiloVida?.get('nivelActividad')?.valid &&
        estiloVida?.get('horasEnCasa')?.valid &&
        estiloVida?.get('experienciaMascotas')?.valid &&
        estiloVida?.get('tieneNinos')?.valid &&
        estiloVida?.get('tieneOtrasMascotas')?.valid
      );
      
    case 4:
      return true; // La validación completa se hace en el submit
      
    default:
      return false;
  }
}

  private calcularCompatibilidad(): void {
    if (!this.mascota) return;

    // Simulación de cálculo de compatibilidad (en producción esto lo hace el backend)
    // Basado en las respuestas del usuario vs características de la mascota
    const usuario = this.formularioAdopcion.value;
    const mascota = this.mascota;

    let puntaje = 0;

    // Energía vs Nivel actividad (25 puntos)
    if (usuario.estiloVida.nivelActividad === mascota.energia) {
      puntaje += 25;
    } else if (
      (usuario.estiloVida.nivelActividad === 'Media' && mascota.energia === 'Baja') ||
      (usuario.estiloVida.nivelActividad === 'Alta' && mascota.energia === 'Media')
    ) {
      puntaje += 15;
    } else {
      puntaje += 5;
    }

    // Tamaño vs Espacio (25 puntos)
    const tamanoUsuario = usuario.informacionHogar.tamanoPreferido;
    if (tamanoUsuario === 'Cualquiera' || tamanoUsuario === mascota.tamano) {
      puntaje += 25;
    } else if (
      (tamanoUsuario === 'Mediano' && mascota.tamano === 'Pequeño') ||
      (tamanoUsuario === 'Grande' && mascota.tamano === 'Mediano')
    ) {
      puntaje += 15;
    } else {
      puntaje += 5;
    }

    // Niños (15 puntos)
    if (usuario.estiloVida.tieneNinos === mascota.soc_ninos) {
      puntaje += 15;
    } else if (!usuario.estiloVida.tieneNinos) {
      puntaje += 10; // No tiene niños, no es crítico
    } else {
      puntaje += 0; // Tiene niños pero mascota no es compatible
    }

    // Otras mascotas (15 puntos)
    if (usuario.estiloVida.tieneOtrasMascotas === mascota.soc_animales) {
      puntaje += 15;
    } else if (!usuario.estiloVida.tieneOtrasMascotas) {
      puntaje += 10; // No tiene mascotas, no es crítico
    } else {
      puntaje += 0; // Tiene mascotas pero no son compatibles
    }

    // Experiencia vs Dificultad (20 puntos)
    const dificultad = this.calcularDificultadMascota(mascota);
    if (
      (usuario.estiloVida.experienciaMascotas === 'Alta' && dificultad === 'Alta') ||
      (usuario.estiloVida.experienciaMascotas === 'Media' && dificultad === 'Media') ||
      (usuario.estiloVida.experienciaMascotas === 'Baja' && dificultad === 'Baja') ||
      (usuario.estiloVida.experienciaMascotas === 'Ninguna' && dificultad === 'Baja')
    ) {
      puntaje += 20;
    } else if (usuario.estiloVida.experienciaMascotas === 'Alta') {
      puntaje += 15; // Experiencia alta maneja cualquier cosa
    } else {
      puntaje += 5;
    }

    this.compatibilidad = Math.min(100, Math.round(puntaje));
    this.perfilMatch = this.obtenerPerfilMatch(this.compatibilidad);
    this.compatibilidadCalculada = true;

    console.log(`Compatibilidad calculada: ${this.compatibilidad}% - ${this.perfilMatch}`);
  }

  private calcularDificultadMascota(mascota: mascota): string {
    let puntos = 0;
    if (mascota.energia === 'Alta') puntos++;
    if (mascota.tamano === 'Grande') puntos++;
    if (mascota.edad < 1) puntos++; // Cachorro
    if (!mascota.vacunado) puntos++;

    if (puntos >= 3) return 'Alta';
    if (puntos >= 2) return 'Media';
    return 'Baja';
  }

  private obtenerPerfilMatch(puntaje: number): string {
    if (puntaje >= 90) return 'ALMA GEMELA 💖';
    if (puntaje >= 80) return 'COMPAÑERO IDEAL 🌟';
    if (puntaje >= 70) return 'BUEN PARTIDO ✅';
    if (puntaje >= 60) return 'OPCIÓN SÓLIDA 👍';
    if (puntaje >= 50) return 'CONSIDERAR 🤔';
    return 'COMPATIBILIDAD BAJA ❌';
  }

  enviarFormulario(): void {
  console.log('🔍 ESTADO COMPLETO DEL FORMULARIO:');
  console.log('¿Formulario válido?:', this.formularioAdopcion.valid);
  console.log('Errores generales:', this.formularioAdopcion.errors);
  console.log('mascotaId:', this.mascotaId);
  console.log('mascota:', this.mascota);

  // Verificar cada grupo
  console.log('DatosPersonales válido?:', this.formularioAdopcion.get('datosPersonales')?.valid);
  console.log('InformacionHogar válido?:', this.formularioAdopcion.get('informacionHogar')?.valid);
  console.log('EstiloVida válido?:', this.formularioAdopcion.get('estiloVida')?.valid);
  console.log('Motivacion válido?:', this.formularioAdopcion.get('motivacion')?.valid);
  console.log('Consentimientos válido?:', this.formularioAdopcion.get('consentimientos')?.valid);

  // Verificar checkboxes específicos
  console.log('gastosVeterinarios:', this.formularioAdopcion.get('motivacion.gastosVeterinarios')?.value);
  console.log('compromisoTiempo:', this.formularioAdopcion.get('motivacion.compromisoTiempo')?.value);
  console.log('privacidad:', this.formularioAdopcion.get('consentimientos.privacidad')?.value);

  if (this.formularioAdopcion.valid && !this.loading && this.mascotaId) {
    this.loading = true;

    const formularioData: FormularioAdopcion = {
      mascotaId: this.mascotaId,
      ...this.formularioAdopcion.value
    };

    console.log('📤 Enviando formulario de adopción:', formularioData);

    this.formularioService.crearFormulario(formularioData).subscribe({
      next: (response) => {
        console.log('✅ Formulario enviado exitosamente:', response);
        this.loading = false;
        
        if (response.success) {
          alert('🎉 ¡Solicitud enviada exitosamente! Te contactaremos pronto.');
          // CORREGIDO: Redirige a la misma ruta que tienes en ngOnInit
          this.router.navigate(['/mostrarMascotasAdopcion']);
        } else {
          alert('❌ Error: ' + (response.message || 'No se pudo enviar la solicitud'));
        }
      },
      error: (error) => {
        console.error('💥 Error al enviar formulario:', error);
        this.loading = false;
        alert('❌ Error de conexión: ' + (error.error?.message || error.message || 'Intenta nuevamente'));
      }
    });
  } else {
    // Mostrar errores de validación
    this.marcarControlesComoTocados();
    alert('⚠️ Por favor, completa todos los campos obligatorios correctamente');
    
    // Debug adicional para ver qué falta
    if (!this.mascotaId) {
      console.error('❌ mascotaId no está definido');
    }
    if (!this.formularioAdopcion.valid) {
      console.error('❌ Formulario no es válido');
    }
  }
}

  private marcarControlesComoTocados(): void {
    Object.keys(this.formularioAdopcion.controls).forEach(key => {
      const control = this.formularioAdopcion.get(key);
      if (control instanceof FormGroup) {
        Object.keys(control.controls).forEach(subKey => {
          control.get(subKey)?.markAsTouched();
        });
      } else {
        control?.markAsTouched();
      }
    });
  }
}