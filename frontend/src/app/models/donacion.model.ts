export interface Donacion {
  // DATOS DEL DONANTE/PADRINO
  nombre: string;
  apellido: string;
  telefono?: string;
  
  // INFORMACIÓN DE LA TRANSACCIÓN
  monto: number;
  metodo_pago: string;
  numero_operacion?: string;
  
  // TIPO Y DESTINO
  tipo: string;
  destino: string;
  
  // INFORMACIÓN DE REGISTRO
  fecha_donacion: string; // ISO string
  administrador_registro: string;
  
  // PARA CONTROL DE RECORDATORIOS
  recordatorio_enviado?: boolean;
  fecha_recordatorio?: string; // ISO string
  
  // CAMPOS AUTOMÁTICOS
  _id?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Enums para mejor tipado
export enum MetodoPago {
  PayPal = 'PayPal',
  Yape = 'Yape', 
  Plin = 'Plin',
  BCP = 'BCP',
  BBVA = 'BBVA',
  Otro = 'Otro'
}

export enum TipoDonacion {
  Donacion = 'donacion',
  Apadrinamiento = 'apadrinamiento'
}

// Interface para los recordatorios
export interface Recordatorio {
  donacion_id: string;
  padrino: string;
  telefono?: string;
  mascota: string;
  monto: number;
  fecha_apadrinamiento: string;
  fecha_recordatorio: string;
  mensaje: string;
}

// Interface para estadísticas
export interface EstadisticasDonaciones {
  totales: {
    totalRecaudado: number;
    totalDonaciones: number;
    promedioDonacion: number;
  };
  porTipo: Array<{
    _id: string;
    total: number;
    cantidad: number;
  }>;
  porMetodo: Array<{
    _id: string;
    total: number;
    cantidad: number;
  }>;
}