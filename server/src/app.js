//Lógica del servidor
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.set('port', process.env.PORT || 4000);
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({extended: false}));

app.use("/api/mascotas", require('./routes/mascotas.routes'))
app.use("/api/preferencias", require('./routes/preferencias.routes'));
app.use('/api/formulariosAdopcion', require('./routes/formulariosAdopcion.routes')); 
app.use("/api/auth", require('./routes/auth.routes'));
app.use("/api/donaciones", require('./routes/donacion.routes'));
module.exports = app;