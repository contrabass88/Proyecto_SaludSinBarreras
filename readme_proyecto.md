# Salud sin Fronteras - Grupo 10

> Plataforma de inteligencia analítica que transforma los datos de atenciones médicas en reportes estratégicos asistidos por Inteligencia Artificial, facilitando la toma de decisiones clínicas, administrativas y organizacionales.

---

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| **Frontend** | HTML5, CSS3, JavaScript (ES6+) |
| **Backend** | Node.js, TypeScript, Express.js |
| **Base de Datos** | PostgreSQL 14+ (AWS RDS) |
| **IA** | Groq API (Llama 3.3 70B) |
| **Generación de Reportes** | PDFKit |
| **Control de Versiones** | Git (AWS CodeCommit) |

---

## Estructura del Proyecto

```
hakIA-grupo-10/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuración de conexión a BD
│   │   ├── controllers/    # Controladores de endpoints
│   │   ├── routes/         # Definición de rutas de la API
│   │   ├── services/       # Lógica de negocio (IA, PDF, queries)
│   │   ├── types/          # Tipos TypeScript
│   │   └── index.ts        # Punto de entrada del servidor
│   ├── .env.example        # Variables de entorno de ejemplo
│   ├── package.json
│   └── postman_collection.json
├── frontend/
│   ├── login.html          # Página de inicio de sesión
│   ├── registro.html       # Página de registro de usuarios
│   └── principal.html      # Dashboard principal y generación de reportes
├── schema_mvp.sql          # Esquema de base de datos con datos de prueba
└── README.md
```

---

## Requisitos Previos

- **Node.js** v18 o superior
- **pnpm** (o npm como alternativa)
- Acceso a la red de Devlights (para la base de datos)

---

## Instalación y Ejecución

### 1. Clonar el repositorio

```bash
git clone https://git-codecommit.us-east-1.amazonaws.com/v1/repos/hakIA-grupo-10
cd hakIA-grupo-10
```

> Al clonar, se te pedirán las credenciales de Git (usuario y contraseña de CodeCommit).

### 2. Configurar variables de entorno

```bash
cd backend
cp .env.example .env
```

Editar el archivo `.env` con los valores reales:

```env
PORT=3001
DATABASE_URL=postgresql://USUARIO:CONTRASENA@HOST:5432/BASE_DE_DATOS?sslmode=require
DB_SSL=require

IA_API_KEY=tu_api_key_de_groq
IA_API_URL=https://api.groq.com/openai/v1/chat/completions
IA_MODEL=llama-3.3-70b-versatile
```

> **Nota SSL:** Si al conectar a la base de datos aparece el error `SELF_SIGNED_CERT_IN_CHAIN`, agregar al `.env`:
> ```
> NODE_TLS_REJECT_UNAUTHORIZED=0
> ```

### 3. Instalar dependencias

```bash
pnpm install
# o con npm:
npm install
```

### 4. Iniciar el servidor en modo desarrollo

```bash
pnpm dev
# o con npm:
npm run dev
```

El servidor se levantará en: **http://localhost:3001**

Deberías ver en consola:
```
🚀 Servidor corriendo en http://localhost:3001
```

### 5. Abrir el Frontend

Abrir directamente en el navegador cualquiera de los archivos HTML de la carpeta `frontend/`:

- `frontend/login.html` → Inicio de sesión
- `frontend/registro.html` → Registro de usuarios
- `frontend/principal.html` → Dashboard principal

---

## Endpoints de la API

### Health Check
```
GET /health
```

### Filtros (para selectores del frontend)
```
GET /api/filtros/centros           → Lista centros de salud activos
GET /api/filtros/profesionales     → Lista profesionales activos
GET /api/filtros/motivos           → Lista motivos de consulta únicos
```

### Autenticación
```
POST /api/auth/login               → Iniciar sesión
POST /api/auth/register            → Registrar nuevo usuario
```

### Reportes
```
POST /api/reportes/generar         → Genera reporte con análisis de IA
```

**Body de ejemplo para generar reporte:**
```json
{
  "fecha_desde": "2026-07-01",
  "fecha_hasta": "2026-07-31",
  "formato": "json"
}
```

> **Importante:** Los datos de prueba están fechados en **julio de 2026**. Usar ese rango para obtener resultados.

Formatos disponibles: `"json"` (respuesta JSON) o `"pdf"` (descarga de archivo PDF).

---

## Pruebas con Postman

1. Importar el archivo `backend/postman_collection.json` en Postman.
2. La variable `base_url` viene configurada como `http://localhost:3001`.
3. Para descargar el PDF correctamente, usar **Send and Download** en lugar de Send.

---

## Comandos Útiles de Git

```bash
# Ver estado de cambios
git status

# Agregar todos los archivos modificados
git add .

# Crear un commit
git commit -m "Descripción del cambio"

# Traer cambios del repositorio
git pull origin main

# Subir cambios al repositorio
git push origin main
```

---

## Equipo

**Grupo 10** - HackIAthon Devlights 2026
