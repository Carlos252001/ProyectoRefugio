const express = require('express');
const router = express.Router();
const donacionesCtrl = require('../controllers/donacion.controller');

// Rutas para donaciones
router.get('/', donacionesCtrl.getDonaciones);
router.get('/estadisticas', donacionesCtrl.getEstadisticas);
router.get('/recordatorios', donacionesCtrl.verificarRecordatorios);
router.get('/:id', donacionesCtrl.getDonacion);
router.post('/', donacionesCtrl.createDonacion);
router.put('/:id', donacionesCtrl.editDonacion);
router.delete('/:id', donacionesCtrl.deleteDonacion);

module.exports = router;