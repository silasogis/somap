import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

async function enableMocking() {
  // Se mocks estiverem desabilitados ou em produção, apenas limpa service workers antigos de mock
  if (import.meta.env.VITE_USE_MOCKS === 'false' || import.meta.env.PROD) {
    if ('serviceWorker' in navigator) {
      try {
        const registrations = await navigator.serviceWorker.getRegistrations()
        for (const registration of registrations) {
          if (registration.active?.scriptURL.includes('mockServiceWorker.js')) {
            await registration.unregister()
          }
        }
      } catch (err) {
        console.warn('Erro ao desregistrar service workers:', err)
      }
    }
    return
  }

  // No Safari em Navegação Privada ou ambientes restritos, Service Worker pode ser inacessível
  if (!('serviceWorker' in navigator)) {
    console.warn('Service Worker não é suportado ou está desabilitado neste navegador.')
    return
  }

  try {
    const { worker } = await import('./mocks/browser')

    // Remove apenas service workers legados de escopos conflitantes (ex: raiz '/') sem desregistrar o atual
    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      const currentBase = import.meta.env.BASE_URL || '/'
      for (const registration of registrations) {
        const scopePath = new URL(registration.scope).pathname
        if (scopePath !== currentBase && registration.active?.scriptURL.includes('mockServiceWorker.js')) {
          await registration.unregister()
        }
      }
    } catch (err) {
      console.warn('Não foi possível verificar registros de service worker:', err)
    }

    // Timeout de segurança para evitar que o Safari fique travado indefinidamente na ativação do MSW
    const startPromise = worker.start({
      serviceWorker: {
        url: `${import.meta.env.BASE_URL}mockServiceWorker.js`
      },
      onUnhandledRequest: 'bypass'
    })

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('MSW worker.start() timeout após 3s')), 3000)
    )

    await Promise.race([startPromise, timeoutPromise])
  } catch (error) {
    console.warn('MSW falhou ao iniciar ou expirou o tempo limite; iniciando aplicação sem mocks:', error)
  }
}

function mountApp() {
  const app = createApp(App)

  app.use(createPinia())
  app.use(router)

  app.mount('#app')
}

enableMocking()
  .catch((err) => {
    console.error('Falha no enableMocking:', err)
  })
  .finally(() => {
    mountApp()
  })
