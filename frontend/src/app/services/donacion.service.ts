import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Donacion, Recordatorio, EstadisticasDonaciones } from '../models/donacion.model';

@Injectable({
  providedIn: 'root',
})
export class DonacionService {
  URL_API = 'http://localhost:4000/api/donaciones';
  
  // selectedDonacion con valores por defecto
  selectedDonacion: Donacion = {
    nombre: "",
    apellido: "",
    telefono: "",
    monto: 0,
    metodo_pago: "",
    numero_operacion: "",
    tipo: "donacion",
    destino: "refugio",
    fecha_donacion: new Date().toISOString().split('T')[0], // Fecha actual en formato YYYY-MM-DD
    administrador_registro: "admin1",
    recordatorio_enviado: false,
    fecha_recordatorio: ""
  };

  donaciones: Donacion[] = [];

  constructor(private http: HttpClient) {}

  // GET - Obtener todas las donaciones
  getDonaciones(): Observable<Donacion[]> {
    return this.http.get<Donacion[]>(this.URL_API);
  }

  // POST - Crear nueva donación
  createDonacion(donacion: Donacion): Observable<any> {
    return this.http.post(this.URL_API, donacion);
  }

  // PUT - Actualizar donación
  updateDonacion(id: string, donacion: Partial<Donacion>): Observable<any> {
    return this.http.put(`${this.URL_API}/${id}`, donacion);
  }

  // DELETE - Eliminar donación
  deleteDonacion(id: string): Observable<any> {
    return this.http.delete(`${this.URL_API}/${id}`);
  }

  // GET - Obtener donación por ID
  getDonacionPorId(id: string): Observable<Donacion> {
    return this.http.get<Donacion>(`${this.URL_API}/${id}`);
  }

  // GET - Verificar recordatorios
  getRecordatorios(): Observable<{message: string, recordatorios: Recordatorio[]}> {
    return this.http.get<{message: string, recordatorios: Recordatorio[]}>(`${this.URL_API}/recordatorios`);
  }

  // GET - Obtener estadísticas
  getEstadisticas(): Observable<EstadisticasDonaciones> {
    return this.http.get<EstadisticasDonaciones>(`${this.URL_API}/estadisticas`);
  }
}