# 📦 Inventario Logística

App de gestión de inventario quincenal para equipos logísticos.

---

## 🚀 Guía de despliegue en Vercel (paso a paso)

### PASO 1 — Crear cuenta en GitHub
1. Ve a https://github.com y crea una cuenta gratuita
2. Confirma tu email

### PASO 2 — Crear el repositorio
1. En GitHub, haz clic en el botón verde **"New"** (arriba a la izquierda)
2. Nombre del repositorio: `inventario-logistica`
3. Déjalo en **Public**
4. Haz clic en **"Create repository"**

### PASO 3 — Subir el código
En la página del repositorio vacío, verás instrucciones. Usa la opción **"uploading an existing file"**:
1. Arrastra TODOS los archivos de esta carpeta al área de carga
2. Escribe un mensaje: `primer commit`
3. Haz clic en **"Commit changes"**

> ⚠️ Asegúrate de subir también las carpetas `src/`, `src/pages/`, `src/components/`

### PASO 4 — Crear cuenta en Vercel
1. Ve a https://vercel.com
2. Haz clic en **"Sign up"**
3. Elige **"Continue with GitHub"** — esto conecta las dos cuentas automáticamente

### PASO 5 — Importar el proyecto
1. En Vercel, haz clic en **"Add New Project"**
2. Busca tu repositorio `inventario-logistica` y haz clic en **"Import"**
3. En la pantalla de configuración:
   - Framework Preset: **Vite** (lo detecta automáticamente)
   - Deja todo lo demás como está
4. Haz clic en **"Deploy"**

### PASO 6 — ¡Listo! 🎉
Vercel te dará una URL tipo:
```
https://inventario-logistica-xxxx.vercel.app
```
Comparte esa URL con tu equipo. Todos pueden usarla desde el navegador.

---

## 📊 Datos

Por ahora los datos se guardan en el navegador (localStorage) de cada usuario.

**Para tener datos compartidos en tiempo real con todo el equipo**, conectar Google Sheets:
1. Crea un Google Sheet con 3 pestañas: `productos`, `quincenas`, `ingresos`
2. Ve a https://console.cloud.google.com y crea un proyecto
3. Activa la **Google Sheets API**
4. Crea una **API Key**
5. Copia el ID de tu Sheet (está en la URL: `https://docs.google.com/spreadsheets/d/[ESTE_ES_EL_ID]/edit`)
6. En Vercel, ve a tu proyecto → Settings → Environment Variables y agrega:
   - `VITE_SHEET_ID` = el ID de tu sheet
   - `VITE_SHEETS_API_KEY` = tu API key
7. Redespliega

---

## 🛠️ Correr localmente (opcional)

```bash
npm install
npm run dev
```

Abre http://localhost:5173
