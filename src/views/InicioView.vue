<script setup>
import { iniciar } from '../store/recorrido.js'
</script>

<template>
  <h1>Mi Recorrido</h1>
  <div class="centro"><button class="redondo" @click="iniciar">Iniciar</button></div>
  <button class="secundario" @click="$router.push({ name: 'historial' })">Ver historial</button>
</template>
