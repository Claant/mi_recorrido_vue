export const MINIMO_DETENCION = 2 * 60 * 1000 // más de 2 minutos
export const RADIO = 40 // metros: moverse menos que esto es seguir en el mismo lugar

export function metros(a, b) {
  const r = Math.PI / 180
  const x = (b.longitud - a.longitud) * r * Math.cos(((a.latitud + b.latitud) * r) / 2)
  const y = (b.latitud - a.latitud) * r
  return Math.hypot(x, y) * 6371000
}

// fin: hora actual o de término, para contar la detención en la que todavía se está
export function detenciones(puntos, fin) {
  const lista = []
  let ancla = null
  const cerrar = (salida) => {
    if (ancla && salida - ancla.hora > MINIMO_DETENCION) {
      lista.push({ latitud: ancla.latitud, longitud: ancla.longitud, llegada: ancla.hora, salida })
    }
  }
  for (const p of puntos) {
    if (!ancla) ancla = p
    else if (metros(ancla, p) > RADIO) {
      cerrar(p.hora)
      ancla = p
    }
  }
  cerrar(fin)
  return lista
}

export function distancia(puntos) {
  let total = 0
  let ultimo = puntos[0]
  for (const p of puntos) {
    const d = metros(ultimo, p)
    // Se ignoran las pequeñas variaciones del GPS
    if (d > 15) {
      total += d
      ultimo = p
    }
  }
  return total
}
