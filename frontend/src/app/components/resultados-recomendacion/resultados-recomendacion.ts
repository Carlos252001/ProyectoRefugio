import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CompartirDatosService } from '../../services/compartir-datos.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-resultados-recomendacion',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './resultados-recomendacion.html',
  styleUrls: ['./resultados-recomendacion.css']
})
export class ResultadosRecomendacionComponent implements OnInit {
  private router = inject(Router);
  private compartirDatos = inject(CompartirDatosService);

  resultados: any = null;
  preferencias: any = null;
  loading = true;
  mascotaSeleccionada: any = null;
  error = '';
  seccionActiva: string = 'puntosFuertes'; // Para tabs en el modal

  ngOnInit() {
    console.log('🔄 Inicializando componente de resultados...');
    
    const datos = this.compartirDatos.getDatosRecomendacion();
    
    if (datos && datos.resultados) {
      console.log('✅ Datos obtenidos del servicio:', datos);
      this.resultados = datos.resultados;
      this.preferencias = datos.preferencias;
      this.error = '';
    } else {
      console.log('❌ No hay datos disponibles en el servicio');
      this.error = 'No se encontraron datos de recomendación. Por favor, completa el formulario primero.';
    }
    
    this.loading = false;
  }

  getColorPorCompatibilidad(porcentaje: number): string {
    if (porcentaje >= 90) return '#085979';
    if (porcentaje >= 80) return '#F3505A'; 
    if (porcentaje >= 70) return '#64BABE';
    if (porcentaje >= 60) return '#DA251C';
    return '#666666';
  }

  getBadgeColor(porcentaje: number): string {
    if (porcentaje >= 90) return 'badge-premium';
    if (porcentaje >= 80) return 'badge-excelente';
    if (porcentaje >= 70) return 'badge-bueno';
    if (porcentaje >= 60) return 'badge-regular';
    return 'badge-bajo';
  }

  seleccionarMascota(mascota: any) {
    this.mascotaSeleccionada = mascota;
    this.seccionActiva = 'puntosFuertes'; 
  }

  cambiarSeccion(seccion: string) {
    this.seccionActiva = seccion;
  }

  volverAFormulario() {
    this.router.navigate(['/adopcion-ciegas']);
  }

  explorarMasMascotas() {
    this.router.navigate(['/peluditos']);
  }

  recargarDatos() {
    this.loading = true;
    setTimeout(() => {
      const datos = this.compartirDatos.getDatosRecomendacion();
      if (datos) {
        this.resultados = datos.resultados;
        this.preferencias = datos.preferencias;
        this.error = '';
      }
      this.loading = false;
    }, 500);
  }
}