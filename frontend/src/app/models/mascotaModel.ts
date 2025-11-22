
export interface mascota {
  //CAMPOS OBLIGATORIOS 
  nombre: string;
  edad: number;           // Acepta decimales: 0.5 = 6 meses
  tamano: string;         // 'Pequeño' | 'Mediano' | 'Grande'
  sexo: string;           // 'Macho' | 'Hembra'
  
  //CAMPOS OPCIONALES 
  raza?: string;
  historia?: string;
  estado?: string;        // 'Disponible' | 'Adoptado' | 'Pendiente de Adopción' | ...
  fecha_ingreso?: string; // ISO string o Date
  energia?: string;       // 'Alta' | 'Media' | 'Baja'
  vacunado?: boolean;
  soc_ninos?: boolean;
  soc_animales?: boolean;
  imagenURL?: string;
  
  //CAMPOS AUTOMÁTICOS
  _id?: string;
  createdAt?: string;
  updatedAt?: string;
}

//Enums para mejor tipado
export enum Tamano {
  Pequeno = 'Pequeño',
  Mediano = 'Mediano', 
  Grande = 'Grande'
}

export enum Sexo {
  Macho = 'Macho',
  Hembra = 'Hembra'
}

export enum Estado {
  Disponible = 'Disponible',
  Adoptado = 'Adoptado',
  EnProceso = 'En proceso',
  Cuarentena = 'En cuarentena',
  Tratamiento = 'En tratamiento'
}

export enum Energia {
  Alta = 'Alta',
  Media = 'Media',
  Baja = 'Baja'
}