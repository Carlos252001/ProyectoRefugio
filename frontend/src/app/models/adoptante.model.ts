// models/adoptante.model.ts
export interface Adoptante {
  _id?: string;
  
  // DATOS PERSONALES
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
  
  // INFORMACIÓN DEL HOGAR
  informacionHogar: {
    tipoVivienda: TipoVivienda;
    tipoTenencia: TipoTenencia;
    espacioExterior: boolean;
  };
  
  // HISTORIAL DE ADOPCIONES
  mascotasAdoptadas: Adopcion[];
  
  // SEGUIMIENTO
  seguimiento: {
    ultimoContacto?: string;
    totalAdopciones: number;
    adopcionesActivas: number;
    evaluacion: EvaluacionAdoptante;
  };
  
  // ESTADO Y METADATOS
  estado: EstadoAdoptante;
  tags: string[];
  
  // CONSENTIMIENTOS
  consentimientos: {
    politicasAceptadas: string;
    fechaConsentimiento: string;
  };
  
  createdAt?: string;
  updatedAt?: string;
}

// SUB-INTERFACES
export interface Adopcion {
  mascotaId: string;
  formularioOrigen: string;
  fechaAdopcion: string;
  contratoFirmado: boolean;
  estadoAdopcion: EstadoAdopcion;
  observaciones?: string;
}

// ENUMS ADICIONALES
export enum EstadoAdoptante {
  Activo = 'Activo',
  Inactivo = 'Inactivo',
  Suspendido = 'Suspendido'
}

export enum EstadoAdopcion {
  Activa = 'Activa',
  Finalizada = 'Finalizada',
  Reingresada = 'Reingresada'
}

export enum EvaluacionAdoptante {
  Excelente = 'Excelente',
  Buena = 'Buena',
  Regular = 'Regular',
  Mala = 'Mala'
}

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