<template>
  <div class="h-dvh w-full overflow-y-auto scroll-smooth bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col">
    <!-- Banner contextual por motivo do convite (F02) -->
    <div
      v-if="motivo === 'inexistente'"
      role="status"
      class="bg-rose-50 dark:bg-rose-950/50 border-b border-rose-200 dark:border-rose-900/60"
    >
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-rose-900 dark:text-rose-200">
        <div class="flex items-start sm:items-center gap-2.5">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 sm:mt-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <strong class="font-bold">Link inválido.</strong>
            <span class="ml-1">
              Não encontramos esse código de acesso. Confira o endereço recebido ou adquira um acesso abaixo.
            </span>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else-if="motivo === 'rate_limited'"
      role="status"
      class="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-900/60"
    >
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <strong class="font-bold">Muitas tentativas.</strong>
          <span class="ml-1">Aguarde um minuto e tente abrir seu link novamente.</span>
        </div>
      </div>
    </div>

    <div
      v-else-if="motivo === 'expirado' || motivo === 'esgotado'"
      role="status"
      class="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-900/60"
    >
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <strong class="font-bold">Seu acesso terminou.</strong>
            <span class="ml-1">
              {{
                motivo === 'expirado'
                  ? 'O prazo de validade deste link chegou ao fim.'
                  : 'Todas as consultas deste acesso já foram utilizadas.'
              }}
            </span>
          </div>
        </div>

        <button
          type="button"
          @click="rolarParaPlanos"
          class="self-start sm:self-auto shrink-0 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
        >
          Renovar acesso
        </button>
      </div>
    </div>

    <!-- Cabeçalho simples -->
    <header class="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200/80 dark:border-gray-800 sticky top-0 z-20">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="p-1.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg text-white shadow-sm shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-sm font-black uppercase tracking-tight text-gray-900 dark:text-white truncate">
              Raio-X do Ponto
            </span>
            <span class="hidden sm:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 shrink-0">
              Curitiba e RMC
            </span>
          </div>
        </div>

        <button
          type="button"
          @click="rolarParaPlanos"
          class="px-3.5 py-2 rounded-xl bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-950 text-xs font-bold hover:bg-gray-800 dark:hover:bg-amber-400 transition-colors cursor-pointer shrink-0"
        >
          Adquirir acesso
        </button>
      </div>
    </header>

    <main class="flex-1">
      <!-- HERO / OFERTA PRINCIPAL (F01) -->
      <section class="relative overflow-hidden bg-white dark:bg-gray-900 border-b border-gray-200/70 dark:border-gray-800">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div class="max-w-3xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-900/60 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              Exclusivo para Curitiba e Região Metropolitana
            </div>

            <h1 class="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-gray-900 dark:text-white leading-[1.12]">
              Descubra se o ponto vale a pena antes de assinar o aluguel
            </h1>

            <p class="mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl">
              Digite o endereço ou toque no mapa e veja, em segundos, quantos domicílios ficam a poucos minutos a pé, quem já concorre com você por perto e quais negócios têm mais espaço naquela região.
            </p>

            <div class="mt-7 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                @click="rolarParaPlanos"
                class="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                Avaliar meus pontos · {{ precoFormatado }}
              </button>
              <button
                type="button"
                @click="rolarParaExemplo"
                class="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700/80 font-bold text-sm sm:text-base transition-colors cursor-pointer"
              >
                Ver exemplo de relatório
              </button>
            </div>

            <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-500 dark:text-gray-400">
              <span class="inline-flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                {{ planoAvulso.consultas }} consultas em {{ planoAvulso.diasValidade }} dias
              </span>
              <span class="inline-flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                Pagamento único via Pix
              </span>
              <span class="inline-flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                Sem mensalidade nem instalação
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- O QUE O RELATÓRIO ENTREGA (F01) -->
      <section class="py-12 sm:py-16">
        <div class="max-w-5xl mx-auto px-4 sm:px-6">
          <div class="max-w-2xl">
            <span class="inline-flex items-center text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              O que você descobre
            </span>
            <h2 class="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Dados práticos para decidir com segurança, sem achismo
            </h2>
          </div>

          <div class="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <article class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6 shadow-sm">
              <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center font-black text-sm">
                01
              </div>
              <h3 class="mt-4 text-base font-bold text-gray-900 dark:text-white">
                Quantos domicílios ficam perto a pé
              </h3>
              <p class="mt-1.5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Veja a quantidade estimada de domicílios (casas e apartamentos) a 5, 10 e 15 minutos de caminhada pelas ruas do bairro — e avalie o potencial de público ao redor do ponto.
              </p>
            </article>

            <article class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6 shadow-sm">
              <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center font-black text-sm">
                02
              </div>
              <h3 class="mt-4 text-base font-bold text-gray-900 dark:text-white">
                Concorrência próxima e dinamismo da região
              </h3>
              <p class="mt-1.5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Confira quantos concorrentes do mesmo ramo atuam perto, a distância até os mais próximos, como o ponto se compara à média da cidade e quantos negócios (de todos os ramos) abriram na região nos últimos 12 meses.
              </p>
            </article>

            <article class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6 shadow-sm">
              <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center font-black text-sm">
                03
              </div>
              <h3 class="mt-4 text-base font-bold text-gray-900 dark:text-white">
                Modo descoberta: qual negócio combina?
              </h3>
              <p class="mt-1.5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Já tem o ponto mas ainda está escolhendo a atividade? O Raio-X compara vários ramos de uma vez e mostra um ranking de onde há mais espaço em relação à média municipal.
              </p>
            </article>

            <article class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6 shadow-sm">
              <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center font-black text-sm">
                04
              </div>
              <h3 class="mt-4 text-base font-bold text-gray-900 dark:text-white">
                Zoneamento em Curitiba
              </h3>
              <p class="mt-1.5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Em endereços de Curitiba, o relatório mostra a zona urbana do imóvel (sigla e nome) e indica onde consultar as regras oficiais de uso na Consulta Amarela da prefeitura.
              </p>
            </article>
          </div>
        </div>
      </section>

      <!-- EXEMPLO DE RELATÓRIO (F04) -->
      <RaioXReportPreview />

      <!-- PARA QUEM É (F01) -->
      <section class="py-12 sm:py-16 bg-white dark:bg-gray-900 border-y border-gray-200/70 dark:border-gray-800">
        <div class="max-w-5xl mx-auto px-4 sm:px-6">
          <div class="max-w-2xl">
            <span class="inline-flex items-center text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Para quem é
            </span>
            <h2 class="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Feito para quem precisa escolher ou defender um ponto comercial
            </h2>
          </div>

          <div class="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/60 p-6">
              <h3 class="text-lg font-extrabold text-gray-900 dark:text-white">
                Quem vai abrir ou expandir um negócio
              </h3>
              <p class="mt-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Compare 2, 5 ou até 15 endereços em diferentes ramos de comércio e serviços de bairro antes de investir em reforma e contrato de aluguel.
              </p>
              <ul class="mt-4 space-y-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300">
                <li>· Evite ruas que parecem movimentadas, mas já estão saturadas</li>
                <li>· Descubra pontos em Curitiba e RMC com bom equilíbrio entre domicílios e concorrência</li>
              </ul>
            </div>

            <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/60 p-6">
              <h3 class="text-lg font-extrabold text-gray-900 dark:text-white">
                Corretores e imobiliárias comerciais
              </h3>
              <p class="mt-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Leve números concretos para a visita com o cliente. Em vez de prometer "bom movimento", mostre quantos domicílios cercam o imóvel e quais ramos têm espaço naquela quadra.
              </p>
              <ul class="mt-4 space-y-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300">
                <li>· Ajude o cliente a tomar decisão com mais confiança</li>
                <li>· Atenda diferentes clientes e imóveis dentro dos {{ planoAvulso.diasValidade }} dias de acesso</li>
              </ul>
            </div>
          </div>

          <!-- Nota de cobertura regional -->
          <div class="mt-6 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="text-xs sm:text-sm text-amber-950 dark:text-amber-100">
              <strong class="font-bold">Área de cobertura:</strong>
              Curitiba e Região Metropolitana (RMC). A informação de zoneamento urbano é exibida para endereços dentro do município de Curitiba.
            </div>
          </div>
        </div>
      </section>

      <!-- PLANO E CHECKOUT PIX (F06, F07, F08, F09) -->
      <section id="planos" ref="planosSectionRef" class="py-12 sm:py-16 scroll-mt-16">
        <div class="max-w-2xl mx-auto px-4 sm:px-6">
          <div class="text-center mb-7">
            <span class="inline-flex items-center text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Comece agora
            </span>
            <h2 class="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              {{ pedidoCriado ? 'Finalize seu pagamento via Pix' : 'Libere seu acesso ao Raio-X' }}
            </h2>
            <p class="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {{
                pedidoCriado
                  ? 'Use o QR Code ou o código copia e cola no aplicativo do seu banco.'
                  : 'Escolha abaixo, informe seu e-mail e pague uma única vez com Pix.'
              }}
            </p>
          </div>

          <RaioXPixPayment
            v-if="pedidoCriado"
            :pedido="pedidoCriado"
            :email="emailPedido"
            :plano="planoAvulso"
            @novo-pedido="reiniciarPedido"
          />

          <RaioXCheckoutCard
            v-else
            :plano="planoAvulso"
            @pedido-criado="onPedidoCriado"
          />
        </div>
      </section>
    </main>

    <!-- Rodapé discreto (F05) -->
    <RaioXFooter />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import RaioXReportPreview from './RaioXReportPreview.vue'
import RaioXCheckoutCard from './RaioXCheckoutCard.vue'
import RaioXPixPayment from './RaioXPixPayment.vue'
import RaioXFooter from './RaioXFooter.vue'
import { RAIO_X_PLANO_AVULSO, formatarMoedaBRL } from '../../../config/raioXPlans'
import type { ConviteEstadoMotivo, CriarPedidoResponse } from '../../../types/raioX'

defineProps<{
  motivo: ConviteEstadoMotivo | null
}>()

const planoAvulso = RAIO_X_PLANO_AVULSO
const precoFormatado = computed(() => formatarMoedaBRL(planoAvulso.preco))

const planosSectionRef = ref<HTMLElement | null>(null)
const pedidoCriado = ref<CriarPedidoResponse | null>(null)
const emailPedido = ref('')

function rolarParaPlanos() {
  planosSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function rolarParaExemplo() {
  document.getElementById('exemplo-relatorio')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function onPedidoCriado(pedido: CriarPedidoResponse, email: string) {
  pedidoCriado.value = pedido
  emailPedido.value = email
  nextTick(() => {
    planosSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

function reiniciarPedido() {
  pedidoCriado.value = null
  emailPedido.value = ''
}
</script>
