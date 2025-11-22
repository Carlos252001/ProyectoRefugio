// models/formulario-adopcion.model.ts

// 🎯 ESTADOS ACTUALIZADOS - Coinciden exactamente con el backend
export enum EstadoFormulario {
  Pendiente = 'Pendiente',
  EnRevision = 'En Revision',      // ❌ CORREGIDO: Sin tilde
  Aprobado = 'Aprobado',
  Rechazado = 'Rechazado', 
  EnProceso = 'En Proceso',        // ❌ CORREGIDO: Con espacio
  Adoptado = 'Adoptado'
}

export interface FormularioAdopcion {
  _id?: string;
  mascotaId: string;

  datosPersonales: {
    nombres: string;
    apellidos: string;
    tipoDocumento: TipoDocumento;
    numeroDocumento: string;
    email: string;
    telefono: string;
    direccion: string;
    distrito: string;
    ciudad: string;
  };

  informacionHogar: {
    tipoVivienda: TipoVivienda;
    tipoTenencia: TipoTenencia;
    tiempoEnVivienda: TiempoVivienda;
    espacioExterior: boolean;
    tamanoPreferido: TamanoPreferido;
  };

  estiloVida: {
    nivelActividad: NivelActividad;
    horasEnCasa: HorasEnCasa;
    experienciaMascotas: ExperienciaMascotas;
    tieneNinos: boolean;
    tieneOtrasMascotas: boolean;
  };

  motivacion: {
    motivoAdopcion: string;
    planesCuidado: string;
    gastosVeterinarios: boolean;
    compromisoTiempo: boolean;
  };

  consentimientos: {
    privacidad: boolean;
    comunicaciones: boolean;
    fechaConsentimiento?: string;
  };

  estado?: EstadoFormulario;
  
  // 🎯 CAMPOS ACTUALIZADOS - Según modelo backend
  fechaRechazo?: string;           // ✅ NUEVO: Fecha cuando se rechaza
  fechaAdopcion?: string;          // ✅ NUEVO: Fecha cuando se adopta
  fechaEliminacionAuto?: string;   // ✅ NUEVO: Para eliminación automática
  
  // 🎯 SIMPLIFICADO: detallesProceso ahora es opcional y más simple
  observaciones?: string;          // ✅ NUEVO: Observaciones del admin
  motivoRechazo?: string;          // ✅ NUEVO: Motivo específico de rechazo

  compatibilidad?: {
    puntaje: number;
    perfilMatch: string;           // ✅ MANTENIDO
    fechaCalculo?: string;         // ✅ OPCIONAL ahora
  };

  createdAt?: string;
  updatedAt?: string;
}

// 🎯 ENUMS MANTENIDOS (están correctos)
export enum TipoDocumento {
  DNI = 'DNI',
  CarnetExtranjeria = 'Carnet Extranjería',
  Pasaporte = 'Pasaporte'
}

export enum TipoVivienda {
  Casa = 'Casa',
  Apartamento = 'Apartamento', 
  Finca = 'Finca',
  Otro = 'Otro'
}

export enum TipoTenencia {
  Propia = 'Propia',
  Alquilada = 'Alquilada',
  Familiar = 'Familiar', 
  Otro = 'Otro'
}

export enum TiempoVivienda {
  Menos1Anio = 'Menos de 1 año',
  UnoATresAnios = '1-3 años',
  TresACincoAnios = '3-5 años',
  MasDeCincoAnios = 'Más de 5 años'
}

export enum TamanoPreferido {
  Pequeno = 'Pequeño',
  Mediano = 'Mediano',
  Grande = 'Grande',
  Cualquiera = 'Cualquiera'
}

export enum NivelActividad {
  Alta = 'Alta',
  Media = 'Media', 
  Baja = 'Baja'
}

export enum HorasEnCasa {
  Muchas = 'Muchas',
  Algunas = 'Algunas',
  Pocas = 'Pocas'
}

export enum ExperienciaMascotas {
  Alta = 'Alta',
  Media = 'Media',
  Baja = 'Baja',
  Ninguna = 'Ninguna'
}

// 🎯 INTERFACES DE RESPUESTA ACTUALIZADAS
export interface FormularioResponse {
  success: boolean;
  message: string;
  formulario: FormularioAdopcion;
  compatibilidad?: {
    puntaje: number;
    perfil: {
      tipo: string;
      icono: string; 
      nivel: string;
    };
  };
}

export interface FormulariosPaginados {
  success: boolean;
  formularios: FormularioAdopcion[];
  paginacion: {
    total: number;
    limite: number;
    pagina: number;
    paginas: number;
  };
  filtros: {
    mascotaId?: string;
    estado?: string;
    orden?: string;
  };
}

// 🎯 NUEVA INTERFAZ PARA ESTADÍSTICAS (endpoint nuevo)
export interface EstadisticasFormularios {
  success: boolean;
  estadisticas: {
    total: number;
    pendientes: number;
    enRevision: number;
    aprobados: number; 
    enProceso: number;
    adoptados: number;
    rechazados: number;
    fechaActualizacion: string;
  };
}

// 🎯 INTERFACES PARA PETICIONES ESPECÍFICAS
export interface RechazarRequest {
  motivoRechazo: string;  // ✅ REQUERIDO para rechazar
}

export interface AprobarRequest {
  observaciones?: string; // ✅ OPCIONAL para aprobar
}

// 🎯 WhatsApp mantiene igual
export interface DatosWhatsApp {
  telefono: string;
  mensaje: string;
  mensajeCodificado: string;
  nombre: string;
  mascota: string;
}

export interface WhatsAppResponse {
  success: boolean;
  datosContacto: DatosWhatsApp;
}

// 🎯 Filtros mantiene igual
export interface FiltrosFormularios {
  mascotaId?: string;
  estado?: string;
  orden?: 'fifo' | 'compatibilidad';
  pagina?: number;
  limite?: number;
}

// 🎯 Error mantiene igual
export interface ErrorResponse {
  success: false;
  error: string;
  detalles?: string[];
}

export type ApiResponse<T> = T | ErrorResponse;