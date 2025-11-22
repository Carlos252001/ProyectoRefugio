const { Schema, model } = require("mongoose");

const preferenciasSchema = new Schema({
    // ESTILO DE VIDA 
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
    espacioDisponible: {
        type: String,
        required: [true, 'El espacio disponible es obligatorio'],
        enum: {
            values: ['Pequeño', 'Mediano', 'Grande'],
            message: 'El espacio disponible debe ser: Pequeño, Mediano o Grande'
        }
    },
    
    // ENTORNO FAMILIAR
    tieneNinos: {
        type: Boolean,
        required: [true, 'Debe indicar si tiene niños']
    },
    tieneOtrasMascotas: {
        type: Boolean,
        required: [true, 'Debe indicar si tiene otras mascotas']
    },
    
    // EXPERIENCIA
    experienciaMascotas: {
        type: String,
        required: [true, 'La experiencia con mascotas es obligatoria'],
        enum: {
            values: ['Alta', 'Media', 'Baja', 'Ninguna'],
            message: 'La experiencia debe ser: Alta, Media, Baja o Ninguna'
        }
    },
    
    // PREFERENCIAS (Opcionales - para afinar recomendaciones)
    tamanoPreferido: {
        type: String,
        required: [true, 'El tamaño preferido es obligatoria'],
        enum: ['Pequeño', 'Mediano', 'Grande', 'Cualquiera'],
        default: 'Cualquiera'
    },
    energiaPreferida: {
        type: String,
        required: [true, 'La energía preferida es obligatoria'],
        enum: ['Alta', 'Media', 'Baja', 'Cualquiera'],
        default: 'Cualquiera'
    },
    edadPreferida: {
        type: String,
        required: [true, 'La edad preferida es obligatoria'],
        enum: ['Cachorro', 'Joven', 'Adulto', 'Mayor', 'Cualquiera'],
        default: 'Cualquiera'
    },
    sexoPreferido: {
        type: String,
        required: [true, 'El sexo preferido es obligatoria'],
        enum: ['Macho', 'Hembra', 'Cualquiera'],
        default: 'Cualquiera'
    },
    tipoVivienda: {
        type: String,
        required: [true, 'El tipo de vivienda es obligatoria'],
        enum: ['Casa', 'Apartamento', 'Finca', 'Otro'],
        required: true
    }

}, {
    timestamps: true,
    versionKey: false
});

module.exports = model("preferencias", preferenciasSchema);