const preferenciasCtrl = require('../controllers/preferencias.controller');
const SistemaRecomendacion = preferenciasCtrl.SistemaRecomendacion;

describe('Sistema de Recomendación Multicriterio - Pruebas Unitarias', () => {
  let sistema;

  beforeAll(() => {
    sistema = new SistemaRecomendacion();
  });

  describe('Cálculo de compatibilidad para MAX', () => {
    test('DEBE calcular exactamente 91% para Max con perfil específico', () => {
      const usuario = {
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

      const mascotaMax = {
        nombre: 'Max',
        edad: 2,
        tamano: 'Mediano',
        energia: 'Media',
        soc_ninos: true,
        soc_animales: true,
        vacunado: false,
        sexo: 'Macho'
      };

      const compatibilidad = sistema.calcularCompatibilidad(usuario, mascotaMax);
      
      console.log('Compatibilidad calculada:', compatibilidad);
      expect(compatibilidad).toBe(91);
    });

    test('DEBE generar explicaciones detalladas para Max', () => {
      const usuario = {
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

      const mascotaMax = {
        nombre: 'Max',
        edad: 2,
        tamano: 'Mediano',
        energia: 'Media',
        soc_ninos: true,
        soc_animales: true,
        vacunado: false,
        sexo: 'Macho'
      };

      const explicaciones = sistema.generarExplicacionDetallada(usuario, mascotaMax, 91);
      
      console.log('Puntos fuertes:', explicaciones.puntosFuertes.length);
      console.log('Consideraciones:', explicaciones.consideraciones.length);
      console.log('Recomendaciones:', explicaciones.recomendaciones.length);
      
      expect(explicaciones.puntosFuertes.length).toBeGreaterThan(0);
      expect(explicaciones.consideraciones.length).toBeGreaterThan(0);
      expect(explicaciones.recomendaciones.length).toBeGreaterThan(0);
    });
  });

  

  describe('Desglose detallado por dimensiones para MAX', () => {
  let usuario, mascotaMax;
  
  beforeEach(() => {
    usuario = {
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

    mascotaMax = {
      nombre: 'Max',
      edad: 2,
      tamano: 'Mediano',
      energia: 'Media',
      soc_ninos: true,
      soc_animales: true,
      vacunado: false,
      sexo: 'Macho'
    };
  });

  test('Desglose completo de los 91 puntos por dimensiones', () => {
    // DIMENSIÓN 1: ESTILO DE VIDA (40 puntos máx)
    const puntosEnergia = sistema.calcularMatchEnergia(usuario.nivelActividad, mascotaMax.energia);
    const puntosTamano = sistema.calcularMatchTamano(usuario.espacioDisponible, mascotaMax.tamano);
    const puntosHorasCasa = sistema.calcularMatchHorasCasa(usuario.horasEnCasa, mascotaMax.energia);
    const totalEstiloVida = puntosEnergia + puntosTamano + puntosHorasCasa;

    // DIMENSIÓN 2: ENTORNO FAMILIAR (30 puntos máx)
    const puntosNinos = sistema.calcularMatchNinos(usuario.tieneNinos, mascotaMax.soc_ninos);
    const puntosOtrasMascotas = sistema.calcularMatchOtrasMascotas(usuario.tieneOtrasMascotas, mascotaMax.soc_animales);
    const totalEntornoFamiliar = puntosNinos + puntosOtrasMascotas;

    // DIMENSIÓN 3: EXPERIENCIA (20 puntos máx)
    const puntosExperiencia = sistema.calcularMatchExperiencia(usuario.experienciaMascotas, mascotaMax);

    // DIMENSIÓN 4: PREFERENCIAS (10 puntos máx - BONUS)
    const puntosPreferencias = sistema.calcularMatchPreferencias(usuario, mascotaMax);

    // TOTAL CALCULADO
    const totalCalculado = totalEstiloVida + totalEntornoFamiliar + puntosExperiencia + puntosPreferencias;

    console.log('=== DESGLOSE DETALLADO DE LOS 91 PUNTOS ===');
    console.log('DIMENSIÓN 1 - ESTILO DE VIDA (40 puntos máx):');
    console.log(`  • Energía (Media-Medina): ${puntosEnergia}/15`);
    console.log(`  • Tamaño/Espacio (Mediano-Mediano): ${puntosTamano}/15`);
    console.log(`  • Horas en Casa (Algunas-Media): ${puntosHorasCasa}/10`);
    console.log(`  → SUBTOTAL Estilo Vida: ${totalEstiloVida}/40`);

    console.log('DIMENSIÓN 2 - ENTORNO FAMILIAR (30 puntos máx):');
    console.log(`  • Niños (true-true): ${puntosNinos}/15`);
    console.log(`  • Otras Mascotas (false-true): ${puntosOtrasMascotas}/15`);
    console.log(`  → SUBTOTAL Entorno Familiar: ${totalEntornoFamiliar}/30`);

    console.log('DIMENSIÓN 3 - EXPERIENCIA (20 puntos máx):');
    console.log(`  • Experiencia Media vs Dificultad Baja: ${puntosExperiencia}/20`);

    console.log('DIMENSIÓN 4 - PREFERENCIAS (10 puntos máx):');
    console.log(`  • Preferencias cumplidas: ${puntosPreferencias}/10`);

    console.log('TOTAL CALCULADO:', totalCalculado);
    console.log('==========================================');

    // VERIFICACIONES ESPECÍFICAS
    expect(puntosEnergia).toBe(15); // Media vs Media = 15
    expect(puntosTamano).toBe(15);  // Mediano vs Mediano = 15
    expect(puntosHorasCasa).toBe(10); // Algunas vs Media = 10
    expect(totalEstiloVida).toBe(40); // 15 + 15 + 10 = 40

    expect(puntosNinos).toBe(15); // true vs true = 15
    expect(puntosOtrasMascotas).toBe(12); // false vs true = 12
    expect(totalEntornoFamiliar).toBe(27); // 15 + 12 = 27

    expect(puntosExperiencia).toBe(18); // Media vs Baja = 18

    expect(puntosPreferencias).toBe(6); // Tamaño + Energía coinciden = 3+3

    // VERIFICACIÓN FINAL
    expect(totalCalculado).toBe(91); // 40 + 27 + 18 + 6 = 91
  });

  test('Validación de dificultad de Max', () => {
    const dificultad = sistema.calcularDificultadMascota(mascotaMax);
    console.log(`Dificultad calculada para Max: ${dificultad}`);
    
    // Max tiene: Energía Media (0), Tamaño Mediano (0), Edad 2 (0), No vacunado (1)
    // Total: 1 punto = Dificultad Baja
    expect(dificultad).toBe('Baja');
  });

  test('Validación de categorización de edad', () => {
    const edadCategoria = sistema.categorizarEdad(mascotaMax.edad);
    console.log(`Edad de Max: ${mascotaMax.edad} años → Categoría: ${edadCategoria}`);
    expect(edadCategoria).toBe('Joven'); // 2 años = Joven
  });
});


describe('Cálculo de dificultad', () => {
    test('Dificultad de Max debe ser Baja', () => {
      const mascotaMax = {
        energia: 'Media',
        tamano: 'Mediano',  
        edad: 2,
        vacunado: false
      };
      
      const dificultad = sistema.calcularDificultadMascota(mascotaMax);
      expect(dificultad).toBe('Baja');
    });
  });
  

  describe('Pruebas de Límites y Casos Borde', () => {
    test('Compatibilidad nunca debe exceder 100%', () => {
      const usuarioPerfecto = {
        nivelActividad: 'Media',
        horasEnCasa: 'Algunas',
        espacioDisponible: 'Mediano',
        tipoVivienda: 'Casa',
        tieneNinos: true,
        tieneOtrasMascotas: true,
        experienciaMascotas: 'Alta',
        tamanoPreferido: 'Mediano',
        energiaPreferida: 'Media',
        edadPreferida: 'Joven',
        sexoPreferido: 'Macho'
      };

      const mascotaPerfecta = {
        nombre: 'Mascota Perfecta',
        edad: 2,
        tamano: 'Mediano',
        energia: 'Media',
        soc_ninos: true,
        soc_animales: true,
        vacunado: true,
        sexo: 'Macho'
      };

      const compatibilidad = sistema.calcularCompatibilidad(usuarioPerfecto, mascotaPerfecta);
      expect(compatibilidad).toBeLessThanOrEqual(100);
      console.log('Máxima compatibilidad posible:', compatibilidad);
    });

    test('Compatibilidad debe ser muy baja para caso completamente incompatible', () => {
      const usuario = {
        nivelActividad: 'Baja',
        horasEnCasa: 'Pocas',
        espacioDisponible: 'Pequeño',
        tipoVivienda: 'Apartamento',
        tieneNinos: true,
        tieneOtrasMascotas: true,
        experienciaMascotas: 'Ninguna',
        tamanoPreferido: 'Pequeño',
        energiaPreferida: 'Baja',
        edadPreferida: 'Cachorro',
        sexoPreferido: 'Hembra'
      };

      const mascota = {
        nombre: 'Mascota Incompatible',
        edad: 5,
        tamano: 'Grande',
        energia: 'Alta',
        soc_ninos: false,
        soc_animales: false,
        vacunado: false,
        sexo: 'Macho'
      };

      const compatibilidad = sistema.calcularCompatibilidad(usuario, mascota);
      expect(compatibilidad).toBeLessThan(30);
      console.log('Compatibilidad mínima:', compatibilidad);
    });

    test('Debe manejar valores undefined o null correctamente', () => {
      const usuario = {
        nivelActividad: 'Media',
        horasEnCasa: 'Algunas',
        espacioDisponible: 'Mediano',
        tipoVivienda: 'Apartamento',
        tieneNinos: true,
        tieneOtrasMascotas: false,
        experienciaMascotas: 'Media',
        tamanoPreferido: undefined,
        energiaPreferida: null,
        edadPreferida: 'Cualquiera',
        sexoPreferido: 'Cualquiera'
      };

      const mascotaMax = {
        nombre: 'Max',
        edad: 2,
        tamano: 'Mediano',
        energia: 'Media',
        soc_ninos: true,
        soc_animales: true,
        vacunado: false,
        sexo: 'Macho'
      };

      expect(() => {
        sistema.calcularCompatibilidad(usuario, mascotaMax);
      }).not.toThrow();

      const compatibilidad = sistema.calcularCompatibilidad(usuario, mascotaMax);
      expect(compatibilidad).toBeGreaterThan(0);
    });

    test('Perfil match debe categorizar correctamente según porcentaje', () => {
      const testCases = [
        { porcentaje: 95, tipoEsperado: 'ALMA GEMELA' },
        { porcentaje: 85, tipoEsperado: 'COMPAÑERO IDEAL' },
        { porcentaje: 75, tipoEsperado: 'BUEN PARTIDO' },
        { porcentaje: 65, tipoEsperado: 'OPCIÓN SÓLIDA' },
        { porcentaje: 55, tipoEsperado: 'CONSIDERAR' },
        { porcentaje: 30, tipoEsperado: 'NO RECOMENDADO' }
      ];

      testCases.forEach(({ porcentaje, tipoEsperado }) => {
        const perfil = sistema.generarPerfilMatch({}, {}, porcentaje);
        expect(perfil.tipo).toBe(tipoEsperado);
      });
    });
  });
});