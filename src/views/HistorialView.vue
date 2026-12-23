<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { abrir, borrar, cargarHistorial, compartir, lista, preparando } from '../store/recorrido.js'
import { fecha, hora, km, minutos } from '../services/formato.js'

const router = useRouter()
onMounted(cargarHistorial)

async function ver(recorrido) {
  await abrir(recorrido)
  router.push({ name: 'resumen' })
}
</script>

<template>
  <h1>Historial</h1>
  <div class="lista">
    <p v-if="lista?.length === 0">Todavía no hay recorridos guardados.</p>
    <article v-for="r in lista" :key="r.id">
      <b>{{ fecha(r.inicio) }} · {{ hora(r.inicio) }}</b>
      <span>{{ minutos(r.fin - r.inicio) }} · {{ km(r.distancia) }}</span>
      <button @click="ver(r)">Abrir</button>
      <button class="secundario" :disabled="preparando" @click="compartir(r)">PDF</button>
      <button class="secundario" @click="borrar(r)">Borrar</button>
    </article>
  </div>
  <button class="secundario" @click="$router.push({ name: 'inicio' })">Volver al inicio</button>
</template>
