import { ref } from 'vue'
import { LocalNotifications } from '@capacitor/local-notifications'
import * as db from '../services/db.js'
import { detenciones, distancia } from '../services/calculos.js'
import { compartirPdf } from '../services/pdf.js'
import { BackgroundGeolocation } from '../services/ubicacion.js'

export const estado = ref('libre') // libre, curso (registrando), guardar (falta guardar o descartar)
export const puntos = ref([])
export const inicio = ref(0)
export const fin = ref(0)
export const resumen = ref(null)
export const lista = ref(null) // null: todavía no se carga
export const mensaje = ref('')
export const preparando = ref(false) // se está creando un PDF

let id = null
let idSeguimiento = null
let ocupado = false

export async function iniciar() {
  if (ocupado) return
  ocupado = true
  mensaje.value = ''
  try {
    await LocalNotifications.requestPermissions()
    puntos.value = []
    inicio.value = Date.now()
    id = await db.crearRecorrido(inicio.value)
    idSeguimiento = await BackgroundGeolocation.addWatcher(
      {
        backgroundTitle: 'Mi Recorrido',
        backgroundMessage: 'Registrando tu recorrido',
        requestPermissions: true,
        stale: false,
        distanceFilter: 0
      },
      recibir
    )
    estado.value = 'curso'
  } catch (e) {
    mensaje.value = 'No se pudo iniciar: ' + e.message
  } finally {
    ocupado = false
  }
}

async function recibir(u, error) {
  if (error) {
    mensaje.value =
      error.code === 'NOT_AUTHORIZED'
        ? 'Activa la ubicación del teléfono y permite a la app usar tu ubicación precisa en los ajustes.'
        : error.message
    if (puntos.value.length) await terminar()
    else await cancelar()
    return
  }
  const ultimo = puntos.value.at(-1)
  if (u.accuracy > 50 || (ultimo && u.time - ultimo.hora < 5000)) return
  const punto = { hora: u.time, latitud: u.latitude, longitud: u.longitude }
  puntos.value.push(punto)
  // Se guarda de inmediato, por si el teléfono se apaga
  await db.agregarPunto(id, punto)
}

export async function terminar() {
  if (idSeguimiento === null) return
  const seguimiento = idSeguimiento
  idSeguimiento = null
  fin.value = Date.now()
  estado.value = 'guardar'
  await BackgroundGeolocation.removeWatcher({ id: seguimiento })
}

// Si no se alcanzó a registrar nada, no hay recorrido que guardar
async function cancelar() {
  if (idSeguimiento === null) return
  const cancelado = id
  const seguimiento = idSeguimiento
  idSeguimiento = null
  estado.value = 'libre'
  await BackgroundGeolocation.removeWatcher({ id: seguimiento })
  await db.borrarRecorrido(cancelado)
}

export async function guardar() {
  if (ocupado) return
  ocupado = true
  try {
    await db.guardarRecorrido(id, fin.value, distancia(puntos.value),
      detenciones(puntos.value, fin.value))
    await abrir({ id, inicio: inicio.value, fin: fin.value, distancia: distancia(puntos.value) })
    estado.value = 'libre'
  } finally {
    ocupado = false
  }
}

export async function descartar() {
  await db.borrarRecorrido(id)
  estado.value = 'libre'
}

export async function abrir(recorrido) {
  resumen.value = {
    ...recorrido,
    paradas: await db.detencionesDe(recorrido.id),
    puntos: await db.puntosDe(recorrido.id)
  }
}

export async function cargarHistorial() {
  lista.value = await db.historial()
}

export async function compartir(recorrido) {
  preparando.value = true
  try {
    await compartirPdf(recorrido)
  } catch (e) {
    // Cerrar el menú de compartir no es un error
    if (!/cancel/i.test(e.message)) mensaje.value = 'No se pudo compartir: ' + e.message
  } finally {
    preparando.value = false
  }
}

export async function borrar(recorrido) {
  if (!confirm('¿Borrar este recorrido?')) return
  await db.borrarRecorrido(recorrido.id)
  await cargarHistorial()
}

// Si la app se cerró con un recorrido sin guardar, se vuelve a preguntar
export async function recuperar() {
  try {
    const [pendiente] = await db.sinGuardar()
    if (!pendiente) return
    const guardados = await db.puntosDe(pendiente.id)
    if (!guardados.length) return db.borrarRecorrido(pendiente.id)
    id = pendiente.id
    inicio.value = pendiente.inicio
    fin.value = guardados.at(-1).hora
    puntos.value = guardados
    estado.value = 'guardar'
  } catch (e) {
    mensaje.value = 'Error en la base de datos: ' + e.message
  }
}
