import { Component, OnInit } from '@angular/core';
import { registroMascotaService } from '../../services/registroMascota.service';
import { CommonModule } from '@angular/common'; 
import { mascota } from '../../models/mascotaModel';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-peluditos',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './mostrarMascotasAdopcion.html',
  styleUrl: './mostrarMascotasAdopcion.css'
})
export class mostrarMascotasAdopcion implements OnInit {

  mascotas: mascota[] = [];

  constructor(private registroMascotaService: registroMascotaService) {}

  ngOnInit(): void {
    this.cargarMascotasDisponibles();
  }

  cargarMascotasDisponibles(): void {
    this.registroMascotaService.getMascotas().subscribe({
      next: (data) => {
        // ✅ CORRECTO: Filtrar solo mascotas Disponibles o En proceso
        this.mascotas = data.filter(m => 
          m.estado === 'Disponible' || m.estado === 'En proceso'
        );
        
        console.log(`✅ Mascotas filtradas: ${this.mascotas.length}`);
        console.log('Estados encontrados:', [...new Set(data.map(m => m.estado))]);
      },
      error: (error) => {
        console.error('Error al cargar mascotas:', error);
      }
    });
  }
}