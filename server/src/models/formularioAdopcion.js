// models/formularioAdopcion.js
const { Schema, model } = require("mongoose");

const formularioAdopcionSchema = new Schema({
    mascotaId: {
        type: Schema.Types.ObjectId,
        ref: 'mascota',
        required: [true, 'El ID de la mascota es obligatorio']
    },

    // ====================
    // DATOS DEL SOLICITANTE
    // ====================
    datosPersonales: {
        nombres: {
            type: String,
            required: [true, 'Los nombres son obligatorios'],
            trim: true,
            minlength: [2, 'Los nombres deben tener al menos 2 caracteres'],
            maxlength: [50, 'Los nombres no pueden exceder 50 caracteres']
        },
        apellidos: {
            type: String,
            required: [true, 'Los apellidos son obligatorios'],
            trim: true,
            minlength: [2, 'Los apellidos deben tener al menos 2 caracteres'],
            maxlength: [50, 'Los apellidos no pueden exceder 50 caracteres']
        },
        tipoDocumento: {
            type: String,
            required: [true, 'El tipo de documento es obligatorio'],
            enum: {
                values: ['DNI', 'Carnet Extranjería', 'Pasaporte'],
                message: 'El tipo de documento debe ser: DNI, Carnet Extranjería o Pasaporte'
            }
        },
        numeroDocumento: {
            type: String,
            required: [true, 'El número de documento es obligatorio'],
            trim: true,
            match: [/^[0-9A-Za-z]{8,12}$/, 'Número de documento no válido']
        },
        email: {
            type: String,
            required: [true, 'El email es obligatorio'],
            trim: true,
            lowercase: true,
            match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email no válido']
        },
        telefono: {
            type: String,
            required: [true, 'El teléfono es obligatorio'],
            trim: true,
            match: [/^[0-9+\-\s()]{9,15}$/, 'Número de teléfono no válido']
        },
        direccion: {
            type: String,
            required: [true, 'La dirección es obligatoria'],
            trim: true,
            minlength: [10, 'La dirección debe tener al menos 10 caracteres'],
            maxlength: [200, 'La dirección no puede exceder 200 caracteres']
        },
        distrito: {
            type: String,
            required: [true, 'El distrito es obligatorio'],
            trim: true
        },
        ciudad: {
            type: String,
            required: [true, 'La ciudad es obligatoria'],
            trim: true,
            default: 'Lima'
        }
    },

    // ====================
    // INFORMACIÓN DEL HOGAR (COMPATIBILIDAD)
    // ====================
    informacionHogar: {
        tipoVivienda: {
            type: String,
            required: [true, 'El tipo de vivienda es obligatorio'],
            enum: {
                values: ['Casa', 'Apartamento', 'Finca', 'Otro'],
                message: 'El tipo de vivienda debe ser: Casa, Apartamento, Finca u Otro'
            }
        },
        tipoTenencia: {
            type: String,
            required: [true, 'El tipo de tenencia es obligatorio'],
            enum: {
                values: ['Propia', 'Alquilada', 'Familiar', 'Otro'],
                message: 'El tipo de tenencia debe ser: Propia, Alquilada, Familiar u Otro'
            }
        },
        tiempoEnVivienda: {
            type: String,
            required: [true, 'El tiempo en la vivienda es obligatorio'],
            enum: {
                values: ['Menos de 1 año', '1-3 años', '3-5 años', 'Más de 5 años'],
                message: 'El tiempo debe ser: Menos de 1 año, 1-3 años, 3-5 años o Más de 5 años'
            }
        },
        espacioExterior: {
            type: Boolean,
            required: [true, 'Debe indicar si tiene espacio exterior']
        },
        tamanoPreferido: {
            type: String,
            required: [true, 'El tamaño preferido es obligatorio'],
            enum: {
                values: ['Pequeño', 'Mediano', 'Grande', 'Cualquiera'],
                message: 'El tamaño debe ser: Pequeño, Mediano, Grande o Cualquiera'
            }
        }
    },

    // ====================
    // ESTILO DE VIDA (COMPATIBILIDAD)
    // ====================
    estiloVida: {
        nivelActividad: {
            type: String,
            required: [true, 'El nivel de actividad es obligatorio'],
            enum: {
                values: ['Alta', 'Media', 'Baja'],
                message: 'El nivel de actividad debe ser: Alta, Media o Baja'
            }
        },
        horasEnCasa: {
            type: String,
            required: [true, 'Las horas en casa son obligatorias'],
            enum: {
                values: ['Muchas', 'Algunas', 'Pocas'],
                message: 'Las horas en casa deben ser: Muchas, Algunas o Pocas'
            }
        },
        experienciaMascotas: {
            type: String,
            required: [true, 'La experiencia con mascotas es obligatoria'],
            enum: {
                values: ['Alta', 'Media', 'Baja', 'Ninguna'],
                message: 'La experiencia debe ser: Alta, Media, Baja o Ninguna'
            }
        },
        tieneNinos: {
            type: Boolean,
            required: [true, 'Debe indicar si tiene niños']
        },
        tieneOtrasMascotas: {
            type: Boolean,
            required: [true, 'Debe indicar si tiene otras mascotas']
        }
    },

    // ====================
    // MOTIVACIÓN Y COMPROMISO
    // ====================
    motivacion: {
        motivoAdopcion: {
            type: String,
            required: [true, 'El motivo de adopción es obligatorio'],
            trim: true,
            minlength: [20, 'El motivo debe tener al menos 20 caracteres'],
            maxlength: [500, 'El motivo no puede exceder 500 caracteres']
        },
        planesCuidado: {
            type: String,
            required: [true, 'Los planes de cuidado son obligatorios'],
            trim: true,
            minlength: [20, 'Los planes de cuidado deben tener al menos 20 caracteres'],
            maxlength: [500, 'Los planes de cuidado no pueden exceder 500 caracteres']
        },
        gastosVeterinarios: {
            type: Boolean,
            required: [true, 'Debe confirmar que puede cubrir gastos veterinarios']
        },
        compromisoTiempo: {
            type: Boolean,
            required: [true, 'Debe confirmar su compromiso de tiempo']
        }
    },

    // ====================
    // PROTECCIÓN DE DATOS (LEY PERUANA)
    // ====================
    consentimientos: {
        privacidad: {
            type: Boolean,
            required: [true, 'El consentimiento de privacidad es obligatorio'],
            validate: {
                validator: function(value) {
                    return value === true;
                },
                message: 'Debe aceptar la política de privacidad'
            }
        },
        comunicaciones: {
            type: Boolean,
            default: false
        },
        fechaConsentimiento: {
            type: Date,
            default: Date.now
        }
    },

    // ====================
    // ESTADO Y SEGUIMIENTO (AJUSTADO AL FLUJO)
    // ====================
    estado: {
        type: String,
        enum: {
            values: ['Pendiente', 'En Revision', 'Aprobado', 'Rechazado', 'En Proceso', 'Adoptado'],
            message: 'Estado no válido'
        },
        default: 'Pendiente'
    },

    // ====================
    // CAMPOS DE GESTIÓN ADMINISTRATIVA
    // ====================
    fechaRechazo: Date,
    fechaAdopcion: Date,
    fechaEliminacionAuto: Date, // Para eliminación automática después de 1 mes en rechazados

    // Observaciones del administrador
    observaciones: String,
    motivoRechazo: String,

    // ====================
    // DATOS DE COMPATIBILIDAD (CALCULADOS)
    // ====================
    compatibilidad: {
        puntaje: { type: Number, min: 0, max: 100 },
        perfilMatch: String,
        fechaCalculo: Date
    }

}, {
    timestamps: true,
    versionKey: false
});

// Índices para mejor performance
formularioAdopcionSchema.index({ mascotaId: 1, estado: 1 });
formularioAdopcionSchema.index({ estado: 1 });
formularioAdopcionSchema.index({ 'datosPersonales.email': 1 });
formularioAdopcionSchema.index({ createdAt: 1 });
formularioAdopcionSchema.index({ fechaEliminacionAuto: 1 }); // Para limpieza automática

// Middleware para establecer fecha de eliminación automática cuando se rechaza
formularioAdopcionSchema.pre('save', function(next) {
    if (this.isModified('estado') && this.estado === 'Rechazado') {
        this.fechaRechazo = new Date();
        const fechaEliminacion = new Date();
        fechaEliminacion.setMonth(fechaEliminacion.getMonth() + 1); // 1 mes después
        this.fechaEliminacionAuto = fechaEliminacion;
    }
    
    if (this.isModified('estado') && this.estado === 'Adoptado') {
        this.fechaAdopcion = new Date();
    }
    
    next();
});

const mongoosePaginate = require('mongoose-paginate-v2');
formularioAdopcionSchema.plugin(mongoosePaginate);

module.exports = model("FormularioAdopcion", formularioAdopcionSchema);