import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CompartirDatosService {
  private datosRecomendacion: any = null;

  // Guardar datos de recomendación
  setDatosRecomendacion(resultados: any, preferencias: any) {
    this.datosRecomendacion = {
      resultados: resultados,
      preferencias: preferencias,
      timestamp: new Date().getTime()
    };
    console.log('Datos guardados en servicio:', this.datosRecomendacion);
  }

  // Obtener datos de recomendación
  getDatosRecomendacion() {
    return this.datosRecomendacion;
  }

  // Verificar si hay datos disponibles
  hasDatosRecomendacion(): boolean {
    return this.datosRecomendacion !== null;
  }

  // Limpiar datos (opcional)
  clearDatosRecomendacion() {
    this.datosRecomendacion = null;
  }
}