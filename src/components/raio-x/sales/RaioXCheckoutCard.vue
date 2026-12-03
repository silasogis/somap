<template>
  <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl overflow-hidden">
    <!-- Topo do plano -->
    <div class="bg-gradient-to-br from-amber-50 via-orange-50/60 to-white dark:from-amber-950/30 dark:via-gray-900 dark:to-gray-900 border-b border-gray-100 dark:border-gray-800 px-5 py-6 sm:px-7">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300">
            {{ plano.nome }}
          </span>
          <p class="mt-2 text-sm text-gray-600 dark:text-gray-300">
            {{ plano.subtitulo }}
          </p>
        </div>

        <div class="text-left sm:text-right">
          <div class="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white tabular-nums">
            {{ precoFormatado }}
          </div>
          <div class="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">
            {{ plano.consultas }} consultas · {{ plano.diasValidade }} dias de acesso
          </div>
        </div>
      </div>

      <p v-if="plano.destaque" class="mt-3 text-xs font-medium text-amber-800 dark:text-amber-300">
        {{ plano.destaque }}
      </p>

      <ul class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-gray-700 dark:text-gray-200">
        <li v-for="item in plano.beneficios" :key="item" class="flex items-start gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.25" d="M5 13l4 4L19 7" />
          </svg>
          <span>{{ item }}</span>
        </li>
      </ul>
    </div>

    <!-- Formulário de pedido -->
    <form class="p-5 sm:p-7 space-y-5" novalidate @submit.prevent="enviarPedido">
      <div>
        <label for="checkout-email" class="block text-sm font-bold text-gray-800 dark:text-gray-100">
          Seu melhor e-mail
        </label>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          É para esse e-mail que enviaremos o link de acesso (liberado {{ PRAZO_LIBERACAO }} após o Pix).
        </p>
        <input
          id="checkout-email"
          v-model.trim="email"
          type="email"
          name="email"
          autocomplete="email"
          inputmode="email"
          required
          placeholder="voce@exemplo.com.br"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(emailError)"
          :aria-describedby="emailError ? 'checkout-email-error' : undefined"
          @input="emailError = ''"
          class="mt-2 block w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-base sm:text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-60 transition-colors"
        />
        <p v-if="emailError" id="checkout-email-error" role="alert" class="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          {{ emailError }}
        </p>
      </div>

      <!-- Checkbox obrigatório de Termos de uso e Política de privacidade (F09) -->
      <div class="space-y-1.5">
        <label class="flex items-start gap-3 cursor-pointer select-none">
          <input
            id="aceite-termos"
            v-model="termosAceitos"
            type="checkbox"
            :disabled="isSubmitting"
            @change="termosError = ''"
            class="mt-0.5 h-5 w-5 rounded border-gray-300 dark:border-gray-600 text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
          />
          <span class="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            Li e concordo com os
            <RouterLink
              :to="{ name: 'raio-x-termos' }"
              target="_blank"
              rel="noopener noreferrer"
              class="font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-2 hover:text-amber-800"
            >
              Termos de uso
            </RouterLink>
            e a
            <RouterLink
              :to="{ name: 'raio-x-privacidade' }"
              target="_blank"
              rel="noopener noreferrer"
              class="font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-2 hover:text-amber-800"
            >
              Política de privacidade
            </RouterLink>.
          </span>
        </label>
        <p v-if="termosError" role="alert" class="text-xs font-medium text-red-600 dark:text-red-400">
          {{ termosError }}
        </p>
      </div>

      <!-- Cloudflare Turnstile (F08) -->
      <div>
        <TurnstileWidget
          ref="turnstileRef"
          @verified="onTurnstileVerified"
          @expired="onTurnstileExpired"
          @error="onTurnstileError"
        />
      </div>

      <!-- Alerta de erro geral / rede / backend -->
      <div
        v-if="submitError"
        role="alert"
        class="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300 flex items-start gap-2.5"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>
        <span>{{ submitError }}</span>
      </div>

      <!-- Botão Pagar com Pix -->
      <button
        type="submit"
        :disabled="botaoDesabilitado"
        class="w-full py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 disabled:from-gray-300 disabled:to-gray-300 dark:disabled:from-gray-700 dark:disabled:to-gray-700 disabled:text-gray-500 dark:disabled:text-gray-400 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <span
          v-if="isSubmitting"
          class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
        ></span>
        <span>{{ isSubmitting ? 'Gerando pagamento Pix…' : `Pagar com Pix · ${precoFormatado}` }}</span>
      </button>

      <p class="text-center text-[11px] text-gray-500 dark:text-gray-400">
        Acesso liberado {{ PRAZO_LIBERACAO }} após o Pix · Pagamento único com QR Code e copia e cola.
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import TurnstileWidget from './TurnstileWidget.vue'
import { PRAZO_LIBERACAO, formatarMoedaBRL, type RaioXPlanoConfig } from '../../../config/raioXPlans'
import { publicRaioXService, PublicRaioXError } from '../../../services/publicRaioXService'
import type { CriarPedidoResponse } from '../../../types/raioX'

const props = defineProps<{
  plano: RaioXPlanoConfig
}>()

const emit = defineEmits<{
  'pedido-criado': [pedido: CriarPedidoResponse, email: string]
}>()

const siteKeyConfigured = Boolean((import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '').trim())
const isDev = import.meta.env.DEV

const email = ref('')
const termosAceitos = ref(false)
const turnstileToken = ref('')
const turnstileRef = ref<InstanceType<typeof TurnstileWidget> | null>(null)

const emailError = ref('')
const termosError = ref('')
const submitError = ref('')
const isSubmitting = ref(false)

const precoFormatado = computed(() => formatarMoedaBRL(props.plano.preco))

const turnstileBloqueado = computed(() => {
  if (siteKeyConfigured) {
    return !turnstileToken.value
  }
  // Em produção sem site key configurada, bloqueia o envio
  return !isDev
})

const botaoDesabilitado = computed(() => {
  return isSubmitting.value || !termosAceitos.value || turnstileBloqueado.value
})

function onTurnstileVerified(token: string) {
  turnstileToken.value = token
  if (submitError.value.toLowerCase().includes('verificação')) {
    submitError.value = ''
  }
}

function onTurnstileExpired() {
  turnstileToken.value = ''
}

function onTurnstileError() {
  turnstileToken.value = ''
}

function validarEmail(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)
}

async function enviarPedido() {
  emailError.value = ''
  termosError.value = ''
  submitError.value = ''

  if (!email.value) {
    emailError.value = 'Informe seu e-mail para receber o link de acesso.'
    return
  }
  if (!validarEmail(email.value)) {
    emailError.value = 'Digite um endereço de e-mail válido.'
    return
  }
  if (!termosAceitos.value) {
    termosError.value = 'Você precisa concordar com os Termos de uso e a Política de privacidade.'
    return
  }
  if (siteKeyConfigured && !turnstileToken.value) {
    submitError.value = 'Conclua a verificação de segurança antes de continuar.'
    return
  }
  if (!siteKeyConfigured && !isDev) {
    submitError.value = 'Verificação de segurança indisponível no momento.'
    return
  }

  isSubmitting.value = true
  try {
    const resposta = await publicRaioXService.criarPedido({
      email: email.value,
      plano_slug: props.plano.slug,
      turnstile_token: turnstileToken.value,
    })
    emit('pedido-criado', resposta, email.value)
  } catch (err: unknown) {
    if (err instanceof PublicRaioXError) {
      submitError.value = err.detail
    } else {
      submitError.value = 'Não foi possível gerar o Pix agora. Tente novamente em instantes.'
    }
    // Token Turnstile é de uso único — resetamos após erro para permitir nova tentativa
    turnstileToken.value = ''
    turnstileRef.value?.reset()
  } finally {
    isSubmitting.value = false
  }
}
</script>
