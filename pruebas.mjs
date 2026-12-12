import assert from "node:assert/strict";
import test from "node:test";
import { detectar, exportarCsv, leerCsv, limpiarCsv } from "./csv.mjs";

test("lee separadores y saltos de línea dentro de comillas", () => {
  const texto = '\uFEFFNombre;Detalle\r\n"Luz ""noche""";"línea 1\nlínea 2"\r\n';
  assert.equal(detectar(texto), ";");
  assert.deepEqual(leerCsv(texto), [["Nombre", "Detalle"], ['Luz "noche"', "línea 1\nlínea 2"]]);
  assert.deepEqual(leerCsv("a,b,\n1,2,"), [["a", "b", ""], ["1", "2", ""]]);
  assert.throws(() => leerCsv('a,b\n"sin cerrar'), /Falta cerrar/);
  assert.throws(() => leerCsv('a,b\n"x"y,1'), /inesperadas/);
});

test("conserva campos adicionales y normaliza encabezados repetidos", () => {
  const texto = "Equipo,Equipo\n A ,B\nA,B\n,\nC\nD,E,F";
  const limpio = limpiarCsv(leerCsv(texto), { recortar: true, duplicados: true, vacias: true });
  assert.deepEqual(limpio.encabezado, ["Equipo", "Equipo (2)", "Columna 3"]);
  assert.deepEqual(limpio.lineas, [["A", "B", ""], ["C", "", ""], ["D", "E", "F"]]);
  assert.deepEqual([limpio.repetidas, limpio.vacias, limpio.irregulares], [1, 1, 2]);
});

test("exporta texto que parece fórmula y conserva números con signo", () => {
  assert.deepEqual(leerCsv(exportarCsv([["=1+1", "-4.5", "valor, con coma"]])), [["'=1+1", "-4.5", "valor, con coma"]]);
});
