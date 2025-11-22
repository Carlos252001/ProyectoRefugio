const {Schema, model} = require("mongoose");

const donacionSchema = new Schema({
    // DATOS DEL DONANTE/PADRINO (Obligatorios)
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
        maxlength: [50, 'El nombre no puede exceder 50 caracteres'],
        trim: true
    },
    apellido: {
        type: String,
        required: [true, 'El apellido es obligatorio'],
        minlength: [2, 'El apellido debe tener al menos 2 caracteres'],
        maxlength: [50, 'El apellido no puede exceder 50 caracteres'],
        trim: true
    },
    telefono: {
        type: String,
        required: [true, 'El teléfono es obligatorio'],
        validate: {
            validator: function(telefono) {
                // Valida que sea un número de teléfono válido (puede contener +, -, espacios)
                const telefonoRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/;
                return telefonoRegex.test(telefono);
            },
            message: 'El formato del teléfono no es válido'
        },
        trim: true
    },
    
    // INFORMACIÓN DE LA TRANSACCIÓN (Obligatorios)
    monto: {
        type: Number,
        required: [true, 'El monto es obligatorio'],
        min: [1, 'El monto debe ser mayor a 0'],
        validate: {
            validator: function(monto) {
                return monto > 0 && Number.isFinite(monto);
            },
            message: 'El monto debe ser un número válido mayor a 0'
        }
    },
    metodo_pago: {
        type: String,
        required: [true, 'El método de pago es obligatorio'],
        enum: {
            values: ['PayPal', 'Yape', 'Plin', 'BCP', 'BBVA', 'Otro'],
            message: 'El método de pago debe ser: PayPal, Yape, Plin, BCP, BBVA u Otro'
        }
    },
    numero_operacion: {
        type: String,
        required: [true, 'El número de operación es obligatorio'],
        unique: true,
        trim: true,
        minlength: [3, 'El número de operación debe tener al menos 3 caracteres'],
        maxlength: [50, 'El número de operación no puede exceder 50 caracteres']
    },
    
    // TIPO Y DESTINO (Obligatorios con validaciones)
    tipo: {
        type: String,
        required: [true, 'El tipo es obligatorio'],
        enum: {
            values: ['donacion', 'apadrinamiento'],
            message: 'El tipo debe ser: donacion o apadrinamiento'
        }
    },
    destino: {
        type: String,
        required: [true, 'El destino es obligatorio'],
        validate: {
            validator: function(destino) {
                // Para donación simple, el destino debe ser "refugio"
                if (this.tipo === 'donacion') {
                    return destino.toLowerCase() === 'refugio';
                }
                // Para apadrinamiento, el destino será validado en el controller
                return true;
            },
            message: 'Para donaciones el destino debe ser "refugio"'
        },
        trim: true
    },
    
    // INFORMACIÓN DE REGISTRO (Obligatorios)
    fecha_donacion: {
        type: Date,
        required: [true, 'La fecha de donación es obligatoria'],
        validate: {
            validator: function(fecha) {
                return fecha <= new Date();
            },
            message: 'La fecha de donación no puede ser futura'
        },
        default: Date.now
    },
    administrador_registro: {
        type: String,
        required: [true, 'El usuario administrador es obligatorio'],
        trim: true
        // La existencia del usuario se validará en el controller
    },
    

    // SOLO PARA CONTROL DE RECORDATORIO ÚNICO
    recordatorio_enviado: {
        type: Boolean,
        default: false
    },
    fecha_recordatorio: {
        type: Date,
        default: null
    }
    
}, {
    timestamps: true,
    versionKey: false
});

// Índices para mejor performance
donacionSchema.index({ tipo: 1, destino: 1 });
donacionSchema.index({ fecha_donacion: -1 });
donacionSchema.index({ numero_operacion: 1 }, { unique: true });
donacionSchema.index({ administrador_registro: 1 });

module.exports = model("donacion", donacionSchema);