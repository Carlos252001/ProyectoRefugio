import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RecomendacionService {
  private apiUrl = 'http://localhost:4000/api/preferencias';

  constructor(private http: HttpClient) { }

  generarRecomendaciones(preferencias: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/recomendar`, preferencias);
  }

  getPreferenciasById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }
}