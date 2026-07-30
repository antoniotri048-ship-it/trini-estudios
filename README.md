# Academia Excel — guía de instalación (100% gratis)

Este proyecto tiene tres partes, todas con plan gratuito:

1. **Supabase** → la base de datos (reemplaza el almacenamiento temporal del chat)
2. **GitHub** → donde vive el código
3. **Vercel** → el hosting que lo publica en internet

Seguí los pasos en orden. Ninguno requiere tarjeta de crédito.

---

## Paso 1: Crear la base de datos en Supabase

1. Andá a https://supabase.com y creá una cuenta gratis (con tu email o Google).
2. Creá un **"New Project"**. Ponele un nombre (ej. `academia-excel`) y una contraseña de base de datos (guardala, por las dudas).
3. Esperá 1-2 minutos a que se cree el proyecto.
4. En el menú izquierdo, andá a **SQL Editor** → **New query**, pegá esto y hacé clic en **Run**:

```sql
create table if not exists academy (
  id integer primary key,
  data jsonb not null default '{"courses": [], "students": []}'::jsonb
);

insert into academy (id, data)
values (1, '{"courses": [], "students": []}')
on conflict (id) do nothing;

alter table academy enable row level security;

create policy "public read" on academy for select using (true);
create policy "public update" on academy for update using (true);
```

Esto crea la tabla donde se guardan tus cursos y alumnos.

5. Andá a **Project Settings** (ícono de tuerca) → **API**. Ahí vas a ver:
   - **Project URL** → es tu `VITE_SUPABASE_URL`
   - **anon public key** → es tu `VITE_SUPABASE_ANON_KEY`

   Guardá esos dos valores, los vas a necesitar en el Paso 3.

**Nota de seguridad:** las políticas de arriba dejan que cualquiera con esa clave pública pueda leer y escribir en la tabla. Es igual de seguro que lo que ya veníamos usando: sirve perfecto para un grupo de alumnos de confianza, pero no es nivel bancario. Si más adelante querés cerrarlo más, avisame y lo ajustamos.

---

## Paso 2: Subir el código a GitHub

1. Creá una cuenta gratis en https://github.com si no tenés.
2. Creá un repositorio nuevo (botón verde **"New"**), por ejemplo llamado `academia-excel`. Dejalo público o privado, como prefieras.
3. Subí **todos los archivos de esta carpeta** al repositorio. La forma más simple sin usar la terminal:
   - En la página del repo, hacé clic en **"uploading an existing file"**.
   - Arrastrá todos los archivos y carpetas de este proyecto (manteniendo la carpeta `src/`).
   - Hacé clic en **"Commit changes"**.

---

## Paso 3: Publicarlo con Vercel

1. Creá una cuenta gratis en https://vercel.com (podés entrar directo con tu cuenta de GitHub).
2. Hacé clic en **"Add New" → "Project"**.
3. Elegí el repositorio `academia-excel` que subiste en el Paso 2 y hacé clic en **"Import"**.
4. Antes de darle a "Deploy", abrí la sección **"Environment Variables"** y agregá:
   - `VITE_SUPABASE_URL` → el valor que copiaste de Supabase
   - `VITE_SUPABASE_ANON_KEY` → el valor que copiaste de Supabase
5. Hacé clic en **"Deploy"**. En 1-2 minutos te va a dar un link como `academia-excel.vercel.app`.

Ese es el link que le vas a compartir a vos mismo (para el panel) y a tus alumnos (para ver sus cursos).

---

## Cómo lo usás después

- Entrás con el link de Vercel → pestaña **Panel** → clave `panel2026` (podés cambiarla en `src/App.jsx`, línea con `ADMIN_PASSWORD`, y volver a subir el cambio a GitHub para que se actualice solo).
- Cargás cursos y lecciones (pegando links de YouTube o Vimeo).
- Creás usuarios y contraseñas para cada alumno y le asignás sus cursos.
- Le pasás el mismo link + su usuario/contraseña por WhatsApp.

## Poner tu propio dominio (opcional, más adelante)

Si en algún momento comprás un dominio (tuacademia.com), en Vercel vas a **Project → Settings → Domains** y lo agregás ahí. Vercel te da instrucciones exactas de qué configurar en tu proveedor de dominio.

## Si necesitás ayuda

Si algo no funciona en el camino (error en Vercel, en Supabase, etc.), pegame el mensaje de error y te ayudo a resolverlo.
