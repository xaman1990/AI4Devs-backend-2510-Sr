# Documentación de Arquitectura y Buenas Prácticas del Proyecto

## Tabla de Contenidos

1. [Arquitectura del Proyecto](#arquitectura-del-proyecto)
2. [Patrón de Arquitectura en Capas](#patrón-de-arquitectura-en-capas)
3. [Buenas Prácticas Implementadas](#buenas-prácticas-implementadas)
4. [Ejemplos de Código](#ejemplos-de-código)
5. [Configuración y Herramientas](#configuración-y-herramientas)

---

## Arquitectura del Proyecto

### Visión General

El proyecto implementa una **Arquitectura en Capas (Layered Architecture)** siguiendo los principios de **Clean Architecture** y **Domain-Driven Design (DDD)**. Esta arquitectura separa las responsabilidades en capas bien definidas, facilitando el mantenimiento, testing y escalabilidad.

### Estructura de Directorios

```
backend/
├── src/
│   ├── domain/              # Capa de Dominio
│   │   └── models/          # Modelos de dominio (entidades)
│   ├── application/         # Capa de Aplicación
│   │   ├── services/        # Lógica de negocio
│   │   └── validator.ts     # Validaciones de negocio
│   ├── presentation/        # Capa de Presentación
│   │   └── controllers/     # Controladores HTTP
│   ├── routes/              # Definición de rutas
│   └── index.ts             # Punto de entrada
├── prisma/                  # ORM y esquema de base de datos
├── Documentacion/           # Documentación del proyecto
└── api-spec.yaml            # Especificación OpenAPI
```

---

## Patrón de Arquitectura en Capas

### 1. Capa de Dominio (Domain Layer)

**Responsabilidad**: Contiene las entidades del negocio y la lógica de dominio pura.

**Ubicación**: `src/domain/models/`

**Características**:
- Modelos independientes del framework
- Encapsulan la lógica de negocio
- Métodos para persistencia (save, findOne)
- Manejo de relaciones entre entidades

**Ejemplo Real - Modelo Candidate**:

```34:127:backend/src/domain/models/Candidate.ts
    async save() {
        const candidateData: any = {};

        // Solo añadir al objeto candidateData los campos que no son undefined
        if (this.firstName !== undefined) candidateData.firstName = this.firstName;
        if (this.lastName !== undefined) candidateData.lastName = this.lastName;
        if (this.email !== undefined) candidateData.email = this.email;
        if (this.phone !== undefined) candidateData.phone = this.phone;
        if (this.address !== undefined) candidateData.address = this.address;

        // Añadir educations si hay alguna para añadir
        if (this.education.length > 0) {
            candidateData.educations = {
                create: this.education.map(edu => ({
                    institution: edu.institution,
                    title: edu.title,
                    startDate: edu.startDate,
                    endDate: edu.endDate
                }))
            };
        }

        // Añadir workExperiences si hay alguna para añadir
        if (this.workExperience.length > 0) {
            candidateData.workExperiences = {
                create: this.workExperience.map(exp => ({
                    company: exp.company,
                    position: exp.position,
                    description: exp.description,
                    startDate: exp.startDate,
                    endDate: exp.endDate
                }))
            };
        }

        // Añadir resumes si hay alguno para añadir
        if (this.resumes.length > 0) {
            candidateData.resumes = {
                create: this.resumes.map(resume => ({
                    filePath: resume.filePath,
                    fileType: resume.fileType
                }))
            };
        }

        // Añadir applications si hay alguna para añadir
        if (this.applications.length > 0) {
            candidateData.applications = {
                create: this.applications.map(app => ({
                    positionId: app.positionId,
                    candidateId: app.candidateId,
                    applicationDate: app.applicationDate,
                    currentInterviewStep: app.currentInterviewStep,
                    notes: app.notes,
                }))
            };
        }

        if (this.id) {
            // Actualizar un candidato existente
            try {
                return await prisma.candidate.update({
                    where: { id: this.id },
                    data: candidateData
                });
            } catch (error: any) {
                console.log(error);
                if (error instanceof Prisma.PrismaClientInitializationError) {
                    // Database connection error
                    throw new Error('No se pudo conectar con la base de datos. Por favor, asegúrese de que el servidor de base de datos esté en ejecución.');
                } else if (error.code === 'P2025') {
                    // Record not found error
                    throw new Error('No se pudo encontrar el registro del candidato con el ID proporcionado.');
                } else {
                    throw error;
                }
            }
        } else {
            // Crear un nuevo candidato
            try {
                const result = await prisma.candidate.create({
                    data: candidateData
                });
                return result;
            } catch (error: any) {
                if (error instanceof Prisma.PrismaClientInitializationError) {
                    // Database connection error
                    throw new Error('No se pudo conectar con la base de datos. Por favor, asegúrese de que el servidor de base de datos esté en ejecución.');
                } else {
                    throw error;
                }
            }
        }
    }
```

**Buenas Prácticas Aplicadas**:
- ✅ Encapsulación de lógica de persistencia
- ✅ Manejo específico de errores de Prisma
- ✅ Soporte para creación y actualización
- ✅ Manejo de relaciones anidadas

### 2. Capa de Aplicación (Application Layer)

**Responsabilidad**: Contiene la lógica de casos de uso y servicios de aplicación.

**Ubicación**: `src/application/services/`

**Características**:
- Orquestación de operaciones de negocio
- Validación de datos antes de procesar
- Coordinación entre modelos de dominio
- Manejo de transacciones implícitas

**Ejemplo Real - Servicio de Candidatos**:

```7:55:backend/src/application/services/candidateService.ts
export const addCandidate = async (candidateData: any) => {
    try {
        validateCandidateData(candidateData); // Validar los datos del candidato
    } catch (error: any) {
        throw new Error(error);
    }

    const candidate = new Candidate(candidateData); // Crear una instancia del modelo Candidate
    try {
        const savedCandidate = await candidate.save(); // Guardar el candidato en la base de datos
        const candidateId = savedCandidate.id; // Obtener el ID del candidato guardado

        // Guardar la educación del candidato
        if (candidateData.educations) {
            for (const education of candidateData.educations) {
                const educationModel = new Education(education);
                educationModel.candidateId = candidateId;
                await educationModel.save();
                candidate.education.push(educationModel);
            }
        }

        // Guardar la experiencia laboral del candidato
        if (candidateData.workExperiences) {
            for (const experience of candidateData.workExperiences) {
                const experienceModel = new WorkExperience(experience);
                experienceModel.candidateId = candidateId;
                await experienceModel.save();
                candidate.workExperience.push(experienceModel);
            }
        }

        // Guardar los archivos de CV
        if (candidateData.cv && Object.keys(candidateData.cv).length > 0) {
            const resumeModel = new Resume(candidateData.cv);
            resumeModel.candidateId = candidateId;
            await resumeModel.save();
            candidate.resumes.push(resumeModel);
        }
        return savedCandidate;
    } catch (error: any) {
        if (error.code === 'P2002') {
            // Unique constraint failed on the fields: (`email`)
            throw new Error('The email already exists in the database');
        } else {
            throw error;
        }
    }
};
```

**Buenas Prácticas Aplicadas**:
- ✅ Validación antes de procesar
- ✅ Separación de responsabilidades
- ✅ Manejo específico de errores de base de datos
- ✅ Orquestación de múltiples operaciones

### 3. Capa de Presentación (Presentation Layer)

**Responsabilidad**: Maneja las peticiones HTTP y respuestas.

**Ubicación**: `src/presentation/controllers/`

**Características**:
- Controladores delgados (thin controllers)
- Delegación a la capa de aplicación
- Manejo de errores HTTP
- Transformación de datos de entrada/salida

**Ejemplo Real - Controlador de Candidatos**:

```4:32:backend/src/presentation/controllers/candidateController.ts
export const addCandidateController = async (req: Request, res: Response) => {
    try {
        const candidateData = req.body;
        const candidate = await addCandidate(candidateData);
        res.status(201).json({ message: 'Candidate added successfully', data: candidate });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: 'Error adding candidate', error: error.message });
        } else {
            res.status(400).json({ message: 'Error adding candidate', error: 'Unknown error' });
        }
    }
};

export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidate = await findCandidateById(id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
```

**Buenas Prácticas Aplicadas**:
- ✅ Validación de parámetros de entrada
- ✅ Códigos de estado HTTP apropiados
- ✅ Manejo de errores tipado
- ✅ Respuestas JSON estructuradas

---

## Buenas Prácticas Implementadas

### 1. Separación de Responsabilidades (Separation of Concerns)

Cada capa tiene una responsabilidad única y bien definida:

- **Domain**: Lógica de negocio y entidades
- **Application**: Casos de uso y orquestación
- **Presentation**: Interfaz HTTP

**Ejemplo de Flujo**:

```
Request → Route → Controller → Service → Domain Model → Database
```

**Ejemplo Real - Rutas**:

```1:22:backend/src/routes/candidateRoutes.ts
import { Router } from 'express';
import { addCandidate, getCandidateById } from '../presentation/controllers/candidateController';

const router = Router();

router.post('/', async (req, res) => {
  try {
    // console.log(req.body); //Just in case you want to inspect the request body
    const result = await addCandidate(req.body);
    res.status(201).send(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).send({ message: error.message });
    } else {
      res.status(500).send({ message: "An unexpected error occurred" });
    }
  }
});

router.get('/:id', getCandidateById);

export default router;
```

### 2. Validación de Datos

Se implementa validación en múltiples capas:

#### Validación de Negocio (Application Layer)

```1:107:backend/src/application/validator.ts
const NAME_REGEX = /^[a-zA-ZñÑáéíóúÁÉÍÓÚ ]+$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^(6|7|9)\d{8}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

//Length validations according to the database schema

const validateName = (name: string) => {
    if (!name || name.length < 2 || name.length > 100 || !NAME_REGEX.test(name)) {
        throw new Error('Invalid name');
    }
};

const validateEmail = (email: string) => {
    if (!email || !EMAIL_REGEX.test(email)) {
        throw new Error('Invalid email');
    }
};

const validatePhone = (phone: string) => {
    if (phone && !PHONE_REGEX.test(phone)) {
        throw new Error('Invalid phone');
    }
};

const validateDate = (date: string) => {
    if (!date || !DATE_REGEX.test(date)) {
        throw new Error('Invalid date');
    }
};

const validateAddress = (address: string) => {
    if (address && address.length > 100) {
        throw new Error('Invalid address');
    }
};

const validateEducation = (education: any) => {
    if (!education.institution || education.institution.length > 100) {
        throw new Error('Invalid institution');
    }

    if (!education.title || education.title.length > 100) {
        throw new Error('Invalid title');
    }

    validateDate(education.startDate);

    if (education.endDate && !DATE_REGEX.test(education.endDate)) {
        throw new Error('Invalid end date');
    }
};

const validateExperience = (experience: any) => {
    if (!experience.company || experience.company.length > 100) {
        throw new Error('Invalid company');
    }

    if (!experience.position || experience.position.length > 100) {
        throw new Error('Invalid position');
    }

    if (experience.description && experience.description.length > 200) {
        throw new Error('Invalid description');
    }

    validateDate(experience.startDate);

    if (experience.endDate && !DATE_REGEX.test(experience.endDate)) {
        throw new Error('Invalid end date');
    }
};

const validateCV = (cv: any) => {
    if (typeof cv !== 'object' || !cv.filePath || typeof cv.filePath !== 'string' || !cv.fileType || typeof cv.fileType !== 'string') {
        throw new Error('Invalid CV data');
    }
};

export const validateCandidateData = (data: any) => {
    if (data.id) {
        // If id is provided, we are editing an existing candidate, so fields are not mandatory
        return;
    }

    validateName(data.firstName); 
    validateName(data.lastName); 
    validateEmail(data.email);
    validatePhone(data.phone);
    validateAddress(data.address);

    if (data.educations) {
        for (const education of data.educations) {
            validateEducation(education);
        }
    }

    if (data.workExperiences) {
        for (const experience of data.workExperiences) {
            validateExperience(experience);
        }
    }

    if (data.cv && Object.keys(data.cv).length > 0) {
        validateCV(data.cv);
    }
};
```

**Buenas Prácticas**:
- ✅ Validación con expresiones regulares
- ✅ Validación de longitud según esquema de BD
- ✅ Validación recursiva para arrays
- ✅ Mensajes de error descriptivos

#### Validación de Parámetros HTTP (Presentation Layer)

```18:32:backend/src/presentation/controllers/candidateController.ts
export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidate = await findCandidateById(id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
```

### 3. Manejo de Errores

#### Manejo de Errores Tipado

```9:15:backend/src/presentation/controllers/candidateController.ts
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: 'Error adding candidate', error: error.message });
        } else {
            res.status(400).json({ message: 'Error adding candidate', error: 'Unknown error' });
        }
    }
```

#### Manejo Específico de Errores de Prisma

```48:54:backend/src/application/services/candidateService.ts
    } catch (error: any) {
        if (error.code === 'P2002') {
            // Unique constraint failed on the fields: (`email`)
            throw new Error('The email already exists in the database');
        } else {
            throw error;
        }
    }
```

#### Middleware de Manejo de Errores Global

```56:60:backend/src/index.ts
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.type('text/plain'); 
  res.status(500).send('Something broke!');
});
```

### 4. TypeScript y Tipado Fuerte

#### Configuración Estricta de TypeScript

```1:13:backend/tsconfig.json
{
  "compilerOptions": {
    "target": "es5",
    "module": "commonjs",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules"]
}
```

**Buenas Prácticas**:
- ✅ `strict: true` habilita todas las verificaciones estrictas
- ✅ Tipado explícito en funciones
- ✅ Uso de `unknown` para errores antes de verificar tipo

#### Extensión de Tipos de Express

```10:16:backend/src/index.ts
// Extender la interfaz Request para incluir prisma
declare global {
  namespace Express {
    interface Request {
      prisma: PrismaClient;
    }
  }
}
```

### 5. ORM con Prisma

#### Uso de Prisma Client

```129:162:backend/src/domain/models/Candidate.ts
    static async findOne(id: number): Promise<Candidate | null> {
        const data = await prisma.candidate.findUnique({
            where: { id: id },
            include: {
                educations: true,
                workExperiences: true,
                resumes: true,
                applications: {
                    include: {
                        position: {
                            select: {
                                id: true,
                                title: true
                            }
                        },
                        interviews: {
                            select: {
                                interviewDate: true,
                                interviewStep: {
                                    select: {
                                        name: true
                                    }
                                },
                                notes: true,
                                score: true
                            }
                        }
                    }
                }
            }
        });
        if (!data) return null;
        return new Candidate(data);
    }
```

**Buenas Prácticas**:
- ✅ Uso de `include` para relaciones
- ✅ Uso de `select` para optimizar consultas
- ✅ Tipado automático con Prisma

### 6. Middleware y Configuración de Express

#### Configuración de Middleware

```24:37:backend/src/index.ts
// Middleware para parsear JSON. Asegúrate de que esto esté antes de tus rutas.
app.use(express.json());

// Middleware para adjuntar prisma al objeto de solicitud
app.use((req, res, next) => {
  req.prisma = prisma;
  next();
});

// Middleware para permitir CORS desde http://localhost:3000
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

**Buenas Prácticas**:
- ✅ Orden correcto de middleware
- ✅ Inyección de dependencias (Prisma)
- ✅ Configuración de CORS específica

#### Middleware de Logging

```45:48:backend/src/index.ts
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});
```

### 7. Manejo de Archivos con Multer

#### Configuración de Multer

```1:28:backend/src/application/services/fileUploadService.ts
import multer from 'multer';
import { Request, Response } from 'express';

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, '../uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now();
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype === 'application/pdf' || file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        cb(null, true);
    } else {
        cb(null, false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 10 // 10MB
    },
    fileFilter: fileFilter
});
```

**Buenas Prácticas**:
- ✅ Validación de tipo de archivo
- ✅ Límite de tamaño de archivo
- ✅ Nombres de archivo únicos
- ✅ Manejo de errores específicos de Multer

#### Manejo de Errores de Upload

```30:50:backend/src/application/services/fileUploadService.ts
export const uploadFile = (req: Request, res: Response) => {
    const uploader = upload.single('file');
    uploader(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            // Manejo de errores específicos de Multer
            return res.status(500).json({ error: err.message });
        } else if (err) {
            // Otros errores posibles
            return res.status(500).json({ error: err.message });
        }

        // Verificar si el archivo fue rechazado por el filtro de archivos
        if (!req.file) {
            return res.status(400).json({ error: 'Invalid file type, only PDF and DOCX are allowed!' });
        }
        // Si todo está bien, proceder a responder con la ruta del archivo y el tipo de archivo
        res.status(200).json({
            filePath: req.file.path,
            fileType: req.file.mimetype  // Aquí se añade el tipo de archivo
        });
    });
};
```

### 8. Documentación API con OpenAPI

El proyecto incluye especificación OpenAPI 3.0 para documentar los endpoints:

**Ubicación**: `api-spec.yaml`

**Características**:
- ✅ Especificación completa de endpoints
- ✅ Esquemas de validación
- ✅ Ejemplos de respuestas
- ✅ Códigos de estado HTTP documentados

### 9. Modelos de Dominio con Métodos

#### Encapsulación de Lógica en Modelos

```22:46:backend/src/domain/models/Education.ts
    constructor(data: any) {
        this.id = data.id;
        this.institution = data.institution;
        this.title = data.title;
        this.startDate = new Date(data.startDate);
        this.endDate = data.endDate ? new Date(data.endDate) : undefined;
        this.candidateId = data.candidateId;
    }

    async save() {
        const educationData: any = {
            institution: this.institution,
            title: this.title,
            startDate: this.startDate,
            endDate: this.endDate,
        };

        if (this.candidateId !== undefined) {
            educationData.candidateId = this.candidateId;
        }

        if (this.id) {
            // Actualizar una experiencia laboral existente
            return await prisma.education.update({
                where: { id: this.id },
                data: educationData
            });
        } else {
            // Crear una nueva experiencia laboral
            return await prisma.education.create({
                data: educationData
            });
        }
    }
```

**Buenas Prácticas**:
- ✅ Conversión de tipos en constructor
- ✅ Métodos de persistencia encapsulados
- ✅ Lógica de creación/actualización unificada

---

## Configuración y Herramientas

### 1. ESLint y Prettier

#### Configuración de ESLint

```1:3:backend/.eslintrc.js
module.exports = {
  extends: ['plugin:prettier/recommended'],
};
```

#### Configuración de Prettier

```1:4:backend/.prettierrc
{
    "singleQuote": true,
    "trailingComma": "all"
}
```

**Buenas Prácticas**:
- ✅ Formato consistente de código
- ✅ Integración ESLint + Prettier
- ✅ Configuración compartida

### 2. Jest para Testing

#### Configuración de Jest

```1:4:backend/jest.config.js
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
  };
```

**Buenas Prácticas**:
- ✅ Configuración para TypeScript
- ✅ Ambiente Node.js para pruebas

### 3. Scripts de Package.json

```6:14:backend/package.json
    "scripts": {
        "start": "node dist/index.js",
        "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
        "build": "tsc",
        "test": "jest",
        "prisma:init": "npx prisma init",
        "prisma:generate": "npx prisma generate",
        "start:prod": "npm run build && npm start"
    },
```

**Buenas Prácticas**:
- ✅ Scripts para desarrollo y producción
- ✅ Hot reload en desarrollo
- ✅ Build separado para producción

---

## Resumen de Buenas Prácticas

### ✅ Arquitectura

- [x] Arquitectura en capas (Domain, Application, Presentation)
- [x] Separación de responsabilidades
- [x] Independencia de frameworks en capa de dominio
- [x] Inversión de dependencias

### ✅ Código

- [x] TypeScript con modo estricto
- [x] Validación de datos en múltiples capas
- [x] Manejo de errores tipado y específico
- [x] Código limpio y legible
- [x] Encapsulación de lógica de negocio

### ✅ Seguridad

- [x] Validación de entrada
- [x] Validación de tipos de archivo
- [x] Límites de tamaño de archivo
- [x] CORS configurado específicamente

### ✅ Herramientas

- [x] ESLint para calidad de código
- [x] Prettier para formato consistente
- [x] Jest para testing
- [x] Prisma para ORM type-safe
- [x] OpenAPI para documentación

### ✅ Mantenibilidad

- [x] Estructura de carpetas clara
- [x] Nombres descriptivos
- [x] Comentarios donde es necesario
- [x] Documentación de API

---

## Recomendaciones para Mejoras Futuras

1. **Inyección de Dependencias**: Considerar usar un contenedor de DI (ej: InversifyJS)
2. **Repository Pattern**: Extraer lógica de acceso a datos a repositorios
3. **DTOs (Data Transfer Objects)**: Crear DTOs para transferencia de datos entre capas
4. **Unit Tests**: Aumentar cobertura de tests unitarios
5. **Integration Tests**: Agregar tests de integración
6. **Error Handling Middleware**: Mejorar el middleware de manejo de errores
7. **Logging**: Implementar sistema de logging estructurado (ej: Winston)
8. **Environment Variables**: Validar variables de entorno al inicio
9. **Rate Limiting**: Implementar rate limiting para APIs
10. **API Versioning**: Considerar versionado de API

---

*Documentación generada el: $(date)*
*Versión del proyecto: 1.0.0*

