# AutoVentas CRM

CRM para AutoVentas GT, S.A. Proyecto del curso Ingeniería de Software 2, Universidad Da Vinci de Guatemala.

Integrantes: Luis Miguel Quan Carranza, Ronald Isaias Godinez Hernández y Bernardo Emiliano Canas Calán.

## Tecnologías

| Capa | Tecnología | Carpeta |
| --- | --- | --- |
| Presentación | React con Vite | `frontend/` |
| Lógica y servicios | Node.js con Express (API REST) | `backend/` |
| Datos | PostgreSQL en Supabase | `database/` |

## Cómo correr el proyecto en tu compu

Necesitas Node.js 20 o más nuevo (https://nodejs.org) y Git.

### 1. Base de datos (una sola vez, lo hace un integrante)
1. En Supabase, abrir el proyecto y entrar a **SQL Editor**.
2. Pegar el contenido de `database/01_esquema.sql` y darle **Run**. Crea las 8 tablas.
3. Pegar `database/02_datos_prueba.sql` y darle **Run**. Carga los datos de prueba.

Usuarios de prueba (contraseña `Prueba123` para los 3): `admin@autoventas.test`, `gerente@autoventas.test` y `vendedor@autoventas.test`.

### 2. Backend
```bash
cd backend
npm install
```
Copiar `backend/.env.example` como `backend/.env` y llenar:

- `DATABASE_URL`: la cadena de conexión de Supabase (botón **Connect**, opción **Session pooler**), sin los corchetes `[ ]` alrededor de la contraseña.
- `JWT_SECRET`: una frase secreta de mínimo 32 caracteres. Sin ella el backend no arranca.

Después:
```bash
npm run dev
```
Abrir http://localhost:3000/api/health: tiene que decir `"baseDeDatos": "conectada"`.

### 3. Frontend (en otra terminal)
```bash
cd frontend
npm install
npm run dev
```
Abrir http://localhost:5173. Copiar `frontend/.env.example` como `frontend/.env` solo si la API corre en otra dirección.

## Cómo trabajamos

- Nadie sube directo a `main`. Cada historia va en su rama: `feature/HU-XX-nombre-corto`.
- Al terminar, se abre un pull request hacia `main`. Lo revisa otro integrante (Ronald revisa a Luis, Bernardo a Ronald y Luis a Bernardo) y tiene que pasar SonarQube Cloud.
- Commits con prefijo: `feat`, `fix`, `docs` o `chore`. Ejemplo: `feat(HU-03): registrar cliente`.
- Solo datos de prueba. El `.env` nunca se sube ni se pega en un chat de IA.

## Estructura del backend

Sigue el patrón de capas del Entregable 7:

| Carpeta | Para qué |
| --- | --- |
| `src/routes` | Las rutas de la API (`/api/...`) |
| `src/controllers` | Reciben la petición y devuelven la respuesta |
| `src/services` | Reglas del negocio |
| `src/repositories` | Consultas SQL con parámetros |
| `src/middlewares` | Validación del token JWT y del rol |
| `src/config` | Conexión a la base de datos |
| `api/index.js` | Entrada de la API cuando corre en Vercel |

## Despliegue en Vercel

Son 2 proyectos de Vercel conectados a este repositorio. La base de datos sigue en Supabase.

| Proyecto | Root Directory | Framework Preset | Variables de entorno |
| --- | --- | --- | --- |
| API | `backend` | Other | `DATABASE_URL` (Transaction pooler de Supabase, puerto 6543), `JWT_SECRET`, `JWT_EXPIRES`, `FRONTEND_URL` |
| Frontend | `frontend` | Vite | `VITE_API_URL` (dirección de la API + `/api`) |

- `backend/vercel.json` manda todas las peticiones a `backend/api/index.js`.
- `frontend/vercel.json` hace que recargar una página como `/clientes` no dé error 404.
- Las variables se escriben en Vercel (Settings > Environment Variables), nunca en el código.
- Cada push a `main` vuelve a publicar los dos proyectos.
