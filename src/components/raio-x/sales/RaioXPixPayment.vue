<template>
  <div class="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-gray-900 shadow-xl overflow-hidden">
    <!-- Cabeçalho do pedido -->
    <div class="bg-emerald-50/90 dark:bg-emerald-950/40 border-b border-emerald-100 dark:border-emerald-900/50 px-5 py-4 sm:px-7">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          Pedido gerado · Pague com Pix
        </span>
        <span class="text-[11px] text-gray-500 dark:text-gray-400 font-mono">
          Ref. {{ pedidoIdCurto }}
        </span>
      </div>
      <div class="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <h3 class="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white">
          {{ plano.nome }}
        </h3>
        <span class="text-2xl font-black text-gray-900 dark:text-white tabular-nums">
          {{ valorFormatado }}
        </span>
      </div>
    </div>

    <div class="p-5 sm:p-7 space-y-6">
      <!-- Aviso principal de entrega por e-mail -->
      <div class="space-y-3">
        <div
          role="status"
          class="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/50 p-4 flex items-start gap-3"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <div class="text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
            <p class="font-bold">
              Link de acesso enviado para o seu e-mail
            </p>
            <p class="mt-0.5 text-xs text-amber-800 dark:text-amber-200/90">
              E-mail cadastrado: <strong class="break-all">{{ email }}</strong>
            </p>
          </div>
        </div>

        <!-- Prazo de confirmação manual e spam -->
        <div class="rounded-xl bg-gray-50 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700/80 px-4 py-3 flex items-start gap-2.5">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-500 dark:text-gray-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Assim que o pagamento for confirmado, o link chega no seu e-mail <strong>{{ PRAZO_LIBERACAO }}</strong>. Confira também a caixa de spam ou lixo eletrônico.
          </p>
        </div>
      </div>

      <!-- QR Code gerado no cliente -->
      <div class="flex flex-col items-center text-center gap-3">
        <div class="p-3 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div
            v-if="qrLoading"
            class="w-48 h-48 sm:w-52 sm:h-52 flex flex-col items-center justify-center gap-2 text-xs text-gray-500"
          >
            <span class="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></span>
            Gerando QR Code…
          </div>
          <img
            v-else-if="qrDataUrl"
            :src="qrDataUrl"
            alt="QR Code Pix para pagamento do Raio-X do Ponto"
            width="208"
            height="208"
            class="w-48 h-48 sm:w-52 sm:h-52 block"
          />
          <div
            v-else
            class="w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center p-4 text-xs text-gray-500"
          >
            Não foi possível exibir o QR Code. Use o código Pix copia e cola abaixo.
          </div>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          Abra o app do seu banco e escaneie o QR Code ou copie o código abaixo.
        </p>
      </div>

      <!-- Pix Copia e Cola -->
      <div class="space-y-2.5">
        <label for="pix-copia-cola" class="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
          Pix copia e cola
        </label>
        <textarea
          id="pix-copia-cola"
          readonly
          rows="3"
          :value="pedido.pix_copia_e_cola"
          @focus="selecionarTexto"
          class="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/70 px-3.5 py-2.5 text-xs font-mono text-gray-700 dark:text-gray-200 break-all resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/40"
        ></textarea>

        <button
          type="button"
          @click="copiarPix"
          :class="
            copiado
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white'
          "
          class="w-full py-3.5 px-5 rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <svg v-if="copiado" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.25" d="M5 13l4 4L19 7" />
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <span>{{ copiado ? 'Código Pix copiado!' : 'Copiar código Pix' }}</span>
        </button>

        <p aria-live="polite" class="text-center text-xs min-h-[1rem]" :class="erroCopia ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'">
          <span v-if="erroCopia">{{ erroCopia }}</span>
          <span v-else-if="copiado">Cole no aplicativo do seu banco na opção Pix Copia e Cola.</span>
        </p>
      </div>

      <!-- Resumo e ação secundária -->
      <div class="pt-3 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
        <span>Inclui {{ plano.consultas }} consultas válidas por {{ plano.diasValidade }} dias.</span>
        <button
          type="button"
          @click="emit('novo-pedido')"
          class="font-semibold text-gray-700 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400 underline underline-offset-2 cursor-pointer"
        >
          Corrigir e-mail ou gerar novo pedido
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import QRCode from 'qrcode'
import { PRAZO_LIBERACAO, formatarMoedaBRL, type RaioXPlanoConfig } from '../../../config/raioXPlans'
import type { CriarPedidoResponse } from '../../../types/raioX'

const props = defineProps<{
  pedido: CriarPedidoResponse
  email: string
  plano: RaioXPlanoConfig
}>()

const emit = defineEmits<{
  'novo-pedido': []
}>()

const qrDataUrl = ref<string>('')
const qrLoading = ref<boolean>(true)
const copiado = ref<boolean>(false)
const erroCopia = ref<string>('')
let copyResetTimer: ReturnType<typeof setTimeout> | null = null

const valorFormatado = computed(() => formatarMoedaBRL(props.pedido.valor))
const pedidoIdCurto = computed(() => {
  const id = String(props.pedido.pedido_id ?? '')
  return id.length > 12 ? id.slice(0, 8).toUpperCase() : id.toUpperCase()
})

watch(
  () => props.pedido.pix_copia_e_cola,
  async (codigo) => {
    qrLoading.value = true
    qrDataUrl.value = ''
    if (!codigo) {
      qrLoading.value = false
      return
    }
    try {
      qrDataUrl.value = await QRCode.toDataURL(codigo, {
        width: 240,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#111827',
          light: '#ffffff',
        },
      })
    } catch {
      qrDataUrl.value = ''
    } finally {
      qrLoading.value = false
    }
  },
  { immediate: true },
)

function selecionarTexto(event: FocusEvent) {
  const el = event.target as HTMLTextAreaElement | null
  el?.select()
}

async function copiarPix() {
  erroCopia.value = ''
  const texto = props.pedido.pix_copia_e_cola

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto)
    } else {
      copiarFallback(texto)
    }
    copiado.value = true
    if (copyResetTimer) clearTimeout(copyResetTimer)
    copyResetTimer = setTimeout(() => {
      copiado.value = false
    }, 4000)
  } catch {
    try {
      copiarFallback(texto)
      copiado.value = true
      if (copyResetTimer) clearTimeout(copyResetTimer)
      copyResetTimer = setTimeout(() => {
        copiado.value = false
      }, 4000)
    } catch {
      erroCopia.value = 'Toque na caixa acima para selecionar e copiar o código manualmente.'
    }
  }
}

function copiarFallback(texto: string) {
  const textarea = document.createElement('textarea')
  textarea.value = texto
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const ok = document.execCommand('copy')
  document.body.removeChild(textarea)
  if (!ok) {
    throw new Error('execCommand copy falhou')
  }
}

onBeforeUnmount(() => {
  if (copyResetTimer) clearTimeout(copyResetTimer)
})
</script>
