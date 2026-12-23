<script setup>
import { computed } from 'vue'
import { compartir, preparando, resumen } from '../store/recorrido.js'
import { fecha, hora, km, minutos } from '../services/formato.js'
import Lugar from '../complements/Lugar.vue'
import Mapa from '../complements/Mapa.vue'

const detenido = computed(() =>
  resumen.value.paradas.reduce((s, d) => s + d.salida - d.llegada, 0)
)
</script>

<template>
  <h1>{{ fecha(resumen.inicio) }}</h1>
  <p>
    {{ km(resumen.distancia) }} · En movimiento {{ minutos(resumen.fin - resumen.inicio - detenido) }}
    · Detenido {{ minutos(detenido) }}
  </p>
  <Mapa :puntos="resumen.puntos" :paradas="resumen.paradas" />
  <div class="lista">
    <article v-if="resumen.puntos.length">
      <b>Inicio {{ hora(resumen.inicio) }}</b>
      <Lugar :punto="resumen.puntos[0]" editable />
    </article>
    <article v-for="d in resumen.paradas" :key="d.llegada">
      <b>{{ hora(d.llegada) }} a {{ hora(d.salida) }}</b>
      <Lugar :punto="d" editable />
      <span>{{ minutos(d.salida - d.llegada) }} detenido</span>
    </article>
    <article v-if="resumen.puntos.length">
      <b>Llegada {{ hora(resumen.fin) }}</b>
      <Lugar :punto="resumen.puntos.at(-1)" editable />
    </article>
  </div>
  <button :disabled="preparando" @click="compartir(resumen)">
    {{ preparando ? 'Preparando PDF…' : 'Compartir PDF' }}
  </button>
  <button class="secundario" @click="$router.push({ name: 'historial' })">Ver historial</button>
</template>
