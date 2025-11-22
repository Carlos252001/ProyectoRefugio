const mongoose = require('mongoose');
const User = require('./src/models/user');

async function createAdmin() {
  try {
    // Conectar a la base de datos
    await mongoose.connect('mongodb://localhost/meanMascotas');
    console.log('✅ Conectado a MongoDB');

    // Verificar si ya existe un admin
    const adminExists = await User.findOne({ username: 'admin' });
    if (adminExists) {
      console.log('⚠️  El usuario admin ya existe');
      console.log('📋 Credenciales existentes:');
      console.log('   Usuario: admin');
      console.log('   (La contraseña es la que configuraste anteriormente)');
    } else {
      // Crear nuevo usuario admin
      const adminUser = new User({
        username: 'admin',
        password: 'admin123', // Se hasheará automáticamente
        role: 'admin'
      });
      
      await adminUser.save();
      console.log('✅ Usuario admin creado exitosamente');
      console.log('📋 Credenciales:');
      console.log('   Usuario: admin');
      console.log('   Contraseña: admin123');
      console.log('⚠️  IMPORTANTE: Cambia esta contraseña después del primer login!');
    }
    
    // Cerrar conexión
    await mongoose.connection.close();
    console.log('✅ Conexión cerrada');
    
  } catch (error) {
    console.error('❌ Error creando usuario admin:', error);
    process.exit(1);
  }
}

createAdmin();