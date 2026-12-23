<script setup>
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'
import { estado, mensaje, recuperar } from './store/recorrido.js'

const router = useRouter()
onMounted(recuperar)

// Al empezar, terminar o recuperar un recorrido se muestra su pantalla
watch(estado, (e) => {
  if (e !== 'libre') router.replace({ name: e })
  // Se canceló sin registrar nada (por ejemplo, sin permiso de ubicación)
  else if (router.currentRoute.value.name === 'curso') router.replace({ name: 'inicio' })
})

// Botón "atrás" de Android. En las demás pantallas la app se minimiza en vez de cerrarse,
// porque al cerrarse se deja de registrar el recorrido
const anterior = { resumen: 'historial', historial: 'inicio' }
if (Capacitor.getPlatform() === 'android') {
  App.addListener('backButton', () => {
    const destino = anterior[router.currentRoute.value.name]
    if (destino) router.replace({ name: destino })
    else App.minimizeApp()
  })
}
</script>

<template>
  <main>
    <p v-if="mensaje" class="error">{{ mensaje }}</p>
    <RouterView />
  </main>
</template>

<style>
body { margin: 0; font-family: Roboto, system-ui, sans-serif; background: #f5f7f6; color: #17211f; }
main {
  box-sizing: border-box; height: 100dvh; display: flex; flex-direction: column; gap: 12px;
  padding: calc(20px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom));
}
h1 { margin: 0; font-size: 26px; }
p { margin: 0; }
.centro { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; }
.lista { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
article { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border-radius: 14px; background: #fff; }
.error { color: #a3261b; }
button {
  min-height: 56px; flex-shrink: 0; border: 2px solid #0b6b5d; border-radius: 16px;
  font-size: 18px; font-weight: 600; color: #fff; background: #0b6b5d;
}
button.secundario { color: #0b6b5d; background: #fff; }
button.rojo { min-height: 72px; border-color: #a3261b; background: #a3261b; }
button.redondo { width: 230px; height: 230px; border-radius: 50%; font-size: 34px; }
</style>
