# GameVault · Sistema de gestión de videojuegos (Angular)

Aplicación web frontend en **Angular 21** + **Angular Material** para administrar un catálogo de videojuegos (CRUD) contra una API REST (**MockAPI**). Incluye login con roles (administrador / usuario común), **registro de usuarios, recuperación de contraseña y una base de datos de usuarios (MockAPI)**, guards, formularios reactivos, lazy loading y una sección de ofertas con una API pública externa (**CheapShark**).

> **Estado real del proyecto:** el código fue escrito y revisado (sintaxis TypeScript, imports y plantillas), pero **todavía no se ejecutó `npm install`, `ng build` ni `ng serve`**, ni se conectó a una API real ni se desplegó. Hacé el primer build en tu máquina (ver "Primeros pasos") y corregí lo que aparezca. Más detalle en la sección "Qué está verificado y qué no".

## Requisitos

- Node.js `^20.19`, `^22.12` o `^24` (requisito de Angular 21) y npm.
- Una cuenta gratuita en [MockAPI](https://mockapi.io).

## Primeros pasos

```bash
npm install
npm start          # abre http://localhost:4200
```

Si `npm install` marca una incompatibilidad de versiones, revisá la tabla de compatibilidad de Angular (https://angular.dev/reference/versions) y ajustá los números de `package.json`. Todos los paquetes `@angular/*` deben tener la misma versión mayor.

## Credenciales de demostración

| Usuario   | Contraseña   | Rol            | Puede                                     |
|-----------|--------------|----------------|-------------------------------------------|
| `admin`   | `admin123`   | Administrador  | Ver, agregar, editar y eliminar           |
| `usuario` | `usuario123` | Usuario común  | Ver catálogo y detalle                    |

Además de estas dos cuentas fijas, cualquier persona puede **crear su propia cuenta** desde `/registro`. Las cuentas registradas se guardan en la base de datos (recurso `usuarios` de MockAPI) y **siempre tienen rol "usuario común"**: el rol administrador solo existe como cuenta de demostración, para que nadie pueda hacerse admin desde el formulario.

> ⚠️ **Solo con fines académicos.** La autenticación sigue siendo simulada: la sesión vive en `localStorage` y cualquiera puede modificarla desde el navegador. Las contraseñas se guardan **hasheadas** (PBKDF2-SHA256 con sal aleatoria, nunca en texto plano), pero la verificación ocurre en el navegador y el hash queda visible en la API pública. Los guards de Angular solo controlan qué ve la interfaz; **no reemplazan la seguridad de un servidor**. Cualquiera que conozca la URL de MockAPI puede llamarla directamente.
>
> El hash usa `crypto.subtle`, que el navegador solo ofrece en **HTTPS o `localhost`**. En Netlify/Firebase/Vercel funciona; si servís la app por `http://` en otra dirección, el registro y el login de cuentas propias fallarán.

## Configurar la base de datos en MockAPI (obligatorio)

La "base de datos" del proyecto son **dos recursos de MockAPI** (cada recurso funciona como una tabla): `videojuegos` y `usuarios`. Sin configurarlos, la app abre pero muestra avisos como *"La API todavía no está configurada"* (a propósito: no simula guardados). Las cuentas de demostración `admin` y `usuario` funcionan igual sin base de datos.

1. Entrá a https://mockapi.io y creá una cuenta (puede ser con GitHub o Google).
2. Creá un proyecto nuevo (por ejemplo `gamevault`).
3. Dentro del proyecto, agregá un recurso (*resource*) llamado **`videojuegos`**.
4. Definí estos campos (el `id` lo agrega MockAPI solo):

   | Campo              | Tipo   |
   |--------------------|--------|
   | `nombre`           | String |
   | `genero`           | String |
   | `plataforma`       | String |
   | `precio`           | **Number** |
   | `imagen`           | String |
   | `descripcion`      | String |
   | `fechaLanzamiento` | String (formato `AAAA-MM-DD`) |

   Si MockAPI genera registros de ejemplo con datos aleatorios, podés borrarlos o editarlos.
5. Agregá un **segundo recurso** llamado **`usuarios`** con estos campos (todos String; el `id` lo agrega MockAPI):

   | Campo             | Qué guarda |
   |-------------------|------------|
   | `nombreUsuario`   | Nombre de usuario en minúsculas |
   | `nombre`          | Nombre y apellido |
   | `sal`             | Sal aleatoria de la contraseña |
   | `claveHash`       | Hash de la contraseña |
   | `preguntaSecreta` | Pregunta elegida para recuperar la cuenta |
   | `salRespuesta`    | Sal aleatoria de la respuesta |
   | `respuestaHash`   | Hash de la respuesta (en minúsculas, sin espacios en los bordes) |

   Dejá el recurso **vacío** (borrá cualquier registro de ejemplo que genere MockAPI; no son cuentas válidas).
6. Copiá la URL de cada recurso. Tiene esta forma: `https://TU_ID.mockapi.io/api/v1/videojuegos`. Pegala en el navegador y comprobá que devuelve un JSON (puede ser `[]`).
7. Abrí `src/environments/environment.ts` y completá:

   ```ts
   export const environment = {
     apiUrl: 'https://TU_ID.mockapi.io/api/v1/videojuegos',       // sin "/" al final
     usuariosApiUrl: 'https://TU_ID.mockapi.io/api/v1/usuarios',  // sin "/" al final
     ofertasApiUrl: 'https://www.cheapshark.com/api/1.0',
   };
   ```
8. Reiniciá `npm start`.

La URL de MockAPI no es un secreto (es pública), por eso puede estar en el repositorio.

### Cargar datos de ejemplo (opcional)

`datos-demo/videojuegos.json` trae 8 videojuegos de ejemplo. **Son solo datos de demostración**: no se cargan solos ni forman parte de la app; quedan en la API únicamente si los cargás vos. Con Node 18+:

```bash
node -e "const url='TU_URL_DE_MOCKAPI';const datos=require('./datos-demo/videojuegos.json');(async()=>{for(const d of datos){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});console.log(r.status,d.nombre)}})()"
```

Las imágenes apuntan a portadas públicas de Steam; no se comprobó que sigan disponibles. Si alguna falla, la tarjeta muestra un ícono de reemplazo.

### Probar cada operación CRUD

| Operación | Cómo probarla | Qué verificar |
|-----------|---------------|---------------|
| Listar | Entrá con cualquier usuario a `/videojuegos` | Aparecen las tarjetas |
| Detalle | "Ver detalles" en una tarjeta | Se ven todos los campos |
| Crear | Con `admin`: "Agregar videojuego" | Mensaje de éxito y aparece en MockAPI (panel *Data*) |
| Editar | Con `admin`: ícono de lápiz | El formulario viene completo; al guardar se actualiza en MockAPI |
| Eliminar | Con `admin`: ícono de papelera y confirmar | Desaparece también del panel de MockAPI |
| Permisos | Con `usuario`: probá `/videojuegos/nuevo` | Redirige a "Acceso restringido" |
| Registro | `/registro`: completá el formulario | Mensaje de éxito; aparece un registro en el panel *Data* de `usuarios` con `claveHash` (no la contraseña) |
| Nombre repetido | Registrate otra vez con el mismo usuario (o con `admin`) | Error "ya está en uso" / "no está disponible" |
| Login con cuenta nueva | Iniciá sesión con la cuenta creada | Entra con rol "Usuario"; `/videojuegos/nuevo` queda bloqueado |
| Recuperar contraseña | `/recuperar-clave`: usuario → respuesta correcta → contraseña nueva | Mensaje de éxito; la clave anterior deja de funcionar y la nueva sí |
| Respuesta incorrecta | Mismo flujo con una respuesta equivocada | Error "La respuesta no es correcta." y la clave no cambia |
| Sin sesión | Sin login, abrí `/videojuegos` | Redirige a `/login` |

## API externa: CheapShark

La pantalla **Ofertas** (`/ofertas`) consulta `https://www.cheapshark.com/api/1.0/deals`. Según su documentación pública no requiere clave y permite llamadas desde el navegador (CORS), por eso se puede usar directo desde el frontend sin exponer credenciales. Tiene límites de uso razonables y puede caer: en ese caso la pantalla muestra un mensaje y el catálogo sigue funcionando. Si en el futuro usás una API que **sí** pide clave, no la pongas en el frontend: hacé la llamada desde un backend propio o una función serverless.

## Build de producción

```bash
npm run build
```

El resultado queda en `dist/gestion-videojuegos/browser`.

## Publicar

La app usa rutas internas (`/videojuegos/3`). Al recargar el navegador, el hosting tiene que devolver siempre `index.html`; si no, aparece un 404.

- **Netlify (recomendado, ya configurado):** subí el proyecto a GitHub, en Netlify elegí *Add new site → Import from Git*. `netlify.toml` ya define el comando de build, la carpeta de salida y la redirección a `index.html`.
- **Firebase Hosting:** `firebase init hosting` → carpeta pública `dist/gestion-videojuegos/browser` → *single-page app: Yes*. Luego `npm run build && firebase deploy`.
- **Vercel:** agregá un `vercel.json` con `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`; carpeta de salida `dist/gestion-videojuegos/browser`.

## Subir a GitHub

```bash
git init
git add .
git commit -m "Proyecto inicial: gestión de videojuegos con Angular"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

Aunque `environment.ts` quede en el repositorio, no contiene secretos: las URLs de MockAPI son públicas. **No** subas contraseñas reales de nadie ni uses datos personales verdaderos en esta base de pruebas.

`.gitignore` ya excluye `node_modules`, `dist` y `.angular`.

## Estructura

```
src/app/
├── core/              Lo que usa toda la app: modelos, servicios, guards
├── shared/            Piezas reutilizables: barra de navegación, mensajes, diálogo, pipe
├── features/
│   ├── auth/          Login, registro y recuperación de contraseña
│   ├── videojuegos/   Listado, tarjeta, detalle, formulario (carga diferida)
│   └── api-externa/   Ofertas (CheapShark)
├── app.routes.ts      Rutas principales
└── app.config.ts      Configuración global (router, HttpClient)
```

Para estudiar y defender el trabajo leé **`DOCUMENTACION.md`**.

## Qué está verificado y qué no

- ✅ Sintaxis de los 36 archivos TypeScript revisada con el compilador de TypeScript (solo sintaxis, sin tipos de Angular).
- ✅ El módulo `core/utils/hash.ts` se ejecutó en Node: la misma contraseña con la misma sal da el mismo hash; distinta contraseña o distinta sal da un hash distinto.
- ✅ Las plantillas de login, registro y recuperación usan solo métodos y controles que existen en su componente.
- ✅ Todos los `templateUrl`, `styleUrl`, imports y rutas con `import()` apuntan a archivos existentes; todos los selectores usados en plantillas están definidos.
- ❌ **No se ejecutó** `npm install`, `ng build` ni `ng serve` (el entorno donde se generó no tenía acceso a internet). Pueden aparecer errores de tipos o de plantillas en el primer build.
- ❌ **No se probó contra MockAPI ni CheapShark**, ni el flujo completo de registro / login / recuperación en un navegador (por ejemplo, el comportamiento real de los filtros de MockAPI para buscar por `nombreUsuario`), ni en un navegador, ni el diseño responsive.
- ❌ **No se desplegó** en ningún servicio.
