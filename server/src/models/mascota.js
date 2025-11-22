const {Schema, model} = require("mongoose");

const mascotaSchema = new Schema({
    // INFORMACIÓN BÁSICA (Obligatorios)
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
        maxlength: [50, 'El nombre no puede exceder 50 caracteres'],
        unique: true,
        trim: true
    },
    edad: {
        type: Number,
        required: [true, 'La edad es obligatoria'],
        min: [0, 'La edad no puede ser negativa'],
        validate: {
            validator: function(edad) {
                // Permite decimales para representar meses
                return edad >= 0 && Number.isFinite(edad);
            },
            message: 'La edad debe ser un número válido. Use decimales para meses: 0.5 = 6 meses, 1.8 = 1 año 8 meses'
        }
    },
    tamano: {
        type: String,
        required: [true, 'El tamaño es obligatorio'],
        enum: {
            values: ['Pequeño', 'Mediano', 'Grande'],
            message: 'El tamaño debe ser: Pequeño, Mediano o Grande'
        }
    },
    sexo: {
        type: String,
        required: [true, 'El sexo es obligatorio'],
        enum: {
            values: ['Macho', 'Hembra'],
            message: 'El sexo debe ser: Macho o Hembra'
        }
    },
    
    // INFORMACIÓN ADICIONAL (Opcionales con validaciones)
    raza: {
        type: String,
        maxlength: [50, 'La raza no puede exceder 50 caracteres'],
        trim: true,
        default: ''
    },
    historia: {
        type: String,
        maxlength: [1000, 'La historia no puede exceder 1000 caracteres'],
        trim: true,
        default: ''
    },
    
    estado: {
        type: String,
        enum: {
            values: ['Disponible', 'Adoptado', 'En proceso', 'En cuarentena', 'En tratamiento'],
            message: 'El estado debe ser: Disponible, Adoptado, En proceso, En cuarentena o En tratamiento'
        },
        default: 'Disponible'
    },
    fecha_ingreso: {
        type: Date,
        validate: {
            validator: function(fecha) {
                return fecha <= new Date();
            },
            message: 'La fecha de ingreso no puede ser futura'
        },
        default: Date.now
    },
    
    energia: {
        type: String,
        enum: {
            values: ['Alta', 'Media', 'Baja'],
            message: 'La energía debe ser: Alta, Media o Baja'
        },
        default:"Media"
    },
    vacunado: {
        type: Boolean,
        default:false
    },

    soc_ninos: {
        type: Boolean,
        default:false
    },
    
    soc_animales: {
        type: Boolean,
        default:false
    },
    
    // IMAGEN (Opcional con validación)
    imagenURL: {
        type: String,
        validate: {
            validator: function(url) {
                if (!url) return true; // Opcional
                const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
                return urlRegex.test(url);
            },
            message: 'La URL de la imagen no es válida'
        },
        default: ''
    }
    
}, {
    timestamps: true,
    versionKey: false
});

module.exports = model("mascota", mascotaSchema);