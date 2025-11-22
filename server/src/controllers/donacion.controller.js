const donacionesCtrl = {};
const Donacion = require('../models/donacion');
const Mascota = require('../models/mascota');
const User = require('../models/user'); // Solo para validar que el admin existe

// GET - Obtener todas las donaciones
donacionesCtrl.getDonaciones = async (req, res) => {
    try {
        const donaciones = await Donacion.find().sort({ fecha_donacion: -1 });
        res.json(donaciones);
    } catch (error) {
        console.error('Error en getDonaciones:', error);
        res.status(500).json({ error: 'Error al obtener las donaciones' });
    }
};

// GET - Obtener una donación por ID
donacionesCtrl.getDonacion = async (req, res) => {
    try {
        const donacionEncontrada = await Donacion.findById(req.params.id);
        if (!donacionEncontrada) {
            return res.status(404).json({ error: 'Donación no encontrada' });
        }
        res.json(donacionEncontrada);
    } catch (error) {
        console.error('Error en getDonacion:', error);
        res.status(500).json({ error: 'Error al obtener la donación' });
    }
};

// POST - Crear nueva donación/apadrinamiento
donacionesCtrl.createDonacion = async (req, res) => {
    try {
        const {
            nombre,
            apellido,
            telefono,
            monto,
            metodo_pago,
            numero_operacion,
            tipo,
            destino,
            fecha_donacion,
            administrador_registro
        } = req.body;

        const errores = [];

        // Validar que el administrador existe
        const adminExiste = await User.findOne({ username: administrador_registro });
        if (!adminExiste) {
            errores.push('El usuario administrador no existe');
        }

        // Validaciones específicas para apadrinamiento
        if (tipo === 'apadrinamiento') {
            const mascotaExiste = await Mascota.findOne({ 
                nombre: destino,
                estado: { $in: ['Disponible', 'En proceso', 'En tratamiento', 'En cuarentena'] }
            });
            
            if (!mascotaExiste) {
                errores.push('La mascota no existe o no está disponible para apadrinamiento');
            }
        } else if (tipo === 'donacion') {
            if (destino.toLowerCase() !== 'refugio') {
                errores.push('Para donaciones el destino debe ser "refugio"');
            }
        }

        // Validar fecha no futura
        if (fecha_donacion && new Date(fecha_donacion) > new Date()) {
            errores.push('La fecha de donación no puede ser futura');
        }

        // Validar monto positivo
        if (monto <= 0) {
            errores.push('El monto debe ser mayor a 0');
        }

        if (errores.length > 0) {
            return res.status(400).json({ errores });
        }

        // CALCULAR FECHA DE RECORDATORIO (SOLO PARA APADRINAMIENTO)
         let fecha_recordatorio = null;
        if (tipo === 'apadrinamiento') {
            const fechaDonacion = fecha_donacion ? new Date(fecha_donacion) : new Date();
            fecha_recordatorio = new Date(fechaDonacion);
            fecha_recordatorio.setMonth(fecha_recordatorio.getMonth() + 1);
        }

        const nuevaDonacion = new Donacion({
            nombre,
            apellido,
            telefono: telefono || '',
            monto,
            metodo_pago,
            numero_operacion: numero_operacion || '',
            tipo,
            destino: tipo === 'donacion' ? 'refugio' : destino,
            fecha_donacion: fecha_donacion || new Date(),
            administrador_registro,
            fecha_recordatorio: fecha_recordatorio, 
            recordatorio_enviado: false
            
        });

        await nuevaDonacion.save();
        
        res.status(201).json({ 
            message: tipo === 'donacion' ? 'Donación registrada correctamente' : 'Apadrinamiento registrado correctamente',
            donacion: nuevaDonacion 
        });
        
    } catch (error) {
        console.error('Error en createDonacion:', error);
        
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ errores });
        }
        
        if (error.code === 11000) {
            return res.status(400).json({ error: 'El número de operación ya existe' });
        }
        
        res.status(500).json({ error: 'Error interno del servidor al registrar la donación' });
    }
};

// PUT - Actualizar donación
donacionesCtrl.editDonacion = async (req, res) => {
    try {
        const { monto, fecha_donacion, tipo, destino, administrador_registro } = req.body;
        const errores = [];

        // Validar que el administrador existe si se está actualizando
        if (administrador_registro) {
            const adminExiste = await User.findOne({ username: administrador_registro });
            if (!adminExiste) {
                errores.push('El usuario administrador no existe');
            }
        }

        // Validar monto positivo
        if (monto && monto <= 0) {
            errores.push('El monto debe ser mayor a 0');
        }

        // Validar fecha no futura
        if (fecha_donacion && new Date(fecha_donacion) > new Date()) {
            errores.push('La fecha de donación no puede ser futura');
        }

        // Validaciones específicas si se cambia el tipo o destino
        if (tipo === 'apadrinamiento' && destino) {
            const mascotaExiste = await Mascota.findOne({ 
                nombre: destino,
                estado: { $in: ['Disponible', 'En proceso'] }
            });
            
            if (!mascotaExiste) {
                errores.push('La mascota no existe o no está disponible para apadrinamiento');
            }
        } else if (tipo === 'donacion' && destino && destino.toLowerCase() !== 'refugio') {
            errores.push('Para donaciones el destino debe ser "refugio"');
        }

        if (errores.length > 0) {
            return res.status(400).json({ errores });
        }

        const donacionActualizada = await Donacion.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );

        if (!donacionActualizada) {
            return res.status(404).json({ error: 'Donación no encontrada' });
        }

        res.json({ 
            message: 'Donación actualizada con éxito',
            donacion: donacionActualizada 
        });

    } catch (error) {
        console.error('Error en editDonacion:', error);
        
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ errores });
        }
        
        if (error.code === 11000) {
            return res.status(400).json({ error: 'El número de operación ya existe' });
        }
        
        res.status(500).json({ error: 'Error al actualizar la donación' });
    }
};

// DELETE - Eliminar donación
donacionesCtrl.deleteDonacion = async (req, res) => {
    try {
        const donacionEliminada = await Donacion.findByIdAndDelete(req.params.id);
        
        if (!donacionEliminada) {
            return res.status(404).json({ error: 'Donación no encontrada' });
        }
        
        res.json({ 
            message: 'Donación eliminada del registro',
            donacion: donacionEliminada 
        });
        
    } catch (error) {
        console.error('Error en deleteDonacion:', error);
        res.status(500).json({ error: 'Error al eliminar la donación' });
    }
};

// GET - Verificar recordatorios de apadrinamiento
donacionesCtrl.verificarRecordatorios = async (req, res) => {
     try {
        const hoy = new Date();
        
        // Buscar SOLO por fecha_recordatorio
        const recordatoriosPendientes = await Donacion.find({
            tipo: 'apadrinamiento',
            recordatorio_enviado: false,
            fecha_recordatorio: { $lte: hoy } // BUSCAR SOLO EN ESTE CAMPO
        });

        const recordatorios = [];

        for (const apadrinamiento of recordatoriosPendientes) {
            recordatorios.push({
                donacion_id: apadrinamiento._id,
                padrino: `${apadrinamiento.nombre} ${apadrinamiento.apellido}`,
                telefono: apadrinamiento.telefono,
                mascota: apadrinamiento.destino,
                monto: apadrinamiento.monto,
                fecha_apadrinamiento: apadrinamiento.fecha_donacion,
                fecha_recordatorio: apadrinamiento.fecha_recordatorio,
                mensaje: `Recordatorio: Ya pasó 1 mes desde el apadrinamiento de ${apadrinamiento.destino}`
            });

            // MARCAR COMO ENVIADO (SOLO UNA VEZ)
            await Donacion.findByIdAndUpdate(apadrinamiento._id, {
                recordatorio_enviado: true
            });
        }

        res.json({
            message: recordatorios.length > 0 ? 
                `Se encontraron ${recordatorios.length} recordatorios pendientes` : 
                'No hay recordatorios pendientes',
            recordatorios: recordatorios
        });

    } catch (error) {
        console.error('Error en verificarRecordatorios:', error);
        res.status(500).json({ error: 'Error al verificar recordatorios' });
    }
};

// GET - Obtener estadísticas de donaciones
donacionesCtrl.getEstadisticas = async (req, res) => {
    try {
        const totalDonaciones = await Donacion.aggregate([
            {
                $group: {
                    _id: null,
                    totalRecaudado: { $sum: "$monto" },
                    totalDonaciones: { $sum: 1 },
                    promedioDonacion: { $avg: "$monto" }
                }
            }
        ]);

        const donacionesPorTipo = await Donacion.aggregate([
            {
                $group: {
                    _id: "$tipo",
                    total: { $sum: "$monto" },
                    cantidad: { $sum: 1 }
                }
            }
        ]);

        const donacionesPorMetodo = await Donacion.aggregate([
            {
                $group: {
                    _id: "$metodo_pago",
                    total: { $sum: "$monto" },
                    cantidad: { $sum: 1 }
                }
            }
        ]);

        res.json({
            totales: totalDonaciones[0] || { totalRecaudado: 0, totalDonaciones: 0, promedioDonacion: 0 },
            porTipo: donacionesPorTipo,
            porMetodo: donacionesPorMetodo
        });

    } catch (error) {
        console.error('Error en getEstadisticas:', error);
        res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
};

module.exports = donacionesCtrl;