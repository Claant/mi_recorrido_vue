import { registerPlugin } from '@capacitor/core'

// El plugin no existe en el navegador: para probar ahí se usa la ubicación del navegador,
// que solo registra con la página abierta
const ubicacionWeb = {
  async addWatcher(_opciones, avisar) {
    return navigator.geolocation.watchPosition(
      ({ coords, timestamp }) =>
        avisar({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
          time: timestamp
        }),
      (e) => avisar(undefined, { code: e.code === 1 ? 'NOT_AUTHORIZED' : 'ERROR', message: e.message }),
      { enableHighAccuracy: true }
    )
  },
  async removeWatcher({ id }) {
    navigator.geolocation.clearWatch(id)
  }
}

export const BackgroundGeolocation = registerPlugin('BackgroundGeolocation', {
  web: ubicacionWeb
})
