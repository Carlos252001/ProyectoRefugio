import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { FormularioAdopcionService } from '../../services/formulario-adopcion.service';

@Component({
  selector: 'app-gestion-formularios',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './gestion-formularios.component.html',
  styleUrls: ['./gestion-formularios.component.css']
})
export class GestionFormulariosComponent implements OnInit {
  private formularioService = inject(FormularioAdopcionService);
  private router = inject(Router);

  formularios: any[] = [];
  estadisticas: any = null;
  paginacion: any = null;
  loading = false;
  
  filtros: any = {
    pagina: 1,
    limite: 10,
    orden: 'fifo'
  };
  
  busquedaMascota: string = '';

  ngOnInit(): void {
    this.cargarEstadisticas();
    this.cargarFormularios();
  }

  cargarEstadisticas(): void {
    this.formularioService.obtenerEstadisticas().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.estadisticas = response.estadisticas;
        }
      },
      error: (error) => {
        console.error('Error:', error);
      }
    });
  }

  cargarFormularios(): void {
    this.loading = true;
    this.formularioService.obtenerFormularios(this.filtros).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.formularios = response.formularios;
          this.paginacion = response.paginacion;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
      }
    });
  }

  aplicarFiltros(): void {
    this.filtros.pagina = 1;
    this.cargarFormularios();
  }

  filtrarPorMascota(): void {
  // Si está vacío, recargamos todos los formularios
  if (!this.busquedaMascota || this.busquedaMascota.trim() === '') {
    this.cargarFormularios();
    return;
  }
  
  console.log('🔍 Buscando:', this.busquedaMascota);
  
  // Filtro local en los formularios ya cargados
  const busqueda = this.busquedaMascota.toLowerCase().trim();
  
  // Filtrar los formularios por nombre de mascota
  const formulariosOriginales = [...this.formularios]; // Guardar copia
  
  const formulariosFiltrados = formulariosOriginales.filter(formulario => {
    const nombreMascota = formulario.mascotaId?.nombre?.toLowerCase() || '';
    return nombreMascota.includes(busqueda);
  });
  
  console.log(`✅ Encontrados: ${formulariosFiltrados.length} resultados`);
  this.formularios = formulariosFiltrados;
}

  limpiarFiltros(): void {
    this.filtros = { pagina: 1, limite: 10, orden: 'fifo' };
    this.busquedaMascota = '';
    this.cargarFormularios();
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= (this.paginacion?.paginas || 1)) {
      this.filtros.pagina = pagina;
      this.cargarFormularios();
    }
  }

  obtenerRangoPaginas(): number[] {
    if (!this.paginacion) return [1];
    const total = this.paginacion.paginas;
    const actual = this.filtros.pagina;
    const paginas = [];
    
    let inicio = Math.max(1, actual - 1);
    let fin = Math.min(total, actual + 1);
    
    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }
    return paginas;
  }

  verDetalles(formularioId: string): void {
    this.router.navigate(['/admin/detalle-formularios', formularioId]);
  }

  eliminarFormulario(formulario: any): void {
    const nombre = `${formulario.datosPersonales.nombres} ${formulario.datosPersonales.apellidos}`;
    if (confirm(`¿Eliminar solicitud de ${nombre}?`)) {
      this.formularioService.eliminarFormulario(formulario._id).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.cargarEstadisticas();
            this.cargarFormularios();
          }
        },
        error: (error) => {
          alert('Error al eliminar');
        }
      });
    }
  }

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

  puedeEliminar(estado: string): boolean {
    return estado === 'Pendiente' || estado === 'En Revision';
  }
}