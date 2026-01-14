# Documentación del Modelo de Datos

## Descripción General

Este documento describe el modelo de datos del sistema de gestión de reclutamiento y entrevistas. El modelo está implementado usando Prisma ORM y utiliza PostgreSQL como base de datos.

El sistema gestiona el proceso completo de reclutamiento, desde la creación de posiciones de trabajo hasta la realización de entrevistas y evaluación de candidatos.

---

## Diagrama del Modelo de Datos

```mermaid
erDiagram
    Candidate ||--o{ Education : "tiene"
    Candidate ||--o{ WorkExperience : "tiene"
    Candidate ||--o{ Resume : "tiene"
    Candidate ||--o{ Application : "aplica"
    
    Company ||--o{ Employee : "emplea"
    Company ||--o{ Position : "ofrece"
    
    InterviewFlow ||--o{ InterviewStep : "contiene"
    InterviewFlow ||--o{ Position : "define"
    
    InterviewType ||--o{ InterviewStep : "clasifica"
    
    InterviewStep ||--o{ Application : "procesa"
    InterviewStep ||--o{ Interview : "realiza"
    
    Position ||--o{ Application : "recibe"
    
    Application ||--o{ Interview : "genera"
    
    Employee ||--o{ Interview : "conduce"
    
    Candidate {
        int id PK
        string firstName
        string lastName
        string email UK
        string phone
        string address
    }
    
    Education {
        int id PK
        string institution
        string title
        datetime startDate
        datetime endDate
        int candidateId FK
    }
    
    WorkExperience {
        int id PK
        string company
        string position
        string description
        datetime startDate
        datetime endDate
        int candidateId FK
    }
    
    Resume {
        int id PK
        string filePath
        string fileType
        datetime uploadDate
        int candidateId FK
    }
    
    Company {
        int id PK
        string name UK
    }
    
    Employee {
        int id PK
        int companyId FK
        string name
        string email UK
        string role
        boolean isActive
    }
    
    InterviewType {
        int id PK
        string name
        string description
    }
    
    InterviewFlow {
        int id PK
        string description
    }
    
    InterviewStep {
        int id PK
        int interviewFlowId FK
        int interviewTypeId FK
        string name
        int orderIndex
    }
    
    Position {
        int id PK
        int companyId FK
        int interviewFlowId FK
        string title
        string description
        string status
        boolean isVisible
        string location
        string jobDescription
        string requirements
        string responsibilities
        float salaryMin
        float salaryMax
        string employmentType
        string benefits
        string companyDescription
        datetime applicationDeadline
        string contactInfo
    }
    
    Application {
        int id PK
        int positionId FK
        int candidateId FK
        datetime applicationDate
        int currentInterviewStep FK
        string notes
    }
    
    Interview {
        int id PK
        int applicationId FK
        int interviewStepId FK
        int employeeId FK
        datetime interviewDate
        string result
        int score
        string notes
    }
```

---

## Modelos de Datos

### 1. Candidate (Candidato)

Representa a un candidato que puede aplicar a posiciones de trabajo.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único del candidato |
| `firstName` | String | VarChar(100), Requerido | Nombre del candidato |
| `lastName` | String | VarChar(100), Requerido | Apellido del candidato |
| `email` | String | VarChar(255), Único, Requerido | Correo electrónico del candidato |
| `phone` | String | VarChar(15), Opcional | Número de teléfono |
| `address` | String | VarChar(100), Opcional | Dirección del candidato |

**Relaciones:**
- `educations`: Uno a muchos con `Education` - Un candidato puede tener múltiples registros educativos
- `workExperiences`: Uno a muchos con `WorkExperience` - Un candidato puede tener múltiples experiencias laborales
- `resumes`: Uno a muchos con `Resume` - Un candidato puede tener múltiples currículums
- `applications`: Uno a muchos con `Application` - Un candidato puede aplicar a múltiples posiciones

---

### 2. Education (Educación)

Almacena el historial educativo de un candidato.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único del registro educativo |
| `institution` | String | VarChar(100), Requerido | Nombre de la institución educativa |
| `title` | String | VarChar(250), Requerido | Título o grado obtenido |
| `startDate` | DateTime | Requerido | Fecha de inicio de los estudios |
| `endDate` | DateTime | Opcional | Fecha de finalización de los estudios (null si está en curso) |
| `candidateId` | Int | FK, Requerido | Referencia al candidato |

**Relaciones:**
- `candidate`: Muchos a uno con `Candidate` - Cada educación pertenece a un candidato

---

### 3. WorkExperience (Experiencia Laboral)

Almacena el historial laboral de un candidato.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único del registro de experiencia |
| `company` | String | VarChar(100), Requerido | Nombre de la empresa |
| `position` | String | VarChar(100), Requerido | Posición o cargo ocupado |
| `description` | String | VarChar(200), Opcional | Descripción de las responsabilidades |
| `startDate` | DateTime | Requerido | Fecha de inicio del trabajo |
| `endDate` | DateTime | Opcional | Fecha de finalización (null si es trabajo actual) |
| `candidateId` | Int | FK, Requerido | Referencia al candidato |

**Relaciones:**
- `candidate`: Muchos a uno con `Candidate` - Cada experiencia laboral pertenece a un candidato

---

### 4. Resume (Currículum)

Almacena información sobre los archivos de currículum subidos por los candidatos.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único del currículum |
| `filePath` | String | VarChar(500), Requerido | Ruta del archivo en el sistema |
| `fileType` | String | VarChar(50), Requerido | Tipo MIME del archivo (ej: application/pdf) |
| `uploadDate` | DateTime | Requerido | Fecha y hora de carga del archivo |
| `candidateId` | Int | FK, Requerido | Referencia al candidato |

**Relaciones:**
- `candidate`: Muchos a uno con `Candidate` - Cada currículum pertenece a un candidato

---

### 5. Company (Empresa)

Representa a las empresas que publican posiciones de trabajo.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único de la empresa |
| `name` | String | Único, Requerido | Nombre de la empresa |

**Relaciones:**
- `employees`: Uno a muchos con `Employee` - Una empresa puede tener múltiples empleados
- `positions`: Uno a muchos con `Position` - Una empresa puede publicar múltiples posiciones

---

### 6. Employee (Empleado)

Representa a los empleados de una empresa que pueden realizar entrevistas.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único del empleado |
| `companyId` | Int | FK, Requerido | Referencia a la empresa |
| `name` | String | Requerido | Nombre del empleado |
| `email` | String | Único, Requerido | Correo electrónico del empleado |
| `role` | String | Requerido | Rol o cargo del empleado |
| `isActive` | Boolean | Default: true | Indica si el empleado está activo |

**Relaciones:**
- `company`: Muchos a uno con `Company` - Cada empleado pertenece a una empresa
- `interviews`: Uno a muchos con `Interview` - Un empleado puede realizar múltiples entrevistas

---

### 7. InterviewType (Tipo de Entrevista)

Define los diferentes tipos de entrevistas que se pueden realizar.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único del tipo de entrevista |
| `name` | String | Requerido | Nombre del tipo de entrevista (ej: "HR Interview", "Technical Interview") |
| `description` | String | Opcional | Descripción del tipo de entrevista |

**Relaciones:**
- `interviewSteps`: Uno a muchos con `InterviewStep` - Un tipo de entrevista puede usarse en múltiples pasos

---

### 8. InterviewFlow (Flujo de Entrevista)

Define un flujo completo de entrevistas que se aplica a una posición.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único del flujo |
| `description` | String | Opcional | Descripción del flujo de entrevista |

**Relaciones:**
- `interviewSteps`: Uno a muchos con `InterviewStep` - Un flujo contiene múltiples pasos ordenados
- `positions`: Uno a muchos con `Position` - Un flujo puede aplicarse a múltiples posiciones

---

### 9. InterviewStep (Paso de Entrevista)

Representa un paso específico dentro de un flujo de entrevista.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único del paso |
| `interviewFlowId` | Int | FK, Requerido | Referencia al flujo de entrevista |
| `interviewTypeId` | Int | FK, Requerido | Referencia al tipo de entrevista |
| `name` | String | Requerido | Nombre del paso (ej: "Initial Screening") |
| `orderIndex` | Int | Requerido | Orden del paso dentro del flujo |

**Relaciones:**
- `interviewFlow`: Muchos a uno con `InterviewFlow` - Cada paso pertenece a un flujo
- `interviewType`: Muchos a uno con `InterviewType` - Cada paso tiene un tipo de entrevista
- `applications`: Uno a muchos con `Application` - Un paso puede estar asociado a múltiples aplicaciones
- `interviews`: Uno a muchos con `Interview` - Un paso puede tener múltiples entrevistas realizadas

---

### 10. Position (Posición de Trabajo)

Representa una posición de trabajo publicada por una empresa.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único de la posición |
| `companyId` | Int | FK, Requerido | Referencia a la empresa |
| `interviewFlowId` | Int | FK, Requerido | Referencia al flujo de entrevista |
| `title` | String | Requerido | Título de la posición |
| `description` | String | Requerido | Descripción breve de la posición |
| `status` | String | Default: "Draft" | Estado de la posición (ej: "Draft", "Open", "Closed") |
| `isVisible` | Boolean | Default: false | Indica si la posición es visible públicamente |
| `location` | String | Requerido | Ubicación del trabajo |
| `jobDescription` | String | Requerido | Descripción detallada del trabajo |
| `requirements` | String | Opcional | Requisitos para la posición |
| `responsibilities` | String | Opcional | Responsabilidades del puesto |
| `salaryMin` | Float | Opcional | Salario mínimo |
| `salaryMax` | Float | Opcional | Salario máximo |
| `employmentType` | String | Opcional | Tipo de empleo (ej: "Full-time", "Part-time") |
| `benefits` | String | Opcional | Beneficios ofrecidos |
| `companyDescription` | String | Opcional | Descripción de la empresa |
| `applicationDeadline` | DateTime | Opcional | Fecha límite para aplicar |
| `contactInfo` | String | Opcional | Información de contacto |

**Relaciones:**
- `company`: Muchos a uno con `Company` - Cada posición pertenece a una empresa
- `interviewFlow`: Muchos a uno con `InterviewFlow` - Cada posición tiene un flujo de entrevista asociado
- `applications`: Uno a muchos con `Application` - Una posición puede recibir múltiples aplicaciones

---

### 11. Application (Aplicación)

Representa una aplicación de un candidato a una posición de trabajo.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único de la aplicación |
| `positionId` | Int | FK, Requerido | Referencia a la posición |
| `candidateId` | Int | FK, Requerido | Referencia al candidato |
| `applicationDate` | DateTime | Requerido | Fecha de la aplicación |
| `currentInterviewStep` | Int | FK, Requerido | Paso actual del proceso de entrevista |
| `notes` | String | Opcional | Notas adicionales sobre la aplicación |

**Relaciones:**
- `position`: Muchos a uno con `Position` - Cada aplicación es para una posición
- `candidate`: Muchos a uno con `Candidate` - Cada aplicación pertenece a un candidato
- `interviewStep`: Muchos a uno con `InterviewStep` - Indica el paso actual del proceso
- `interviews`: Uno a muchos con `Interview` - Una aplicación puede tener múltiples entrevistas

---

### 12. Interview (Entrevista)

Representa una entrevista realizada como parte del proceso de selección.

**Campos:**

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | Int | PK, Auto-incremento | Identificador único de la entrevista |
| `applicationId` | Int | FK, Requerido | Referencia a la aplicación |
| `interviewStepId` | Int | FK, Requerido | Referencia al paso de entrevista |
| `employeeId` | Int | FK, Requerido | Referencia al empleado que realiza la entrevista |
| `interviewDate` | DateTime | Requerido | Fecha y hora de la entrevista |
| `result` | String | Opcional | Resultado de la entrevista (ej: "Passed", "Failed") |
| `score` | Int | Opcional | Puntuación de la entrevista |
| `notes` | String | Opcional | Notas sobre la entrevista |

**Relaciones:**
- `application`: Muchos a uno con `Application` - Cada entrevista pertenece a una aplicación
- `interviewStep`: Muchos a uno con `InterviewStep` - Cada entrevista corresponde a un paso específico
- `employee`: Muchos a uno con `Employee` - Cada entrevista es realizada por un empleado

---

## Resumen de Relaciones

### Relaciones Uno a Muchos (1:N)

1. **Candidate → Education**: Un candidato puede tener múltiples registros educativos
2. **Candidate → WorkExperience**: Un candidato puede tener múltiples experiencias laborales
3. **Candidate → Resume**: Un candidato puede tener múltiples currículums
4. **Candidate → Application**: Un candidato puede aplicar a múltiples posiciones
5. **Company → Employee**: Una empresa puede tener múltiples empleados
6. **Company → Position**: Una empresa puede publicar múltiples posiciones
7. **InterviewFlow → InterviewStep**: Un flujo contiene múltiples pasos ordenados
8. **InterviewFlow → Position**: Un flujo puede aplicarse a múltiples posiciones
9. **InterviewType → InterviewStep**: Un tipo de entrevista puede usarse en múltiples pasos
10. **InterviewStep → Application**: Un paso puede estar asociado a múltiples aplicaciones
11. **InterviewStep → Interview**: Un paso puede tener múltiples entrevistas realizadas
12. **Position → Application**: Una posición puede recibir múltiples aplicaciones
13. **Application → Interview**: Una aplicación puede tener múltiples entrevistas
14. **Employee → Interview**: Un empleado puede realizar múltiples entrevistas

---

## Flujo del Proceso de Reclutamiento

1. **Creación de Posición**: Una empresa crea una posición de trabajo y asigna un flujo de entrevista
2. **Aplicación**: Un candidato aplica a una posición, creando un registro de `Application`
3. **Proceso de Entrevista**: La aplicación avanza a través de los pasos definidos en el `InterviewFlow`
4. **Realización de Entrevistas**: Los empleados realizan entrevistas en cada paso, registrando resultados y puntuaciones
5. **Seguimiento**: El sistema rastrea el paso actual de cada aplicación mediante `currentInterviewStep`

---

## Notas Técnicas

- **Base de Datos**: PostgreSQL
- **ORM**: Prisma
- **Tipos de Datos**: Los campos de texto utilizan `VarChar` con límites específicos para optimizar el almacenamiento
- **Índices**: Los campos `email` en `Candidate` y `Employee` tienen restricción única, creando índices automáticamente
- **Valores por Defecto**: Varios campos tienen valores por defecto (`status`, `isVisible`, `isActive`)
- **Campos Opcionales**: Los campos opcionales permiten flexibilidad en el modelo (ej: `endDate` en experiencias laborales puede ser null si es el trabajo actual)

---

## Ejemplos de Uso

### Crear un Candidato con Educación y Experiencia

```typescript
const candidate = await prisma.candidate.create({
  data: {
    firstName: 'Juan',
    lastName: 'Pérez',
    email: 'juan.perez@example.com',
    phone: '1234567890',
    educations: {
      create: {
        institution: 'Universidad Nacional',
        title: 'Ingeniería de Sistemas',
        startDate: new Date('2015-01-01'),
        endDate: new Date('2019-12-31'),
      },
    },
    workExperiences: {
      create: {
        company: 'Tech Corp',
        position: 'Desarrollador Senior',
        startDate: new Date('2020-01-01'),
      },
    },
  },
});
```

### Crear una Aplicación y Avanzar en el Proceso

```typescript
const application = await prisma.application.create({
  data: {
    positionId: 1,
    candidateId: 1,
    applicationDate: new Date(),
    currentInterviewStep: interviewStep1.id,
  },
});

// Avanzar al siguiente paso
await prisma.application.update({
  where: { id: application.id },
  data: {
    currentInterviewStep: interviewStep2.id,
  },
});
```

---

*Documentación generada el: $(date)*
*Versión del esquema: Prisma Schema v2.1.0*

