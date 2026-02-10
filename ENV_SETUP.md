# Configuración de Variables de Entorno

Este proyecto requiere variables de entorno de Supabase para funcionar correctamente.

## Pasos para configurar

1. Crea un archivo `.env.local` en la raíz del proyecto (al mismo nivel que `package.json`)

2. Agrega las siguientes variables con tus credenciales de Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anon_aqui
```

## Dónde encontrar tus credenciales de Supabase

1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Ve a **Settings** → **API**
3. Copia:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Ejemplo de archivo .env.local

```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYzODk2NzI4MCwiZXhwIjoxOTU0NTQzMjgwfQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## Notas importantes

- El archivo `.env.local` está en `.gitignore` y no se subirá al repositorio
- Después de crear o modificar `.env.local`, **reinicia el servidor de desarrollo** (`npm run dev` o `pnpm dev`)
- Next.js carga automáticamente las variables de entorno desde `.env.local`, `.env.development`, `.env.production`, o `.env`

## Solución de problemas

Si ves el error "Missing Supabase environment variables":
1. Verifica que el archivo `.env.local` existe en la raíz del proyecto
2. Verifica que las variables tienen el prefijo `NEXT_PUBLIC_`
3. Verifica que no hay espacios alrededor del signo `=`
4. Reinicia el servidor de desarrollo
