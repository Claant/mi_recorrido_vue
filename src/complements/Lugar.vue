<script setup>
import { ref, watch } from 'vue'
import { clave, nombreDe, renombrar } from '../services/lugares.js'

const props = defineProps({ punto: Object, editable: Boolean })
const nombre = ref('')

watch(
  () => clave(props.punto),
  async () => (nombre.value = await nombreDe(props.punto)),
  { immediate: true }
)

async function editar() {
  const nuevo = prompt('Nombre del lugar', nombre.value)?.trim()
  if (!nuevo) return
  await renombrar(props.punto, nuevo)
  nombre.value = nuevo
}
</script>

<template>
  <span v-if="nombre">{{ nombre }}</span>
  <small>{{ punto.latitud.toFixed(5) }}, {{ punto.longitud.toFixed(5) }}</small>
  <button v-if="editable" class="secundario" @click="editar">Editar nombre</button>
</template>
