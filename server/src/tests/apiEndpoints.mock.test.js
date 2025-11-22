const request = require('supertest');

// Mock de los modelos ANTES de importar la app
jest.mock('../models/mascota', () => ({
  find: jest.fn().mockResolvedValue([
    {
      _id: '507f1f77bcf86cd799439011',
      nombre: 'Max',
      edad: 2,
      tamano: 'Mediano',
      energia: 'Media',
      soc_ninos: true,
      soc_animales: true,
      vacunado: false,
      sexo: 'Macho',
      raza: 'Cruzado',
      imagenURL: 'http://example.com/max.jpg',
      historia: 'Rescatado de la calle',
      estado: 'Disponible',
      fecha_ingreso: new Date()
    },
    {
      _id: '507f1f77bcf86cd799439012', 
      nombre: 'Luna',
      edad: 3,
      tamano: 'Pequeño',
      energia: 'Baja',
      soc_ninos: true,
      soc_animales: false,
      vacunado: true,
      sexo: 'Hembra',
      estado: 'Disponible'
    }
  ])
}));

// Mock de Preferencias
jest.mock('../models/preferencias', () => {
  const mockPreferenciasInstance = {
    _id: '507f1f77bcf86cd799439013',
    nivelActividad: 'Media',
    horasEnCasa: 'Algunas',
    espacioDisponible: 'Mediano',
    tipoVivienda: 'Apartamento',
    tieneNinos: true,
    tieneOtrasMascotas: false,
    experienciaMascotas: 'Media',
    save: jest.fn().mockResolvedValue(this)
  };

  const MockPreferencias = jest.fn().mockImplementation(() => mockPreferenciasInstance);
  
  MockPreferencias.findById = jest.fn().mockImplementation((id) => {
    if (id === '507f1f77bcf86cd799439013') {
      return Promise.resolve(mockPreferenciasInstance);
    } else {
      return Promise.resolve(null);
    }
  });

  return MockPreferencias;
});

// Importar la app después de los mocks
const app = require('../app');

describe('Endpoints de la API - Pruebas con Mocks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/preferencias/recomendar', () => {
    test('DEBE generar recomendaciones exitosamente con estructura correcta', async () => {
      const perfilValido = {
        nivelActividad: 'Media',
        horasEnCasa: 'Algunas',
        espacioDisponible: 'Mediano',
        tipoVivienda: 'Apartamento',
        tieneNinos: true,
        tieneOtrasMascotas: false,
        experienciaMascotas: 'Media',
        tamanoPreferido: 'Mediano',
        energiaPreferida: 'Media',
        edadPreferida: 'Cualquiera',
        sexoPreferido: 'Cualquiera'
      };

      const response = await request(app)
        .post('/api/preferencias/recomendar')
        .send(perfilValido)
        .expect(200);

      console.log('✅ POST /api/preferencias/recomendar - ÉXITO');
      console.log(`Recomendaciones generadas: ${response.body.recomendaciones.length}`);
      console.log(`Mejor compatibilidad: ${response.body.estadisticas.mejorCompatibilidad}%`);

      // Verificaciones estructurales
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Recomendaciones generadas');
      expect(Array.isArray(response.body.recomendaciones)).toBe(true);
      expect(response.body.preferenciasId).toBeDefined();
      expect(response.body.estadisticas).toBeDefined();
      
      // Verificar que Max está en las recomendaciones
      const maxRecomendacion = response.body.recomendaciones.find(r => 
        r.mascota.nombre === 'Max'
      );

      expect(maxRecomendacion).toBeDefined();
      expect(maxRecomendacion.mascota.energia).toBe('Media');
      expect(maxRecomendacion.mascota.tamano).toBe('Mediano');
      
      // Verificar estructura de explicaciones
      expect(maxRecomendacion.explicacion.puntosFuertes).toBeDefined();
      expect(maxRecomendacion.explicacion.consideraciones).toBeDefined();
      expect(maxRecomendacion.explicacion.recomendaciones).toBeDefined();
    });

    test('DEBE rechazar request con campos faltantes con error 400', async () => {
      const perfilIncompleto = {
        nivelActividad: 'Media'
        // Faltan campos requeridos
      };

      const response = await request(app)
        .post('/api/preferencias/recomendar')
        .send(perfilIncompleto)
        .expect(400);

      console.log('✅ POST /api/preferencias/recomendar - VALIDACIÓN DE CAMPOS');

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    test('DEBE funcionar con preferencias opcionales omitidas', async () => {
      const perfilMinimo = {
        nivelActividad: 'Media',
        horasEnCasa: 'Algunas',
        espacioDisponible: 'Mediano',
        tipoVivienda: 'Apartamento',
        tieneNinos: true,
        tieneOtrasMascotas: false,
        experienciaMascotas: 'Media'
        // Sin preferencias opcionales
      };

      const response = await request(app)
        .post('/api/preferencias/recomendar')
        .send(perfilMinimo)
        .expect(200);

      console.log('✅ POST /api/preferencias/recomendar - PREFERENCIAS OPCIONALES');

      expect(response.body.success).toBe(true);
      expect(response.body.recomendaciones.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/mascotas', () => {
    test('DEBE retornar lista de mascotas mockeada', async () => {
      const response = await request(app)
        .get('/api/mascotas')
        .expect(200);

      console.log('✅ GET /api/mascotas - LISTA DE MASCOTAS');
      console.log(`Mascotas recibidas: ${response.body.length}`);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2); // Max y Luna
      
      const mascotaMax = response.body.find(m => m.nombre === 'Max');
      expect(mascotaMax).toBeDefined();
      expect(mascotaMax.energia).toBe('Media');
      expect(mascotaMax.tamano).toBe('Mediano');
    });
  });

  describe('GET /api/preferencias/:id', () => {
    test('DEBE retornar preferencias por ID existente', async () => {
      const response = await request(app)
        .get('/api/preferencias/507f1f77bcf86cd799439013')
        .expect(200);

      console.log('✅ GET /api/preferencias/:id - PREFERENCIAS POR ID');

      expect(response.body.success).toBe(true);
      expect(response.body.preferencias).toBeDefined();
      expect(response.body.preferencias.nivelActividad).toBe('Media');
      expect(response.body.preferencias.horasEnCasa).toBe('Algunas');
    });

    test('DEBE retornar error 404 para ID inexistente', async () => {
      const response = await request(app)
        .get('/api/preferencias/999999999999999999999999')
        .expect(404);

      console.log('✅ GET /api/preferencias/:id - ERROR 404');

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('no encontradas');
    });
  });
});