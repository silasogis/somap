<template>
  <div class="w-full">
    <!-- Modo desenvolvimento sem site key configurada -->
    <div
      v-if="!siteKey && isDev"
      class="rounded-xl border border-dashed border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2.5 text-xs text-amber-800 dark:text-amber-200"
    >
      Verificação de segurança em modo local (defina <code class="font-mono font-semibold">VITE_TURNSTILE_SITE_KEY</code> para testar o widget Cloudflare Turnstile).
    </div>

    <!-- Produção sem site key configurada -->
    <div
      v-else-if="!siteKey && !isDev"
      role="alert"
      class="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 px-3 py-2.5 text-xs text-red-700 dark:text-red-300"
    >
      Verificação de segurança temporariamente indisponível. Tente novamente mais tarde.
    </div>

    <!-- Widget Cloudflare Turnstile -->
    <div v-else class="flex flex-col items-start gap-2">
      <div
        v-if="status === 'loading'"
        class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 py-2"
      >
        <span class="w-3.5 h-3.5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></span>
        Carregando verificação de segurança…
      </div>

      <div ref="containerRef" class="min-h-[65px] max-w-full overflow-x-auto"></div>

      <div
        v-if="status === 'error' || status === 'expired'"
        role="alert"
        class="flex flex-wrap items-center gap-2 text-xs text-red-600 dark:text-red-400"
      >
        <span>
          {{
            status === 'expired'
              ? 'A verificação expirou. Clique para validar novamente.'
              : 'Não foi possível concluir a verificação de segurança.'
          }}
        </span>
        <button
          type="button"
          @click="reloadWidget"
          class="font-semibold underline hover:no-underline text-amber-700 dark:text-amber-400 cursor-pointer"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

interface TurnstileRenderOptions {
  sitekey: string
  theme?: 'light' | 'dark' | 'auto'
  language?: string
  callback: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string
  reset: (widgetId?: string) => void
  remove: (widgetId?: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let turnstileLoadPromise: Promise<TurnstileApi> | null = null

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window indisponível'))
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile)
  }
  if (turnstileLoadPromise) {
    return turnstileLoadPromise
  }

  turnstileLoadPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-turnstile-script="true"]',
    )
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.turnstile) resolve(window.turnstile)
        else reject(new Error('Turnstile não inicializado'))
      })
      existing.addEventListener('error', () => reject(new Error('Erro ao carregar Turnstile')))
      return
    }

    const script = document.createElement('script')
    script.src = TURNSTILE_SCRIPT_URL
    script.async = true
    script.defer = true
    script.dataset.turnstileScript = 'true'
    script.onload = () => {
      if (window.turnstile) {
        resolve(window.turnstile)
      } else {
        turnstileLoadPromise = null
        reject(new Error('Turnstile não inicializado'))
      }
    }
    script.onerror = () => {
      turnstileLoadPromise = null
      reject(new Error('Falha ao carregar script do Cloudflare Turnstile'))
    }
    document.head.appendChild(script)
  })

  return turnstileLoadPromise
}

const emit = defineEmits<{
  verified: [token: string]
  expired: []
  error: []
}>()

const siteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '').trim()
const isDev = import.meta.env.DEV

const containerRef = ref<HTMLElement | null>(null)
const status = ref<'idle' | 'loading' | 'ready' | 'expired' | 'error'>('idle')
let widgetId: string | null = null
let isUnmounted = false

async function mountWidget() {
  if (!siteKey || !containerRef.value) return

  status.value = 'loading'
  try {
    const turnstile = await loadTurnstileScript()
    if (isUnmounted || !containerRef.value) return

    if (widgetId) {
      try {
        turnstile.remove(widgetId)
      } catch {
        // Ignora erro caso já tenha sido removido
      }
      widgetId = null
    }

    widgetId = turnstile.render(containerRef.value, {
      sitekey: siteKey,
      theme: 'auto',
      language: 'pt-br',
      callback: (token: string) => {
        status.value = 'ready'
        emit('verified', token)
      },
      'expired-callback': () => {
        status.value = 'expired'
        emit('expired')
      },
      'error-callback': () => {
        status.value = 'error'
        emit('error')
      },
    })
    status.value = 'ready'
  } catch {
    status.value = 'error'
    emit('error')
  }
}

function reset() {
  if (!siteKey) return
  if (widgetId && window.turnstile) {
    try {
      window.turnstile.reset(widgetId)
      status.value = 'ready'
      return
    } catch {
      // Se reset falhar, recarrega o widget
    }
  }
  mountWidget()
}

function reloadWidget() {
  emit('expired')
  mountWidget()
}

onMounted(() => {
  if (siteKey) {
    mountWidget()
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  if (widgetId && window.turnstile) {
    try {
      window.turnstile.remove(widgetId)
    } catch {
      // Ignora erro de limpeza
    }
  }
})

defineExpose({
  reset,
  isConfigured: Boolean(siteKey),
  allowsBypassInDev: !siteKey && isDev,
})
</script>
