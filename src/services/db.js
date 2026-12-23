import { Capacitor } from '@capacitor/core'
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite'

const NOMBRE = 'mirecorrido'
const sqlite = new SQLiteConnection(CapacitorSQLite)
let conexion = null

// En el navegador, SQLite funciona a través del elemento <jeep-sqlite>.
// Usa public/assets/sql-wasm.wasm, que debe ser el de sql.js 1.11 (el de jeep-sqlite 2.8.0)
async function prepararWeb() {
  const { defineCustomElements } = await import('jeep-sqlite/loader')
  await defineCustomElements(window)
  if (!document.querySelector('jeep-sqlite')) {
    const elemento = document.createElement('jeep-sqlite')
    elemento.setAttribute('autosave', 'true')
    document.body.appendChild(elemento)
  }
  await customElements.whenDefined('jeep-sqlite')
  await sqlite.initWebStore()
}

async function abrir() {
  if (Capacitor.getPlatform() === 'web') await prepararWeb()
  await sqlite.checkConnectionsConsistency()
  const existe = (await sqlite.isConnection(NOMBRE, false)).result
  const db = existe
    ? await sqlite.retrieveConnection(NOMBRE, false)
    : await sqlite.createConnection(NOMBRE, false, 'no-encryption', 1, false)
  await db.open()
  await db.execute(`
    CREATE TABLE IF NOT EXISTS recorridos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inicio INTEGER NOT NULL, fin INTEGER,
      distancia REAL, guardado INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS puntos (
      recorrido_id INTEGER NOT NULL, hora INTEGER NOT NULL,
      latitud REAL NOT NULL, longitud REAL NOT NULL);
    CREATE TABLE IF NOT EXISTS detenciones (
      recorrido_id INTEGER NOT NULL, llegada INTEGER NOT NULL, salida INTEGER NOT NULL,
      latitud REAL NOT NULL, longitud REAL NOT NULL);
    CREATE TABLE IF NOT EXISTS nombres (
      clave TEXT PRIMARY KEY, automatico TEXT, manual TEXT);
  `)
  return db
}

const base = () => (conexion ??= abrir())

async function ejecutar(sql, valores = []) {
  return (await base()).run(sql, valores)
}

async function consultar(sql, valores = []) {
  return (await (await base()).query(sql, valores)).values ?? []
}

export async function crearRecorrido(inicio) {
  const r = await ejecutar('INSERT INTO recorridos (inicio) VALUES (?)', [inicio])
  return r.changes.lastId
}

export const agregarPunto = (id, p) =>
  ejecutar('INSERT INTO puntos VALUES (?, ?, ?, ?)', [id, p.hora, p.latitud, p.longitud])

export async function guardarRecorrido(id, fin, distancia, paradas) {
  await ejecutar('DELETE FROM detenciones WHERE recorrido_id = ?', [id])
  for (const d of paradas) {
    await ejecutar('INSERT INTO detenciones VALUES (?, ?, ?, ?, ?)',
      [id, d.llegada, d.salida, d.latitud, d.longitud])
  }
  await ejecutar('UPDATE recorridos SET fin = ?, distancia = ?, guardado = 1 WHERE id = ?',
    [fin, distancia, id])
}

export async function borrarRecorrido(id) {
  await ejecutar('DELETE FROM detenciones WHERE recorrido_id = ?', [id])
  await ejecutar('DELETE FROM puntos WHERE recorrido_id = ?', [id])
  await ejecutar('DELETE FROM recorridos WHERE id = ?', [id])
}

export const historial = () =>
  consultar('SELECT * FROM recorridos WHERE guardado = 1 ORDER BY inicio DESC')

export const sinGuardar = () =>
  consultar('SELECT * FROM recorridos WHERE guardado = 0 ORDER BY inicio DESC')

export const puntosDe = (id) =>
  consultar('SELECT * FROM puntos WHERE recorrido_id = ? ORDER BY hora', [id])

export async function nombreGuardado(clave) {
  const [f] = await consultar('SELECT * FROM nombres WHERE clave = ?', [clave])
  return f?.manual || f?.automatico || ''
}

export const guardarNombreAutomatico = (clave, nombre) =>
  ejecutar(`INSERT INTO nombres (clave, automatico) VALUES (?, ?)
    ON CONFLICT(clave) DO UPDATE SET automatico = excluded.automatico`, [clave, nombre])

export const guardarNombreManual = (clave, nombre) =>
  ejecutar(`INSERT INTO nombres (clave, manual) VALUES (?, ?)
    ON CONFLICT(clave) DO UPDATE SET manual = excluded.manual`, [clave, nombre])

export const detencionesDe = (id) =>
  consultar('SELECT * FROM detenciones WHERE recorrido_id = ? ORDER BY llegada', [id])
