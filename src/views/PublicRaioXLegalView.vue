<template>
  <div class="h-dvh w-full overflow-y-auto scroll-smooth bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col">
    <header class="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-20">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <RouterLink
          :to="{ name: 'raio-x-publico' }"
          class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-400 hover:underline"
        >
          <span aria-hidden="true">←</span>
          Voltar para o Raio-X
        </RouterLink>

        <nav aria-label="Seções legais" class="flex items-center gap-3 text-xs font-semibold">
          <a href="#termos" class="text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400">
            Termos de uso
          </a>
          <a href="#reembolso" class="text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400">
            Reembolso
          </a>
          <a href="#privacidade" class="text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400">
            Privacidade
          </a>
        </nav>
      </div>
    </header>

    <main class="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <!-- IDENTIFICAÇÃO DO RESPONSÁVEL -->
      <section
        aria-label="Identificação do responsável"
        class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm space-y-2.5"
      >
        <span class="inline-flex items-center text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
          Identificação do responsável
        </span>
        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-gray-800 dark:text-gray-200">
          <div>
            <dt class="font-semibold text-gray-500 dark:text-gray-400 text-xs">Razão Social</dt>
            <dd class="font-semibold text-gray-900 dark:text-white mt-0.5">46.566.490 SILAS DE OLIVEIRA NASCIMENTO</dd>
          </div>
          <div>
            <dt class="font-semibold text-gray-500 dark:text-gray-400 text-xs">CNPJ</dt>
            <dd class="font-semibold text-gray-900 dark:text-white mt-0.5 tabular-nums">46.566.490/0001-99</dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="font-semibold text-gray-500 dark:text-gray-400 text-xs">E-mail de contato, suporte e solicitações LGPD</dt>
            <dd class="mt-0.5">
              <a
                href="mailto:soliveira796@gmail.com"
                class="font-semibold text-amber-700 dark:text-amber-400 hover:underline break-all"
              >
                soliveira796@gmail.com
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <!-- TERMOS DE USO -->
      <section id="termos" class="scroll-mt-20 space-y-4">
        <h1 class="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
          Termos de Uso — Raio-X do Ponto
        </h1>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          Última atualização: 03/12/2026
        </p>

        <div class="space-y-5 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          <div>
            <h2 class="text-base font-bold text-gray-900 dark:text-white">1. Sobre o serviço</h2>
            <p class="mt-1">
              O Raio-X do Ponto é uma ferramenta digital oferecida por
              <strong>46.566.490 SILAS DE OLIVEIRA NASCIMENTO</strong>
              (CNPJ <strong>46.566.490/0001-99</strong>)
              para apoio à avaliação de pontos comerciais em Curitiba e Região Metropolitana (RMC), reunindo estimativas sobre domicílios no entorno, concorrentes próximos, dinamismo comercial e zoneamento urbano em Curitiba.
            </p>
          </div>

          <div>
            <h2 class="text-base font-bold text-gray-900 dark:text-white">2. Acesso, validade e limite de consultas</h2>
            <p class="mt-1">
              O acesso é liberado por meio de link exclusivo enviado ao e-mail informado na compra após a confirmação do pagamento via Pix. Cada plano possui prazo de validade (por exemplo, 7 dias corridos) e quantidade definida de consultas (por exemplo, 15 consultas). O uso do link é pessoal e intransferível.
            </p>
          </div>

          <div>
            <h2 class="text-base font-bold text-gray-900 dark:text-white">3. Caráter informativo das estimativas</h2>
            <p class="mt-1">
              Os indicadores apresentados baseiam-se em fontes públicas e estimativas estatísticas, tendo finalidade exclusivamente informativa para apoiar a decisão comercial. Eles não substituem visitas presenciais, consultas formais à prefeitura (como a Consulta Amarela em Curitiba), estudos contábeis ou assessoria jurídica antes da assinatura de contratos de locação ou compra.
            </p>
          </div>

          <div>
            <h2 class="text-base font-bold text-gray-900 dark:text-white">4. Pagamento e confirmação</h2>
            <p class="mt-1">
              O pagamento é realizado via Pix no valor exibido no momento do pedido. Após a confirmação do pagamento, o link de acesso é encaminhado para o e-mail informado pelo comprador <strong>{{ PRAZO_LIBERACAO }}</strong>. Em caso de dúvida sobre o pedido ou necessidade de suporte, entre em contato pelo e-mail
              <a href="mailto:soliveira796@gmail.com" class="font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                soliveira796@gmail.com
              </a>.
            </p>
          </div>

          <!-- POLÍTICA DE REEMBOLSO E DIREITO DE ARREPENDIMENTO -->
          <div
            id="reembolso"
            class="scroll-mt-20 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm space-y-2"
          >
            <h2 class="text-base font-bold text-gray-900 dark:text-white">
              5. Política de reembolso e direito de arrependimento (7 dias)
            </h2>
            <p>
              Em conformidade com o art. 49 do Código de Defesa do Consumidor (Lei nº 8.078/1990), para compras realizadas pela internet você tem o <strong>direito de arrependimento em até 7 (sete) dias corridos</strong> contados da data da confirmação do pagamento, com devolução integral do valor pago.
            </p>
            <p>
              Para solicitar o cancelamento e o reembolso dentro desse prazo, envie um e-mail para
              <a href="mailto:soliveira796@gmail.com" class="font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                soliveira796@gmail.com
              </a>
              informando o e-mail utilizado na compra, o código de referência do pedido e uma chave Pix para restituição. O reembolso será processado em até <strong>5 dias úteis</strong> e o link de acesso associado será desativado.
            </p>
          </div>
        </div>
      </section>

      <hr class="border-gray-200 dark:border-gray-800" />

      <!-- POLÍTICA DE PRIVACIDADE -->
      <section id="privacidade" class="scroll-mt-20 space-y-4">
        <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
          Política de Privacidade
        </h2>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          Última atualização: 03/12/2026
        </p>

        <div class="space-y-4 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          <div>
            <h3 class="text-base font-bold text-gray-900 dark:text-white">1. Controlador dos dados</h3>
            <p class="mt-1">
              O tratamento dos dados pessoais coletados nesta página é de responsabilidade de
              <strong>46.566.490 SILAS DE OLIVEIRA NASCIMENTO</strong>,
              inscrita no CNPJ sob o nº <strong>46.566.490/0001-99</strong>,
              com canal de contato em
              <a href="mailto:soliveira796@gmail.com" class="font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                soliveira796@gmail.com
              </a>.
            </p>
          </div>

          <div>
            <h3 class="text-base font-bold text-gray-900 dark:text-white">2. Dados coletados e finalidade</h3>
            <p class="mt-1">
              Coletamos o endereço de e-mail informado no formulário de pedido e registros técnicos mínimos necessários para processamento da cobrança Pix, envio do link de acesso, controle de cotas, suporte ao cliente e prevenção contra abusos. Não vendemos nem compartilhamos seus dados com terceiros para fins publicitários.
            </p>
          </div>

          <div>
            <h3 class="text-base font-bold text-gray-900 dark:text-white">3. Proteção contra robôs e segurança</h3>
            <p class="mt-1">
              O formulário de pedido utiliza o serviço Cloudflare Turnstile para proteger o sistema contra acessos automatizados e spam, além de limites de requisições para preservar a estabilidade do serviço.
            </p>
          </div>

          <div>
            <h3 class="text-base font-bold text-gray-900 dark:text-white">4. Direitos do titular (LGPD)</h3>
            <p class="mt-1">
              Nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode solicitar a confirmação, acesso, correção ou exclusão dos seus dados pessoais mantidos em nossos registros enviando mensagem para
              <a href="mailto:soliveira796@gmail.com" class="font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                soliveira796@gmail.com
              </a>.
            </p>
          </div>
        </div>
      </section>
    </main>

    <RaioXFooter />
  </div>
</template>

<script setup lang="ts">
import { onMounted, nextTick, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { PRAZO_LIBERACAO } from '../config/raioXPlans'
import RaioXFooter from '../components/raio-x/sales/RaioXFooter.vue'

const route = useRoute()

function rolarParaSecaoSeNecessario() {
  if (route.name === 'raio-x-privacidade' || route.hash === '#privacidade') {
    nextTick(() => {
      document.getElementById('privacidade')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  } else if (route.hash === '#reembolso') {
    nextTick(() => {
      document.getElementById('reembolso')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  } else if (route.hash === '#termos') {
    nextTick(() => {
      document.getElementById('termos')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }
}

onMounted(rolarParaSecaoSeNecessario)
watch(() => route.fullPath, rolarParaSecaoSeNecessario)
</script>
