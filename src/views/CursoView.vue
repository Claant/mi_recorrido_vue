<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { inicio, puntos, terminar } from '../store/recorrido.js'
import { detenciones } from '../services/calculos.js'
import { hora, minutos } from '../services/formato.js'
import Lugar from '../complements/Lugar.vue'
import Mapa from '../complements/Mapa.vue'

const ahora = ref(Date.now())
let reloj
onMounted(() => (reloj = setInterval(() => (ahora.value = Date.now()), 1000)))
onUnmounted(() => clearInterval(reloj))

const actuales = computed(() => detenciones(puntos.value, ahora.value).reverse())
</script>

<template>
  <h1>Recorrido en curso</h1>
  <p>Tiempo: {{ minutos(ahora - inicio) }} · Inicio {{ hora(inicio) }}</p>
  <Mapa :puntos="puntos" :paradas="actuales" />
  <div class="lista">
    <article v-for="d in actuales" :key="d.llegada">
      <b>Detención {{ hora(d.llegada) }}</b>
      <Lugar :punto="d" />
      <span>{{ minutos(d.salida - d.llegada) }} detenido</span>
    </article>
    <article v-if="puntos.length">
      <b>Inicio</b>
      <Lugar :punto="puntos[0]" />
    </article>
    <p v-else>Buscando señal GPS…</p>
  </div>
  <button class="rojo" @click="terminar">Terminar</button>
</template>
