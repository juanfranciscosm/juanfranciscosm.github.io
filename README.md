# Juan Francisco Sánchez — Portfolio

Sitio estático bilingüe (inglés/español), sin dependencias ni pasos de compilación.

## Publicar
1. Crea un repositorio público llamado `juanfranciscosm.github.io` (si ya existe, revisa su contenido antes de reemplazar archivos).
2. Sube `index.html`, `README.md` y la carpeta `assets` al directorio raíz del repositorio.
3. Settings → Pages → Build and deployment → Source: Deploy from a branch → main → / (root) → Save.
4. Abre https://juanfranciscosm.github.io cuando GitHub confirme el despliegue.

## Editar
- Abre `index.html` en VS Code o en un navegador. El contenido inglés aparece entre las etiquetas y el español en `data-es`. Actualiza ambos.
- Coloca tu foto real en `assets/profile.jpg`. Hasta entonces se mostrarán tus iniciales.
- Para agregar proyectos, duplica un `article` dentro de `project-grid`. Modifica título, descripción, estado, tecnologías, enlaces y diagrama. Sustituye el bloque `.art` por una imagen real del proyecto cuando la tengas; incluye texto alternativo y comprueba permisos de publicación.
- Si quieres agregar tu CV, guarda la versión pública en `assets/resume.pdf` y agrega un enlace `<a class="btn" href="assets/resume.pdf" data-es="Ver CV">View résumé</a>` en el bloque de botones de la portada.
- La sección Publications está comentada hasta que tengas publicaciones o ponencias verificadas. Puedes habilitarla editando el comentario.
- Revisa títulos de cargos, fechas, competencias y permisos de publicación antes de publicar; no se han añadido métricas sin verificar. Los diagramas son conceptuales, no capturas de resultados.
- Añade correo profesional únicamente si deseas hacerlo público. Enlaces a LinkedIn, YouTube y GitHub incluidos.

## Previsualización local
Abre `index.html` directamente. También puedes ejecutar `python -m http.server 8000` desde la raíz y entrar a http://localhost:8000.
