import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/map'
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue')
    },
    {
      path: '/raio-x',
      name: 'raio-x-publico',
      component: () => import('../views/PublicRaioXView.vue')
    },
    {
      path: '/raio-x/termos',
      name: 'raio-x-termos',
      component: () => import('../views/PublicRaioXLegalView.vue')
    },
    {
      path: '/raio-x/privacidade',
      name: 'raio-x-privacidade',
      component: () => import('../views/PublicRaioXLegalView.vue')
    },
    {
      path: '/map',
      name: 'map',
      component: () => import('../views/MapView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/AdminView.vue'),
      meta: { requiresAuth: true }
    }
  ]
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.token) {
    next('/login')
  } else if (to.name === 'login' && authStore.token) {
    next('/map')
  } else {
    next()
  }
})

export default router
