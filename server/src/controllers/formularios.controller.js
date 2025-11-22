// controllers/formularios.controller.js
const formulariosCtrl = {};
const FormularioAdopcion = require('../models/formularioAdopcion');
const Mascota = require('../models/mascota');
const Adoptante = require('../models/adoptante');
const mongoose = require('mongoose');

// =============================================
// SISTEMA DE COMPATIBILIDAD (MANTENER)
// =============================================

class SistemaCompatibilidad {
    constructor() {
        this.pesos = {
            estiloVida: 40,
            entornoFamiliar: 30,
            experiencia: 20,
            preferencias: 10
        };
    }

    calcularCompatibilidad(usuario, mascota) {
        let puntajeTotal = 0;
        puntajeTotal += this.calcularEstiloVida(usuario, mascota);
        puntajeTotal += this.calcularEntornoFamiliar(usuario, mascota);
        puntajeTotal += this.calcularExperiencia(usuario, mascota);
        puntajeTotal += this.calcularPreferencias(usuario, mascota);
        return Math.min(100, Math.round(puntajeTotal));
    }

    calcularEstiloVida(usuario, mascota) {
        let puntaje = 0;
        const combinacionEnergia = `${usuario.estiloVida.nivelActividad}-${mascota.energia}`;
        const scoresEnergia = {
            'Alta-Alta': 15, 'Alta-Media': 12, 'Alta-Baja': 5,
            'Media-Alta': 10, 'Media-Media': 15, 'Media-Baja': 12,
            'Baja-Alta': 3, 'Baja-Media': 8, 'Baja-Baja': 15
        };
        puntaje += scoresEnergia[combinacionEnergia] || 8;

        const combinacionTamano = `${usuario.informacionHogar.tamanoPreferido}-${mascota.tamano}`;
        const scoresTamano = {
            'Pequeño-Pequeño': 15, 'Mediano-Mediano': 15, 'Grande-Grande': 15,
            'Pequeño-Mediano': 10, 'Mediano-Pequeño': 12, 'Mediano-Grande': 8,
            'Grande-Mediano': 12, 'Cualquiera-Pequeño': 12, 'Cualquiera-Mediano': 12,
            'Cualquiera-Grande': 12
        };
        puntaje += scoresTamano[combinacionTamano] || 8;

        const combinacionHoras = `${usuario.estiloVida.horasEnCasa}-${mascota.energia}`;
        const scoresHoras = {
            'Muchas-Alta': 10, 'Muchas-Media': 10, 'Muchas-Baja': 8,
            'Algunas-Alta': 8, 'Algunas-Media': 10, 'Algunas-Baja': 10,
            'Pocas-Alta': 5, 'Pocas-Media': 8, 'Pocas-Baja': 10
        };
        puntaje += scoresHoras[combinacionHoras] || 7;

        return puntaje;
    }

    calcularEntornoFamiliar(usuario, mascota) {
        let puntaje = 0;

        if (usuario.estiloVida.tieneNinos && mascota.soc_ninos) {
            puntaje += 15;
        } else if (!usuario.estiloVida.tieneNinos && !mascota.soc_ninos) {
            puntaje += 15;
        } else if (!usuario.estiloVida.tieneNinos && mascota.soc_ninos) {
            puntaje += 12;
        } else {
            puntaje += 3;
        }

        if (usuario.estiloVida.tieneOtrasMascotas && mascota.soc_animales) {
            puntaje += 15;
        } else if (!usuario.estiloVida.tieneOtrasMascotas && !mascota.soc_animales) {
            puntaje += 15;
        } else if (!usuario.estiloVida.tieneOtrasMascotas && mascota.soc_animales) {
            puntaje += 12;
        } else {
            puntaje += 3;
        }

        return puntaje;
    }

    calcularExperiencia(usuario, mascota) {
        const dificultad = this.calcularDificultadMascota(mascota);
        const experiencia = usuario.estiloVida.experienciaMascotas;

        const scores = {
            'Alta-Alta': 20, 'Alta-Media': 18, 'Alta-Baja': 15,
            'Media-Alta': 12, 'Media-Media': 20, 'Media-Baja': 18,
            'Baja-Alta': 5, 'Baja-Media': 12, 'Baja-Baja': 20,
            'Ninguna-Alta': 3, 'Ninguna-Media': 8, 'Ninguna-Baja': 15
        };

        return scores[`${experiencia}-${dificultad}`] || 10;
    }

    calcularDificultadMascota(mascota) {
        let puntos = 0;
        if (mascota.energia === 'Alta') puntos++;
        if (mascota.tamano === 'Grande') puntos++;
        if (mascota.edad < 1) puntos++;
        if (!mascota.vacunado) puntos++;

        if (puntos >= 3) return 'Alta';
        if (puntos >= 2) return 'Media';
        return 'Baja';
    }

    calcularPreferencias(usuario, mascota) {
        let puntaje = 0;

        if (usuario.informacionHogar.tamanoPreferido !== 'Cualquiera' && 
            usuario.informacionHogar.tamanoPreferido === mascota.tamano) {
            puntaje += 3;
        }

        if ((usuario.informacionHogar.tipoVivienda === 'Casa' && mascota.tamano === 'Grande') ||
            (usuario.informacionHogar.tipoVivienda === 'Apartamento' && mascota.tamano === 'Pequeño') ||
            (usuario.informacionHogar.tipoVivienda === 'Finca')) {
            puntaje += 3;
        }

        if (usuario.informacionHogar.espacioExterior && mascota.energia === 'Alta') {
            puntaje += 2;
        }

        if (usuario.motivacion.gastosVeterinarios && usuario.motivacion.compromisoTiempo) {
            puntaje += 2;
        }

        return puntaje;
    }

    generarPerfilCompatibilidad(puntaje) {
        if (puntaje >= 90) return { tipo: "ALMA GEMELA", icono: "💖", nivel: "excelente" };
        if (puntaje >= 80) return { tipo: "COMPAÑERO IDEAL", icono: "🌟", nivel: "muy-alto" };
        if (puntaje >= 70) return { tipo: "BUEN PARTIDO", icono: "✅", nivel: "alto" };
        if (puntaje >= 60) return { tipo: "OPCIÓN SÓLIDA", icono: "👍", nivel: "medio" };
        if (puntaje >= 50) return { tipo: "CONSIDERAR", icono: "🤔", nivel: "bajo" };
        return { tipo: "NO RECOMENDADO", icono: "❌", nivel: "muy-bajo" };
    }
}

// =============================================
// MANEJO DE ERRORES
// =============================================

const handleControllerError = (error, res) => {
    console.error('Error en controlador:', error);
    
    if (error.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            error: 'Error de validación',
            detalles: Object.values(error.errors).map(e => e.message)
        });
    }
    
    if (error.code === 11000) {
        return res.status(400).json({
            success: false,
            error: 'Registro duplicado'
        });
    }
    
    res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
    });
};

// =============================================
// CONTROLADOR PRINCIPAL - FLUJO COMPLETO
// =============================================

/**
 * 🎯 CREAR FORMULARIO DE ADOPCIÓN
 */
formulariosCtrl.createFormulario = async (req, res) => {
    try {
        const formularioData = req.body;

        // 1. Validar que la mascota existe y está disponible
        const mascota = await Mascota.findById(formularioData.mascotaId);
        if (!mascota) {
            return res.status(404).json({
                success: false,
                error: 'Mascota no encontrada'
            });
        }

        if (mascota.estado === 'Adoptado') {
            return res.status(400).json({
                success: false,
                error: 'Esta mascota ya ha sido adoptada'
            });
        }

        // 2. Validar máximo de solicitudes por usuario (3)
        const solicitudesActivas = await FormularioAdopcion.countDocuments({
            'datosPersonales.email': formularioData.datosPersonales.email,
            estado: { $in: ['Pendiente', 'En Revision', 'Aprobado', 'En Proceso'] }
        });

        if (solicitudesActivas >= 3) {
            return res.status(400).json({
                success: false,
                error: 'Ya tienes 3 solicitudes activas. Máximo permitido.'
            });
        }

        // 3. Calcular compatibilidad automática
        const sistemaCompatibilidad = new SistemaCompatibilidad();
        const puntajeCompatibilidad = sistemaCompatibilidad.calcularCompatibilidad(formularioData, mascota);
        const perfilCompatibilidad = sistemaCompatibilidad.generarPerfilCompatibilidad(puntajeCompatibilidad);

        // 4. Crear formulario con compatibilidad
        const nuevoFormulario = new FormularioAdopcion({
            ...formularioData,
            compatibilidad: {
                puntaje: puntajeCompatibilidad,
                perfilMatch: perfilCompatibilidad.tipo,
                fechaCalculo: new Date()
            },
            estado: 'Pendiente'
        });

        await nuevoFormulario.save();

        // 5. Actualizar estado de la mascota si es el primer formulario
        const formulariosMascota = await FormularioAdopcion.countDocuments({
            mascotaId: formularioData.mascotaId,
            estado: { $in: ['Pendiente', 'En Revision', 'Aprobado', 'En Proceso'] }
        });

        if (formulariosMascota === 1 && mascota.estado === 'Disponible') {
            await Mascota.findByIdAndUpdate(formularioData.mascotaId, {
                estado: 'En proceso'
            });
        }

        // 6. Populate para respuesta
        const formularioPopulado = await FormularioAdopcion.findById(nuevoFormulario._id)
            .populate('mascotaId', 'nombre edad tamano energia imagenURL');

        res.status(201).json({
            success: true,
            message: 'Formulario enviado exitosamente',
            formulario: formularioPopulado,
            compatibilidad: {
                puntaje: puntajeCompatibilidad,
                perfil: perfilCompatibilidad
            }
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

/**
 * 🎯 OBTENER TODOS LOS FORMULARIOS (ADMIN)
 */
formulariosCtrl.getFormularios = async (req, res) => {
    try {
        const { 
            mascotaId, 
            estado, 
            orden = 'fifo',
            pagina = 1, 
            limite = 10 
        } = req.query;

        const filtro = {};
        if (mascotaId) filtro.mascotaId = mascotaId;
        if (estado) filtro.estado = estado;

        const opciones = {
            page: parseInt(pagina),
            limit: parseInt(limite),
            populate: {
                path: 'mascotaId',
                select: 'nombre edad tamano energia imagenURL estado'
            },
            sort: { createdAt: -1 }
        };

        if (orden === 'compatibilidad') {
            opciones.sort = { 'compatibilidad.puntaje': -1, createdAt: 1 };
        }

        const formularios = await FormularioAdopcion.paginate(filtro, opciones);

        res.json({
            success: true,
            formularios: formularios.docs,
            paginacion: {
                total: formularios.totalDocs,
                limite: formularios.limit,
                pagina: formularios.page,
                paginas: formularios.totalPages
            },
            filtros: {
                mascotaId,
                estado,
                orden
            }
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

/**
 * 🎯 OBTENER FORMULARIO POR ID - CON CAMBIO AUTOMÁTICO DE ESTADO
 */
formulariosCtrl.getFormularioById = async (req, res) => {
    try {
        const formulario = await FormularioAdopcion.findById(req.params.id)
            .populate('mascotaId');

        if (!formulario) {
            return res.status(404).json({
                success: false,
                error: 'Formulario no encontrado'
            });
        }

        // 🎯 CAMBIO AUTOMÁTICO: Pendiente → En Revision al ver detalles
        if (formulario.estado === 'Pendiente') {
            formulario.estado = 'En Revision';
            await formulario.save();
        }

        res.json({
            success: true,
            formulario: formulario
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

/**
 * 🎯 APROBAR FORMULARIO (En Revision → Aprobado)
 */
formulariosCtrl.aprobarFormulario = async (req, res) => {
    try {
        const { id } = req.params;
        const { observaciones } = req.body;

        const formulario = await FormularioAdopcion.findById(id);
        if (!formulario) {
            return res.status(404).json({
                success: false,
                error: 'Formulario no encontrado'
            });
        }

        // Validar que esté en estado correcto
        if (formulario.estado !== 'En Revision') {
            return res.status(400).json({
                success: false,
                error: `Solo se pueden aprobar formularios en estado "En Revision". Estado actual: ${formulario.estado}`
            });
        }

        // Actualizar estado
        formulario.estado = 'Aprobado';
        if (observaciones) {
            formulario.observaciones = observaciones;
        }
        
        await formulario.save();

        const formularioActualizado = await FormularioAdopcion.findById(id)
            .populate('mascotaId');

        res.json({
            success: true,
            message: 'Formulario aprobado exitosamente',
            formulario: formularioActualizado
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

/**
 * 🎯 RECHAZAR FORMULARIO (Desde cualquier estado → Rechazado)
 */
formulariosCtrl.rechazarFormulario = async (req, res) => {
    try {
        const { id } = req.params;
        const { motivoRechazo } = req.body;

        if (!motivoRechazo) {
            return res.status(400).json({
                success: false,
                error: 'El motivo de rechazo es obligatorio'
            });
        }

        const formulario = await FormularioAdopcion.findById(id);
        if (!formulario) {
            return res.status(404).json({
                success: false,
                error: 'Formulario no encontrado'
            });
        }

        // Validar que no esté ya rechazado o adoptado
        if (formulario.estado === 'Rechazado') {
            return res.status(400).json({
                success: false,
                error: 'Este formulario ya fue rechazado'
            });
        }

        if (formulario.estado === 'Adoptado') {
            return res.status(400).json({
                success: false,
                error: 'No se puede rechazar un formulario ya adoptado'
            });
        }

        // Actualizar estado
        formulario.estado = 'Rechazado';
        formulario.motivoRechazo = motivoRechazo;
        formulario.fechaRechazo = new Date();
        
        await formulario.save();

        // Verificar si la mascota debe volver a disponible
        await formulariosCtrl.verificarMascotaDisponible(formulario.mascotaId);

        const formularioActualizado = await FormularioAdopcion.findById(id)
            .populate('mascotaId');

        res.json({
            success: true,
            message: 'Formulario rechazado exitosamente',
            formulario: formularioActualizado
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

/**
 * 🎯 CONTACTAR POR WHATSAPP (Aprobado → En Proceso)
 */
formulariosCtrl.contactarWhatsApp = async (req, res) => {
    try {
        const { id } = req.params;

        const formulario = await FormularioAdopcion.findById(id);
        if (!formulario) {
            return res.status(404).json({
                success: false,
                error: 'Formulario no encontrado'
            });
        }

        // Validar que esté aprobado
        if (formulario.estado !== 'Aprobado') {
            return res.status(400).json({
                success: false,
                error: `Solo se pueden contactar formularios en estado "Aprobado". Estado actual: ${formulario.estado}`
            });
        }

        // Actualizar estado
        formulario.estado = 'En Proceso';
        await formulario.save();

        const formularioActualizado = await FormularioAdopcion.findById(id)
            .populate('mascotaId');

        res.json({
            success: true,
            message: 'Formulario marcado como En Proceso (contacto iniciado)',
            formulario: formularioActualizado
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

/**
 * 🎯 OBTENER DATOS PARA WHATSAPP
 */
formulariosCtrl.getDatosWhatsApp = async (req, res) => {
    try {
        const { id } = req.params;

        const formulario = await FormularioAdopcion.findById(id)
            .populate('mascotaId', 'nombre');

        if (!formulario) {
            return res.status(404).json({
                success: false,
                error: 'Formulario no encontrado'
            });
        }

        // Verificar que el formulario esté aprobado o en proceso
        if (!['Aprobado', 'En Proceso'].includes(formulario.estado)) {
            return res.status(400).json({
                success: false,
                error: 'Solo formularios aprobados o en proceso pueden ser contactados'
            });
        }

        // Generar mensaje predeterminado
        const mensajeWhatsApp = `¡Hola ${formulario.datosPersonales.nombres}! Soy del Refugio de Mascotas. Tu solicitud de adopción para ${formulario.mascotaId.nombre} ha sido aprobada. ¿Podemos coordinar la entrega?`;

        res.json({
            success: true,
            datosContacto: {
                telefono: formulario.datosPersonales.telefono.replace(/\s+/g, ''),
                mensaje: mensajeWhatsApp,
                mensajeCodificado: encodeURIComponent(mensajeWhatsApp),
                nombre: formulario.datosPersonales.nombres,
                mascota: formulario.mascotaId.nombre
            }
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

/**
 * 🎯 FINALIZAR ADOPCIÓN (En Proceso → Adoptado)
 */
formulariosCtrl.finalizarAdopcion = async (req, res) => {
    try {
        const { id } = req.params;

        const formulario = await FormularioAdopcion.findById(id);
        if (!formulario) {
            return res.status(404).json({
                success: false,
                error: 'Formulario no encontrado'
            });
        }

        // Validar que esté en proceso
        if (formulario.estado !== 'En Proceso') {
            return res.status(400).json({
                success: false,
                error: `Solo se pueden finalizar formularios en estado "En Proceso". Estado actual: ${formulario.estado}`
            });
        }

        // Procesar adopción exitosa
        await formulariosCtrl.procesarAdopcionExitosa(id);

        const formularioActualizado = await FormularioAdopcion.findById(id)
            .populate('mascotaId');

        res.json({
            success: true,
            message: '¡Adopción finalizada exitosamente!',
            formulario: formularioActualizado
        });

    } catch (error) {
        if (error.message.includes('mascota ya ha sido adoptada')) {
            return res.status(400).json({
                success: false,
                error: error.message
            });
        }
        handleControllerError(error, res);
    }
};

/**
 * 🎯 ELIMINAR FORMULARIO
 */
formulariosCtrl.eliminarFormulario = async (req, res) => {
    try {
        const { id } = req.params;

        const formulario = await FormularioAdopcion.findByIdAndDelete(id);
        
        if (!formulario) {
            return res.status(404).json({
                success: false,
                error: 'Formulario no encontrado'
            });
        }

        // Verificar si la mascota debe volver a disponible
        await formulariosCtrl.verificarMascotaDisponible(formulario.mascotaId);

        res.json({
            success: true,
            message: 'Formulario eliminado exitosamente'
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

// =============================================
// MÉTODOS PRIVADOS
// =============================================

/**
 * 🎯 OBTENER ESTADÍSTICAS DE FORMULARIOS
 */
formulariosCtrl.getEstadisticas = async (req, res) => {
    try {
        // Obtener conteos por estado en una sola consulta
        const estadisticasPorEstado = await FormularioAdopcion.aggregate([
            {
                $group: {
                    _id: '$estado',
                    total: { $sum: 1 }
                }
            }
        ]);

        // Convertir el array a objeto para fácil acceso
        const estadisticas = {};
        estadisticasPorEstado.forEach(item => {
            estadisticas[item._id] = item.total;
        });

        // Obtener total general
        const totalFormularios = await FormularioAdopcion.countDocuments();

        // Estadísticas para los cards del dashboard
        const estadisticasDashboard = {
            total: totalFormularios,
            pendientes: estadisticas['Pendiente'] || 0,
            enRevision: estadisticas['En Revision'] || 0,
            aprobados: estadisticas['Aprobado'] || 0,
            enProceso: estadisticas['En Proceso'] || 0,
            adoptados: estadisticas['Adoptado'] || 0,
            rechazados: estadisticas['Rechazado'] || 0,
            fechaActualizacion: new Date()
        };

        res.json({
            success: true,
            estadisticas: estadisticasDashboard
        });

    } catch (error) {
        handleControllerError(error, res);
    }
};

/**
 * 🎯 PROCESAR ADOPCIÓN EXITOSA (SIN TRANSACCIONES PARA DESARROLLO)
 */
formulariosCtrl.procesarAdopcionExitosa = async (formularioId) => {
    try {
        console.log(`🔄 Procesando adopción para formulario: ${formularioId}`);
        
        const formulario = await FormularioAdopcion.findById(formularioId)
            .populate('mascotaId');

        if (!formulario) {
            throw new Error('Formulario no encontrado');
        }

        // Validación adicional del estado
        if (formulario.estado !== 'En Proceso') {
            throw new Error(`El formulario debe estar en estado "En Proceso". Estado actual: ${formulario.estado}`);
        }

        // 1. Verificar que la mascota no esté ya adoptada
        if (formulario.mascotaId.estado === 'Adoptado') {
            throw new Error('La mascota ya ha sido adoptada por otro solicitante');
        }

        // 2. Actualizar formulario como adoptado
        formulario.estado = 'Adoptado';
        formulario.fechaAdopcion = new Date();
        await formulario.save();

        // 3. 🎯 CREAR O ACTUALIZAR REGISTRO EN ADOPTANTES
        await formulariosCtrl.crearOActualizarAdoptante(formulario);

        // 4. Actualizar mascota como adoptada
        await Mascota.findByIdAndUpdate(
            formulario.mascotaId._id, 
            {
                estado: 'Adoptado',
                fechaAdopcion: new Date(),
                adoptante: {
                    nombre: `${formulario.datosPersonales.nombres} ${formulario.datosPersonales.apellidos}`,
                    email: formulario.datosPersonales.email,
                    telefono: formulario.datosPersonales.telefono
                }
            }
        );

        // 5. RECHAZAR AUTOMÁTICAMENTE otros formularios para la misma mascota
        const resultadoRechazo = await FormularioAdopcion.updateMany(
            {
                mascotaId: formulario.mascotaId._id,
                _id: { $ne: formularioId },
                estado: { $in: ['Pendiente', 'En Revision', 'Aprobado', 'En Proceso'] }
            },
            {
                $set: {
                    estado: 'Rechazado',
                    motivoRechazo: 'Mascota adoptada por otro solicitante',
                    fechaRechazo: new Date()
                }
            }
        );

        console.log(`📝 Formularios rechazados automáticamente: ${resultadoRechazo.modifiedCount}`);
        console.log(`✅ Adopción procesada exitosamente para formulario: ${formularioId}`);
        
        return {
            success: true,
            formulariosRechazados: resultadoRechazo.modifiedCount
        };
        
    } catch (error) {
        console.error('❌ Error en procesarAdopcionExitosa:', error.message);
        throw error;
    }
};

// 🎯 NUEVO MÉTODO: Crear o actualizar adoptante
formulariosCtrl.crearOActualizarAdoptante = async (formulario) => {
    try {
        const datosAdoptante = {
            'datosPersonales.nombres': formulario.datosPersonales.nombres,
            'datosPersonales.apellidos': formulario.datosPersonales.apellidos,
            'datosPersonales.tipoDocumento': formulario.datosPersonales.tipoDocumento,
            'datosPersonales.numeroDocumento': formulario.datosPersonales.numeroDocumento,
            'datosPersonales.email': formulario.datosPersonales.email,
            'datosPersonales.telefono': formulario.datosPersonales.telefono,
            'datosPersonales.direccion': formulario.datosPersonales.direccion,
            'datosPersonales.distrito': formulario.datosPersonales.distrito,
            'datosPersonales.ciudad': formulario.datosPersonales.ciudad,
            
            'informacionHogar.tipoVivienda': formulario.informacionHogar.tipoVivienda,
            'informacionHogar.tipoTenencia': formulario.informacionHogar.tipoTenencia,
            'informacionHogar.espacioExterior': formulario.informacionHogar.espacioExterior,
            
            'consentimientos.politicasAceptadas': 'v1.0' // Versión actual de políticas
        };

        // Buscar si ya existe un adoptante con este documento
        let adoptante = await Adoptante.findOne({ 
            'datosPersonales.numeroDocumento': formulario.datosPersonales.numeroDocumento 
        });

        if (adoptante) {
            // 🎯 ADOPTANTE EXISTENTE: Agregar nueva adopción
            console.log(`📝 Adoptante existente encontrado: ${adoptante.datosPersonales.nombres}`);
            
            await adoptante.agregarAdopcion(
                formulario.mascotaId._id,
                formulario._id,
                `Adopción aprobada mediante formulario ${formulario._id}`
            );
            
            console.log(`✅ Nueva adopción agregada a adoptante existente`);
        } else {
            // 🎯 NUEVO ADOPTANTE: Crear registro
            console.log(`👤 Creando nuevo adoptante: ${formulario.datosPersonales.nombres}`);
            
            adoptante = new Adoptante(datosAdoptante);
            
            // Agregar la primera adopción
            adoptante.mascotasAdoptadas.push({
                mascotaId: formulario.mascotaId._id,
                formularioOrigen: formulario._id,
                fechaAdopcion: new Date(),
                estadoAdopcion: 'Activa',
                observaciones: 'Primera adopción mediante formulario'
            });
            
            // Actualizar estadísticas
            adoptante.seguimiento.totalAdopciones = 1;
            adoptante.seguimiento.adopcionesActivas = 1;
            adoptante.seguimiento.ultimoContacto = new Date();
            
            await adoptante.save();
            console.log(`✅ Nuevo adoptante creado exitosamente`);
        }

        return adoptante;
        
    } catch (error) {
        console.error('❌ Error al crear/actualizar adoptante:', error);
        throw error;
    }
};

/**
 * 🎯 VERIFICAR DISPONIBILIDAD DE MASCOTA
 */
formulariosCtrl.verificarMascotaDisponible = async (mascotaId) => {
    try {
        const formulariosActivos = await FormularioAdopcion.countDocuments({
            mascotaId: mascotaId,
            estado: { $in: ['Pendiente', 'En Revision', 'Aprobado', 'En Proceso'] }
        });

        if (formulariosActivos === 0) {
            await Mascota.findByIdAndUpdate(mascotaId, {
                estado: 'Disponible'
            });
            console.log(`🔄 Mascota ${mascotaId} vuelve a estado Disponible`);
        }
    } catch (error) {
        console.error('Error en verificarMascotaDisponible:', error);
    }
};

// 🎯 MÉTODO ADICIONAL: Obtener adoptante por documento
formulariosCtrl.obtenerAdoptantePorDocumento = async (req, res) => {
    try {
        const { numeroDocumento } = req.params;
        
        const adoptante = await Adoptante.buscarPorDocumento(numeroDocumento)
            .populate('mascotasAdoptadas.mascotaId', 'nombre edad tamano imagenURL')
            .populate('mascotasAdoptadas.formularioOrigen', 'estado fechaAdopcion');

        if (!adoptante) {
            return res.status(404).json({
                success: false,
                error: 'Adoptante no encontrado'
            });
        }

        res.json({
            success: true,
            adoptante: adoptante
        });

    } catch (error) {
        console.error('Error al obtener adoptante:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
};

module.exports = formulariosCtrl;