<template>
  <div class="min-h-screen w-full bg-gray-100 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col overflow-hidden font-sans">

    <!-- TELA 1: CARREGANDO VALIDAÇÃO -->
    <div
      v-if="publicStore.conviteStatus === 'validating' || publicStore.conviteStatus === 'idle'"
      class="flex-1 flex flex-col items-center justify-center p-6 text-center"
    >
      <div class="p-5 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 flex flex-col items-center gap-4 max-w-sm w-full">
        <div class="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
        <div>
          <h2 class="text-sm font-bold uppercase tracking-wider text-gray-800 dark:text-white">Verificando Acesso</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Consultando a validade do seu link do Raio-X…</p>
        </div>
      </div>
      <div class="mt-8 text-xs text-gray-400">Raio-X do Ponto · Curitiba e RMC</div>
    </div>

    <!-- TELA 2: ERRO DE COMUNICAÇÃO / BACKEND INDISPONÍVEL -->
    <div
      v-else-if="publicStore.conviteStatus === 'error'"
      class="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8 max-w-md w-full text-center flex flex-col items-center gap-4">
        <div class="p-3.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-2xl border border-red-200/70 dark:border-red-900/40 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <div>
          <span class="text-[11px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Raio-X do Ponto
          </span>
          <h1 class="text-lg font-black text-gray-900 dark:text-white mt-1">
            {{ publicStore.conviteErrorTitle || 'Não foi possível verificar seu acesso' }}
          </h1>
          <p class="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
            {{ publicStore.conviteError || 'O serviço está temporariamente indisponível. Tente novamente em instantes.' }}
          </p>
        </div>

        <div class="pt-2 w-full flex flex-col gap-2.5">
          <button
            type="button"
            @click="tentarNovamente"
            class="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold rounded-xl text-sm shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            Tentar novamente
          </button>
          <button
            type="button"
            @click="publicStore.abrirPaginaVendas()"
            class="w-full py-2.5 px-4 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Ver informações e planos do Raio-X
          </button>
        </div>
      </div>

      <footer class="mt-6 text-xs text-gray-400 text-center">
        Raio-X do Ponto ·
        <a
          href="https://silasogis.github.io/sogis-page/pt"
          target="_blank"
          rel="noopener noreferrer"
          class="hover:underline"
        >
          Conhecer o SOMAP
        </a>
      </footer>
    </div>

    <!-- TELA 3: PÁGINA DE VENDAS (SEM CONVITE, INVÁLIDO, EXPIRADO OU ESGOTADO) -->
    <RaioXSalesPage
      v-else-if="publicStore.conviteStatus === 'sales'"
      :motivo="publicStore.conviteMotivo"
    />

    <!-- TELA 4: CONVITE VÁLIDO (FERRAMENTA COMPLETA COM MAPA E PAINEL) -->
    <div
      v-else-if="publicStore.conviteStatus === 'valid'"
      class="flex-1 flex flex-col h-screen overflow-hidden"
    >

      <!-- Cabeçalho Superior Fixo -->
      <header class="h-14 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-3 sm:px-4 flex items-center justify-between gap-2 z-20 shrink-0">

        <!-- Marca / Título -->
        <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div class="p-1.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg text-white shadow-sm shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h1 class="text-xs sm:text-sm font-black uppercase tracking-tight text-gray-900 dark:text-white truncate">
                Raio-X do Ponto
              </h1>
              <span class="hidden sm:inline text-[9px] font-bold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 shrink-0">
                Curitiba e RMC
              </span>
            </div>
            <p class="text-[10px] text-gray-400 hidden sm:block">Inteligência de mercado e concorrência a pé</p>
          </div>
        </div>

        <!-- Seletor de visualização no Mobile + Cotas restantes e validade (F03) -->
        <div class="flex items-center gap-2 shrink-0">

          <!-- Seletor de abas (exibido apenas em telas menores < md) -->
          <div class="flex md:hidden bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg border border-gray-200 dark:border-gray-700">
            <button
              type="button"
              @click="mobileTab = 'mapa'"
              :class="mobileTab === 'mapa' ? 'bg-white dark:bg-gray-700 text-amber-600 dark:text-amber-400 shadow-xs font-bold' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-medium'"
              class="px-2.5 py-1 text-[11px] rounded-md transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>Mapa</span>
            </button>
            <button
              type="button"
              @click="mobileTab = 'painel'"
              :class="mobileTab === 'painel' ? 'bg-white dark:bg-gray-700 text-amber-600 dark:text-amber-400 shadow-xs font-bold' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-medium'"
              class="px-2.5 py-1 text-[11px] rounded-md transition-all flex items-center gap-1.5 cursor-pointer relative"
            >
              <span>Análise</span>
              <span
                v-if="publicStore.raioXData || publicStore.descobertaData"
                class="w-1.5 h-1.5 rounded-full bg-amber-500"
              ></span>
            </button>
          </div>

          <!-- Indicador discreto de cotas restantes e validade (F03) -->
          <div
            v-if="publicStore.conviteInfo"
            class="flex items-center gap-1 sm:gap-1.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-900/40 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] text-amber-900 dark:text-amber-200 whitespace-nowrap"
            :title="validadeTooltip"
          >
            <span
              class="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0"
              :class="publicStore.conviteInfo.analises_restantes > 0 ? 'bg-emerald-500' : 'bg-gray-400'"
            ></span>
            <span class="font-bold tabular-nums">
              {{ publicStore.conviteInfo.analises_restantes }}
            </span>
            <span class="text-gray-600 dark:text-gray-300 hidden sm:inline">
              {{ publicStore.conviteInfo.analises_restantes === 1 ? 'consulta restante' : 'consultas restantes' }}
            </span>
            <span
              v-if="validadeFormatada"
              class="hidden sm:inline text-gray-500 dark:text-gray-400"
            >
              · até {{ validadeFormatada }}
            </span>
            <span
              v-if="validadeCurtaFormatada"
              class="sm:hidden text-gray-600 dark:text-gray-300"
            >
              · até {{ validadeCurtaFormatada }}
            </span>
          </div>
        </div>
      </header>

      <!-- Conteúdo Principal: Mapa + Painel Lateral -->
      <main class="flex-1 relative w-full h-[calc(100vh-56px)] overflow-hidden">

        <!-- Componente do Mapa OpenLayers Dedicado -->
        <PublicMapContainer
          ref="mapContainerRef"
          :store="publicStore"
          class="w-full h-full"
          :class="{ 'pointer-events-none md:pointer-events-auto': mobileTab === 'painel' }"
        />

        <!-- Banner flutuante no celular quando um ponto é selecionado ou analisado -->
        <div
          v-if="mobileTab === 'mapa' && publicStore.selectedPoint"
          class="md:hidden absolute bottom-4 left-4 right-4 z-10 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-3 rounded-xl shadow-xl border border-gray-200 dark:border-gray-800 flex items-center justify-between gap-2"
        >
          <div class="text-xs truncate">
            <span v-if="publicStore.isLoading" class="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold">
              <span class="w-3 h-3 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></span>
              Processando análise…
            </span>
            <span v-else-if="publicStore.raioXData" class="font-bold text-gray-900 dark:text-white truncate block">
              {{ publicStore.raioXData.segmento.nome }} · {{ publicStore.raioXData.municipio.nome }}
            </span>
            <span v-else-if="publicStore.descobertaData" class="font-bold text-gray-900 dark:text-white truncate block">
              Potencial: {{ publicStore.descobertaData.ranking.length }} ramos avaliados
            </span>
            <span v-else class="text-gray-500">
              Ponto selecionado
            </span>
          </div>

          <button
            type="button"
            @click="mobileTab = 'painel'"
            class="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold shrink-0 shadow-sm transition-all"
          >
            Ver Análise →
          </button>
        </div>

        <!-- PAINEL RAIO-X REAPROVEITADO (Desktop: flutuante lateral / Mobile: tela cheia quando tab='painel') -->
        <div
          class="z-10 transition-all duration-300"
          :class="[
            // Estilos no desktop (md:): fixo flutuante à direita
            'md:absolute md:top-4 md:right-4 md:bottom-4 md:w-[410px] md:max-h-[calc(100vh-88px)] md:block',
            // Estilos no mobile (< md): sobrepõe em tela inteira se mobileTab === 'painel', senão esconde
            mobileTab === 'painel' ? 'absolute inset-0 bg-white dark:bg-gray-900 z-30 p-4 overflow-y-auto block' : 'hidden md:block'
          ]"
        >
          <div class="h-full bg-white/95 dark:bg-gray-900/95 md:backdrop-blur-md md:rounded-2xl md:shadow-2xl md:border md:border-gray-200/80 md:dark:border-gray-800/80 p-4 md:p-5 overflow-y-auto flex flex-col gap-3.5">

            <!-- Botão de voltar ao mapa + saldo/validade discretos no mobile -->
            <div class="flex md:hidden items-center justify-between gap-2 pb-2 border-b border-gray-100 dark:border-gray-800">
              <button
                type="button"
                @click="mobileTab = 'mapa'"
                class="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-bold hover:underline"
              >
                <span>← Voltar ao Mapa</span>
              </button>
              <span class="text-[11px] text-gray-500 dark:text-gray-400 text-right">
                {{ publicStore.conviteInfo?.analises_restantes ?? 0 }}
                {{ publicStore.conviteInfo?.analises_restantes === 1 ? 'consulta' : 'consultas' }}
                <template v-if="validadeFormatada"> · até {{ validadeFormatada }}</template>
              </span>
            </div>

            <!-- Componente Compartilhado do Raio-X -->
            <RaioXContent :store="publicStore" :is-public="true" />
          </div>
        </div>

      </main>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { usePublicRaioXStore } from '../stores/publicRaioX'
import { formatarDataBR, formatarDataCurtaBR } from '../config/raioXPlans'
import PublicMapContainer from '../components/map/PublicMapContainer.vue'
import RaioXContent from '../components/raio-x/RaioXContent.vue'
import RaioXSalesPage from '../components/raio-x/sales/RaioXSalesPage.vue'

const route = useRoute()
const publicStore = usePublicRaioXStore()

// Controle da aba ativa em dispositivos móveis
const mobileTab = ref<'mapa' | 'painel'>('mapa')
const mapContainerRef = ref<InstanceType<typeof PublicMapContainer> | null>(null)

const validadeFormatada = computed(() => formatarDataBR(publicStore.conviteInfo?.expira_em))
const validadeCurtaFormatada = computed(() => formatarDataCurtaBR(publicStore.conviteInfo?.expira_em))

const validadeTooltip = computed(() => {
  const restantes = publicStore.conviteInfo?.analises_restantes ?? 0
  const labelCota = restantes === 1 ? '1 consulta restante' : `${restantes} consultas restantes`
  return validadeFormatada.value
    ? `${labelCota} · válido até ${validadeFormatada.value}`
    : labelCota
})

function extrairCodigoConvite(): string | null {
  const conviteQuery = route.query.convite
  const raw = Array.isArray(conviteQuery) ? conviteQuery[0] : conviteQuery
  return typeof raw === 'string' ? raw : null
}

async function tentarNovamente() {
  await publicStore.validar(extrairCodigoConvite())
}

// Ao alternar abas no mobile, redimensiona o mapa para renderizar com precisão
watch(mobileTab, (tab) => {
  if (tab === 'mapa') {
    nextTick(() => {
      mapContainerRef.value?.updateSize()
    })
  }
})

// Revalida na entrada e sempre que o parâmetro ?convite mudar
watch(
  () => route.query.convite,
  async () => {
    await publicStore.validar(extrairCodigoConvite())
  },
  { immediate: true },
)
</script>
