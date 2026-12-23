<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({ puntos: Array, paradas: Array })
const caja = ref(null)
let mapa, capa

function dibujar() {
  capa.clearLayers()
  if (!props.puntos.length) return
  const ruta = props.puntos.map((p) => [p.latitud, p.longitud])
  L.polyline(ruta, { color: '#0b6b5d', weight: 5 }).addTo(capa)
  const marcar = (posicion, color) =>
    L.circleMarker(posicion, { radius: 8, color, fillOpacity: 1 }).addTo(capa)
  marcar(ruta[0], '#17211f')
  marcar(ruta.at(-1), '#17211f')
  props.paradas.forEach((d) => marcar([d.latitud, d.longitud], '#b4530a'))
  mapa.fitBounds(ruta, { padding: [20, 20], maxZoom: 17 })
}

onMounted(() => {
  mapa = L.map(caja.value).setView([0, 0], 2)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  }).addTo(mapa)
  capa = L.layerGroup().addTo(mapa)
  dibujar()
})
onUnmounted(() => mapa.remove())
watch(() => [props.puntos.length, props.paradas.length], dibujar)
</script>

<template>
  <div ref="caja" class="mapa"></div>
</template>

<style>
.mapa { height: 220px; flex-shrink: 0; border-radius: 16px; z-index: 0; }
</style>
