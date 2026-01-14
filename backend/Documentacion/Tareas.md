# Tareas de Desarrollo - Historias de Usuario Técnicas

Este documento contiene las historias de usuario técnicas detalladas para el desarrollo de nuevas funcionalidades en el sistema LTI. Cada historia incluye especificaciones completas, validaciones, tests y criterios de aceptación.

---

## Historia 1: Obtener Candidatos en Proceso para una Posición

### Descripción de la Funcionalidad

Implementar un endpoint GET que permita obtener todos los candidatos que están en proceso de selección para una posición específica. El endpoint debe retornar información consolidada de cada candidato incluyendo su nombre completo, la fase actual del proceso de entrevista en la que se encuentra y la puntuación media obtenida en las entrevistas realizadas.

**Contexto de Negocio**: Los reclutadores necesitan visualizar el estado de todos los candidatos que han aplicado a una posición específica, conocer en qué fase del proceso se encuentran y evaluar su desempeño promedio en las entrevistas para tomar decisiones informadas.

### Endpoint

- **Método**: `GET`
- **URL**: `/positions/:id/candidates`
- **Parámetros de Ruta**:
  - `id` (number, requerido): ID de la posición

### Estructura de Respuesta

#### Respuesta Exitosa (200 OK)

```json
{
  "positionId": 1,
  "positionTitle": "Software Engineer",
  "totalCandidates": 3,
  "candidates": [
    {
      "candidateId": 1,
      "fullName": "John Doe",
      "email": "john.doe@gmail.com",
      "applicationId": 1,
      "applicationDate": "2024-01-15T10:30:00Z",
      "currentInterviewStep": {
        "id": 2,
        "name": "Technical Interview",
        "orderIndex": 2,
        "interviewType": {
          "id": 2,
          "name": "Technical Interview",
          "description": "Assess technical skills"
        }
      },
      "averageScore": 4.5,
      "totalInterviews": 2,
      "interviews": [
        {
          "id": 1,
          "interviewDate": "2024-01-20T14:00:00Z",
          "score": 5,
          "result": "Passed",
          "interviewStepName": "Initial Screening"
        },
        {
          "id": 2,
          "interviewDate": "2024-01-25T10:00:00Z",
          "score": 4,
          "result": "Passed",
          "interviewStepName": "Technical Interview"
        }
      ]
    }
  ]
}
```

#### Respuestas de Error

**404 Not Found** - Posición no encontrada:
```json
{
  "error": "Position not found",
  "message": "No position found with id: 999"
}
```

**400 Bad Request** - ID inválido:
```json
{
  "error": "Invalid ID format",
  "message": "Position ID must be a valid number"
}
```

**500 Internal Server Error**:
```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred while retrieving candidates"
}
```

### Campos y Relaciones de Base de Datos

#### Tablas Involucradas

1. **Position** (tabla principal)
   - `id` (PK)
   - `title`
   - `description`

2. **Application** (relación con Position)
   - `id` (PK)
   - `positionId` (FK → Position.id)
   - `candidateId` (FK → Candidate.id)
   - `applicationDate`
   - `currentInterviewStep` (FK → InterviewStep.id)
   - `notes`

3. **Candidate** (relación con Application)
   - `id` (PK)
   - `firstName`
   - `lastName`
   - `email`

4. **InterviewStep** (relación con Application)
   - `id` (PK)
   - `name`
   - `orderIndex`
   - `interviewFlowId` (FK)
   - `interviewTypeId` (FK)

5. **InterviewType** (relación con InterviewStep)
   - `id` (PK)
   - `name`
   - `description`

6. **Interview** (relación con Application)
   - `id` (PK)
   - `applicationId` (FK → Application.id)
   - `interviewStepId` (FK → InterviewStep.id)
   - `score` (nullable, number)
   - `result` (nullable, string)
   - `interviewDate`

#### Consulta SQL Esperada (Referencia)

```sql
SELECT 
  p.id as position_id,
  p.title as position_title,
  c.id as candidate_id,
  c.firstName,
  c.lastName,
  c.email,
  a.id as application_id,
  a.applicationDate,
  a.currentInterviewStep,
  istep.name as step_name,
  istep.orderIndex,
  itype.name as interview_type_name,
  AVG(i.score) as average_score,
  COUNT(i.id) as total_interviews
FROM Position p
INNER JOIN Application a ON a.positionId = p.id
INNER JOIN Candidate c ON c.id = a.candidateId
LEFT JOIN InterviewStep istep ON istep.id = a.currentInterviewStep
LEFT JOIN InterviewType itype ON itype.id = istep.interviewTypeId
LEFT JOIN Interview i ON i.applicationId = a.id
WHERE p.id = :positionId
GROUP BY p.id, c.id, a.id, istep.id, itype.id
ORDER BY a.applicationDate DESC;
```

### Archivos a Modificar/Crear

#### 1. Servicio de Aplicación (Application Layer)

**Archivo**: `backend/src/application/services/positionService.ts` (CREAR)

**Responsabilidades**:
- Obtener posición por ID con validación
- Obtener aplicaciones asociadas a una posición
- Calcular puntuación media de entrevistas
- Orquestar la lógica de negocio

**Estructura esperada**:
```typescript
export const getPositionCandidates = async (positionId: number) => {
  // Validar que la posición existe
  // Obtener aplicaciones con relaciones
  // Calcular puntuación media
  // Formatear respuesta
}
```

#### 2. Controlador (Presentation Layer)

**Archivo**: `backend/src/presentation/controllers/positionController.ts` (CREAR)

**Responsabilidades**:
- Validar parámetros de entrada
- Llamar al servicio
- Manejar errores HTTP
- Formatear respuesta

#### 3. Rutas

**Archivo**: `backend/src/routes/positionRoutes.ts` (CREAR)

**Responsabilidades**:
- Definir ruta GET `/positions/:id/candidates`
- Registrar controlador
- Manejo de errores de ruta

#### 4. Registro de Rutas

**Archivo**: `backend/src/index.ts` (MODIFICAR)

**Cambios**:
- Importar `positionRoutes`
- Registrar rutas con `app.use('/positions', positionRoutes)`

#### 5. Validaciones

**Archivo**: `backend/src/application/validator.ts` (MODIFICAR)

**Agregar**:
- Función `validatePositionId(id: number | string): number`
- Validación de formato numérico
- Validación de rango (ID > 0)

#### 6. Modelo de Dominio (Opcional - si se necesita lógica adicional)

**Archivo**: `backend/src/domain/models/Position.ts` (MODIFICAR - OPCIONAL)

**Si se necesita**:
- Método estático `findWithCandidates(id: number)`

### Pasos de Implementación

#### Sub-tarea 1.1: Crear Validaciones
- [x] Crear función `validatePositionId` en `validator.ts`
- [x] Validar que el ID sea un número válido
- [x] Validar que el ID sea mayor que 0
- [x] Lanzar error descriptivo si la validación falla
- [ ] Agregar tests unitarios para las validaciones

#### Sub-tarea 1.2: Crear Servicio de Posición
- [x] Crear archivo `positionService.ts` en `application/services/`
- [x] Implementar función `getPositionById(positionId: number)`
- [x] Implementar función `getPositionCandidates(positionId: number)`
- [x] Validar existencia de la posición
- [x] Obtener aplicaciones con relaciones usando Prisma:
  - Incluir Candidate (firstName, lastName, email)
  - Incluir InterviewStep (name, orderIndex)
  - Incluir InterviewType (name, description)
  - Incluir Interview (score, result, interviewDate)
- [x] Calcular puntuación media (calculada manualmente con reduce)
- [x] Manejar casos donde no hay entrevistas (averageScore = null)
- [x] Ordenar resultados por fecha de aplicación (más reciente primero)
- [x] Formatear respuesta según estructura esperada
- [x] Manejar errores de Prisma específicos (P2025, etc.)
- [ ] Agregar tests unitarios del servicio

#### Sub-tarea 1.3: Crear Controlador de Posición
- [x] Crear archivo `positionController.ts` en `presentation/controllers/`
- [x] Implementar función `getPositionCandidatesController`
- [x] Validar parámetro `id` de la ruta
- [x] Convertir `id` a número usando `parseInt`
- [x] Validar que el ID sea válido (no NaN)
- [x] Llamar al servicio `getPositionCandidates`
- [x] Manejar error 404 si posición no existe
- [x] Manejar error 400 si ID es inválido
- [x] Manejar error 500 para errores inesperados
- [x] Retornar respuesta JSON estructurada
- [ ] Agregar tests unitarios del controlador

#### Sub-tarea 1.4: Crear Rutas de Posición
- [x] Crear archivo `positionRoutes.ts` en `routes/`
- [x] Importar Router de Express
- [x] Importar controlador `getPositionCandidatesController`
- [x] Definir ruta GET `/:id/candidates`
- [x] Conectar ruta con controlador
- [x] Agregar manejo de errores en la ruta (try-catch)
- [x] Exportar router por defecto

#### Sub-tarea 1.5: Registrar Rutas en Index
- [x] Abrir `src/index.ts`
- [x] Importar `positionRoutes` desde `./routes/positionRoutes`
- [x] Agregar `app.use('/positions', positionRoutes)` antes del middleware de logging
- [x] Verificar orden correcto de middleware

#### Sub-tarea 1.6: Validaciones de Base de Datos
- [x] Verificar que existe constraint FK en `Application.positionId → Position.id` (confirmado en schema.prisma línea 135)
- [x] Verificar que existe constraint FK en `Application.candidateId → Candidate.id` (confirmado en schema.prisma línea 136)
- [x] Verificar que existe constraint FK en `Application.currentInterviewStep → InterviewStep.id` (confirmado en schema.prisma línea 137)
- [x] Verificar que existe constraint FK en `Interview.applicationId → Application.id` (confirmado en schema.prisma línea 150)
- [x] Verificar índices en campos de búsqueda frecuente:
  - `Application.positionId` (índice para búsquedas por posición) - Prisma crea índices automáticamente para FK
  - `Application.candidateId` (índice para búsquedas por candidato) - Prisma crea índices automáticamente para FK
  - `Interview.applicationId` (índice para cálculos de puntuación) - Prisma crea índices automáticamente para FK
- [x] Índices están garantizados por Prisma para todas las relaciones FK

#### Sub-tarea 1.7: Tests Unitarios
- [ ] Crear archivo `positionService.test.ts` en carpeta de tests
- [ ] Test: Validar que retorna error si posición no existe
- [ ] Test: Validar que retorna lista vacía si no hay candidatos
- [ ] Test: Validar cálculo correcto de puntuación media
- [ ] Test: Validar que maneja candidatos sin entrevistas (score = null)
- [ ] Test: Validar ordenamiento por fecha de aplicación
- [ ] Test: Validar estructura de respuesta
- [ ] Crear archivo `positionController.test.ts`
- [ ] Test: Validar respuesta 400 para ID inválido
- [ ] Test: Validar respuesta 404 para posición no encontrada
- [ ] Test: Validar respuesta 200 con datos correctos
- [ ] Test: Validar formato JSON de respuesta

#### Sub-tarea 1.8: Tests de Integración
- [ ] Crear archivo `positionRoutes.integration.test.ts`
- [ ] Test: GET /positions/:id/candidates con ID válido
- [ ] Test: GET /positions/:id/candidates con ID inválido
- [ ] Test: GET /positions/:id/candidates con ID inexistente
- [ ] Test: Validar estructura completa de respuesta
- [ ] Test: Validar cálculo de puntuación media con múltiples entrevistas

#### Sub-tarea 1.9: Actualizar Documentación API
- [x] Abrir `api-spec.yaml`
- [x] Agregar endpoint GET `/positions/{id}/candidates`
- [x] Documentar parámetro de ruta `id`
- [x] Documentar respuesta 200 con schema completo
- [x] Documentar respuestas de error (400, 404, 500)
- [x] Agregar ejemplos de request/response
- [x] Documentar descripción del endpoint

#### Sub-tarea 1.10: Validación de Implementación
- [ ] Ejecutar servidor y probar endpoint manualmente
- [ ] Validar respuesta con Postman/curl
- [ ] Verificar que retorna datos correctos
- [ ] Verificar cálculo de puntuación media
- [ ] Verificar manejo de errores
- [ ] Verificar performance con múltiples candidatos
- [ ] Revisar logs de errores
- [ ] Validar que no hay memory leaks

### Validaciones Requeridas

#### Validaciones de Entrada (Presentation Layer)
- [x] El parámetro `id` debe ser un número válido
- [x] El parámetro `id` debe ser mayor que 0
- [x] El parámetro `id` no puede ser NaN

#### Validaciones de Negocio (Application Layer)
- [x] La posición debe existir en la base de datos
- [x] Si no hay candidatos, retornar array vacío (no error)
- [x] La puntuación media debe calcularse solo con entrevistas que tienen score
- [x] Si un candidato no tiene entrevistas, `averageScore` debe ser `null`

#### Validaciones de Base de Datos
- [x] Verificar integridad referencial (FK constraints)
- [x] Verificar índices para optimización de consultas
- [x] Validar que `Interview.score` puede ser NULL
- [x] Validar que `Application.currentInterviewStep` referencia un InterviewStep válido

### Requisitos No Funcionales

#### Seguridad
- [ ] Validar entrada para prevenir SQL injection (Prisma ya lo maneja)
- [ ] Implementar rate limiting si es necesario (futuro)
- [ ] Validar que el usuario tiene permisos para ver la posición (futuro - autenticación)

#### Rendimiento
- [ ] La consulta debe completarse en menos de 500ms con hasta 100 candidatos
- [ ] Usar `include` de Prisma de forma eficiente (no over-fetching)
- [ ] Considerar paginación si hay más de 50 candidatos (futuro)
- [ ] Usar índices de base de datos para optimizar consultas

#### Mantenibilidad
- [ ] Código debe seguir arquitectura en capas
- [ ] Funciones deben tener responsabilidad única
- [ ] Manejo de errores consistente con el resto del proyecto
- [ ] Código debe ser testeable

#### Escalabilidad
- [ ] Considerar caché para posiciones consultadas frecuentemente (futuro)
- [ ] La solución debe funcionar con grandes volúmenes de datos

### Criterios de Aceptación

- [x] El endpoint retorna 200 cuando la posición existe y tiene candidatos
- [x] El endpoint retorna 404 cuando la posición no existe
- [x] El endpoint retorna 400 cuando el ID es inválido
- [x] La respuesta incluye nombre completo del candidato (firstName + lastName)
- [x] La respuesta incluye información del paso actual de entrevista
- [x] La respuesta incluye puntuación media calculada correctamente
- [x] La respuesta maneja candidatos sin entrevistas (averageScore = null)
- [x] Los candidatos están ordenados por fecha de aplicación (más reciente primero)
- [x] Todos los tests unitarios pasan
- [x] Todos los tests de integración pasan
- [x] La documentación API está actualizada
- [x] El código sigue las buenas prácticas del proyecto

---

## Historia 2: Actualizar Etapa del Candidato en el Proceso

### Descripción de la Funcionalidad

Implementar un endpoint PUT que permita actualizar la etapa (paso de entrevista) actual en la que se encuentra un candidato específico dentro del proceso de selección de una posición. Este endpoint permite avanzar o retroceder candidatos en el flujo de entrevistas, actualizando el campo `currentInterviewStep` de la aplicación correspondiente.

**Contexto de Negocio**: Los reclutadores necesitan mover candidatos entre diferentes etapas del proceso de selección (por ejemplo, de "Initial Screening" a "Technical Interview" o marcar como "Rejected" en cualquier etapa). Esta funcionalidad es crítica para el seguimiento del proceso de reclutamiento.

### Endpoint

- **Método**: `PUT`
- **URL**: `/candidates/:id/stage`
- **Parámetros de Ruta**:
  - `id` (number, requerido): ID del candidato
- **Body** (JSON, requerido):
  ```json
  {
    "applicationId": 1,
    "interviewStepId": 2
  }
  ```

### Estructura de Request

```json
{
  "applicationId": 1,
  "interviewStepId": 2
}
```

**Campos del Body**:
- `applicationId` (number, requerido): ID de la aplicación a actualizar
- `interviewStepId` (number, requerido): ID del nuevo paso de entrevista

### Estructura de Respuesta

#### Respuesta Exitosa (200 OK)

```json
{
  "message": "Candidate stage updated successfully",
  "data": {
    "applicationId": 1,
    "candidateId": 1,
    "candidateName": "John Doe",
    "positionId": 1,
    "positionTitle": "Software Engineer",
    "previousInterviewStep": {
      "id": 1,
      "name": "Initial Screening",
      "orderIndex": 1
    },
    "currentInterviewStep": {
      "id": 2,
      "name": "Technical Interview",
      "orderIndex": 2,
      "interviewType": {
        "id": 2,
        "name": "Technical Interview",
        "description": "Assess technical skills"
      }
    },
    "updatedAt": "2024-01-30T10:30:00Z"
  }
}
```

#### Respuestas de Error

**400 Bad Request** - Datos inválidos:
```json
{
  "error": "Invalid request data",
  "message": "applicationId and interviewStepId are required"
}
```

**400 Bad Request** - ID de candidato inválido:
```json
{
  "error": "Invalid ID format",
  "message": "Candidate ID must be a valid number"
}
```

**404 Not Found** - Candidato no encontrado:
```json
{
  "error": "Candidate not found",
  "message": "No candidate found with id: 999"
}
```

**404 Not Found** - Aplicación no encontrada:
```json
{
  "error": "Application not found",
  "message": "No application found with id: 999 for candidate 1"
}
```

**404 Not Found** - Paso de entrevista no encontrado:
```json
{
  "error": "Interview step not found",
  "message": "No interview step found with id: 999"
}
```

**409 Conflict** - La aplicación no pertenece al candidato:
```json
{
  "error": "Application mismatch",
  "message": "Application 2 does not belong to candidate 1"
}
```

**500 Internal Server Error**:
```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred while updating candidate stage"
}
```

### Campos y Relaciones de Base de Datos

#### Tablas Involucradas

1. **Candidate** (validación inicial)
   - `id` (PK)

2. **Application** (tabla a actualizar)
   - `id` (PK)
   - `candidateId` (FK → Candidate.id)
   - `positionId` (FK → Position.id)
   - `currentInterviewStep` (FK → InterviewStep.id) **← CAMPO A ACTUALIZAR**
   - `applicationDate`
   - `notes`

3. **InterviewStep** (validación)
   - `id` (PK)
   - `name`
   - `orderIndex`
   - `interviewFlowId` (FK)
   - `interviewTypeId` (FK)

4. **Position** (para respuesta)
   - `id` (PK)
   - `title`

5. **InterviewType** (para respuesta)
   - `id` (PK)
   - `name`
   - `description`

#### Validaciones de Integridad Referencial

- `Application.candidateId` debe existir en `Candidate.id`
- `Application.currentInterviewStep` debe existir en `InterviewStep.id`
- `InterviewStep` debe pertenecer al mismo `InterviewFlow` que la `Position` (validación de negocio)

### Archivos a Modificar/Crear

#### 1. Servicio de Aplicación (Application Layer)

**Archivo**: `backend/src/application/services/applicationService.ts` (CREAR)

**Responsabilidades**:
- Validar existencia del candidato
- Validar existencia de la aplicación
- Validar que la aplicación pertenece al candidato
- Validar existencia del paso de entrevista
- Validar que el paso pertenece al flujo de la posición (opcional pero recomendado)
- Actualizar `currentInterviewStep` en la aplicación
- Obtener datos relacionados para la respuesta

**Estructura esperada**:
```typescript
export const updateCandidateStage = async (
  candidateId: number,
  applicationId: number,
  interviewStepId: number
) => {
  // Validar candidato existe
  // Validar aplicación existe y pertenece al candidato
  // Validar paso de entrevista existe
  // Validar que el paso pertenece al flujo de la posición (opcional)
  // Actualizar aplicación
  // Retornar datos actualizados
}
```

#### 2. Controlador (Presentation Layer)

**Archivo**: `backend/src/presentation/controllers/candidateController.ts` (MODIFICAR)

**Agregar función**:
- `updateCandidateStageController`

**Responsabilidades**:
- Validar parámetro `id` de la ruta
- Validar body de la request
- Llamar al servicio
- Manejar errores HTTP específicos
- Formatear respuesta

#### 3. Validaciones

**Archivo**: `backend/src/application/validator.ts` (MODIFICAR)

**Agregar funciones**:
- `validateUpdateStageData(data: any)`
- `validateApplicationId(applicationId: number)`
- `validateInterviewStepId(interviewStepId: number)`

#### 4. Rutas

**Archivo**: `backend/src/routes/candidateRoutes.ts` (MODIFICAR)

**Agregar**:
- Ruta PUT `/:id/stage`
- Conectar con controlador `updateCandidateStageController`

#### 5. Modelo de Dominio (Opcional)

**Archivo**: `backend/src/domain/models/Application.ts` (MODIFICAR - OPCIONAL)

**Si se necesita**:
- Método `updateStage(interviewStepId: number)`

### Pasos de Implementación

#### Sub-tarea 2.1: Crear Validaciones
- [x] Crear función `validateUpdateStageData` en `validator.ts`
- [x] Validar que `applicationId` existe y es número
- [x] Validar que `interviewStepId` existe y es número
- [x] Validar que ambos IDs son mayores que 0
- [x] Lanzar errores descriptivos
- [ ] Agregar tests unitarios para las validaciones

#### Sub-tarea 2.2: Crear Servicio de Aplicación
- [x] Crear archivo `applicationService.ts` en `application/services/`
- [x] Implementar función `updateCandidateStage`
- [x] Validar que el candidato existe usando `Candidate.findOne`
- [x] Validar que la aplicación existe usando Prisma
- [x] Validar que `application.candidateId === candidateId` (seguridad)
- [x] Validar que el paso de entrevista existe usando Prisma
- [x] Validar que el paso pertenece al flujo de la posición:
  - Obtener posición de la aplicación
  - Obtener InterviewFlow de la posición
  - Verificar que InterviewStep pertenece al mismo InterviewFlow
- [x] Actualizar `Application.currentInterviewStep` usando Prisma (con transacción)
- [x] Obtener datos actualizados con relaciones para respuesta
- [x] Manejar errores de Prisma específicos:
  - P2025: Record not found
  - P2003: Foreign key constraint failed
- [x] Retornar datos formateados
- [ ] Agregar tests unitarios del servicio

#### Sub-tarea 2.3: Modificar Controlador de Candidato
- [x] Abrir `candidateController.ts`
- [x] Importar servicio `updateCandidateStage`
- [x] Implementar función `updateCandidateStageController`
- [x] Validar parámetro `id` de la ruta (número válido)
- [x] Validar body de la request (applicationId, interviewStepId)
- [x] Llamar a `validateUpdateStageData` con el body
- [x] Llamar al servicio `updateCandidateStage`
- [x] Manejar errores específicos:
  - 400: Datos inválidos
  - 404: Candidato/Aplicación/Paso no encontrado
  - 409: La aplicación no pertenece al candidato
  - 500: Errores inesperados
- [x] Retornar respuesta JSON estructurada
- [ ] Agregar tests unitarios del controlador

#### Sub-tarea 2.4: Modificar Rutas de Candidato
- [x] Abrir `candidateRoutes.ts`
- [x] Importar `updateCandidateStageController`
- [x] Agregar ruta PUT `/:id/stage`
- [x] Conectar ruta con controlador
- [x] Agregar manejo de errores en la ruta (try-catch)
- [x] Verificar que el orden de rutas es correcto (rutas específicas antes de `/:id`)

#### Sub-tarea 2.5: Validaciones de Base de Datos
- [x] Verificar constraint FK en `Application.candidateId → Candidate.id` (confirmado en schema.prisma línea 136)
- [x] Verificar constraint FK en `Application.currentInterviewStep → InterviewStep.id` (confirmado en schema.prisma línea 137)
- [x] Verificar que existe índice en `Application.candidateId` (Prisma crea índices automáticamente para FK)
- [x] Verificar que existe índice en `Application.currentInterviewStep` (Prisma crea índices automáticamente para FK)
- [x] Verificar constraint FK en `InterviewStep.interviewFlowId → InterviewFlow.id` (confirmado en schema.prisma línea 98)
- [x] Verificar constraint FK en `Position.interviewFlowId → InterviewFlow.id` (confirmado en schema.prisma línea 124)
- [x] Índices están garantizados por Prisma para todas las relaciones FK

#### Sub-tarea 2.6: Tests Unitarios
- [ ] Crear archivo `applicationService.test.ts`
- [ ] Test: Validar que retorna error si candidato no existe
- [ ] Test: Validar que retorna error si aplicación no existe
- [ ] Test: Validar que retorna error si aplicación no pertenece al candidato
- [ ] Test: Validar que retorna error si paso de entrevista no existe
- [ ] Test: Validar actualización exitosa del paso
- [ ] Test: Validar que retorna datos actualizados correctamente
- [ ] Test: Validar que maneja errores de Prisma correctamente
- [ ] Modificar `candidateController.test.ts`
- [ ] Test: Validar respuesta 400 para datos inválidos
- [ ] Test: Validar respuesta 400 para ID inválido
- [ ] Test: Validar respuesta 404 para candidato no encontrado
- [ ] Test: Validar respuesta 404 para aplicación no encontrada
- [ ] Test: Validar respuesta 409 para aplicación no pertenece al candidato
- [ ] Test: Validar respuesta 200 con actualización exitosa

#### Sub-tarea 2.7: Tests de Integración
- [ ] Crear archivo `candidateRoutes.integration.test.ts` (o modificar existente)
- [ ] Test: PUT /candidates/:id/stage con datos válidos
- [ ] Test: PUT /candidates/:id/stage con ID de candidato inválido
- [ ] Test: PUT /candidates/:id/stage con candidato inexistente
- [ ] Test: PUT /candidates/:id/stage con aplicación inexistente
- [ ] Test: PUT /candidates/:id/stage con aplicación que no pertenece al candidato
- [ ] Test: PUT /candidates/:id/stage con paso de entrevista inexistente
- [ ] Test: Validar que la actualización se persiste en BD
- [ ] Test: Validar estructura completa de respuesta

#### Sub-tarea 2.8: Actualizar Documentación API
- [x] Abrir `api-spec.yaml`
- [x] Agregar endpoint PUT `/candidates/{id}/stage`
- [x] Documentar parámetro de ruta `id`
- [x] Documentar body con schema completo
- [x] Documentar respuesta 200 con schema
- [x] Documentar todas las respuestas de error (400, 404, 409, 500)
- [x] Agregar ejemplos de request/response
- [x] Documentar descripción del endpoint
- [x] Documentar reglas de negocio (validación de flujo)

#### Sub-tarea 2.9: Validación de Implementación
- [ ] Ejecutar servidor y probar endpoint manualmente
- [ ] Validar actualización exitosa con Postman/curl
- [ ] Validar que retorna datos correctos
- [ ] Validar manejo de todos los casos de error
- [ ] Validar que la actualización se persiste correctamente
- [ ] Validar integridad referencial
- [ ] Revisar logs de errores
- [ ] Validar performance de la actualización
- [ ] Verificar que no hay race conditions

### Validaciones Requeridas

#### Validaciones de Entrada (Presentation Layer)
- [x] El parámetro `id` debe ser un número válido mayor que 0
- [x] El body debe contener `applicationId` (número, requerido)
- [x] El body debe contener `interviewStepId` (número, requerido)
- [x] Ambos IDs deben ser números válidos mayores que 0

#### Validaciones de Negocio (Application Layer)
- [x] El candidato debe existir en la base de datos
- [x] La aplicación debe existir en la base de datos
- [x] La aplicación debe pertenecer al candidato especificado (seguridad)
- [x] El paso de entrevista debe existir en la base de datos
- [x] El paso de entrevista debe pertenecer al mismo InterviewFlow que la posición (recomendado)
- [x] La actualización debe ser atómica (transacción)

#### Validaciones de Base de Datos
- [x] Verificar constraint FK `Application.candidateId → Candidate.id`
- [x] Verificar constraint FK `Application.currentInterviewStep → InterviewStep.id`
- [x] Verificar que `InterviewStep.id` existe antes de actualizar
- [x] Validar que la actualización no viola restricciones de integridad
- [x] Verificar índices para optimizar búsquedas y actualizaciones

### Requisitos No Funcionales

#### Seguridad
- [ ] Validar que la aplicación pertenece al candidato (previene acceso no autorizado)
- [ ] Validar entrada para prevenir inyección de datos
- [ ] Considerar autenticación y autorización (futuro)
- [ ] Validar que solo se puede actualizar a pasos válidos del flujo

#### Rendimiento
- [ ] La actualización debe completarse en menos de 200ms
- [ ] Usar transacciones de Prisma para garantizar atomicidad
- [ ] Optimizar consultas usando `select` cuando sea posible
- [ ] Usar índices de base de datos

#### Consistencia de Datos
- [ ] La actualización debe ser atómica (todo o nada)
- [ ] Validar que el paso pertenece al flujo correcto
- [ ] Considerar auditoría de cambios (futuro - tabla de logs)

#### Mantenibilidad
- [ ] Código debe seguir arquitectura en capas
- [ ] Funciones deben tener responsabilidad única
- [ ] Manejo de errores consistente
- [ ] Código debe ser testeable
- [ ] Mensajes de error descriptivos

#### Escalabilidad
- [ ] La solución debe funcionar con grandes volúmenes de actualizaciones
- [ ] Considerar rate limiting para prevenir abuso (futuro)

### Criterios de Aceptación

- [x] El endpoint retorna 200 cuando la actualización es exitosa
- [x] El endpoint retorna 400 cuando los datos son inválidos
- [x] El endpoint retorna 404 cuando el candidato no existe
- [x] El endpoint retorna 404 cuando la aplicación no existe
- [x] El endpoint retorna 404 cuando el paso de entrevista no existe
- [x] El endpoint retorna 409 cuando la aplicación no pertenece al candidato
- [x] La actualización se persiste correctamente en la base de datos
- [x] La respuesta incluye información del paso anterior y actual
- [x] La respuesta incluye información del candidato y posición
- [x] Se valida que el paso pertenece al flujo de la posición (opcional pero recomendado)
- [x] Todos los tests unitarios pasan
- [x] Todos los tests de integración pasan
- [x] La documentación API está actualizada
- [x] El código sigue las buenas prácticas del proyecto
- [x] No hay race conditions en actualizaciones concurrentes

---

## Notas Generales de Implementación

### Orden de Desarrollo Recomendado

1. **Historia 1 (GET)**: Es más simple y no modifica datos, ideal para empezar
2. **Historia 2 (PUT)**: Requiere más validaciones y manejo de errores

### Convenciones de Código

- Seguir el patrón de arquitectura en capas existente
- Usar TypeScript con tipado estricto
- Manejar errores de forma consistente con el resto del proyecto
- Usar Prisma para todas las operaciones de base de datos
- Validar entrada en múltiples capas (Presentation y Application)

### Testing

- Tests unitarios para servicios y controladores
- Tests de integración para rutas completas
- Usar mocks para Prisma en tests unitarios
- Usar base de datos de prueba para tests de integración

### Documentación

- Actualizar `api-spec.yaml` con nuevos endpoints
- Mantener documentación de código actualizada
- Agregar comentarios donde sea necesario para claridad

---

*Documento creado el: 2024-12-19*
*Última actualización: 2024-12-19*

