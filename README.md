# CSV Limpio

[Excel & CSV merge example · See the workbook checks and Python demo](examples/order-merge/)

Herramienta local para revisar, limpiar y exportar tablas CSV o TSV. Puedes cargar un archivo UTF-8 o pegar directamente el contenido.

[Probar la demo](https://diego-santacruz-portafolio.ruralgull3.chatgpt.site/demos/csv-limpio/)

- Reconoce comas, puntos y coma y tabuladores.
- Respeta campos entre comillas y saltos de línea dentro de un campo.
- Quita duplicados y filas vacías. Mantiene columnas adicionales y completa las celdas ausentes.
- Exporta CSV UTF-8 con una vista previa y totales de limpieza.

## Ejecutar

Abre un servidor estático en esta carpeta. Con Node.js instalado, puedes usar `npx http-server . -p 4173` y abrir `http://localhost:4173`.

```sh
node --test pruebas.mjs
```

## Diseño

`csv.mjs` contiene el análisis, las transformaciones y la serialización. La interfaz en `app.mjs` trabaja con archivos en el navegador. El límite es de 2 MB y 400.000 celdas por operación.

Prototipo creado con apoyo de IA para el portafolio de Diego Santacruz.
