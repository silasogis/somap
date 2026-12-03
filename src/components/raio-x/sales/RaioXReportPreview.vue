<template>
  <section id="exemplo-relatorio" class="py-12 sm:py-16 scroll-mt-6">
    <div class="max-w-5xl mx-auto px-4 sm:px-6">
      <div class="max-w-2xl">
        <span class="inline-flex items-center text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
          Veja na prática
        </span>
        <h2 class="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Um exemplo do que você recebe em cada consulta
        </h2>
        <p class="mt-2.5 text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
          Basta digitar o endereço ou tocar no mapa para ver os números da região organizados de forma direta, prontos para comparar pontos.
        </p>
      </div>

      <!-- Moldura de exemplo do relatório (placeholder facilmente substituível) -->
      <div class="mt-7 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-lg overflow-hidden">
        <!-- Barra superior simulando janela -->
        <div class="px-4 py-2.5 bg-gray-50 dark:bg-gray-800/70 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-3">
          <div class="flex items-center gap-1.5" aria-hidden="true">
            <span class="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600"></span>
          </div>
          <span class="text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate">
            Raio-X do Ponto · Curitiba e Região Metropolitana
          </span>
          <span class="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
            Exemplo
          </span>
        </div>

        <!-- Imagem real quando configurada em src/config/raioXPlans.ts -->
        <div v-if="previewImageUrl" class="bg-gray-100 dark:bg-gray-950">
          <img
            :src="previewImageUrl"
            :alt="previewImageAlt"
            loading="lazy"
            class="w-full h-auto block object-cover"
          />
        </div>

        <!-- Placeholder visual estruturado (substituir depois pela imagem final) -->
        <div
          v-else
          class="relative aspect-[4/3] sm:aspect-[16/9] bg-gradient-to-br from-amber-50 via-white to-orange-50/70 dark:from-gray-900 dark:via-gray-900 dark:to-amber-950/20 flex flex-col items-center justify-center p-6 sm:p-10 text-center"
        >
          <div
            class="w-full max-w-lg rounded-2xl border-2 border-dashed border-amber-300/90 dark:border-amber-800/80 bg-white/85 dark:bg-gray-900/80 backdrop-blur-sm p-6 sm:p-8 flex flex-col items-center gap-3"
          >
            <div class="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p class="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              Prévia visual do relatório do Raio-X
            </p>
            <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md leading-relaxed">
              Espaço reservado para a imagem real de um relatório completo mostrando mapa de alcance a pé, concorrência próxima e potencial do ponto.
            </p>
          </div>
        </div>

        <!-- Legenda do que aparece no relatório -->
        <div class="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 dark:divide-gray-800 bg-gray-50/70 dark:bg-gray-900/60">
          <div class="p-4">
            <div class="text-xs font-bold text-gray-900 dark:text-white">Domicílios por perto</div>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Quantos domicílios ficam a 5, 10 e 15 minutos caminhando do ponto.
            </p>
          </div>
          <div class="p-4">
            <div class="text-xs font-bold text-gray-900 dark:text-white">Concorrência e dinamismo</div>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Concorrentes mais próximos no mapa, distância em metros e total de negócios (de todos os ramos) abertos na área nos últimos 12 meses.
            </p>
          </div>
          <div class="p-4">
            <div class="text-xs font-bold text-gray-900 dark:text-white">Comparação clara</div>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Veja se o ponto tem mais ou menos espaço frente à média da cidade.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { RAIO_X_REPORT_PREVIEW_CONFIG } from '../../../config/raioXPlans'

const previewImageUrl = RAIO_X_REPORT_PREVIEW_CONFIG.imageUrl
const previewImageAlt = RAIO_X_REPORT_PREVIEW_CONFIG.imageAlt
</script>
