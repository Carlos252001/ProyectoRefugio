// routes/preferencias.routes.js
const { Router } = require('express');
const router = Router();
const preferenciasCtrl = require('../controllers/preferencias.controller');

/**
 * @route POST /api/preferencias/recomendar
 * @description Genera recomendaciones de mascotas basadas en las preferencias del usuario
 * @access Public
 * 
 * @body {Object} Preferencias del usuario:
 * - nivelActividad: string (Alta, Media, Baja)
 * - horasEnCasa: string (Muchas, Algunas, Pocas)
 * - espacioDisponible: string (Pequeño, Mediano, Grande)
 * - tieneNinos: boolean
 * - tieneOtrasMascotas: boolean
 * - experienciaMascotas: string (Alta, Media, Baja, Ninguna)
 * - tipoVivienda: string (Casa, Apartamento, Finca, Otro)
 * - tamanoPreferido: string (Pequeño, Mediano, Grande, Cualquiera) - opcional
 * - energiaPreferida: string (Alta, Media, Baja, Cualquiera) - opcional
 * - edadPreferida: string (Cachorro, Joven, Adulto, Mayor, Cualquiera) - opcional
 * - sexoPreferido: string (Macho, Hembra, Cualquiera) - opcional
 * 
 * @returns {Object} Respuesta con recomendaciones:
 * - success: boolean
 * - message: string
 * - estadisticas: object
 * - recomendaciones: array
 * - preferenciasId: string
 * - timestamp: string
 */
router.post('/recomendar', preferenciasCtrl.generarRecomendaciones);

/**
 * @route GET /api/preferencias/:id
 * @description Obtiene las preferencias guardadas por ID
 * @access Public
 * 
 * @param {string} id - ID de las preferencias
 * 
 * @returns {Object} Preferencias guardadas
 */
router.get('/:id', preferenciasCtrl.getPreferenciasById);

module.exports = router;