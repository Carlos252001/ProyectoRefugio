const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(403).json({ 
      success: false,
      message: 'Token de autenticación no proporcionado' 
    });
  }

  const token = authHeader.split(' ')[1]; // Formato: "Bearer token"
  
  if (!token) {
    return res.status(403).json({ 
      success: false,
      message: 'Formato de token inválido' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false,
      message: 'Token inválido o expirado' 
    });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ 
      success: false,
      message: 'Se requieren permisos de administrador' 
    });
  }
};

module.exports = {
  verifyToken,
  isAdmin
};