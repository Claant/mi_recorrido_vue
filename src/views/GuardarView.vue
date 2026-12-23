<script setup>
import { useRouter } from 'vue-router'
import { descartar, fin, guardar, inicio } from '../store/recorrido.js'
import { minutos } from '../services/formato.js'

const router = useRouter()

async function aceptar() {
  await guardar()
  router.replace({ name: 'resumen' })
}

async function rechazar() {
  await descartar()
  router.replace({ name: 'inicio' })
}
</script>

<template>
  <div class="centro">
    <h1>¿Guardar el recorrido?</h1>
  </div>
  <p>Duración {{ minutos(fin - inicio) }}</p>
  <button @click="aceptar">Guardar</button>
  <button class="secundario" @click="rechazar">Descartar</button>
</template>
