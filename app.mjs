import { detectar, exportarCsv, leerCsv, limpiarCsv } from "./csv.mjs";

const ui = Object.fromEntries([...document.querySelectorAll("[id]")].map((el) => [el.id, el]));
const ejemplo = `Producto;Categoría;Stock
"Bomba, compacta";Accesorios; 8
"Bomba, compacta";Accesorios; 8
Casco urbano ; Seguridad;12
;;
"Luz ""Noche""";Seguridad
Guantes;Accesorios;4;Reposición`;
const maximo = 2 * 1024 * 1024;
let resultado;

function celda(tag, valor) {
  const el = document.createElement(tag);
  el.textContent = valor;
  if (tag === "th") el.scope = "col";
  return el;
}

function mostrar(datos) {
  ui.filas.textContent = datos.lineas.length;
  ui.eliminadas.textContent = datos.repetidas;
  ui.irregulares.textContent = datos.irregulares;
  ui.detalle.textContent = `Vista de ${Math.min(datos.lineas.length, 15)} de ${datos.lineas.length} filas. ${datos.vacias} vacías eliminadas.`;
  const anchoVisible = 14;
  const cabecera = document.createElement("tr");
  cabecera.append(...datos.encabezado.slice(0, anchoVisible).map((valor) => celda("th", valor)));
  ui.tabla.tHead.replaceChildren(cabecera);
  ui.tabla.tBodies[0].replaceChildren(...datos.lineas.slice(0, 15).map((fila) => {
    const tr = document.createElement("tr");
    tr.append(...fila.slice(0, anchoVisible).map((valor) => celda("td", valor)));
    return tr;
  }));
  if (datos.encabezado.length > anchoVisible) {
    ui.detalle.textContent += ` La vista muestra las primeras ${anchoVisible} columnas.`;
  }
  ui.tabla.hidden = false;
}

function invalidar() {
  resultado = undefined;
  ui.descargar.disabled = true;
}

function procesar() {
  invalidar();
  ui.tabla.hidden = true;
  ui.filas.textContent = ui.eliminadas.textContent = ui.irregulares.textContent = "0";
  ui.detalle.textContent = "La vista previa se actualizará con el resultado.";
  const texto = ui.entrada.value;
  try {
    if (!texto.trim()) throw new Error("Pega datos CSV o carga un archivo.");
    if (new TextEncoder().encode(texto).length > maximo) throw new Error("El límite es de 2 MB por archivo.");
    const seleccionado = ui.separador.value;
    const delimitador = seleccionado === "auto" ? detectar(texto) : seleccionado === "tab" ? "\t" : seleccionado;
    const filas = leerCsv(texto, delimitador);
    const columnas = filas.reduce((mayor, fila) => Math.max(mayor, fila.length), 0);
    if (filas.length > 20001 || columnas > 100 || filas.length * columnas > 400000) {
      throw new Error("Divide la tabla en partes de hasta 20.000 filas, 100 columnas y 400.000 celdas.");
    }
    resultado = limpiarCsv(filas, { recortar: ui.recortar.checked, duplicados: ui.duplicados.checked, vacias: ui.vacias.checked });
    ui.descargar.disabled = false;
    mostrar(resultado);
    ui.mensaje.textContent = "CSV procesado.";
  } catch (error) {
    ui.mensaje.textContent = error.message;
  }
}

ui.archivo.addEventListener("change", async () => {
  const file = ui.archivo.files[0];
  if (!file) return;
  ui.archivo.value = "";
  try {
    if (file.size > maximo) throw new Error("El límite es de 2 MB por archivo.");
    ui.entrada.value = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    procesar();
  } catch (error) {
    ui.mensaje.textContent = error instanceof TypeError ? "Guarda el archivo con codificación UTF-8 e inténtalo de nuevo." : error.message;
  }
});
ui.ejemplo.addEventListener("click", () => {
  ui.entrada.value = ejemplo;
  ui.separador.value = "auto";
  procesar();
});
ui.limpiar.addEventListener("click", procesar);
for (const el of [ui.entrada, ui.separador, ui.recortar, ui.duplicados, ui.vacias]) {
  el.addEventListener("input", () => {
    invalidar();
    ui.mensaje.textContent = "Procesa los cambios para actualizar el resultado.";
  });
}
ui.descargar.addEventListener("click", () => {
  if (!resultado) return;
  const blob = new Blob(["\uFEFF", exportarCsv([resultado.encabezado, ...resultado.lineas])], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "datos-limpios.csv";
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
