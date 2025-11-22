const mascotasCtrl = {};
const mascota = require('../models/mascota');



// GET - Obtener todas las mascotas
mascotasCtrl.getMascotas = async(req, res) => {
    try {
        const mascotas = await mascota.find();
        res.json(mascotas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener las mascotas' });
    }
};


// GET - Obtener una mascota por ID
mascotasCtrl.getMascota = async (req, res) => {
    try {
        const mascotaEncontrada = await mascota.findById(req.params.id); // ✅ "mascota" minúscula
        if (!mascotaEncontrada) {
            return res.status(404).json({ error: 'Mascota no encontrada' });
        }
        res.json(mascotaEncontrada);
    } catch (error) {
        console.error('Error en getMascota:', error);
        res.status(500).json({ error: 'Error al obtener la mascota' });
    }
};

// POST - Crear nueva mascota
mascotasCtrl.createMascota = async (req, res) => {
    try {
        const {
            nombre,
            edad,
            tamano,
            sexo,
            raza,
            historia,
            estado,
            fecha_ingreso,
            energia,
            vacunado,
            soc_ninos,
            soc_animales,
            imagenURL
        } = req.body;

        // Validaciones adicionales en el controller
        const errores = [];

        // Validar fecha no futura
        if (new Date(fecha_ingreso) > new Date()) {
            errores.push('La fecha de ingreso no puede ser futura');
        }

        // Validar edad no negativa (mejor UX)
        if (edad < 0) {
            errores.push('La edad no puede ser negativa');
        }

        // Validar URL de imagen si se proporciona
        if (imagenURL && !imagenURL.startsWith('http')) {
            errores.push('La imagen debe tener una URL válida');
        }

        if (errores.length > 0) {
            return res.status(400).json({ errores });
        }

        const nuevaMascota = new mascota({
            nombre,
            edad,
            tamano,
            sexo,
            raza: raza || '', 
            historia: historia || '',
            estado: estado || 'Disponible',
            fecha_ingreso: fecha_ingreso || new Date(), // Valor por defecto
            energia,
            vacunado,
            soc_ninos,
            soc_animales,
            imagenURL: imagenURL || '' // Valor por defecto
        });

        await nuevaMascota.save();
        
        res.status(201).json({ 
            message: 'Mascota registrada correctamente',
            mascota: nuevaMascota 
        });
        
    } catch (error) {
        console.error('Error en createMascota:', error);
        
        // Manejar errores de validación de Mongoose
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ errores });
        }
        
        // Manejar errores de duplicados u otros
        if (error.code === 11000) {
            return res.status(400).json({ error: 'La mascota ya existe' });
        }
        
        res.status(500).json({ error: 'Error interno del servidor al registrar la mascota' });
    }
};

// PUT - Actualizar mascota
mascotasCtrl.editMascota = async (req, res) => {
    try {
        const { edad, fecha_ingreso, imagenURL } = req.body;

        if (edad && edad < 0) {
            return res.status(400).json({ error: 'La edad no puede ser negativa' });
        }

        if (fecha_ingreso && new Date(fecha_ingreso) > new Date()) {
            return res.status(400).json({ error: 'La fecha de ingreso no puede ser futura' });
        }

        if (imagenURL && !imagenURL.startsWith('http')) {
            return res.status(400).json({ error: 'La imagen debe tener una URL válida' });
        }

        const mascotaActualizada = await mascota.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );

        if (!mascotaActualizada) {
            return res.status(404).json({ error: 'Mascota no encontrada' });
        }

        res.json({ 
            message: 'Mascota actualizada con éxito',
            mascota: mascotaActualizada 
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ errores });
        }
        res.status(500).json({ error: 'Error al actualizar la mascota' });
    }
};

// DELETE - Eliminar mascota
mascotasCtrl.deleteMascota = async (req, res) => {
    try {
        const mascotaEliminada = await mascota.findByIdAndDelete(req.params.id);
        
        if (!mascotaEliminada) {
            return res.status(404).json({ error: 'Mascota no encontrada' });
        }
        
        res.json({ 
            message: 'Mascota eliminada del registro',
            mascota: mascotaEliminada 
        });
        
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar la mascota' });
    }
};

module.exports = mascotasCtrl;