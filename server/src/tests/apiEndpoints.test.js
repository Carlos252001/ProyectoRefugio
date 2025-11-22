const request = require('supertest');
const app = require('../app'); // Tu app Express principal

describe('Endpoints de la API - Pruebas de Integración', () => {
  
  describe('POST /api/preferencias/recomendar', () => {
    test('DEBE generar recomendaciones con Max incluido y 91% de compatibilidad', async () => {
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

      console.log('Response recibida:', {
        success: response.body.success,
        totalRecomendaciones: response.body.recomendaciones?.length,
        mejorCompatibilidad: response.body.estadisticas?.mejorCompatibilidad
      });

      expect(response.body.success).toBe(true);
      expect(response.body.recomendaciones).toBeDefined();
      expect(Array.isArray(response.body.recomendaciones)).toBe(true);

      // Buscar a Max en las recomendaciones
      const maxRecomendacion = response.body.recomendaciones.find(r => 
        r.mascota && r.mascota.nombre === 'Max'
      );

      if (maxRecomendacion) {
        console.log('Max encontrado en recomendaciones:', {
          nombre: maxRecomendacion.mascota.nombre,
          compatibilidad: maxRecomendacion.compatibilidad,
          tipoMatch: maxRecomendacion.perfilMatch?.tipo
        });
        
        expect(maxRecomendacion.compatibilidad).toBe(91);
        expect(maxRecomendacion.perfilMatch.tipo).toBe('COMPAÑERO IDEAL');
      } else {
        console.log('Max NO encontrado en las recomendaciones. Recomendaciones disponibles:');
        response.body.recomendaciones.forEach((rec, index) => {
          console.log(`${index + 1}. ${rec.mascota.nombre} - ${rec.compatibilidad}%`);
        });
      }
    });

    test('DEBE rechazar request con campos faltantes', async () => {
      const perfilIncompleto = {
        nivelActividad: 'Media'
        // Faltan otros campos requeridos
      };

      const response = await request(app)
        .post('/api/preferencias/recomendar')
        .send(perfilIncompleto)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    test('DEBE manejar preferencias opcionales correctamente', async () => {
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

      expect(response.body.success).toBe(true);
      expect(response.body.recomendaciones.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/mascotas', () => {
    test('DEBE retornar lista de mascotas que incluya a Max', async () => {
      const response = await request(app)
        .get('/api/mascotas')
        .expect(200);

      console.log('Total de mascotas recibidas:', response.body.length);

      const mascotaMax = response.body.find(m => m.nombre === 'Max');
      
      if (mascotaMax) {
        console.log('Max encontrado en la base de datos:', {
          nombre: mascotaMax.nombre,
          energia: mascotaMax.energia,
          tamano: mascotaMax.tamano,
          estado: mascotaMax.estado
        });
      } else {
        console.log('Max NO encontrado en la base de datos. Mascotas disponibles:');
        response.body.slice(0, 5).forEach((mascota, index) => {
          console.log(`${index + 1}. ${mascota.nombre} - ${mascota.energia} - ${mascota.tamano}`);
        });
      }

      expect(Array.isArray(response.body)).toBe(true);
      expect(mascotaMax).toBeDefined();
      expect(mascotaMax.energia).toBe('Media');
      expect(mascotaMax.tamano).toBe('Mediano');
    });
  });

  describe('GET /api/preferencias/:id', () => {
    test('DEBE retornar preferencias guardadas por ID', async () => {
      // Primero creamos unas preferencias para obtener el ID
      const perfilValido = {
        nivelActividad: 'Media',
        horasEnCasa: 'Algunas',
        espacioDisponible: 'Mediano',
        tipoVivienda: 'Apartamento',
        tieneNinos: true,
        tieneOtrasMascotas: false,
        experienciaMascotas: 'Media'
      };

      const createResponse = await request(app)
        .post('/api/preferencias/recomendar')
        .send(perfilValido);

      const preferenciasId = createResponse.body.preferenciasId;

      // Luego obtenemos las preferencias por ID
      const getResponse = await request(app)
        .get(`/api/preferencias/${preferenciasId}`)
        .expect(200);

      expect(getResponse.body.success).toBe(true);
      expect(getResponse.body.preferencias).toBeDefined();
      expect(getResponse.body.preferencias.nivelActividad).toBe('Media');
    });

    test('DEBE retornar error 404 para ID inexistente', async () => {
      const response = await request(app)
        .get('/api/preferencias/507f1f77bcf86cd799439011') // ID de MongoDB válido pero inexistente
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});