import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { mascota } from '../models/mascotaModel';

@Injectable({
  providedIn: 'root',
})
export class registroMascotaService {
  URL_API = 'http://localhost:4000/api/mascotas';
  
  //selectedMascota 
  selectedMascota: mascota = {
    nombre: "",
    edad: 0,
    tamano: "",
    sexo: "",
    // Campos opcionales con valores por defecto
    raza: "",
    historia: "",
    estado: "Disponible",
    fecha_ingreso: new Date().toISOString().split('T')[0], // Fecha actual en formato YYYY-MM-DD
    energia: "Media",
    vacunado: false,
    soc_ninos: false,
    soc_animales: false,
    imagenURL: ""
  };

  mascotas: mascota[] = [];

  constructor(private http: HttpClient) {}

  //GET - Obtener todas las mascotas
  getMascotas(): Observable<mascota[]> {
    return this.http.get<mascota[]>(this.URL_API);
  }

  //POST - Crear nueva mascota
  createMascota(mascota: mascota): Observable<any> {
    return this.http.post(this.URL_API, mascota);
  }

  //PUT - Actualizar mascota (usa Parcial para actualizaciones parciales)
  updateMascota(id: string, mascota: Partial<mascota>): Observable<any> {
    return this.http.put(`${this.URL_API}/${id}`, mascota);
  }

  //DELETE - Eliminar mascota
  deleteMascota(id: string): Observable<any> {
    return this.http.delete(`${this.URL_API}/${id}`);
  }

  //GET - Obtener mascota por ID
  getMascotaPorId(id: string): Observable<mascota> {
    return this.http.get<mascota>(`${this.URL_API}/${id}`);
  }
}