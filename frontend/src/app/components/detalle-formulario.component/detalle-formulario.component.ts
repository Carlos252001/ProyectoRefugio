import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormularioAdopcionService } from '../../services/formulario-adopcion.service';

@Component({
  selector: 'app-detalle-formulario',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './detalle-formulario.component.html',
  styleUrls: ['./detalle-formulario.component.css']
})
export class DetalleFormularioComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private formularioService = inject(FormularioAdopcionService);

  formulario: any = null;
  loading = false;
  cargandoAccion = false;
  motivoRechazo: string = '';

  ngOnInit(): void {
    this.cargarFormulario();
  }

  cargarFormulario(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      alert('ID de formulario no válido');
      this.router.navigate(['/gestion-formularios']);
      return;
    }

    this.loading = true;
    this.formularioService.obtenerFormularioPorId(id).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.formulario = response.formulario;
          console.log('Formulario cargado:', this.formulario);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        alert('Error al cargar el formulario');
      }
    });
  }

  // 🎯 ACCIONES DE ESTADO
  aprobarFormulario(): void {
    if (!this.formulario?._id) return;
    
    this.cargandoAccion = true;
    this.formularioService.aprobarFormulario(this.formulario._id).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.formulario = response.formulario;
          alert('✅ Formulario aprobado');
        }
        this.cargandoAccion = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.cargandoAccion = false;
        alert('Error al aprobar formulario');
      }
    });
  }

  rechazarFormulario(): void {
    if (!this.motivoRechazo.trim()) {
      alert('Por favor ingresa el motivo de rechazo');
      return;
    }

    if (!this.formulario?._id) return;
    
    this.cargandoAccion = true;
    this.formularioService.rechazarFormulario(this.formulario._id, this.motivoRechazo).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.formulario = response.formulario;
          this.motivoRechazo = '';
          alert('✅ Formulario rechazado');
        }
        this.cargandoAccion = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.cargandoAccion = false;
        alert('Error al rechazar formulario');
      }
    });
  }

  contactarWhatsApp(): void {
    if (!this.formulario?._id) return;
    
    this.cargandoAccion = true;
    this.formularioService.contactarYEnviarWhatsApp(this.formulario._id).subscribe({
      next: () => {
        this.cargandoAccion = false;
        // El estado se actualiza automáticamente en contactarYEnviarWhatsApp
        this.cargarFormulario(); // Recargar para ver estado actualizado
      },
      error: (error) => {
        console.error('Error:', error);
        this.cargandoAccion = false;
        alert('Error al contactar por WhatsApp');
      }
    });
  }

  finalizarAdopcion(): void {
    if (!this.formulario?._id) return;
    
    if (!confirm('¿Estás seguro de finalizar la adopción? Esta acción no se puede deshacer.')) {
      return;
    }

    this.cargandoAccion = true;
    this.formularioService.finalizarAdopcion(this.formulario._id).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.formulario = response.formulario;
          alert('🎉 ¡Adopción finalizada exitosamente!');
        }
        this.cargandoAccion = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.cargandoAccion = false;
        alert('Error al finalizar adopción');
      }
    });
  }

  // 🎯 VERIFICACIONES DE ESTADO
  puedeAprobar(): boolean {
    return this.formulario?.estado === 'En Revision';
  }

  puedeRechazar(): boolean {
    const estado = this.formulario?.estado;
    return estado === 'Pendiente' || estado === 'En Revision' || 
           estado === 'Aprobado' || estado === 'En Proceso';
  }

  puedeContactar(): boolean {
    return this.formulario?.estado === 'Aprobado';
  }

  puedeFinalizar(): boolean {
    return this.formulario?.estado === 'En Proceso';
  }

  // 🎯 CLASES CSS
  obtenerClaseEstado(estado: string): string {
    const clases: any = {
      'Pendiente': 'badge-pendiente',
      'En Revision': 'badge-enrevision', 
      'Aprobado': 'badge-aprobado',
      'En Proceso': 'badge-enproceso',
      'Adoptado': 'badge-adoptado',
      'Rechazado': 'badge-rechazado'
    };
    return `estado-badge ${clases[estado] || 'badge-pendiente'}`;
  }

  obtenerClaseCompatibilidad(puntaje: number): string {
    if (puntaje >= 80) return 'progress-excelente';
    if (puntaje >= 70) return 'progress-alta';
    if (puntaje >= 60) return 'progress-media';
    return 'progress-baja';
  }

  // 🎯 VOLVER A LA LISTA
  volverALista(): void {
    this.router.navigate(['/formularios']);
  }
}