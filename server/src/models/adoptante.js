// models/adoptante.js
const { Schema, model } = require("mongoose");

const adoptanteSchema = new Schema({
    datosPersonales: {
        nombres: {
            type: String,
            required: true,
            trim: true
        },
        apellidos: {
            type: String,
            required: true,
            trim: true
        },
        tipoDocumento: {
            type: String,
            required: true,
            enum: ['DNI', 'Carnet Extranjería', 'Pasaporte']
        },
        numeroDocumento: {
            type: String,
            required: true,
            trim: true,
            unique: true // Para evitar duplicados
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        telefono: {
            type: String,
            required: true,
            trim: true
        },
        direccion: {
            type: String,
            required: true,
            trim: true
        },
        distrito: {
            type: String,
            required: true,
            trim: true
        },
        ciudad: {
            type: String,
            required: true,
            trim: true,
            default: 'Lima'
        }
    },

    // ====================
    // INFORMACIÓN DEL HOGAR (PERMANENTE)
    // ====================
    informacionHogar: {
        tipoVivienda: {
            type: String,
            required: true,
            enum: ['Casa', 'Apartamento', 'Finca', 'Otro']
        },
        tipoTenencia: {
            type: String,
            required: true,
            enum: ['Propia', 'Alquilada', 'Familiar', 'Otro']
        },
        espacioExterior: {
            type: Boolean,
            required: true
        }
    },

    // ====================
    // HISTORIAL DE ADOPCIONES
    // ====================
    mascotasAdoptadas: [{
        mascotaId: {
            type: Schema.Types.ObjectId,
            ref: 'mascota',
            required: true
        },
        formularioOrigen: {
            type: Schema.Types.ObjectId,
            ref: 'FormularioAdopcion',
            required: true
        },
        fechaAdopcion: {
            type: Date,
            required: true,
            default: Date.now
        },
        contratoFirmado: {
            type: Boolean,
            default: false
        },
        estadoAdopcion: {
            type: String,
            enum: ['Activa', 'Finalizada', 'Reingresada'],
            default: 'Activa'
        },
        observaciones: String
    }],

    // ====================
    // SEGUIMIENTO Y ESTADÍSTICAS
    // ====================
    seguimiento: {
        ultimoContacto: Date,
        totalAdopciones: {
            type: Number,
            default: 0
        },
        adopcionesActivas: {
            type: Number,
            default: 0
        },
        evaluacion: {
            type: String,
            enum: ['Excelente', 'Buena', 'Regular', 'Mala'],
            default: 'Buena'
        }
    },

    // ====================
    // ESTADO Y METADATOS
    // ====================
    estado: {
        type: String,
        enum: ['Activo', 'Inactivo', 'Suspendido'],
        default: 'Activo'
    },

    // Para filtros y búsquedas
    tags: [String], // Ej: ["experimentado", "familia", "casa-grande"]

    // ====================
    // CONSENTIMIENTOS (LEGALES)
    // ====================
    consentimientos: {
        politicasAceptadas: {
            type: String, // Versión de políticas aceptadas
            required: true
        },
        fechaConsentimiento: {
            type: Date,
            default: Date.now
        }
    }

}, {
    timestamps: true,
    versionKey: false
});

// Índices para mejor performance
//adoptanteSchema.index({ 'datosPersonales.numeroDocumento': 1 }, { unique: true });
adoptanteSchema.index({ 'datosPersonales.email': 1 });
adoptanteSchema.index({ estado: 1 });
adoptanteSchema.index({ 'mascotasAdoptadas.estadoAdopcion': 1 });
adoptanteSchema.index({ tags: 1 });

// Método para agregar una nueva adopción
adoptanteSchema.methods.agregarAdopcion = function(mascotaId, formularioId, observaciones = '') {
    this.mascotasAdoptadas.push({
        mascotaId: mascotaId,
        formularioOrigen: formularioId,
        fechaAdopcion: new Date(),
        observaciones: observaciones
    });
    
    this.seguimiento.totalAdopciones += 1;
    this.seguimiento.adopcionesActivas += 1;
    this.seguimiento.ultimoContacto = new Date();
    
    return this.save();
};

// Método para marcar adopción como finalizada/reingresada
adoptanteSchema.methods.cambiarEstadoAdopcion = function(mascotaId, nuevoEstado, observaciones = '') {
    const adopcion = this.mascotasAdoptadas.find(adop => 
        adop.mascotaId.toString() === mascotaId.toString()
    );
    
    if (adopcion) {
        adopcion.estadoAdopcion = nuevoEstado;
        adopcion.observaciones = observaciones;
        
        if (nuevoEstado === 'Finalizada' || nuevoEstado === 'Reingresada') {
            this.seguimiento.adopcionesActivas = Math.max(0, this.seguimiento.adopcionesActivas - 1);
        }
        
        return this.save();
    }
    
    throw new Error('Adopción no encontrada');
};

// Método estático para buscar por documento
adoptanteSchema.statics.buscarPorDocumento = function(numeroDocumento) {
    return this.findOne({ 'datosPersonales.numeroDocumento': numeroDocumento });
};

module.exports = model("Adoptante", adoptanteSchema);