# Prompts Utilizados

## Documentación del Modelo de Datos

**Fecha**: 2024-12-19

**Prompt**:
```
Eres un experto en bases de datos. Dame una documentación del modelo de datos que explique campos, relaciones y un diagrama en formato mermaid @backend/prisma/ 
agrega un directorio con el nombre Documentacion ahi coloca la documentacion obtenida
```

**Resultado**: Se creó la documentación completa del modelo de datos en `/backend/Documentacion/modelo-datos.md` incluyendo:
- Descripción detallada de cada modelo
- Tablas con todos los campos, tipos y restricciones
- Relaciones entre modelos
- Diagrama ER en formato Mermaid
- Ejemplos de uso
- Flujo del proceso de reclutamiento

---

## Documentación de Arquitectura y Buenas Prácticas

**Fecha**: 2024-12-19

**Prompt**:
```
eres un experto en arquitectura de soluciones backend dame la documentacion de arquitectura  y buenas practicas de desarrollo usada en el proyecto @backend/, dame ejemplos reales del codigo donde demuestr5e el uso de estas buenas practicas,  documentalas en un archivo mackdown en la carpeta @backend/Documentacion con el nombre de BuenasPracticasdelProyecto.md
```

**Resultado**: Se creó la documentación completa de arquitectura y buenas prácticas en `/backend/Documentacion/BuenasPracticasdelProyecto.md` incluyendo:
- Arquitectura en capas (Domain, Application, Presentation)
- Patrón de arquitectura implementado
- Buenas prácticas con ejemplos reales del código
- Separación de responsabilidades
- Validación de datos en múltiples capas
- Manejo de errores tipado
- Uso de TypeScript con modo estricto
- ORM con Prisma
- Middleware y configuración de Express
- Manejo de archivos con Multer
- Configuración de herramientas (ESLint, Prettier, Jest)
- Recomendaciones para mejoras futuras

---

## Historias de Usuario Técnicas Detalladas

**Fecha**: 2024-12-19

**Prompt**:
```
Eres un experto en producto.
 A estas historias de usuario le falta detalle técnico y específico para permitir al developer ser totalmente autónomo a la hora de completarla.
 Por favor entiende la necesidad y proporciona una historia mejorada que sea más clara, específica y concisa acorde a las mejores prácticas de producto @backend/Documentacion  @README.md  incluyendo descripción completa de la funcionalidad, lista exhaustiva de campos a tocar, estructura y URL de los endpoints necesarios, ficheros a modificar acorde a la arquitectura y buenas prácticas, pasos para que la tarea se asuma como completada, cómo actualizar la documentación que sea relevante o crear tests unitarios, y requisitos no funcionales relativos a seguridad, rendimiento, etc. Devuélvela en formato markdown. dentro de la carpeta documentacion el documento se llamara Tareas.md aqui toda la historia sera una unica con sub tareas que iras marcando una vez hayas validado que se han desarrollado para ello dejaras enm cada sub tarea un cuadro con llaves [] el cual actualizaras como [x] una vez este compeltado ,  para ello debes agregar a las tareas enriquecidas del siguiente requerimiento las validaciones correspondientes tanto como uso correcto de la implementacion como validacion en la base de datos.
las historias de usaurio son las siguientes:
###
1 
GET /positions/:id/candidates
Este endpoint recogerá todos los candidatos en proceso para una determinada posición, es decir, todas las aplicaciones para un determinado positionID. Debe proporcionar la siguiente información básica:

Nombre completo del candidato (de la tabla candidate).

current_interview_step: en qué fase del proceso está el candidato (de la tabla application).

La puntuación media del candidato. Recuerda que cada entrevist (interview) realizada por el candidato tiene un score

2
PUT /candidates/:id/stage
Este endpoint actualizará la etapa del candidato movido. Permite modificar la fase actual del proceso de entrevista en la que se encuentra un candidato específico.
###
```

**Resultado**: Se creó la documentación técnica completa de historias de usuario en `/backend/Documentacion/Tareas.md` incluyendo:
- Historia 1: GET /positions/:id/candidates - Obtener candidatos en proceso
- Historia 2: PUT /candidates/:id/stage - Actualizar etapa del candidato
- Para cada historia:
  - Descripción completa de funcionalidad y contexto de negocio
  - Estructura detallada de endpoints (URL, método, parámetros)
  - Estructura completa de request/response con ejemplos JSON
  - Lista exhaustiva de campos y relaciones de base de datos
  - Consultas SQL de referencia
  - Archivos a modificar/crear según arquitectura en capas
  - Pasos de implementación detallados con sub-tareas marcables [ ]
  - Validaciones requeridas (entrada, negocio, base de datos)
  - Requisitos no funcionales (seguridad, rendimiento, escalabilidad)
  - Criterios de aceptación completos
  - Tests unitarios y de integración
  - Actualización de documentación API
  - Validaciones de implementación y uso

---

## Implementación de Historias de Usuario

**Fecha**: 2024-12-19

**Historia 1 - GET /positions/:id/candidates**:
```
ejecuta la historia 1 de @backend/Documentacion/Tareas.md
```

**Resultado**: Se implementó completamente la Historia 1 incluyendo:
- Validaciones de posición ID
- Servicio de posición con cálculo de puntuación media
- Controlador de posición con manejo de errores
- Rutas de posición registradas
- Validaciones de base de datos verificadas
- Documentación API actualizada

**Historia 2 - PUT /candidates/:id/stage**:
```
implementa la historia 2 de @backend/Documentacion/Tareas.md
```

**Resultado**: Se implementó completamente la Historia 2 incluyendo:
- Validaciones de datos de actualización (applicationId, interviewStepId)
- Servicio de aplicación con validación de flujo de entrevista
- Controlador de candidato con manejo de errores específicos (400, 404, 409, 500)
- Rutas de candidato con ruta PUT /:id/stage
- Validaciones de base de datos verificadas
- Documentación API actualizada con schema completo
- Uso de transacciones de Prisma para garantizar atomicidad
- Validación de que el paso pertenece al mismo InterviewFlow que la posición

---
implementa la historia 1 de  @backend/Documentacion/Tareas.md 

---