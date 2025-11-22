const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController.controller');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Ruta para login de administradores
router.post('/login', authController.login);
router.post('/register-admin', verifyToken, isAdmin, authController.registerAdmin);
module.exports = router;