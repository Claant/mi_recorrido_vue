import { createRouter, createWebHashHistory } from 'vue-router'
import { estado, resumen } from '../store/recorrido.js'
import InicioView from '../views/InicioView.vue'
import CursoView from '../views/CursoView.vue'
import GuardarView from '../views/GuardarView.vue'
import ResumenView from '../views/ResumenView.vue'
import HistorialView from '../views/HistorialView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'inicio', component: InicioView },
    { path: '/curso', name: 'curso', component: CursoView },
    { path: '/guardar', name: 'guardar', component: GuardarView },
    { path: '/resumen', name: 'resumen', component: ResumenView },
    { path: '/historial', name: 'historial', component: HistorialView },
    { path: '/:resto(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to, from) => {
  // Con un recorrido en curso o sin guardar no se puede salir de su pantalla (ni con "atrás")
  if (estado.value !== 'libre') {
    if (to.name === estado.value) return true
    return from.name === estado.value ? false : { name: estado.value, replace: true }
  }
  // Pantallas que no tienen nada que mostrar, por ejemplo al recargar la página
  if (['curso', 'guardar'].includes(to.name) || (to.name === 'resumen' && !resumen.value)) {
    return { name: 'inicio', replace: true }
  }
})

export default router
