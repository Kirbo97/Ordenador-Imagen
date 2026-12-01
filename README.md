# Organizador de fechas de imágenes

Aplicación web estática para ordenar varias imágenes y crear un ZIP con una fecha asignada a cada archivo según su posición en la lista.

## Funciones

- Añadir varias imágenes a la vez o arrastrarlas a la página.
- Reordenar mediante flechas o arrastrando las filas.
- Tomar automáticamente la fecha y hora al abrir la página (sin edición).
- Asignar un intervalo fijo de 2 segundos entre imágenes.
- Descargar todas las imágenes en un único ZIP.
- Evitar sobrescrituras cuando existen nombres repetidos.
- No redimensionar, editar ni recomprimir las imágenes.

## Uso

1. Abre `index.html` en un navegador o publica los archivos en GitHub Pages.
2. Añade las imágenes y ordénalas como quieras.
3. La página toma automáticamente la fecha y hora de apertura y asigna 2 segundos de diferencia entre imágenes.
4. Revisa las fechas mostradas junto a cada imagen.
5. Pulsa **Crear y descargar ZIP**.
6. Extrae el ZIP en una carpeta nueva.
7. En el Explorador de archivos de Windows, ordena por **Fecha de modificación**.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub.
2. Sube `index.html`, `styles.css`, `app.js` y `README.md` a la raíz del repositorio.
3. Entra en **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
6. Espera a que GitHub Pages publique la página. La dirección aparecerá en esa misma sección.

## Importante sobre fechas y calidad

- Las imágenes se procesan localmente en el navegador; no se envían a un servidor.
- Los archivos se añaden directamente desde sus datos originales y se usa `STORE` (sin compresión). No se usa un lienzo ni se vuelve a guardar la imagen.
- El ZIP guarda la fecha en sus metadatos. La fecha se refleja al extraerlo; los originales de la carpeta inicial no se modifican.
- El formato ZIP tradicional guarda la hora con una precisión de 2 segundos. La aplicación asigna exactamente 2 segundos entre imágenes.
- El resultado al extraer puede variar según el programa de descompresión y el sistema de archivos. Prueba primero con dos o tres imágenes y revisa **Propiedades → General → Modificado** en Windows.
- Se necesita conexión a Internet para cargar JSZip desde CDN.

## Archivos

- `index.html`: estructura de la aplicación.
- `styles.css`: diseño adaptable.
- `app.js`: selección, orden, fechas y generación del ZIP.
