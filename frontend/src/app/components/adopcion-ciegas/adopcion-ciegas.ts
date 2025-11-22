import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RecomendacionService } from '../../services/recomendacion.service';
import { CompartirDatosService } from '../../services/compartir-datos.service'; // ← NUEVO
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-adopcion-ciegas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './adopcion-ciegas.html',
  styleUrls: ['./adopcion-ciegas.css']
})
export class AdopcionCiegasComponent {
  private fb = inject(FormBuilder);
  private recomendacionService = inject(RecomendacionService);
  private compartirDatos = inject(CompartirDatosService); // ← NUEVO
  private router = inject(Router);

  preferenciasForm: FormGroup;
  loading = false;
  pasoActual = 1;
  totalPasos = 4;

  constructor() {
    this.preferenciasForm = this.createForm();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      nivelActividad: ['', Validators.required],
      horasEnCasa: ['', Validators.required],
      tipoVivienda: ['', Validators.required],
      espacioDisponible: ['', Validators.required],
      tieneNinos: [null, Validators.required],
      tieneOtrasMascotas: [null, Validators.required],
      experienciaMascotas: ['', Validators.required],
      tamanoPreferido: ['Cualquiera'],
      energiaPreferida: ['Cualquiera'],
      edadPreferida: ['Cualquiera'],
      sexoPreferido: ['Cualquiera']
    });
  }

  siguientePaso(): void {
    if (this.pasoActual < this.totalPasos) {
      this.pasoActual++;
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
        return !!(
          this.preferenciasForm.get('nivelActividad')?.valid &&
          this.preferenciasForm.get('horasEnCasa')?.valid &&
          this.preferenciasForm.get('tipoVivienda')?.valid &&
          this.preferenciasForm.get('espacioDisponible')?.valid
        );
      case 2:
        return !!(
          this.preferenciasForm.get('tieneNinos')?.valid &&
          this.preferenciasForm.get('tieneOtrasMascotas')?.valid
        );
      case 3:
        return !!this.preferenciasForm.get('experienciaMascotas')?.valid;
      case 4:
        return true; // Preferencias son opcionales
      default:
        return false;
    }
  }

  generarRecomendaciones(): void {
    if (this.preferenciasForm.valid && !this.loading) {
      this.loading = true;
      
      console.log('📤 Enviando datos al backend:', this.preferenciasForm.value);
      
      this.recomendacionService.generarRecomendaciones(this.preferenciasForm.value).subscribe({
        next: (response) => {
          console.log('✅ Respuesta del backend:', response);
          this.loading = false;
          
          if (response && response.success) {
            // 🔥 GUARDAR DATOS EN EL SERVICIO (Solución confiable)
            this.compartirDatos.setDatosRecomendacion(response, this.preferenciasForm.value);
            
            // Navegar a resultados
            this.router.navigate(['/resultados-recomendacion']);
          } else {
            alert('❌ Error: ' + (response?.error || 'Respuesta inválida del servidor'));
          }
        },
        error: (error) => {
          console.error('💥 Error completo:', error);
          this.loading = false;
          alert('❌ Error de conexión: ' + (error.error?.message || error.message || 'Intenta nuevamente'));
        }
      });
    } else {
      // Mostrar errores de validación
      Object.keys(this.preferenciasForm.controls).forEach(key => {
        const control = this.preferenciasForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
      alert('⚠️ Por favor, completa todos los campos obligatorios marcados con *');
    }
  }

}