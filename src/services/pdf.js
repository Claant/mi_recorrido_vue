import { jsPDF } from 'jspdf'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import * as db from './db.js'
import { hora, km, minutos } from './formato.js'
import { nombreDe } from './lugares.js'

// Dibuja la forma del recorrido (sin el mapa de fondo)
function dibujarRuta(pdf, puntos, y) {
  const lat = puntos.map((p) => p.latitud)
  const lon = puntos.map((p) => p.longitud)
  const minLat = Math.min(...lat)
  const minLon = Math.min(...lon)
  const ajuste = Math.cos((minLat * Math.PI) / 180)
  const ancho = (Math.max(...lon) - minLon) * ajuste || 1e-6
  const alto = Math.max(...lat) - minLat || 1e-6
  const escala = Math.min(170 / ancho, 60 / alto)
  const xy = (p) => [
    20 + (p.longitud - minLon) * ajuste * escala,
    y + 60 - (p.latitud - minLat) * escala
  ]
  pdf.setDrawColor(11, 107, 93).setLineWidth(0.8)
  for (let i = 1; i < puntos.length; i++) pdf.line(...xy(puntos[i - 1]), ...xy(puntos[i]))
  pdf.circle(...xy(puntos[0]), 1.5, 'F')
  pdf.circle(...xy(puntos.at(-1)), 1.5, 'F')
  return y + 70
}

export async function compartirPdf(recorrido) {
  const puntos = await db.puntosDe(recorrido.id)
  const paradas = await db.detencionesDe(recorrido.id)
  const detenido = paradas.reduce((s, d) => s + d.salida - d.llegada, 0)
  const total = recorrido.fin - recorrido.inicio

  const pdf = new jsPDF()
  let y = 20
  const escribir = (texto, tamano = 11) => {
    pdf.setFontSize(tamano)
    for (const linea of pdf.splitTextToSize(texto, 170)) {
      if (y > 280) {
        pdf.addPage()
        y = 20
      }
      pdf.text(linea, 20, y)
      y += tamano * 0.55
    }
  }
  const lugar = async (titulo, p) => {
    y += 4
    escribir(titulo, 12)
    const nombre = await nombreDe(p)
    if (nombre) escribir(nombre)
    escribir(`Coordenadas: ${p.latitud.toFixed(5)}, ${p.longitud.toFixed(5)}`)
  }

  escribir('Mi Recorrido', 18)
  escribir(new Date(recorrido.inicio).toLocaleDateString('es-CL', { dateStyle: 'full' }), 12)
  escribir(`Distancia: ${km(recorrido.distancia)}`)
  escribir(`En movimiento: ${minutos(total - detenido)}. Detenido: ${minutos(detenido)}.`)

  if (puntos.length) {
    y = dibujarRuta(pdf, puntos, y + 4)
    await lugar(`Inicio, ${hora(recorrido.inicio)}`, puntos[0])
    let salidaAnterior = recorrido.inicio
    for (const d of paradas) {
      await lugar(`${hora(d.llegada)} a ${hora(d.salida)} (${minutos(d.salida - d.llegada)} detenido)`, d)
      escribir(`Desplazamiento desde el punto anterior: ${minutos(d.llegada - salidaAnterior)}`)
      salidaAnterior = d.salida
    }
    await lugar(`Llegada, ${hora(recorrido.fin)}`, puntos.at(-1))
    escribir(`Desplazamiento desde el punto anterior: ${minutos(recorrido.fin - salidaAnterior)}`)
  }
  y += 6
  escribir('Datos de lugares: © OpenStreetMap contributors', 9)

  const { uri } = await Filesystem.writeFile({
    path: `recorrido-${recorrido.id}.pdf`,
    data: pdf.output('datauristring').split(',')[1],
    directory: Directory.Cache
  })
  await Share.share({ title: 'Mi Recorrido', files: [uri] })
}
