const separadores = [",", ";", "\t"];

export function detectar(texto) {
  const cuenta = new Map(separadores.map((caracter) => [caracter, 0]));
  let comillas = false;
  for (const caracter of texto.replace(/^\uFEFF/, "")) {
    if (caracter === '"') {
      comillas = !comillas;
    } else if (!comillas && (caracter === "\n" || caracter === "\r")) {
      break;
    } else if (!comillas && cuenta.has(caracter)) {
      cuenta.set(caracter, cuenta.get(caracter) + 1);
    }
  }
  return [...cuenta].sort((a, b) => b[1] - a[1])[0][0];
}

export function leerCsv(texto, separador = detectar(texto)) {
  if (!separadores.includes(separador)) {
    throw new Error("Separador inválido.");
  }
  const entrada = texto.replace(/^\uFEFF/, "");
  const filas = [];
  let fila = [];
  let celda = "";
  let citada = false;
  let despuesDeComilla = false;
  let inicioDeCampo = true;

  function terminarCampo() {
    fila.push(celda);
    celda = "";
    inicioDeCampo = true;
    despuesDeComilla = false;
  }

  function terminarFila() {
    terminarCampo();
    filas.push(fila);
    fila = [];
  }

  for (let i = 0; i < entrada.length; i++) {
    const caracter = entrada[i];
    if (citada) {
      if (caracter !== '"') {
        celda += caracter;
      } else if (entrada[i + 1] === '"') {
        celda += '"';
        i++;
      } else {
        citada = false;
        despuesDeComilla = true;
      }
      continue;
    }
    if (caracter === separador) {
      terminarCampo();
    } else if (caracter === "\r" || caracter === "\n") {
      terminarFila();
      if (caracter === "\r" && entrada[i + 1] === "\n") i++;
    } else if (caracter === '"' && inicioDeCampo) {
      citada = true;
      inicioDeCampo = false;
    } else if (despuesDeComilla || caracter === '"') {
      throw new Error(`Comillas inesperadas en el registro ${filas.length + 1}.`);
    } else {
      celda += caracter;
      inicioDeCampo = false;
    }
  }
  if (citada) throw new Error(`Falta cerrar las comillas en el registro ${filas.length + 1}.`);
  if (fila.length || !inicioDeCampo) terminarFila();
  return filas;
}

export function limpiarCsv(filas, { recortar, duplicados, vacias }) {
  let [origen = [], ...datos] = filas;
  if (recortar) {
    origen = origen.map((celda) => celda.trim());
    datos = datos.map((fila) => fila.map((celda) => celda.trim()));
  }

  const presentes = vacias ? datos.filter((fila) => fila.some((valor) => valor !== "")) : datos;
  const ancho = presentes.reduce((max, fila) => Math.max(max, fila.length), origen.length);
  const usados = new Set();
  const encabezado = Array.from({ length: ancho }, (_, i) => {
    const nombre = origen[i] || `Columna ${i + 1}`;
    let etiqueta = nombre;
    let sufijo = 2;
    while (usados.has(etiqueta)) etiqueta = `${nombre} (${sufijo++})`;
    usados.add(etiqueta);
    return etiqueta;
  });

  const vistos = new Set();
  const lineas = [];
  let repetidas = 0;
  let irregulares = 0;
  for (const fila of presentes) {
    if (fila.length !== origen.length) irregulares++;
    const completa = Array.from({ length: ancho }, (_, i) => fila[i] ?? "");
    const clave = JSON.stringify(completa);
    if (duplicados && vistos.has(clave)) {
      repetidas++;
      continue;
    }
    if (duplicados) vistos.add(clave);
    lineas.push(completa);
  }
  return { encabezado, lineas, repetidas, irregulares, vacias: datos.length - presentes.length };
}

export function exportarCsv(filas) {
  return filas.map((fila) => fila.map((valor) => {
    const esNumero = /^[+-]?\d+(?:[.,]\d+)?$/.test(valor.trim());
    const texto = /^\s*[=+@-]/.test(valor) && !esNumero ? "'" + valor : valor;
    return /[",\r\n]/.test(texto) ? '"' + texto.replaceAll('"', '""') + '"' : texto;
  }).join(",")).join("\r\n") + "\r\n";
}
