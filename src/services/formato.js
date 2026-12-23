export const hora = (t) => new Date(t).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
export const fecha = (t) => new Date(t).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })
export const minutos = (ms) => `${Math.round(ms / 60000)} min`
export const km = (m) => `${(m / 1000).toFixed(1).replace('.', ',')} km`
