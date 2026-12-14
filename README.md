# Unsplash Collection — devChallenges.io

Solución full stack del reto [Unsplash Collection](https://devchallenges.io/) de devChallenges: busca imágenes de Unsplash, revisa sus detalles y organízalas en colecciones propias.

- **Demo:** <https://unsplash-collection-iota.vercel.app>
- **API:** <https://unsplash-collection-api-lake.vercel.app/api/health>
- **Repositorio:** <https://github.com/fnvalena/unsplash-collection>

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | React 18 + Vite, React Router, **Zustand** (estado global), CSS propio con variables (modo claro/oscuro) |
| Backend | Node.js + **Express** |
| Base de datos | **MongoDB** (Mongoose). Sin `MONGODB_URI`, usa un archivo JSON local para desarrollar |
| API externa | Unsplash (`/search/photos`, `/photos/:id`, `/photos/:id/download`) |

## Funcionalidades

- Buscar imágenes por palabra clave (con Enter) y ver los resultados en una grilla masonry con scroll infinito.
- Ver el detalle de una imagen: autor, fecha de publicación y colecciones a las que pertenece.
- **Add to Collection**: buscar colecciones y agregar la imagen (solo aparecen las colecciones donde la imagen aún no está). También permite crear una colección nueva desde el buscador.
- Quitar la imagen de una colección y descargarla.
- Página **Collections** con mosaicos, tarjeta **Add new collection** y vista de cada colección.
- Modo oscuro, diseño responsive y modo demo sin API key.

## Estructura

```
├── client/                 # React (Vite)
│   └── src/
│       ├── components/     # Header, SearchInput, MasonryGrid, modales, tarjetas
│       ├── pages/          # Home, SearchResults, PhotoDetail, Collections, CollectionDetail
│       ├── store/          # Zustand: colecciones y tema
│       └── lib/            # cliente de la API y utilidades
├── server/                 # Express
│   ├── src/
│   │   ├── routes/         # /api/photos y /api/collections
│   │   ├── store/          # MongoDB o archivo JSON
│   │   └── unsplash.js     # cliente de Unsplash + modo demo
│   └── api/index.js        # entrada para Vercel
├── design/  resources/     # material original del reto
```

## Cómo correrlo en local

Requiere **Node.js 20.6 o superior**.

```bash
npm run install:all          # instala raíz, server y client
cp server/.env.example server/.env   # (opcional) agrega tus claves
npm run dev                  # API en :4000 y web en http://localhost:5173
```

Sin claves, la app corre en **modo demo**: muestra fotos de prueba de picsum.photos y guarda las colecciones en `server/data/collections.json`.

### Obtener la API key de Unsplash

1. Crea una cuenta en <https://unsplash.com/join>.
2. Entra a <https://unsplash.com/oauth/applications>, crea una aplicación nueva y acepta los términos.
3. Copia la **Access Key** (la Secret Key no se necesita) y pégala en `server/.env` como `UNSPLASH_ACCESS_KEY`.

> Las apps en modo "Demo" de Unsplash tienen un límite de 50 peticiones por hora.

### Base de datos (MongoDB Atlas, gratis)

1. Crea un clúster gratuito (M0) en <https://www.mongodb.com/atlas>.
2. Crea un usuario de base de datos y, en *Network Access*, permite `0.0.0.0/0` (necesario para Vercel).
3. Copia la cadena de conexión en `server/.env` como `MONGODB_URI`, por ejemplo `mongodb+srv://usuario:clave@cluster0.xxxxx.mongodb.net/unsplash-collection`.

## API propia

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/collections` | Lista de colecciones (con portadas e ids de imágenes) |
| POST | `/api/collections` | Crea una colección `{ name }` |
| GET | `/api/collections/:id` | Detalle de una colección |
| DELETE | `/api/collections/:id` | Elimina una colección |
| GET | `/api/collections/:id/images` | Imágenes de la colección |
| POST | `/api/collections/:id/images` | Agrega una imagen `{ photo }` o `{ imageId }` |
| DELETE | `/api/collections/:id/images/:imageId` | Quita una imagen |
| GET | `/api/photos/search?query=&page=` | Búsqueda en Unsplash (vía backend, la key no se expone) |
| GET | `/api/photos/:id` | Detalle de una imagen |
| GET | `/api/photos/:id/download` | Registra la descarga en Unsplash y devuelve la URL |

## Despliegue en Vercel (dos proyectos del mismo repo)

**Backend**
1. *New Project* → importa el repo → **Import single project** en `server` → **Application Preset:** `Other` (usa `api/index.js` y `vercel.json`).
2. Variables de entorno: `UNSPLASH_ACCESS_KEY`, `MONGODB_URI` y `CLIENT_ORIGIN` (la URL del frontend, que agregas después).
3. Prueba `https://tu-api.vercel.app/api/health`.

**Frontend**
1. *New Project* → mismo repo → **Import single project** en `client` → **Application Preset:** `Vite`.
2. Variable: `VITE_API_URL=https://tu-api.vercel.app`.
3. Vuelve al backend, define `CLIENT_ORIGIN` con la URL del frontend y redespliega.

> En producción hace falta `MONGODB_URI`: el disco de Vercel no persiste, así que el archivo JSON no sirve ahí.

## Lo que aprendí

Este fue mi primer reto full stack de devChallenges, y lo más valioso fue llevarlo de punta a punta: desde el diseño hasta tenerlo funcionando en producción.

- **Separar frontend y backend.** La API key de Unsplash vive solo en el servidor; el frontend llama a mi propia API (`/api/photos/...`), así la clave nunca queda expuesta en el navegador.
- **Estado global con Zustand.** Fue mucho más simple de lo que esperaba: un solo store para las colecciones, que se comparte entre la página de detalle, el modal y la vista de colecciones.
- **Las reglas de una API externa también son parte del trabajo.** Unsplash no permite usar su nombre en la app, exige registrar cada descarga y dar crédito al fotógrafo ("Photo by … on Unsplash"). Además, el plan de prueba tiene un límite de 50 peticiones por hora.
- **MongoDB Atlas.** Aprendí que el plan gratuito permite un solo clúster por proyecto, que un clúster puede tener varias bases de datos y que hay que configurar usuarios con permisos mínimos y la lista de IPs permitidas.
- **Depurar problemas reales.** Me encontré con el puerto 4000 ocupado por un proceso anterior (`EADDRINUSE`) y con un error de conexión a MongoDB por cómo se resuelven las direcciones `mongodb+srv` en Windows. Lo resolví indicando servidores DNS públicos solo para la app.
- **Desplegar en Vercel.** Desplegué el frontend y el backend como dos proyectos del mismo repositorio, con variables de entorno distintas, y limité el CORS para que la API solo acepte peticiones desde mi frontend.

**Lo que mejoraría:** agregar pruebas automáticas a la API, paginación en las colecciones con muchas fotos y un indicador de carga más detallado en la grilla de resultados.

## Autora

- GitHub: [@fnvalena](https://github.com/fnvalena)
