import { Component, OnInit } from '@angular/core';
import { registroMascotaService } from '../../services/registroMascota.service';
import { CommonModule } from '@angular/common';
import { mascota } from '../../models/mascotaModel';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-mascotas-apadrinar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './mostrar-mascotas-apadrinar.html',
  styleUrls: ['./mostrar-mascotas-apadrinar.css']
})
export class MostrarMascotasApadrinarComponent implements OnInit {

  mascotas: mascota[] = [];

  constructor(private registroMascotaService: registroMascotaService) {}

  ngOnInit(): void {
    this.cargarMascotasApadrinar();
  }

  cargarMascotasApadrinar(): void {
    this.registroMascotaService.getMascotas().subscribe({
      next: (data) => {
        //Filtrar mascotas para apadrinar con verificación de estado
        this.mascotas = data.filter(m => 
          m.estado && ( 
            m.estado === 'Disponible' || 
            m.estado === 'En proceso' || 
            m.estado === 'En cuarentena' || 
            m.estado === 'En tratamiento'
          )
        );
        
        console.log(`✅ Mascotas para apadrinar: ${this.mascotas.length}`);
        console.log('Estados encontrados:', [...new Set(data.map(m => m.estado))]);
      },
      error: (error) => {
        console.error('Error al cargar mascotas para apadrinar:', error);
      }
    });
  }

  // ✅ Método seguro que maneja estados undefined
  getEstadoColor(estado: string | undefined): string {
    if (!estado) return '#343434'; // Color por defecto si estado es undefined
    
    const colores: {[key: string]: string} = {
      'Disponible': '#64BABE',
      'En proceso': '#085979',
      'En cuarentena': '#F3505A',
      'En tratamiento': '#085979'
    };
    return colores[estado] || '#343434';
  }

  // ✅ Método seguro que maneja estados undefined
  getNecesidadesTexto(estado: string | undefined): string {
    if (!estado) return 'Tu apoyo marca la diferencia en la vida de este peludito.';
    
    const necesidades: {[key: string]: string} = {
      'Disponible': 'Este peludito necesita tu apoyo para mantenerse saludable mientras espera su hogar definitivo.',
      'En proceso': 'Este peludito necesita tu apoyo para mantenerse saludable mientras espera su hogar definitivo.',
      'En cuarentena': 'Requiere cuidados especiales y medicamentos. Tu apoyo salva vidas.',
      'En tratamiento': 'Necesita tratamientos médicos continuos. Sé parte de su sanación.'
    };
    return necesidades[estado] || 'Tu apoyo marca la diferencia en la vida de este peludito.';
  }
}