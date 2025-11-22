// controllers/preferencias.controller.js
const preferenciasCtrl = {};
const Preferencias = require('../models/preferencias');
const Mascota = require('../models/mascota');

// SISTEMA DE RECOMENDACIÓN 
class SistemaRecomendacion {
    constructor() {
        this.explicacionesDB = {
            energia: {
                'Alta-Alta': "Coincidencia energética perfecta: Ambos son muy activos, ideal para deportes y aventuras juntos",
                'Alta-Media': "Buena combinación energética: Tú puedes mantener el ritmo de esta mascota activa",
                'Alta-Baja': "Diferencia energética significativa: Esta mascota tranquila podría no satisfacer tu necesidad de actividad",
                'Media-Alta': "Equilibrio dinámico: Puedes manejar su energía alta con ejercicio regular",
                'Media-Media': "Sintonía perfecta: Comparten el mismo nivel de energía ideal",
                'Media-Baja': "Compatibilidad tranquila: Tu ritmo moderado se complementa con su calma",
                'Baja-Alta': "Incompatibilidad energética: Esta mascota necesita más actividad de la que puedes ofrecer",
                'Baja-Media': "Ajuste manejable: Con paseos regulares, pueden encontrar equilibrio",
                'Baja-Baja': "Compañeros tranquilos: Ambos prefieren un estilo de vida relajado"
            },
            
            tamano: {
                'Pequeño-Pequeño': "Perfecto para espacios pequeños: Mascota ideal para apartamento",
                'Pequeño-Mediano': "Buena adaptabilidad: El tamaño mediano se ajusta bien a tu espacio",
                'Pequeño-Grande': "Problema de espacio: Mascota grande para espacio limitado",
                'Mediano-Pequeño': "Espacio suficiente: Tu hogar puede acomodar mascotas más pequeñas fácilmente",
                'Mediano-Mediano': "Tamaño ideal: Se adapta perfectamente a tu espacio disponible",
                'Mediano-Grande': "Espacio limitado: Considera si tienes suficiente espacio para mascota grande",
                'Grande-Pequeño': "Amplio espacio: Tu hogar es ideal para cualquier tamaño",
                'Grande-Mediano': "Espacio excelente: Ambiente perfecto para mascota mediana",
                'Grande-Grande': "Espacio ideal: Tu hogar puede acomodar mascotas grandes cómodamente"
            },
            
            horasCasa: {
                'Muchas-Alta': "Tiempo ideal: Tienes suficiente tiempo para una mascota activa",
                'Muchas-Media': "Equilibrio perfecto: Tu disponibilidad coincide con sus necesidades",
                'Muchas-Baja': "Compañía constante: Ideal para mascota que disfruta tu presencia",
                'Algunas-Alta': "Ajuste necesario: Podrías necesitar ayuda con paseos adicionales",
                'Algunas-Media': "Compatibilidad horaria: Tu tiempo disponible se adapta bien",
                'Algunas-Baja': "Combinación ideal: Tu horario coincide con mascota tranquila",
                'Pocas-Alta': "Desafío de tiempo: Mascota muy activa para tu disponibilidad",
                'Pocas-Media': "Manejo requerido: Necesitarás organizar tiempo para ejercicio",
                'Pocas-Baja': "Buen equilibrio: Mascota independiente para tu estilo de vida"
            },
            
            niños: {
                'true-true': "Perfecto para familias: Se lleva excelente con niños",
                'true-false': "No compatible con niños: No recomendado para hogares con niños",
                'false-true': "Opcionalmente familiar: Aunque no tienes niños, es buena con familias",
                'false-false': "Enfoque adulto: Ideal para hogares sin niños"
            },
            
            otrasMascotas: {
                'true-true': "Compañero social: Se lleva bien con otras mascotas",
                'true-false': "Prefiere ser único: No compatible con otras mascotas",
                'false-true': "Potencial social: Aunque no tienes mascotas, es sociable",
                'false-false': "Compañero exclusivo: Prefiere ser la única mascota"
            }
        };
    }

    calcularCompatibilidad(usuario, mascota) {
        let score = 0;
        
        // DIMENSIÓN 1: Estilo de Vida (40 puntos)
        score += this.calcularMatchEnergia(usuario.nivelActividad, mascota.energia);
        score += this.calcularMatchTamano(usuario.espacioDisponible, mascota.tamano);
        score += this.calcularMatchHorasCasa(usuario.horasEnCasa, mascota.energia);
        
        // DIMENSIÓN 2: Entorno Familiar (30 puntos)
        score += this.calcularMatchNinos(usuario.tieneNinos, mascota.soc_ninos);
        score += this.calcularMatchOtrasMascotas(usuario.tieneOtrasMascotas, mascota.soc_animales);
        
        // DIMENSIÓN 3: Experiencia (20 puntos)
        score += this.calcularMatchExperiencia(usuario.experienciaMascotas, mascota);
        
        // DIMENSIÓN 4: Preferencias (10 puntos - BONUS)
        score += this.calcularMatchPreferencias(usuario, mascota);
        
        return Math.min(100, Math.round(score));
    }

    calcularMatchEnergia(nivelUsuario, energiaMascota) {
        const combinaciones = {
            'Alta-Alta': 15,    'Alta-Media': 12,    'Alta-Baja': 5,
            'Media-Alta': 10,   'Media-Media': 15,   'Media-Baja': 12,
            'Baja-Alta': 3,     'Baja-Media': 8,     'Baja-Baja': 15
        };
        return combinaciones[`${nivelUsuario}-${energiaMascota}`] || 8;
    }

    calcularMatchTamano(espacioUsuario, tamanoMascota) {
        const combinaciones = {
            'Pequeño-Pequeño': 15,   'Pequeño-Mediano': 10,   'Pequeño-Grande': 3,
            'Mediano-Pequeño': 12,   'Mediano-Mediano': 15,   'Mediano-Grande': 8,
            'Grande-Pequeño': 15,    'Grande-Mediano': 15,    'Grande-Grande': 15
        };
        return combinaciones[`${espacioUsuario}-${tamanoMascota}`] || 8;
    }

    calcularMatchHorasCasa(horasUsuario, energiaMascota) {
        const scores = {
            'Muchas-Alta': 10, 'Muchas-Media': 10, 'Muchas-Baja': 8,
            'Algunas-Alta': 8, 'Algunas-Media': 10, 'Algunas-Baja': 10,
            'Pocas-Alta': 5,   'Pocas-Media': 8,    'Pocas-Baja': 10
        };
        return scores[`${horasUsuario}-${energiaMascota}`] || 7;
    }

    calcularMatchNinos(tieneNinos, socNinosMascota) {
        if (tieneNinos && socNinosMascota) return 15;
        if (!tieneNinos && !socNinosMascota) return 15;
        if (!tieneNinos && socNinosMascota) return 12;
        return 3;
    }

    calcularMatchOtrasMascotas(tieneOtras, socAnimalesMascota) {
        if (tieneOtras && socAnimalesMascota) return 15;
        if (!tieneOtras && !socAnimalesMascota) return 15;
        if (!tieneOtras && socAnimalesMascota) return 12;
        return 3;
    }

    calcularMatchExperiencia(experienciaUsuario, mascota) {
        const dificultad = this.calcularDificultadMascota(mascota);
        
        const combinaciones = {
            'Alta-Alta': 20,    'Alta-Media': 18,    'Alta-Baja': 15,
            'Media-Alta': 12,   'Media-Media': 20,   'Media-Baja': 18,
            'Baja-Alta': 5,     'Baja-Media': 12,    'Baja-Baja': 20,
            'Ninguna-Alta': 3,  'Ninguna-Media': 8,  'Ninguna-Baja': 15
        };
        
        return combinaciones[`${experienciaUsuario}-${dificultad}`] || 10;
    }

    calcularDificultadMascota(mascota) {
        let puntos = 0;
        if (mascota.energia === 'Alta') puntos++;
        if (mascota.tamano === 'Grande') puntos++;
        if (mascota.edad < 1) puntos++;
        if (!mascota.vacunado) puntos++;
        
        if (puntos >= 3) return 'Alta';
        if (puntos >= 2) return 'Media';
        return 'Baja';
    }

    calcularMatchPreferencias(usuario, mascota) {
        let score = 0;
        
        if (usuario.tamanoPreferido !== 'Cualquiera' && usuario.tamanoPreferido === mascota.tamano) {
            score += 3;
        }
        
        if (usuario.energiaPreferida !== 'Cualquiera' && usuario.energiaPreferida === mascota.energia) {
            score += 3;
        }
        
        if (usuario.edadPreferida !== 'Cualquiera') {
            const edadCategoria = this.categorizarEdad(mascota.edad);
            if (usuario.edadPreferida === edadCategoria) {
                score += 2;
            }
        }
        
        if (usuario.sexoPreferido !== 'Cualquiera' && usuario.sexoPreferido === mascota.sexo) {
            score += 2;
        }
        
        return score;
    }

    categorizarEdad(edad) {
        if (edad < 1) return 'Cachorro';
        if (edad < 3) return 'Joven';
        if (edad < 8) return 'Adulto';
        return 'Mayor';
    }

    generarPerfilMatch(usuario, mascota, porcentaje) {
        if (porcentaje >= 90) {
            return { tipo: "ALMA GEMELA", icono: "💖", mensaje: "Coincidencia casi perfecta en todos los aspectos" };
        } else if (porcentaje >= 80) {
            return { tipo: "COMPAÑERO IDEAL", icono: "🌟", mensaje: "Excelente compatibilidad con gran potencial" };
        } else if (porcentaje >= 70) {
            return { tipo: "BUEN PARTIDO", icono: "👌", mensaje: "Buena opción con aspectos muy positivos" };
        } else if (porcentaje >= 60) {
            return { tipo: "OPCIÓN SÓLIDA", icono: "👍", mensaje: "Compatibilidad aceptable que podría funcionar" };
        } else if (porcentaje >= 50) {
            return { tipo: "CONSIDERAR", icono: "🤔", mensaje: "Podría funcionar con algunos ajustes" };
        } else {
            return { tipo: "NO RECOMENDADO", icono: "❌", mensaje: "Baja compatibilidad" };
        }
    }

    generarExplicacionDetallada(usuario, mascota, porcentaje) {
        const puntosFuertes = [];
        const consideraciones = [];
        const recomendaciones = [];

        // 1. ENERGÍA (Siempre se evalúa)
        const keyEnergia = `${usuario.nivelActividad}-${mascota.energia}`;
        if (this.explicacionesDB.energia[keyEnergia]) {
            if (keyEnergia.includes('Alta-Baja') || keyEnergia.includes('Baja-Alta')) {
                consideraciones.push(`${this.explicacionesDB.energia[keyEnergia]}`);
            } else {
                puntosFuertes.push(`${this.explicacionesDB.energia[keyEnergia]}`);
            }
        }

        // 2. TAMAÑO/ESPACIO (Siempre se evalúa)
        const keyTamano = `${usuario.espacioDisponible}-${mascota.tamano}`;
        if (this.explicacionesDB.tamano[keyTamano]) {
            if (keyTamano.includes('Pequeño-Grande') || keyTamano.includes('Mediano-Grande')) {
                consideraciones.push(`${this.explicacionesDB.tamano[keyTamano]}`);
            } else {
                puntosFuertes.push(`${this.explicacionesDB.tamano[keyTamano]}`);
            }
        }

        // 3. HORAS EN CASA (Siempre se evalúa)
        const keyHoras = `${usuario.horasEnCasa}-${mascota.energia}`;
        if (this.explicacionesDB.horasCasa[keyHoras]) {
            if (keyHoras.includes('Pocas-Alta') || keyHoras.includes('Algunas-Alta')) {
                consideraciones.push(`${this.explicacionesDB.horasCasa[keyHoras]}`);
            } else {
                puntosFuertes.push(`${this.explicacionesDB.horasCasa[keyHoras]}`);
            }
        }

        // 4. NIÑOS (Siempre se evalúa)
        const keyNinos = `${usuario.tieneNinos}-${mascota.soc_ninos}`;
        if (this.explicacionesDB.niños[keyNinos]) {
            if (keyNinos === 'true-false') {
                consideraciones.push(`${this.explicacionesDB.niños[keyNinos]}`);
            } else {
                puntosFuertes.push(`${this.explicacionesDB.niños[keyNinos]}`);
            }
        }

        // 5. OTRAS MASCOTAS (Siempre se evalúa)
        const keyOtrasMascotas = `${usuario.tieneOtrasMascotas}-${mascota.soc_animales}`;
        if (this.explicacionesDB.otrasMascotas[keyOtrasMascotas]) {
            if (keyOtrasMascotas === 'true-false') {
                consideraciones.push(` ${this.explicacionesDB.otrasMascotas[keyOtrasMascotas]}`);
            } else {
                puntosFuertes.push(`${this.explicacionesDB.otrasMascotas[keyOtrasMascotas]}`);
            }
        }

        // 6. EXPERIENCIA (Siempre se evalúa)
        const dificultad = this.calcularDificultadMascota(mascota);
        if (usuario.experienciaMascotas === 'Alta' && dificultad === 'Alta') {
            puntosFuertes.push("Experiencia: Nivel avanzado ideal para mascota demandante");
        } else if (usuario.experienciaMascotas === 'Media' && dificultad === 'Media') {
            puntosFuertes.push("Experiencia: Conocimientos adecuados para esta mascota");
        } else if (usuario.experienciaMascotas === 'Ninguna' && dificultad === 'Baja') {
            puntosFuertes.push("Experiencia: Excelente opción para tu primera mascota");
        } else if (usuario.experienciaMascotas === 'Ninguna' && dificultad === 'Alta') {
            consideraciones.push("Experiencia: Mascota compleja para dueño sin experiencia previa");
        } else if (usuario.experienciaMascotas === 'Baja' && dificultad === 'Alta') {
            consideraciones.push("Experiencia: Desafío significativo para tu nivel actual");
        } else {
            puntosFuertes.push("Experiencia: Combinación manejable según tu experiencia");
        }

        // 7. TIPO DE VIVIENDA (Siempre se evalúa)
        if (mascota.tamano === 'Grande' && usuario.tipoVivienda === 'Apartamento') {
            consideraciones.push("Vivienda: Espacio limitado para mascota de tamaño grande");
        } else if (mascota.tamano === 'Pequeño' && usuario.tipoVivienda === 'Casa') {
            puntosFuertes.push("Vivienda: Ambiente espacioso ideal para mascota pequeña");
        } else if (mascota.tamano === 'Mediano' && usuario.tipoVivienda === 'Casa') {
            puntosFuertes.push("Vivienda: Hogar perfecto para mascota mediana");
        } else {
            puntosFuertes.push("Vivienda: Tipo de vivienda compatible con la mascota");
        }

        // 8. PREFERENCIAS DE TAMAÑO
        if (usuario.tamanoPreferido !== 'Cualquiera') {
            if (usuario.tamanoPreferido === mascota.tamano) {
                puntosFuertes.push(`Preferencia: Tamaño ${mascota.tamano} coincide exactamente con tu elección`);
            } else {
                consideraciones.push(`Preferencia: Tamaño ${mascota.tamano} difiere de tu preferencia (${usuario.tamanoPreferido})`);
            }
        } 

        // 9. PREFERENCIAS DE ENERGÍA
        if (usuario.energiaPreferida !== 'Cualquiera') {
            if (usuario.energiaPreferida === mascota.energia) {
                puntosFuertes.push(`Preferencia: Energía ${mascota.energia} coincide con tu nivel deseado`);
            } else {
                consideraciones.push(`Preferencia: Energía ${mascota.energia} difiere de tu preferencia (${usuario.energiaPreferida})`);
            }
        } 

        // 10. PREFERENCIAS DE EDAD
        if (usuario.edadPreferida !== 'Cualquiera') {
            const edadCategoria = this.categorizarEdad(mascota.edad);
            if (usuario.edadPreferida === edadCategoria) {
                puntosFuertes.push(`Preferencia: Edad ${edadCategoria} coincide con tu elección`);
            } else {
                consideraciones.push(`Preferencia: Edad ${edadCategoria} difiere de tu preferencia (${usuario.edadPreferida})`);
            }
        } 

        // 11. PREFERENCIAS DE SEXO
        if (usuario.sexoPreferido !== 'Cualquiera') {
            if (usuario.sexoPreferido === mascota.sexo) {
                puntosFuertes.push(`Preferencia: Sexo ${mascota.sexo} coincide con tu elección`);
            } else {
                consideraciones.push(`Preferencia: Sexo ${mascota.sexo} difiere de tu preferencia (${usuario.sexoPreferido})`);
            }
        } 

        // 12. ESTADO DE VACUNACIÓN
        if (mascota.vacunado) {
            puntosFuertes.push("Salud: Mascota completamente vacunada y protegida");
        } else {
            consideraciones.push("Salud: Vacunación pendiente - requiere visita veterinaria urgente");
        }

        // 13. EDAD ESPECÍFICA DE LA MASCOTA
        if (mascota.edad < 1) {
            puntosFuertes.push("Edad: Cachorro en etapa de crecimiento y aprendizaje");
        } else if (mascota.edad < 3) {
            puntosFuertes.push("Edad: Mascota joven con energía y vitalidad");
        } else if (mascota.edad < 8) {
            puntosFuertes.push("Edad: Adulto establecido con carácter definido");
        } else {
            puntosFuertes.push("Edad: Mascota mayor con temperamento calmado");
        }

        // RECOMENDACIONES ESPECÍFICAS
        if (mascota.energia === 'Alta' && usuario.horasEnCasa === 'Pocas') {
            recomendaciones.push("Considera servicios de paseo: Por tu horario limitado, podrías necesitar ayuda con ejercicio diario");
        }
        
        if (mascota.edad < 1) {
            recomendaciones.push("Inversión en entrenamiento: Los cachorros requieren socialización, educación y visitas veterinarias frecuentes");
        }
        
        if (!mascota.vacunado) {
            recomendaciones.push("Prioridad veterinaria: Agenda cita inmediata para completar el esquema de vacunación");
        }
        
        if (mascota.tamano === 'Grande' && usuario.tipoVivienda === 'Apartamento') {
            recomendaciones.push("Planificación de ejercicio: Busca parques o áreas verdes cercanas para actividad física regular");
        }

        if (mascota.energia === 'Alta') {
            recomendaciones.push("Rutina activa: Programa al menos 60-90 minutos de ejercicio y juego diario");
        }

        if (usuario.experienciaMascotas === 'Ninguna') {
            recomendaciones.push("Educación inicial: Investiga sobre cuidados básicos, entrenamiento y señales de comportamiento");
        }

        if (mascota.soc_ninos && usuario.tieneNinos) {
            recomendaciones.push("Supervisión inicial: Monitorea las interacciones entre la mascota y los niños durante las primeras semanas");
        }

        // Si no hay puntos fuertes, agregar uno genérico
        if (puntosFuertes.length === 0 && porcentaje > 50) {
            puntosFuertes.push("Compatibilidad básica: Comparten características fundamentales para una convivencia positiva");
        }

        return {
            puntosFuertes: puntosFuertes,
            consideraciones: consideraciones,
            recomendaciones: recomendaciones
        };
    }
}

// CONTROLLER PRINCIPAL (MANTIENE EL MISMO CÓDIGO)
preferenciasCtrl.generarRecomendaciones = async (req, res) => {
    try {
        const {
            nivelActividad,
            horasEnCasa,
            espacioDisponible,
            tieneNinos,
            tieneOtrasMascotas,
            experienciaMascotas,
            tamanoPreferido,
            energiaPreferida,
            edadPreferida,
            sexoPreferido,
            tipoVivienda
        } = req.body;

        // Validar campos obligatorios
        const camposRequeridos = {
            nivelActividad, horasEnCasa, espacioDisponible, experienciaMascotas, tipoVivienda
        };
        
        for (const [campo, valor] of Object.entries(camposRequeridos)) {
            if (!valor) {
                return res.status(400).json({
                    success: false,
                    error: `El campo ${campo} es obligatorio`
                });
            }
        }

        if (tieneNinos === undefined || tieneOtrasMascotas === undefined) {
            return res.status(400).json({
                success: false,
                error: 'Los campos tieneNinos y tieneOtrasMascotas son obligatorios'
            });
        }

        // Guardar preferencias
        const nuevasPreferencias = new Preferencias({
            nivelActividad,
            horasEnCasa,
            espacioDisponible,
            tieneNinos,
            tieneOtrasMascotas,
            experienciaMascotas,
            tamanoPreferido: tamanoPreferido || 'Cualquiera',
            energiaPreferida: energiaPreferida || 'Cualquiera',
            edadPreferida: edadPreferida || 'Cualquiera',
            sexoPreferido: sexoPreferido || 'Cualquiera',
            tipoVivienda
        });

        await nuevasPreferencias.save();

        // Obtener mascotas disponibles Y en proceso
        const mascotas = await Mascota.find({ 
            estado: { $in: ['Disponible', 'En proceso'] } 
        });

        if (mascotas.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No hay mascotas disponibles para adopción en este momento'
            });
        }

        // Preparar datos del usuario
        const usuarioData = {
            nivelActividad,
            horasEnCasa,
            espacioDisponible,
            tieneNinos,
            tieneOtrasMascotas,
            experienciaMascotas,
            tamanoPreferido: tamanoPreferido || 'Cualquiera',
            energiaPreferida: energiaPreferida || 'Cualquiera',
            edadPreferida: edadPreferida || 'Cualquiera',
            sexoPreferido: sexoPreferido || 'Cualquiera',
            tipoVivienda
        };

        // Generar recomendaciones
        const sistemaRecomendacion = new SistemaRecomendacion();
        
        const recomendaciones = mascotas.map(mascota => {
            const compatibilidad = sistemaRecomendacion.calcularCompatibilidad(usuarioData, mascota);
            const perfilMatch = sistemaRecomendacion.generarPerfilMatch(usuarioData, mascota, compatibilidad);
            const explicacion = sistemaRecomendacion.generarExplicacionDetallada(usuarioData, mascota, compatibilidad);

            return {
                mascota: {
                    _id: mascota._id,
                    nombre: mascota.nombre,
                    edad: mascota.edad,
                    tamano: mascota.tamano,
                    sexo: mascota.sexo,
                    energia: mascota.energia,
                    raza: mascota.raza,
                    imagenURL: mascota.imagenURL,
                    historia: mascota.historia,
                    soc_ninos: mascota.soc_ninos,
                    soc_animales: mascota.soc_animales,
                    vacunado: mascota.vacunado,
                    fecha_ingreso: mascota.fecha_ingreso
                },
                compatibilidad: compatibilidad,
                perfilMatch: perfilMatch,
                explicacion: explicacion
            };
        });

        // Filtrar y ordenar
        const recomendacionesFiltradas = recomendaciones
            .filter(rec => rec.compatibilidad >= 50)
            .sort((a, b) => b.compatibilidad - a.compatibilidad)
            .slice(0, 12);

        // Estadísticas
        const estadisticas = {
            totalMascotasDisponibles: mascotas.length,
            recomendacionesEncontradas: recomendacionesFiltradas.length,
            mejorCompatibilidad: recomendacionesFiltradas.length > 0 ? recomendacionesFiltradas[0].compatibilidad : 0,
            rangoCompatibilidad: recomendacionesFiltradas.length > 1 ? 
                `${recomendacionesFiltradas[recomendacionesFiltradas.length - 1].compatibilidad}% - ${recomendacionesFiltradas[0].compatibilidad}%` : 'N/A'
        };

        res.status(200).json({
            success: true,
            message: 'Recomendaciones generadas exitosamente',
            estadisticas: estadisticas,
            recomendaciones: recomendacionesFiltradas,
            preferenciasId: nuevasPreferencias._id,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error en generarRecomendaciones:', error);
        
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ 
                success: false,
                error: 'Error de validación en los datos',
                detalles: errores 
            });
        }
        
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor al generar recomendaciones'
        });
    }
};

// GET - Obtener preferencias por ID
preferenciasCtrl.getPreferenciasById = async (req, res) => {
    try {
        const preferencias = await Preferencias.findById(req.params.id);
        
        if (!preferencias) {
            return res.status(404).json({
                success: false,
                error: 'Preferencias no encontradas'
            });
        }

        res.status(200).json({
            success: true,
            preferencias: preferencias
        });

    } catch (error) {
        res.status(500).json({ 
            success: false,
            error: 'Error al obtener las preferencias' 
        });
    }
};

module.exports = preferenciasCtrl;
preferenciasCtrl.SistemaRecomendacion = SistemaRecomendacion;