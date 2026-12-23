import { CapacitorHttp } from '@capacitor/core'
import * as db from './db.js'

// Servicios públicos y gratuitos de OpenStreetMap, con límites de uso.
// Antes de publicar la app conviene cambiarlos por un proveedor o servidor propio.
const NOMINATIM = 'https://nominatim.openstreetmap.org/reverse'
const OVERPASS = 'https://overpass-api.de/api/interpreter'
const CABECERAS = { 'User-Agent': 'MiRecorrido/0.3 (cl.mirecorrido.app)', 'Accept-Language': 'es' }

export const clave = (p) => `${p.latitud.toFixed(4)},${p.longitud.toFixed(4)}`

// Las consultas van de a una y separadas, para no superar el límite del servicio
let cola = Promise.resolve()
const pausa = () => new Promise((r) => setTimeout(r, 1100))
function enCola(tarea) {
  const resultado = cola.then(tarea)
  cola = resultado.catch(() => {}).then(pausa)
  return resultado
}

async function pedir(url, params) {
  const r = await CapacitorHttp.get({
    url, params, headers: CABECERAS, connectTimeout: 10000, readTimeout: 15000
  })
  if (r.status !== 200) throw new Error(`Error ${r.status}`)
  return typeof r.data === 'string' ? JSON.parse(r.data) : r.data
}

async function consultar(p) {
  const lugar = await pedir(NOMINATIM, {
    format: 'jsonv2', zoom: '18', lat: String(p.latitud), lon: String(p.longitud)
  })
  const esNegocio = ['amenity', 'shop', 'tourism', 'leisure', 'office'].includes(lugar.category)

  // Calles cercanas, para formar el nombre del cruce
  let calles = []
  try {
    const vias = await pedir(OVERPASS, {
      data: `[out:json];way(around:30,${p.latitud},${p.longitud})[highway][name];out tags;`
    })
    calles = [...new Set(vias.elements.map((v) => v.tags.name))]
  } catch {
    // Si falla, se usa solo la calle entregada por Nominatim
  }
  const cruce = calles.length > 1 ? `${calles[0]} con ${calles[1]}` : calles[0] || lugar.address?.road

  return [esNegocio ? lugar.name : '', cruce].filter(Boolean).join(' · ')
}

// Devuelve el nombre puesto a mano, el automático o '' (se muestran las coordenadas)
export async function nombreDe(p) {
  const k = clave(p)
  const guardado = await db.nombreGuardado(k)
  if (guardado) return guardado
  try {
    const nombre = await enCola(async () => (await db.nombreGuardado(k)) || consultar(p))
    if (nombre) await db.guardarNombreAutomatico(k, nombre)
    return (await db.nombreGuardado(k)) || ''
  } catch {
    return '' // Sin internet: se intenta de nuevo la próxima vez
  }
}

export const renombrar = (p, nombre) => db.guardarNombreManual(clave(p), nombre)
