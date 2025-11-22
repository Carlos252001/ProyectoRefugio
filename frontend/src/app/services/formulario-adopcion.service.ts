// services/formulario-adopcion.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// ✅ IMPORTAR todos los modelos actualizados
import { 
  FormularioAdopcion, 
  EstadoFormulario,
  FormularioResponse,
  FormulariosPaginados,
  EstadisticasFormularios,
  WhatsAppResponse,
  FiltrosFormularios,
  RechazarRequest,
  AprobarRequest
} from '../models/formulario-adopcion.model';

@Injectable({
  providedIn: 'root'
})
export class FormularioAdopcionService {
  // ✅ URL CORRECTA - Coincide con el backend probado
  private apiUrl = 'http://localhost:4000/api/formulariosAdopcion';

  constructor(private http: HttpClient) { }

  // =============================================
  // 🎯 MÉTODOS PARA SOLICITANTES (CREACIÓN)
  // =============================================

  /**
   * 🎯 Crear nuevo formulario de adopción
   * Usado por: Componente de formulario para solicitantes
   */
  crearFormulario(formulario: FormularioAdopcion): Observable<FormularioResponse> {
    return this.http.post<FormularioResponse>(this.apiUrl, formulario);
  }

  // =============================================
  // 🎯 MÉTODOS PARA ADMINISTRADORES (GESTIÓN)
  // =============================================

  /**
   * 🎯 Obtener todos los formularios con filtros
   * Usado por: Lista de formularios del admin
   */
  obtenerFormularios(filtros?: FiltrosFormularios): Observable<FormulariosPaginados> {
    let params = new HttpParams();
    
    if (filtros) {
      if (filtros.mascotaId) params = params.set('mascotaId', filtros.mascotaId);
      if (filtros.estado) params = params.set('estado', filtros.estado);
      if (filtros.orden) params = params.set('orden', filtros.orden);
      if (filtros.pagina) params = params.set('pagina', filtros.pagina.toString());
      if (filtros.limite) params = params.set('limite', filtros.limite.toString());
    }

    return this.http.get<FormulariosPaginados>(this.apiUrl, { params });
  }

  /**
   * 🎯 Obtener formulario por ID (cambia Pendiente → En Revision automáticamente)
   * Usado por: Vista de detalles del formulario
   */
  obtenerFormularioPorId(id: string): Observable<{ success: boolean; formulario: FormularioAdopcion }> {
    return this.http.get<{ success: boolean; formulario: FormularioAdopcion }>(`${this.apiUrl}/${id}`);
  }

  /**
   * 🎯 Obtener estadísticas para dashboard
   * Usado por: Panel de control del admin
   */
  obtenerEstadisticas(): Observable<EstadisticasFormularios> {
    return this.http.get<EstadisticasFormularios>(`${this.apiUrl}/estadisticas`);
  }

  // =============================================
  // 🎯 ACCIONES DE GESTIÓN (FLUJO DE ESTADOS)
  // =============================================

  /**
   * 🎯 Aprobar formulario (En Revision → Aprobado)
   */
  aprobarFormulario(formularioId: string, observaciones?: string): Observable<FormularioResponse> {
    const data: AprobarRequest = observaciones ? { observaciones } : {};
    return this.http.post<FormularioResponse>(`${this.apiUrl}/${formularioId}/aprobar`, data);
  }

  /**
   * 🎯 Rechazar formulario (cualquier estado → Rechazado)
   */
  rechazarFormulario(formularioId: string, motivoRechazo: string): Observable<FormularioResponse> {
    const data: RechazarRequest = { motivoRechazo };
    return this.http.post<FormularioResponse>(`${this.apiUrl}/${formularioId}/rechazar`, data);
  }

  /**
   * 🎯 Contactar por WhatsApp (Aprobado → En Proceso)
   */
  contactarWhatsApp(formularioId: string): Observable<FormularioResponse> {
    return this.http.post<FormularioResponse>(`${this.apiUrl}/${formularioId}/contactar`, {});
  }

  /**
   * 🎯 Finalizar adopción (En Proceso → Adoptado)
   */
  finalizarAdopcion(formularioId: string): Observable<FormularioResponse> {
    return this.http.post<FormularioResponse>(`${this.apiUrl}/${formularioId}/finalizar`, {});
  }

  /**
   * 🎯 Eliminar formulario permanentemente
   */
  eliminarFormulario(formularioId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${formularioId}`);
  }

  // =============================================
  // 🎯 MÉTODOS DE WHATSAPP
  // =============================================

  /**
   * 🎯 Obtener datos para contacto por WhatsApp
   */
  obtenerDatosWhatsApp(formularioId: string): Observable<WhatsAppResponse> {
    return this.http.get<WhatsAppResponse>(`${this.apiUrl}/${formularioId}/whatsapp`);
  }

  /**
   * 🎯 Abrir WhatsApp con mensaje predeterminado
   */
  abrirWhatsApp(datos: any): void {
    const url = `https://wa.me/${datos.telefono}?text=${datos.mensajeCodificado}`;
    window.open(url, '_blank');
  }

  // =============================================
  // 🎯 MÉTODOS COMPUESTOS (OPERACIONES MÚLTIPLES)
  // =============================================

  /**
   * 🎯 Contactar y abrir WhatsApp en una sola operación
   * Usado por: Botón "Contactar por WhatsApp" que cambia estado + abre chat
   */
  contactarYEnviarWhatsApp(formularioId: string): Observable<void> {
    return new Observable(observer => {
      // 1. Cambiar estado a En Proceso
      this.contactarWhatsApp(formularioId).subscribe({
        next: () => {
          // 2. Obtener datos de WhatsApp
          this.obtenerDatosWhatsApp(formularioId).subscribe({
            next: (whatsappResponse) => {
              // 3. Abrir WhatsApp
              this.abrirWhatsApp(whatsappResponse.datosContacto);
              observer.next();
              observer.complete();
            },
            error: (error) => observer.error(error)
          });
        },
        error: (error) => observer.error(error)
      });
    });
  }

  // =============================================
  // 🎯 MÉTODOS DE VALIDACIÓN Y UTILIDAD
  // =============================================

  /**
   * 🎯 Verificar si se puede realizar una acción según el estado actual
   */
  puedeAprobar(estadoActual: EstadoFormulario): boolean {
    return estadoActual === EstadoFormulario.EnRevision;
  }

  puedeRechazar(estadoActual: EstadoFormulario): boolean {
    return [
      EstadoFormulario.Pendiente,
      EstadoFormulario.EnRevision, 
      EstadoFormulario.Aprobado,
      EstadoFormulario.EnProceso
    ].includes(estadoActual);
  }

  puedeContactar(estadoActual: EstadoFormulario): boolean {
    return estadoActual === EstadoFormulario.Aprobado;
  }

  puedeFinalizar(estadoActual: EstadoFormulario): boolean {
    return estadoActual === EstadoFormulario.EnProceso;
  }

  puedeEliminar(estadoActual: EstadoFormulario): boolean {
    return [
      EstadoFormulario.Pendiente,
      EstadoFormulario.EnRevision
    ].includes(estadoActual);
  }

  /**
   * 🎯 Obtener acciones disponibles según estado actual
   */
  obtenerAccionesDisponibles(estadoActual: EstadoFormulario): string[] {
    const acciones: string[] = [];

    if (this.puedeAprobar(estadoActual)) acciones.push('aprobar');
    if (this.puedeRechazar(estadoActual)) acciones.push('rechazar');
    if (this.puedeContactar(estadoActual)) acciones.push('contactar');
    if (this.puedeFinalizar(estadoActual)) acciones.push('finalizar');
    if (this.puedeEliminar(estadoActual)) acciones.push('eliminar');

    return acciones;
  }

  /**
   * 🎯 Obtener texto descriptivo para cada estado
   */
  obtenerDescripcionEstado(estado: EstadoFormulario): string {
    const descripciones = {
      [EstadoFormulario.Pendiente]: 'Esperando revisión inicial',
      [EstadoFormulario.EnRevision]: 'En proceso de evaluación',
      [EstadoFormulario.Aprobado]: 'Aprobado para contacto',
      [EstadoFormulario.EnProceso]: 'En contacto con solicitante', 
      [EstadoFormulario.Adoptado]: 'Adopción completada',
      [EstadoFormulario.Rechazado]: 'Formulario rechazado'
    };
    return descripciones[estado] || estado;
  }

  /**
   * 🎯 Obtener clase CSS para badge de estado
   */
  obtenerClaseEstado(estado: EstadoFormulario): string {
    const clases = {
      [EstadoFormulario.Pendiente]: 'badge bg-secondary',
      [EstadoFormulario.EnRevision]: 'badge bg-warning text-dark',
      [EstadoFormulario.Aprobado]: 'badge bg-success',
      [EstadoFormulario.EnProceso]: 'badge bg-info',
      [EstadoFormulario.Adoptado]: 'badge bg-primary',
      [EstadoFormulario.Rechazado]: 'badge bg-danger'
    };
    return clases[estado] || 'badge bg-secondary';
  }
}