import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

async function enableMocking() {
  // MSW é estritamente opt-in em desenvolvimento (VITE_USE_MOCKS=true) e nunca entra em produção.
  // Usar `import.meta.env.DEV` permite ao Vite eliminar o bundle de mocks no build de produção.
  if (!import.meta.env.DEV || import.meta.env.VITE_USE_MOCKS !== 'true') {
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
    const currentBase = import.meta.env.BASE_URL || '/'

    // Remove apenas service workers legados de escopos conflitantes (ex: raiz '/') sem desregistrar o atual
    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      for (const registration of registrations) {
        const scopePath = new URL(registration.scope).pathname
        if (scopePath !== currentBase && registration.active?.scriptURL.includes('mockServiceWorker.js')) {
          await registration.unregister()
        }
      }
    } catch (err) {
      console.warn('Não foi possível verificar registros de service worker:', err)
    }

    // Define o scope explicitamente igual ao BASE_URL (/somap/) para evitar SecurityError no navegador
    const startPromise = worker.start({
      serviceWorker: {
        url: `${currentBase}mockServiceWorker.js`,
        options: {
          scope: currentBase,
        },
      },
      onUnhandledRequest: 'bypass',
    })

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('MSW worker.start() timeout após 5s')), 5000),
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
