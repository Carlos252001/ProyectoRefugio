const { Router } = require('express');
const router = Router();
const formulariosCtrl = require('../controllers/formularios.controller');

// 🎯 RUTAS ESPECÍFICAS PRIMERO (antes de las dinámicas)
router.get('/estadisticas', formulariosCtrl.getEstadisticas);
// 🎯 Obtener adoptante por documento (para verificar historial)
router.get('/adoptantes/:numeroDocumento', formulariosCtrl.obtenerAdoptantePorDocumento);

// 🎯 LUEGO RUTAS DINÁMICAS
router.post('/', formulariosCtrl.createFormulario);
router.get('/', formulariosCtrl.getFormularios);
router.get('/:id', formulariosCtrl.getFormularioById);
router.post('/:id/aprobar', formulariosCtrl.aprobarFormulario);
router.post('/:id/rechazar', formulariosCtrl.rechazarFormulario);
router.post('/:id/contactar', formulariosCtrl.contactarWhatsApp);
router.get('/:id/whatsapp', formulariosCtrl.getDatosWhatsApp);
router.post('/:id/finalizar', formulariosCtrl.finalizarAdopcion);
router.delete('/:id', formulariosCtrl.eliminarFormulario);

module.exports = router;