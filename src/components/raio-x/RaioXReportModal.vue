<template>
  <Teleport to="body">
    <div
      v-if="isOpen && hasReportData"
      id="raio-x-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Pré-visualização do Relatório Raio-X do Ponto"
      class="fixed inset-0 z-50 flex flex-col bg-slate-950/85 backdrop-blur-md overflow-y-auto"
    >
      <!-- Barra Superior de Controle (oculta na impressão) -->
      <div
        class="sticky top-0 z-40 bg-slate-900/95 border-b border-slate-800 text-white px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5 shadow-lg backdrop-blur-sm rx-no-print"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="p-1.5 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-lg shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h2 class="text-xs sm:text-sm font-black uppercase tracking-wider text-white truncate">
                Relatório Raio-X do Ponto
              </h2>
              <span class="hidden sm:inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                {{ isModoDescoberta ? 'Modo Descoberta' : 'Avaliação de Ramo' }}
              </span>
            </div>
            <p class="text-[11px] text-slate-400 truncate max-w-[210px] sm:max-w-md">
              {{ tituloSubcabecalho }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <!-- Botão Baixar PDF (jsPDF + html2canvas sob demanda) -->
          <button
            type="button"
            @click="handleDownloadPdf"
            :disabled="isGeneratingPdf"
            class="px-3.5 sm:px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 disabled:opacity-60 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
          >
            <svg
              v-if="!isGeneratingPdf"
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span
              v-else
              class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0"
            ></span>
            <span>{{ isGeneratingPdf ? pdfStatusText : 'Baixar PDF' }}</span>
          </button>

          <!-- Botão Impressão Nativa A4 -->
          <button
            type="button"
            @click="handlePrintNative"
            class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Imprimir ou salvar em PDF pelo navegador"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span class="hidden sm:inline">Imprimir / A4</span>
          </button>

          <!-- Fechar -->
          <button
            type="button"
            @click="emit('close')"
            class="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title="Fechar pré-visualização (Esc)"
            aria-label="Fechar pré-visualização"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Alerta de erro na geração de PDF -->
      <div
        v-if="exportError"
        role="alert"
        class="mx-auto mt-3 max-w-xl px-4 py-2.5 rounded-xl bg-red-950/90 border border-red-800 text-red-200 text-xs flex items-center justify-between gap-3 rx-no-print"
      >
        <span>{{ exportError }}</span>
        <button
          type="button"
          @click="exportError = ''"
          class="text-red-300 hover:text-white font-bold cursor-pointer"
        >
          ✕
        </button>
      </div>

      <!-- Container das Páginas A4 (com escala responsiva no mobile) -->
      <div
        ref="reportContainer"
        class="rx-print-container flex flex-col items-center gap-6 py-6 px-3 flex-1"
      >
        <!-- ========================================================== -->
        <!-- PÁGINA 1: MODO DIRETO (AVALIAÇÃO DE SEGMENTO ESPECÍFICO)   -->
        <!-- ========================================================== -->
        <div
          v-if="!isModoDescoberta && diretoData"
          :style="scaledOuterStyle"
          class="rx-page-outer"
        >
          <div data-pdf-scale-wrapper :style="scaledInnerStyle">
            <div
              class="pdf-page bg-white text-slate-900 shadow-2xl rounded-sm border border-slate-200 w-[210mm] min-h-[297mm] max-h-[297mm] h-[297mm] p-[12mm] flex flex-col justify-between box-border overflow-hidden relative"
            >
              <div class="space-y-3.5">
                <!-- Cabeçalho Institucional -->
                <div class="flex items-start justify-between pb-3 border-b-2 border-amber-500">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white font-black text-base shadow-sm">
                      RX
                    </div>
                    <div>
                      <h1 class="text-base font-black tracking-tight text-slate-900 uppercase leading-tight">
                        Raio-X do Ponto Comercial
                      </h1>
                      <p class="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                        Avaliação de Demanda e Concorrência a Pé · Curitiba e RMC
                      </p>
                    </div>
                  </div>

                  <div class="text-right">
                    <span class="inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-amber-50 text-amber-800 rounded border border-amber-200">
                      Relatório de Ponto
                    </span>
                    <p class="text-[9px] text-slate-500 font-mono mt-1">
                      Emissão: {{ formattedDateTime }}
                    </p>
                  </div>
                </div>

                <!-- Identificação do Local, Segmento e Zoneamento -->
                <div class="grid grid-cols-12 gap-2.5 text-xs">
                  <div class="col-span-8 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span class="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">
                      Endereço / Ponto Analisado
                    </span>
                    <p class="text-xs font-extrabold text-slate-900 mt-0.5 leading-snug break-words">
                      {{ truncarTexto(enderecoExibido, 115) }}
                    </p>
                    <p class="text-[10px] text-slate-500 mt-1 font-mono">
                      {{ formatarTitulo(diretoData.municipio.nome) }} · Coordenadas: {{ coordenadasTexto }}
                      <span v-if="diretoData.ponto.dist_via_m > 150">
                        · {{ formatarNumero(diretoData.ponto.dist_via_m) }} m da via mais próxima
                      </span>
                    </p>
                  </div>

                  <div class="col-span-4 bg-amber-50/70 p-3 rounded-xl border border-amber-200 flex flex-col justify-between">
                    <div>
                      <span class="text-[9px] font-bold uppercase tracking-wider text-amber-800 block">
                        Segmento Avaliado
                      </span>
                      <p class="text-xs font-black text-slate-900 mt-0.5 leading-tight">
                        {{ diretoData.segmento.nome }}
                      </p>
                    </div>
                    <div class="mt-1.5 pt-1.5 border-t border-amber-200/70">
                      <span class="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">
                        Zoneamento
                      </span>
                      <div v-if="diretoData.zona" class="text-[10px] text-slate-800 mt-0.5 leading-tight">
                        <strong class="text-amber-800">{{ diretoData.zona.sigla }}</strong> · {{ formatarTitulo(diretoData.zona.nome) }}
                      </div>
                      <div v-else class="text-[10px] text-slate-500 mt-0.5">
                        Disponível apenas para Curitiba
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Mapa Capturado ou Croqui Vetorial -->
                <div class="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                  <div class="px-3 py-1.5 bg-slate-100/90 border-b border-slate-200 flex items-center justify-between text-[9px]">
                    <span class="font-bold uppercase tracking-wider text-slate-600">
                      Mapa de Alcance a Pé (5, 10 e 15 min) e Concorrentes
                    </span>
                    <div class="flex items-center gap-3 text-slate-600 font-semibold">
                      <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:#0b5c7e"></span>5 min</span>
                      <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:#3f8fb3"></span>10 min</span>
                      <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:#9cc9dd"></span>15 min</span>
                      <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full inline-block" style="background:#d7301f"></span>Concorrente</span>
                      <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full inline-block" style="background:#1f2d33"></span>Ponto</span>
                    </div>
                  </div>

                  <div class="h-[58mm] w-full flex items-center justify-center bg-slate-100 relative overflow-hidden">
                    <img
                      v-if="mapSnapshotUrl"
                      :src="mapSnapshotUrl"
                      alt="Mapa da área analisada no Raio-X"
                      class="w-full h-full object-cover block"
                    />
                    <svg
                      v-else-if="svgCroqui"
                      :viewBox="`0 0 ${svgCroqui.width} ${svgCroqui.height}`"
                      class="w-full h-full bg-slate-50"
                    >
                      <path
                        v-for="(poly, idx) in svgCroqui.polygons"
                        :key="`iso-${idx}`"
                        :d="poly.path"
                        :fill="poly.fill"
                        :stroke="poly.stroke"
                        stroke-width="1.5"
                      />
                      <circle
                        v-for="(pt, idx) in svgCroqui.competitors"
                        :key="`conc-${idx}`"
                        :cx="pt.x"
                        :cy="pt.y"
                        r="4"
                        fill="#d7301f"
                        stroke="#ffffff"
                        stroke-width="1.2"
                      />
                      <circle
                        v-if="svgCroqui.center"
                        :cx="svgCroqui.center.x"
                        :cy="svgCroqui.center.y"
                        r="5.5"
                        fill="#1f2d33"
                        stroke="#ffffff"
                        stroke-width="1.8"
                      />
                    </svg>
                    <div v-else class="text-[11px] text-slate-400">
                      Prévia do mapa indisponível
                    </div>
                  </div>
                </div>

                <!-- Demanda & Concorrência + Dinamismo -->
                <div class="grid grid-cols-12 gap-3">
                  <!-- Tabela de Faixas -->
                  <div class="col-span-7 space-y-1.5">
                    <h2 class="text-[10px] font-black uppercase tracking-wider text-slate-600">
                      Demanda e Concorrência a Pé
                    </h2>
                    <div class="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
                      <table class="w-full text-right divide-y divide-slate-200">
                        <thead class="bg-slate-50 text-slate-500 text-[9px] uppercase font-bold">
                          <tr>
                            <th class="py-1.5 px-2.5 text-left">Tempo</th>
                            <th class="py-1.5 px-2.5">Domicílios</th>
                            <th class="py-1.5 px-2.5">Concorrentes</th>
                            <th class="py-1.5 px-2.5">Dom./conc.</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 bg-white">
                          <tr v-for="f in diretoData.faixas" :key="f.minutos">
                            <td class="py-1.5 px-2.5 text-left font-semibold flex items-center gap-1.5">
                              <span class="w-2.5 h-2.5 rounded-sm shrink-0 inline-block" :style="{ backgroundColor: getIsoColor(f.minutos) }"></span>
                              {{ f.minutos }} min
                            </td>
                            <td class="py-1.5 px-2.5 tabular-nums">{{ formatarNumero(f.domicilios) }}</td>
                            <td class="py-1.5 px-2.5 tabular-nums">{{ formatarNumero(f.concorrentes) }}</td>
                            <td class="py-1.5 px-2.5 font-bold tabular-nums">{{ formatarNumero(f.dom_por_concorrente) }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <!-- Comparativo & Dinamismo -->
                  <div class="col-span-5 flex flex-col gap-2 justify-end">
                    <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] leading-snug text-slate-800">
                      <span class="text-[9px] font-black uppercase tracking-wider text-amber-800 block mb-1">
                        Comparativo Municipal (10 min)
                      </span>
                      <template v-if="comparativoDireto">
                        <template v-if="comparativoDireto.semConcorrente">
                          <strong>Nenhum concorrente</strong> a até 10 min a pé, para
                          <strong>{{ formatarNumero(comparativoDireto.domicilios) }}</strong> domicílios.
                        </template>
                        <template v-else-if="comparativoDireto.temMedia">
                          <strong>{{ formatarNumero(comparativoDireto.domPorConc) }}</strong> dom./conc. —
                          <strong :class="comparativoDireto.difPercent >= 0 ? 'text-emerald-700' : 'text-orange-700'">
                            {{ Math.abs(comparativoDireto.difPercent) }}%
                            {{ comparativoDireto.difPercent >= 0 ? 'mais' : 'menos' }} domicílios por concorrente
                          </strong>
                          que a média de {{ formatarTitulo(diretoData.municipio.nome) }}
                          ({{ formatarNumero(comparativoDireto.media) }}).
                        </template>
                        <template v-else>
                          A até 10 min: <strong>{{ formatarNumero(comparativoDireto.domPorConc) }}</strong> domicílios por concorrente.
                        </template>
                      </template>
                      <p v-if="faixa10?.atuam_secundario" class="text-[9px] text-slate-500 mt-1">
                        + {{ formatarNumero(faixa10.atuam_secundario) }} empresa(s) atuam nesse ramo como atividade secundária.
                      </p>
                    </div>

                    <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] leading-snug text-slate-800">
                      <span class="text-[9px] font-black uppercase tracking-wider text-slate-500 block mb-0.5">
                        Dinamismo do Ponto
                      </span>
                      <strong>{{ formatarNumero(faixa10?.abertos_12m) }}</strong> negócios de todos os ramos abriram nos últimos 12 meses a até 10 min a pé.
                    </div>
                  </div>
                </div>

                <!-- Concorrentes Mais Próximos -->
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between">
                    <h2 class="text-[10px] font-black uppercase tracking-wider text-slate-600">
                      Concorrentes Mais Próximos (até 15 min a pé)
                    </h2>
                    <span class="text-[9px] text-slate-400">
                      Exibindo {{ concorrentesList.length }} mais próximos · distância em linha reta
                    </span>
                  </div>

                  <div
                    v-if="concorrentesList.length > 0"
                    class="grid grid-cols-2 gap-x-3 gap-y-1.5 border border-slate-200 rounded-xl p-2.5 bg-white text-[10px]"
                  >
                    <div
                      v-for="(c, idx) in concorrentesList"
                      :key="idx"
                      class="flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-slate-50/90 border border-slate-100"
                    >
                      <div class="min-w-0">
                        <div class="font-semibold text-slate-800 leading-snug">
                          {{ idx + 1 }}. {{ truncarTexto(formatarNomeConcorrente(c.properties), 42) }}
                        </div>
                        <div v-if="c.properties.abertura || c.properties.porte" class="text-[9px] text-slate-400">
                          <span v-if="c.properties.abertura">Aberto em {{ c.properties.abertura.slice(0, 4) }}</span>
                          <span v-if="c.properties.abertura && c.properties.porte"> · </span>
                          <span v-if="c.properties.porte">{{ c.properties.porte }}</span>
                        </div>
                      </div>
                      <span class="font-bold text-slate-600 tabular-nums shrink-0">
                        {{ formatarNumero(c.properties.dist_m) }} m
                      </span>
                    </div>
                  </div>
                  <div v-else class="p-3 rounded-xl border border-slate-200 bg-slate-50 text-[11px] text-slate-500">
                    Nenhum concorrente do segmento selecionado foi localizado a até 15 minutos a pé deste ponto.
                  </div>
                </div>
              </div>

              <!-- Rodapé e Nota Metodológica -->
              <div class="pt-2.5 border-t border-slate-200 space-y-1.5">
                <p class="text-[8.5px] text-slate-500 leading-relaxed">
                  <strong>Nota metodológica:</strong> Análise preliminar para apoio à decisão comercial. Domicílios: CNEFE/IBGE (Censo 2022). Empresas: CNPJs ativos da Receita Federal. Alcance a pé calculado a 4,8 km/h sobre a malha viária. Zoneamento (Curitiba): IPPUC, Lei 15.511/2019 — confirme sempre as permissões oficiais de uso na Consulta Amarela da prefeitura antes de assinar contrato.
                </p>
                <div class="flex items-center justify-between text-[9px] text-slate-400 font-semibold">
                  <span>Raio-X do Ponto · SOMAP</span>
                  <span>Página 1 de 1</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ========================================================== -->
        <!-- PÁGINA 1: MODO DESCOBERTA (POTENCIAL MULTISSEGMENTO)       -->
        <!-- ========================================================== -->
        <template v-else-if="isModoDescoberta && descobertaData">
          <div :style="scaledOuterStyle" class="rx-page-outer">
            <div data-pdf-scale-wrapper :style="scaledInnerStyle">
              <div
                class="pdf-page bg-white text-slate-900 shadow-2xl rounded-sm border border-slate-200 w-[210mm] min-h-[297mm] max-h-[297mm] h-[297mm] p-[12mm] flex flex-col justify-between box-border overflow-hidden relative"
              >
                <div class="space-y-3.5">
                  <!-- Cabeçalho Institucional -->
                  <div class="flex items-start justify-between pb-3 border-b-2 border-amber-500">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white font-black text-base shadow-sm">
                        RX
                      </div>
                      <div>
                        <h1 class="text-base font-black tracking-tight text-slate-900 uppercase leading-tight">
                          Raio-X do Ponto · Potencial de Negócios
                        </h1>
                        <p class="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                          Modo Descoberta (Comparativo Multissegmento) · Curitiba e RMC
                        </p>
                      </div>
                    </div>

                    <div class="text-right">
                      <span class="inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-amber-50 text-amber-800 rounded border border-amber-200">
                        Modo Descoberta
                      </span>
                      <p class="text-[9px] text-slate-500 font-mono mt-1">
                        Emissão: {{ formattedDateTime }}
                      </p>
                    </div>
                  </div>

                  <!-- Local + KPIs Resumo -->
                  <div class="grid grid-cols-12 gap-2.5 text-xs">
                    <div class="col-span-7 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span class="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">
                        Endereço / Ponto Analisado
                      </span>
                      <p class="text-xs font-extrabold text-slate-900 mt-0.5 leading-snug break-words">
                        {{ truncarTexto(enderecoExibido, 105) }}
                      </p>
                      <p class="text-[10px] text-slate-500 mt-1">
                        <strong>{{ formatarTitulo(descobertaData.municipio.nome) }}</strong>
                        <span v-if="descobertaData.zona">
                          · Zona <strong class="text-amber-800">{{ descobertaData.zona.sigla }}</strong> ({{ formatarTitulo(descobertaData.zona.nome) }})
                        </span>
                      </p>
                      <p class="text-[9px] text-slate-400 font-mono mt-0.5">
                        Coordenadas: {{ coordenadasTexto }}
                      </p>
                    </div>

                    <div class="col-span-5 grid grid-cols-2 gap-2">
                      <div class="bg-amber-50/70 p-2.5 rounded-xl border border-amber-200 flex flex-col justify-center">
                        <span class="text-[8.5px] font-bold uppercase tracking-wider text-amber-800">
                          Domicílios (10 min)
                        </span>
                        <span class="text-lg font-black text-slate-900 tabular-nums mt-0.5">
                          {{ formatarNumero(descobertaData.domicilios_10min) }}
                        </span>
                        <span class="text-[8.5px] text-slate-500">a pé do ponto</span>
                      </div>
                      <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex flex-col justify-center">
                        <span class="text-[8.5px] font-bold uppercase tracking-wider text-slate-500">
                          Abertos (12 meses)
                        </span>
                        <span class="text-lg font-black text-slate-900 tabular-nums mt-0.5">
                          {{ formatarNumero(descobertaData.abertos_12m) }}
                        </span>
                        <span class="text-[8.5px] text-slate-500">todos os ramos</span>
                      </div>
                    </div>
                  </div>

                  <!-- Mapa / Croqui -->
                  <div class="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                    <div class="px-3 py-1.5 bg-slate-100/90 border-b border-slate-200 flex items-center justify-between text-[9px]">
                      <span class="font-bold uppercase tracking-wider text-slate-600">
                        Área de Alcance a Pé (5, 10 e 15 min)
                      </span>
                      <div class="flex items-center gap-3 text-slate-600 font-semibold">
                        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:#0b5c7e"></span>5 min</span>
                        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:#3f8fb3"></span>10 min</span>
                        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:#9cc9dd"></span>15 min</span>
                        <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full inline-block" style="background:#1f2d33"></span>Ponto</span>
                      </div>
                    </div>

                    <div class="h-[52mm] w-full flex items-center justify-center bg-slate-100 relative overflow-hidden">
                      <img
                        v-if="mapSnapshotUrl"
                        :src="mapSnapshotUrl"
                        alt="Mapa da área analisada no Modo Descoberta"
                        class="w-full h-full object-cover block"
                      />
                      <svg
                        v-else-if="svgCroqui"
                        :viewBox="`0 0 ${svgCroqui.width} ${svgCroqui.height}`"
                        class="w-full h-full bg-slate-50"
                      >
                        <path
                          v-for="(poly, idx) in svgCroqui.polygons"
                          :key="`iso-d-${idx}`"
                          :d="poly.path"
                          :fill="poly.fill"
                          :stroke="poly.stroke"
                          stroke-width="1.5"
                        />
                        <circle
                          v-if="svgCroqui.center"
                          :cx="svgCroqui.center.x"
                          :cy="svgCroqui.center.y"
                          r="5.5"
                          fill="#1f2d33"
                          stroke="#ffffff"
                          stroke-width="1.8"
                        />
                      </svg>
                    </div>
                  </div>

                  <!-- Ranking Página 1 (Top 8) -->
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between">
                      <h2 class="text-[10px] font-black uppercase tracking-wider text-slate-600">
                        Ranking de Ramos com Maior Potencial ({{ descobertaData.ranking.length }} avaliados)
                      </h2>
                      <span class="text-[9px] text-slate-400">
                        Índice acima de 1,00 indica demanda acima da média municipal
                      </span>
                    </div>

                    <div class="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white overflow-hidden">
                      <div
                        v-for="(item, idx) in rankingPagina1"
                        :key="item.codigo"
                        class="px-3 py-2"
                      >
                        <div class="flex items-baseline justify-between gap-2 text-[11px]">
                          <span class="font-bold text-slate-900 leading-snug">
                            {{ idx + 1 }}. {{ truncarTexto(item.nome, 62) }}
                          </span>
                          <span class="font-bold tabular-nums shrink-0" :class="getClasseText(item.classe)">
                            {{ item.classe === 'sem_concorrente' ? 'sem concorrente' : `índice ${formatarDecimal(item.indice)}` }}
                          </span>
                        </div>
                        <div class="flex items-center justify-between gap-2 text-[9.5px] text-slate-500 mt-0.5">
                          <span>
                            <strong :class="getClasseText(item.classe)">{{ item.rotulo }}</strong> ·
                            <template v-if="item.concorrentes_10min">
                              {{ formatarNumero(item.concorrentes_10min) }} conc. a 10 min ·
                              {{ formatarNumero(item.dom_por_concorrente) }} dom./conc. (cidade: {{ formatarNumero(item.media_municipio) }})
                            </template>
                            <template v-else>
                              Nenhum concorrente a até 10 min{{ item.atuam_secundario ? ` · ${formatarNumero(item.atuam_secundario)} como secundário` : '' }}
                            </template>
                          </span>
                        </div>
                        <div class="h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                          <div
                            class="h-full rounded-full"
                            :class="getClasseBar(item.classe)"
                            :style="{ width: `${calcularLarguraBarra(item)}%` }"
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Rodapé Página 1 -->
                <div class="pt-2.5 border-t border-slate-200 space-y-1">
                  <p v-if="rankingPagina2.length === 0" class="text-[8.5px] text-slate-500 leading-relaxed">
                    <strong>Nota metodológica:</strong> Índice = domicílios por concorrente a até 10 min a pé ÷ média da cidade (acima de 1,00 indica espaço superior à média municipal). Domicílios: CNEFE/IBGE (Censo 2022). Empresas: Receita Federal. Zoneamento (Curitiba): IPPUC, Lei 15.511/2019 — confirme na Consulta Amarela.
                  </p>
                  <div class="flex items-center justify-between text-[9px] text-slate-400 font-semibold">
                    <span>Raio-X do Ponto · SOMAP</span>
                    <span>Página 1 de {{ totalPaginasDescoberta }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- PÁGINA 2 DO MODO DESCOBERTA (se houver mais de 8 segmentos) -->
          <div v-if="rankingPagina2.length > 0" :style="scaledOuterStyle" class="rx-page-outer">
            <div data-pdf-scale-wrapper :style="scaledInnerStyle">
              <div
                class="pdf-page bg-white text-slate-900 shadow-2xl rounded-sm border border-slate-200 w-[210mm] min-h-[297mm] max-h-[297mm] h-[297mm] p-[12mm] flex flex-col justify-between box-border overflow-hidden relative"
              >
                <div class="space-y-3.5">
                  <div class="flex items-center justify-between pb-2.5 border-b border-amber-400">
                    <div>
                      <h2 class="text-sm font-black uppercase tracking-tight text-slate-900">
                        Raio-X do Ponto · Continuação do Ranking
                      </h2>
                      <p class="text-[10px] text-slate-500 leading-snug max-w-[135mm]">
                        {{ truncarTexto(`${enderecoExibido} · ${formatarTitulo(descobertaData.municipio.nome)}`, 95) }}
                      </p>
                    </div>
                    <span class="text-[9px] font-mono text-slate-400">
                      Emissão: {{ formattedDateTime }}
                    </span>
                  </div>

                  <div class="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white overflow-hidden">
                    <div
                      v-for="(item, idx) in rankingPagina2"
                      :key="item.codigo"
                      class="px-3 py-2"
                    >
                      <div class="flex items-baseline justify-between gap-2 text-[11px]">
                        <span class="font-bold text-slate-900 leading-snug">
                          {{ idx + 9 }}. {{ truncarTexto(item.nome, 62) }}
                        </span>
                        <span class="font-bold tabular-nums shrink-0" :class="getClasseText(item.classe)">
                          {{ item.classe === 'sem_concorrente' ? 'sem concorrente' : `índice ${formatarDecimal(item.indice)}` }}
                        </span>
                      </div>
                      <div class="text-[9.5px] text-slate-500 mt-0.5">
                        <strong :class="getClasseText(item.classe)">{{ item.rotulo }}</strong> ·
                        <template v-if="item.concorrentes_10min">
                          {{ formatarNumero(item.concorrentes_10min) }} conc. a 10 min ·
                          {{ formatarNumero(item.dom_por_concorrente) }} dom./conc. (cidade: {{ formatarNumero(item.media_municipio) }})
                        </template>
                        <template v-else>
                          Nenhum concorrente a até 10 min{{ item.atuam_secundario ? ` · ${formatarNumero(item.atuam_secundario)} como secundário` : '' }}
                        </template>
                      </div>
                      <div class="h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                        <div
                          class="h-full rounded-full"
                          :class="getClasseBar(item.classe)"
                          :style="{ width: `${calcularLarguraBarra(item)}%` }"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Rodapé Página 2 -->
                <div class="pt-2.5 border-t border-slate-200 space-y-1.5">
                  <p class="text-[8.5px] text-slate-500 leading-relaxed">
                    <strong>Nota metodológica:</strong> Índice = domicílios por concorrente a até 10 min a pé ÷ média da cidade (acima de 1,00 indica espaço superior à média municipal). Domicílios: CNEFE/IBGE (Censo 2022). Empresas: Receita Federal. Zoneamento (Curitiba): IPPUC, Lei 15.511/2019 — confirme sempre na Consulta Amarela da prefeitura antes de fechar contrato.
                  </p>
                  <div class="flex items-center justify-between text-[9px] text-slate-400 font-semibold">
                    <span>Raio-X do Ponto · SOMAP</span>
                    <span>Página 2 de {{ totalPaginasDescoberta }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import type { RaioXResult, DescobertaResult, DescobertaRankingItem } from '../../types/raioX'
import {
  captureOpenLayersMapDataUrl,
  buildRaioXSvgCroqui,
  type RaioXSvgCroqui,
} from '../../utils/raioXMapCapture'

const props = defineProps<{
  isOpen: boolean
  store: any
  address?: string
}>()

const emit = defineEmits<{
  close: []
}>()

const A4_WIDTH_PX = 794
const A4_HEIGHT_PX = 1123

const reportContainer = ref<HTMLElement | null>(null)
const isGeneratingPdf = ref(false)
const pdfStatusText = ref('')
const exportError = ref('')
const mapSnapshotUrl = ref<string | null>(null)
const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1024)
const emissionDate = ref(new Date())

const isModoDescoberta = computed(() => props.store.mode === 'descoberta')
const diretoData = computed<RaioXResult | null>(() => props.store.raioXData ?? null)
const descobertaData = computed<DescobertaResult | null>(() => props.store.descobertaData ?? null)

const hasReportData = computed(() => {
  return (isModoDescoberta.value && Boolean(descobertaData.value)) ||
    (!isModoDescoberta.value && Boolean(diretoData.value))
})

const previewScale = computed(() => {
  const available = viewportWidth.value - 24
  if (available >= A4_WIDTH_PX) return 1
  return Math.max(0.38, available / A4_WIDTH_PX)
})

const scaledOuterStyle = computed(() => {
  if (previewScale.value >= 1) return {}
  return {
    width: `${Math.round(A4_WIDTH_PX * previewScale.value)}px`,
    height: `${Math.round(A4_HEIGHT_PX * previewScale.value)}px`,
    overflow: 'hidden',
  }
})

const scaledInnerStyle = computed(() => {
  if (previewScale.value >= 1) return {}
  return {
    transform: `scale(${previewScale.value})`,
    transformOrigin: 'top left',
    width: `${A4_WIDTH_PX}px`,
    height: `${A4_HEIGHT_PX}px`,
  }
})

const formattedDateTime = computed(() => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(emissionDate.value)
})

const coordenadasTexto = computed(() => {
  const pt = props.store.selectedPoint as [number, number] | null
  if (!pt) return '–'
  return `${pt[1].toFixed(5)}, ${pt[0].toFixed(5)}`
})

const enderecoExibido = computed(() => {
  const addr = (props.address ?? '').trim()
  if (addr) return addr
  return `Ponto em ${coordenadasTexto.value}`
})

const tituloSubcabecalho = computed(() => {
  if (isModoDescoberta.value && descobertaData.value) {
    return `${formatarTitulo(descobertaData.value.municipio.nome)} · ${descobertaData.value.ranking.length} ramos avaliados`
  }
  if (diretoData.value) {
    return `${diretoData.value.segmento.nome} · ${formatarTitulo(diretoData.value.municipio.nome)}`
  }
  return ''
})

const faixa10 = computed(() => {
  return diretoData.value?.faixas?.find((f) => f.minutos === 10) ?? null
})

const comparativoDireto = computed(() => {
  const f10 = faixa10.value
  const r = diretoData.value
  if (!f10 || !r) return null

  const media = r.municipio?.dom_por_concorrente
  if (!f10.concorrentes) {
    return {
      semConcorrente: true,
      temMedia: false,
      domicilios: f10.domicilios,
      domPorConc: null,
      media: null,
      difPercent: 0,
    }
  }
  if (media && f10.dom_por_concorrente !== null) {
    const dif = Math.round((f10.dom_por_concorrente / media - 1) * 100)
    return {
      semConcorrente: false,
      temMedia: true,
      domicilios: f10.domicilios,
      domPorConc: f10.dom_por_concorrente,
      media,
      difPercent: dif,
    }
  }
  return {
    semConcorrente: false,
    temMedia: false,
    domicilios: f10.domicilios,
    domPorConc: f10.dom_por_concorrente,
    media: null,
    difPercent: 0,
  }
})

const concorrentesList = computed<any[]>(() => {
  return diretoData.value?.concorrentes?.features?.slice(0, 10) || []
})

const rankingPagina1 = computed(() => {
  return descobertaData.value?.ranking?.slice(0, 8) || []
})

const rankingPagina2 = computed(() => {
  return descobertaData.value?.ranking?.slice(8, 28) || []
})

const totalPaginasDescoberta = computed(() => {
  return rankingPagina2.value.length > 0 ? 2 : 1
})

const svgCroqui = computed<RaioXSvgCroqui | null>(() => {
  if (isModoDescoberta.value && descobertaData.value) {
    return buildRaioXSvgCroqui(
      descobertaData.value.isocronas,
      null,
      props.store.selectedPoint,
    )
  }
  if (diretoData.value) {
    return buildRaioXSvgCroqui(
      diretoData.value.isocronas,
      diretoData.value.concorrentes,
      props.store.selectedPoint,
    )
  }
  return null
})

function formatarNumero(n?: number | null): string {
  if (n === null || n === undefined) return '–'
  return Number(n).toLocaleString('pt-BR')
}

function formatarDecimal(n?: number | null): string {
  if (n === null || n === undefined) return '–'
  return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatarTitulo(s?: string): string {
  if (!s) return ''
  return s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())
}

function formatarNomeConcorrente(p: any): string {
  if (p?.mei && p?.nome === 'MEI') return 'MEI (nome protegido)'
  return formatarTitulo(p?.nome)
}

function truncarTexto(texto: string, maxChars: number): string {
  const limpo = (texto || '').trim()
  if (limpo.length <= maxChars) return limpo
  return `${limpo.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`
}

function getIsoColor(minutos: number): string {
  if (minutos === 5) return '#0b5c7e'
  if (minutos === 10) return '#3f8fb3'
  return '#9cc9dd'
}

function getClasseText(classe: string): string {
  switch (classe) {
    case 'oportunidade':
    case 'sem_concorrente':
      return 'text-emerald-700'
    case 'media':
      return 'text-amber-700'
    default:
      return 'text-orange-700'
  }
}

function getClasseBar(classe: string): string {
  switch (classe) {
    case 'oportunidade':
    case 'sem_concorrente':
      return 'bg-emerald-500'
    case 'media':
      return 'bg-amber-500'
    default:
      return 'bg-orange-500'
  }
}

function calcularLarguraBarra(item: DescobertaRankingItem): number {
  if (item.classe === 'sem_concorrente') return 100
  const maxIdx = Math.max(
    1.5,
    ...(descobertaData.value?.ranking?.map((s) => s.indice || 0) || [1.5]),
  )
  return Math.min(100, Math.round(((item.indice || 0) / maxIdx) * 100))
}

function slugify(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 32)
}

function montarNomeArquivo(): string {
  const data = emissionDate.value.toISOString().slice(0, 10).replace(/-/g, '')
  if (isModoDescoberta.value && descobertaData.value) {
    const mun = slugify(descobertaData.value.municipio.nome) || 'rmc'
    return `Raio-X-Descoberta-${mun}-${data}.pdf`
  }
  if (diretoData.value) {
    const seg = slugify(diretoData.value.segmento.codigo || diretoData.value.segmento.nome) || 'ponto'
    const mun = slugify(diretoData.value.municipio.nome) || 'rmc'
    return `Raio-X-${seg}-${mun}-${data}.pdf`
  }
  return `Raio-X-${data}.pdf`
}

async function handleDownloadPdf() {
  if (!reportContainer.value || isGeneratingPdf.value) return
  exportError.value = ''

  try {
    isGeneratingPdf.value = true
    pdfStatusText.value = 'Iniciando…'

    // Carregamento sob demanda para não inflar o bundle inicial do Raio-X
    const { exportHtmlPagesToPdf } = await import('../../services/pdfExportService')

    await exportHtmlPagesToPdf(reportContainer.value, {
      filename: montarNomeArquivo(),
      onProgress: (step) => {
        pdfStatusText.value = step
      },
    })
  } catch (err: unknown) {
    console.error('Erro ao gerar PDF do Raio-X:', err)
    const msg = err instanceof Error ? err.message : 'Erro desconhecido.'
    exportError.value = `Não foi possível gerar o PDF (${msg}). Tente usar "Imprimir / A4".`
  } finally {
    isGeneratingPdf.value = false
    pdfStatusText.value = ''
  }
}

function limparClasseImpressao() {
  document.body.classList.remove('raio-x-printing')
}

function handlePrintNative() {
  document.body.classList.add('raio-x-printing')
  window.print()
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.isOpen) {
    emit('close')
  }
}

function onResize() {
  viewportWidth.value = window.innerWidth
}

watch(
  () => props.isOpen && hasReportData.value,
  (active) => {
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('raio-x-printing', active)
    }
    if (active) {
      exportError.value = ''
      emissionDate.value = new Date()
      viewportWidth.value = window.innerWidth
      // Captura snapshot do mapa OpenLayers antes de renderizar o modal
      mapSnapshotUrl.value = captureOpenLayersMapDataUrl()
    }
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('resize', onResize)
  limparClasseImpressao()
})
</script>

<style>
@media print {
  @page {
    size: A4 portrait;
    margin: 0;
  }

  html:has(body.raio-x-printing),
  body.raio-x-printing {
    margin: 0 !important;
    padding: 0 !important;
    width: auto !important;
    height: auto !important;
    background-color: white !important;
    color: black !important;
    overflow: visible !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body.raio-x-printing > :not(#raio-x-modal-backdrop) {
    display: none !important;
  }

  body.raio-x-printing #raio-x-modal-backdrop,
  body.raio-x-printing #raio-x-modal-backdrop * {
    visibility: visible !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body.raio-x-printing #raio-x-modal-backdrop {
    position: static !important;
    inset: auto !important;
    display: block !important;
    background: transparent !important;
    backdrop-filter: none !important;
    padding: 0 !important;
    overflow: visible !important;
  }

  body.raio-x-printing .rx-no-print {
    display: none !important;
  }

  body.raio-x-printing .rx-print-container {
    padding: 0 !important;
    margin: 0 !important;
    gap: 0 !important;
    display: block !important;
  }

  body.raio-x-printing .rx-page-outer,
  body.raio-x-printing [data-pdf-scale-wrapper] {
    width: auto !important;
    height: auto !important;
    transform: none !important;
    overflow: visible !important;
  }

  body.raio-x-printing #raio-x-modal-backdrop .pdf-page {
    width: 210mm !important;
    height: 297mm !important;
    min-height: 297mm !important;
    max-height: 297mm !important;
    margin: 0 !important;
    padding: 12mm !important;
    box-shadow: none !important;
    border: none !important;
    page-break-after: always !important;
    page-break-inside: avoid !important;
    break-after: page !important;
    break-inside: avoid !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }

  body.raio-x-printing #raio-x-modal-backdrop .rx-page-outer:last-child .pdf-page {
    page-break-after: auto !important;
    break-after: auto !important;
  }
}
</style>
