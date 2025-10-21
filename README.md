# Sistema de Biblioteca - Local Library Management System

Sistema completo de gestión de biblioteca implementado con FastAPI (backend) y React + Vite (frontend). Cumple con todos los requisitos especificados en [consigna.md](./docs/consigna.md).

## 📋 Características

- **Gestión de Socios**: Alta de socios con validación de DNI único y generación automática de número de socio
- **Gestión de Libros**: Registro de libros con ISBN único y seguimiento de estado (disponible/prestado)
- **Préstamos**: Control de préstamos con validación de disponibilidad (máximo un préstamo activo por libro)
- **Devoluciones**: Registro de devoluciones con opción de marcar daños y crear multas automáticas
- **Consultas**: Listado de préstamos activos y multas con información detallada
- **Autenticación**: HTTP Basic Auth en todos los endpoints
- **API Documentada**: Swagger UI disponible en `/docs`

## 🏗️ Arquitectura

```
Biblioteca/
├── backend/                    # FastAPI + SQLite
│   ├── main.py                # App principal con 8 endpoints
│   ├── db.py                  # Capa de acceso a datos (sin ORM)
│   ├── models.py              # Modelos Pydantic para validación
│   ├── security.py            # HTTP Basic Auth
│   ├── schema.sql             # Esquema de BD (4 tablas)
│   ├── requirements.txt       # Dependencias Python
│   ├── .env.example          # Plantilla de configuración
│   └── biblio.db             # Base de datos SQLite (auto-creada)
│
├── frontend/                  # React + Vite
│   ├── src/
│   │   ├── components/       # Componentes React (7 componentes)
│   │   ├── utils/api.js      # Cliente API con Basic Auth
│   │   ├── App.jsx           # Componente principal
│   │   └── main.jsx          # Punto de entrada
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore                # Ignora .venv, node_modules, .env, etc.
└── README.md                 # Este archivo
```

## 🚀 Instalación y Ejecución

### Prerrequisitos

- Python 3.12+
- Node.js 18+ y npm
- Git (opcional)

### 1. Backend (FastAPI)

```bash
# Navegar al directorio backend
cd backend

# Crear entorno virtual
python -m venv .venv

# Activar entorno virtual
# En Linux/Mac:
source .venv/bin/activate
# En Windows:
# .venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Copiar configuración de ejemplo
cp .env.example .env

# (Opcional) Editar .env con tus credenciales
# Por defecto: ADMIN_USER=admin, ADMIN_PASSWORD=secret

# Ejecutar servidor (crea biblio.db automáticamente)
python main.py
# O con uvicorn directamente:
# uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

El servidor estará disponible en:
- **API**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### 2. Frontend (React + Vite)

```bash
# En una nueva terminal, navegar al directorio frontend
cd frontend

# Instalar dependencias
npm install

# Ejecutar servidor de desarrollo
npm run dev
```

La aplicación web estará disponible en: **http://localhost:5173**

## 🔐 Autenticación

Todos los endpoints de la API requieren HTTP Basic Authentication.

**Credenciales por defecto:**
- Usuario: `admin`
- Contraseña: `secret`

Para cambiar las credenciales, edita el archivo `backend/.env`:

```env
ADMIN_USER=tu_usuario
ADMIN_PASSWORD=tu_contraseña
```

## 📡 Endpoints de la API

### Base URL: `http://localhost:8000/api`

| Método | Endpoint              | Descripción                                    |
|--------|-----------------------|------------------------------------------------|
| POST   | `/socios`            | Crear nuevo socio (valida DNI único)          |
| GET    | `/socios`            | Listar todos los socios                       |
| POST   | `/libros`            | Crear nuevo libro (ISBN único)                |
| GET    | `/libros`            | Listar todos los libros                       |
| POST   | `/prestamos`         | Crear préstamo (valida disponibilidad)        |
| GET    | `/prestamos/activos` | Listar préstamos activos con detalles         |
| POST   | `/devoluciones`      | Registrar devolución (cierra préstamo)        |
| GET    | `/multas`            | Listar todas las multas                       |

## 📝 Ejemplos de Uso con cURL

### 1. Crear un Socio

```bash
curl -X POST http://localhost:8000/api/socios \
  -u admin:secret \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "dni": "12345678",
    "numero_socio": "SOC0001"
  }'
```

**Respuesta:**
```json
{
  "socio_id": 1,
  "nombre": "Juan Pérez",
  "numero_socio": "SOC0001",
  "dni": "12345678"
}
```

### 2. Crear un Libro

```bash
curl -X POST http://localhost:8000/api/libros \
  -u admin:secret \
  -H "Content-Type: application/json" \
  -d '{
    "isbn": "978-3-16-148410-0",
    "titulo": "Cien años de soledad",
    "autor": "Gabriel García Márquez"
  }'
```

### 3. Listar Libros

```bash
curl -X GET http://localhost:8000/api/libros \
  -u admin:secret
```

### 4. Crear un Préstamo

```bash
curl -X POST http://localhost:8000/api/prestamos \
  -u admin:secret \
  -H "Content-Type: application/json" \
  -d '{
    "isbn": "978-3-16-148410-0",
    "socio_id": 1,
    "fecha_inicio": "2025-10-20",
    "fecha_devolucion": "2025-11-20"
  }'
```

**Notas:**
- El libro debe estar `disponible` (no prestado)
- No puede haber otro préstamo activo del mismo libro
- Al crear el préstamo, el estado del libro cambia a `prestado`

### 5. Listar Préstamos Activos

```bash
curl -X GET http://localhost:8000/api/prestamos/activos \
  -u admin:secret
```

**Respuesta:**
```json
[
  {
    "prestamo_id": 1,
    "isbn": "978-3-16-148410-0",
    "socio_id": 1,
    "fecha_inicio": "2025-10-20",
    "fecha_devolucion": "2025-11-20",
    "fecha_devuelta": null,
    "estado": "activo",
    "socio_nombre": "Juan Pérez",
    "numero_socio": "SOC0001",
    "libro_titulo": "Cien años de soledad",
    "libro_autor": "Gabriel García Márquez"
  }
]
```

### 6. Registrar Devolución (sin daño)

```bash
curl -X POST http://localhost:8000/api/devoluciones \
  -u admin:secret \
  -H "Content-Type: application/json" \
  -d '{
    "prestamo_id": 1,
    "fecha_devuelta": "2025-10-25",
    "damaged": false
  }'
```

### 7. Registrar Devolución (con daño - crea multa)

```bash
curl -X POST http://localhost:8000/api/devoluciones \
  -u admin:secret \
  -H "Content-Type: application/json" \
  -d '{
    "prestamo_id": 1,
    "fecha_devuelta": "2025-10-25",
    "damaged": true,
    "damage_notes": "Páginas rotas y manchadas"
  }'
```

**Respuesta (incluye multa):**
```json
{
  "prestamo": {
    "prestamo_id": 1,
    "isbn": "978-3-16-148410-0",
    "socio_id": 1,
    "fecha_inicio": "2025-10-20",
    "fecha_devolucion": "2025-11-20",
    "fecha_devuelta": "2025-10-25",
    "estado": "cerrado"
  },
  "multa": {
    "multa_id": 1,
    "socio_id": 1,
    "prestamo_id": 1,
    "monto": 50.0,
    "motivo": "Libro dañado. Páginas rotas y manchadas",
    "fecha": "2025-10-25"
  }
}
```

### 8. Listar Multas

```bash
curl -X GET http://localhost:8000/api/multas \
  -u admin:secret
```

## 🎯 Reglas de Negocio Implementadas

1. **DNI Único**: No se permite crear socios con DNI duplicado
2. **Número de Socio**: Se auto-genera si no se proporciona (formato: SOC0001, SOC0002, etc.)
3. **ISBN Único**: Los libros se identifican por ISBN (clave primaria)
4. **Disponibilidad**: Un libro solo puede estar en préstamo a la vez
5. **Estado del Libro**: Cambia automáticamente entre `disponible` y `prestado`
6. **Préstamos Activos**: Solo un préstamo activo por libro
7. **Multas por Daño**: Se crea automáticamente una multa de $50 si el libro se devuelve dañado
8. **Cierre de Préstamo**: Al devolver, el préstamo cambia a `cerrado` y el libro a `disponible`

## 🧪 Pruebas

### Usando Swagger UI (recomendado)

1. Abrir http://localhost:8000/docs
2. Hacer clic en "Authorize" (candado verde)
3. Ingresar credenciales: `admin` / `secret`
4. Probar cada endpoint directamente desde la interfaz

### Flujo de Prueba Completo

1. **Alta de Socio**: Crear 2-3 socios con diferentes DNI
2. **Alta de Libros**: Crear 3-4 libros
3. **Préstamo**: Intentar prestar un libro disponible → éxito
4. **Préstamo Fallido**: Intentar prestar el mismo libro → error 400
5. **Listar Activos**: Ver los préstamos activos
6. **Devolución Simple**: Devolver un libro sin daño
7. **Devolución con Daño**: Devolver un libro marcado como dañado → crea multa
8. **Listar Multas**: Verificar que la multa se creó correctamente

## 🔧 Tecnologías Utilizadas

### Backend
- **FastAPI** 0.115.0 - Framework web moderno para Python
- **Uvicorn** 0.30.6 - Servidor ASGI de alto rendimiento
- **Pydantic** 2.9.2 - Validación de datos
- **SQLite3** (stdlib) - Base de datos embebida
- **python-dotenv** 1.0.1 - Gestión de variables de entorno

### Frontend
- **React** 18.3.1 - Biblioteca UI
- **Vite** 5.4.2 - Build tool y dev server
- **Vanilla JavaScript** - Sin dependencias adicionales

## 📊 Esquema de Base de Datos

Ver [schema.sql](backend/schema.sql) para el esquema completo.

**Tablas:**
- `socio` (socio_id, nombre, numero_socio, dni)
- `libro` (isbn, titulo, autor, estado)
- `prestamo` (prestamo_id, isbn, socio_id, fecha_inicio, fecha_devolucion, fecha_devuelta, estado)
- `multa` (multa_id, socio_id, prestamo_id, monto, motivo, fecha)

## 🌐 CORS

El backend está configurado para aceptar peticiones desde:
- `http://localhost:5173` (Vite dev server)
- `http://127.0.0.1:5173`

Si necesitas agregar otros orígenes, edita `backend/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://tu-dominio.com"],
    ...
)
```

## 🐛 Troubleshooting

### Backend no inicia
- Verificar que Python 3.12+ esté instalado: `python --version`
- Verificar que el entorno virtual esté activado
- Verificar que todas las dependencias estén instaladas: `pip list`

### Frontend no inicia
- Verificar que Node.js esté instalado: `node --version`
- Limpiar node_modules: `rm -rf node_modules && npm install`

### Error de autenticación (401)
- Verificar credenciales en `backend/.env`
- Verificar que el servidor backend esté ejecutándose
- En el frontend, hacer logout y volver a ingresar

### Error de CORS
- Verificar que ambos servidores estén ejecutándose
- Verificar que el frontend esté en `http://localhost:5173`
- Revisar configuración de CORS en `backend/main.py`

## 📚 Documentación Adicional

- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [React Docs](https://react.dev/)
- [Vite Docs](https://vitejs.dev/)

## 👨‍💻 Desarrollo

### Estructura de Componentes Frontend

- `LoginBar.jsx` - Barra de autenticación con persistencia en localStorage
- `Members.jsx` - Formulario y tabla de socios
- `Books.jsx` - Formulario y tabla de libros con indicador de estado
- `Borrow.jsx` - Formulario de préstamo con selectores
- `Return.jsx` - Formulario de devolución con checkbox de daño
- `ActiveLoans.jsx` - Tabla de préstamos activos
- `Fines.jsx` - Tabla de multas
- `ResultPanel.jsx` - Panel de resultados/errores
- `App.jsx` - Contenedor principal con navegación por tabs

### API Client (`api.js`)

Wrapper de `fetch` con:
- Generación automática de header Basic Auth
- Manejo de errores
- Funciones específicas para cada endpoint

## 📄 Licencia

Proyecto académico - Trabajo Práctico 2025

---

**Fecha de creación**: Octubre 2025
**Versión**: 1.0.0
