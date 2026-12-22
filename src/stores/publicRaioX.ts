import { defineStore } from 'pinia'
import { ref } from 'vue'
import { publicRaioXService, PublicRaioXError } from '../services/publicRaioXService'
import { RMC_BOUNDS } from './raioX'
import type {
  Segmento,
  RaioXResult,
  DescobertaResult,
  ConcorrenteProps,
  ConviteValidacao,
  ConviteEstadoMotivo,
} from '../types/raioX'

export const usePublicRaioXStore = defineStore('publicRaioX', () => {
  const convite = ref<string>('')
  const conviteInfo = ref<ConviteValidacao | null>(null)
  const conviteStatus = ref<'idle' | 'validating' | 'sales' | 'valid' | 'error'>('idle')
  const conviteMotivo = ref<ConviteEstadoMotivo | null>(null)
  const conviteError = ref<string | null>(null)
  const conviteErrorTitle = ref<string | null>(null)

  // Na página pública, a visualização do Raio-X está sempre ativa
  const isActive = ref(true)
  const mode = ref<'direto' | 'descoberta'>('direto')
  const selectedPoint = ref<[number, number] | null>(null) // [lon, lat]
  const selectedSegment = ref<string>('')
  const segmentos = ref<Segmento[]>([])
  const loadingSegmentos = ref(false)
  const isLoading = ref(false)
  const errorMessage = ref<string | null>(null)

  const raioXData = ref<RaioXResult | null>(null)
  const descobertaData = ref<DescobertaResult | null>(null)

  const focusedCompetitor = ref<{
    coord: [number, number]
    props: ConcorrenteProps
  } | null>(null)

  /**
   * Consulta o status do convite (ou exibe a página de vendas quando não informado).
   */
  async function validar(codigo: string | null | undefined): Promise<boolean> {
    if (!codigo || !codigo.trim()) {
      convite.value = ''
      conviteInfo.value = null
      conviteMotivo.value = 'sem_convite'
      conviteStatus.value = 'sales'
      conviteError.value = null
      conviteErrorTitle.value = null
      return false
    }

    const trimmed = codigo.trim()
    convite.value = trimmed
    conviteStatus.value = 'validating'
    conviteMotivo.value = null
    conviteError.value = null
    conviteErrorTitle.value = null

    try {
      const status = await publicRaioXService.consultarStatusConvite(trimmed)

      if (status.valido && status.motivo === 'valido') {
        const cotas = Math.max(0, Number(status.cotas_restantes ?? 0))
        conviteInfo.value = {
          valido: true,
          nome: '',
          expira_em: status.expira_em ?? null,
          limite_analises: cotas,
          analises_usadas: 0,
          analises_restantes: cotas,
        }
        conviteMotivo.value = 'valido'
        conviteStatus.value = 'valid'

        // Carrega a lista de segmentos públicos
        await loadSegmentos()
        return true
      }

      conviteInfo.value = null
      conviteMotivo.value = status.motivo || 'inexistente'
      conviteStatus.value = 'sales'
      return false
    } catch (err: unknown) {
      conviteInfo.value = null

      if (err instanceof PublicRaioXError) {
        if (err.status === 404 || err.status === 400 || err.status === 422) {
          conviteMotivo.value = 'inexistente'
          conviteStatus.value = 'sales'
          return false
        }

        if (err.status === 429) {
          conviteMotivo.value = 'rate_limited'
          conviteStatus.value = 'sales'
          return false
        }

        // Tela "Tentar novamente" apenas para 5xx, timeout ou erro de rede
        conviteStatus.value = 'error'
        if (err.isTimeout) {
          conviteErrorTitle.value = 'Tempo de resposta esgotado'
          conviteError.value = err.detail
        } else if (err.isNetworkError) {
          conviteErrorTitle.value = 'Serviço indisponível no momento'
          conviteError.value = err.detail
        } else {
          conviteErrorTitle.value = 'Serviço temporariamente indisponível'
          conviteError.value = err.detail
        }
      } else {
        conviteStatus.value = 'error'
        conviteErrorTitle.value = 'Falha na conexão'
        conviteError.value = 'Não foi possível conectar ao servidor. Tente novamente em instantes.'
      }

      return false
    }
  }

  function abrirPaginaVendas() {
    conviteInfo.value = null
    conviteMotivo.value = 'sem_convite'
    conviteStatus.value = 'sales'
    conviteError.value = null
    conviteErrorTitle.value = null
  }

  async function loadSegmentos() {
    if (!convite.value) return
    try {
      loadingSegmentos.value = true
      const dados = await publicRaioXService.getSegmentos(convite.value)
      segmentos.value = dados
      if (dados.length > 0 && !selectedSegment.value && dados[0]) {
        selectedSegment.value = dados[0].codigo
      }
    } catch (err: any) {
      console.error('Erro ao carregar segmentos públicos:', err)
      errorMessage.value = err?.message || 'Não foi possível carregar a lista de segmentos.'
    } finally {
      loadingSegmentos.value = false
    }
  }

  function setMode(novoModo: 'direto' | 'descoberta') {
    mode.value = novoModo
    errorMessage.value = null
    focusedCompetitor.value = null
    if (selectedPoint.value) {
      executarAnalise()
    }
  }

  function setPoint(coords: [number, number]) {
    const [lon, lat] = coords
    if (
      lon < RMC_BOUNDS.lonMin ||
      lon > RMC_BOUNDS.lonMax ||
      lat < RMC_BOUNDS.latMin ||
      lat > RMC_BOUNDS.latMax
    ) {
      errorMessage.value = 'Ponto fora da área coberta (Curitiba e RMC).'
      return
    }

    selectedPoint.value = coords
    errorMessage.value = null
    focusedCompetitor.value = null
    executarAnalise()
  }

  async function executarAnalise() {
    if (!selectedPoint.value || !convite.value) return

    // Verifica se ainda tem análises restantes
    if (conviteInfo.value && conviteInfo.value.analises_restantes <= 0) {
      errorMessage.value = 'Limite de análises deste convite atingido. Solicite uma recarga ou novo convite.'
      return
    }

    const [lon, lat] = selectedPoint.value
    isLoading.value = true
    errorMessage.value = null

    try {
      if (mode.value === 'descoberta') {
        raioXData.value = null
        const res = await publicRaioXService.descobrir(lon, lat, convite.value)
        descobertaData.value = res
      } else {
        descobertaData.value = null
        if (!selectedSegment.value && segmentos.value.length > 0 && segmentos.value[0]) {
          selectedSegment.value = segmentos.value[0].codigo
        }
        if (!selectedSegment.value) {
          errorMessage.value = 'Selecione um segmento.'
          isLoading.value = false
          return
        }
        const res = await publicRaioXService.analisar(lon, lat, selectedSegment.value, convite.value)
        raioXData.value = res
      }

      // Atualiza o saldo de análises localmente após execução bem-sucedida
      if (conviteInfo.value && conviteInfo.value.analises_restantes > 0) {
        conviteInfo.value.analises_restantes -= 1
        conviteInfo.value.analises_usadas += 1
      }
    } catch (err: any) {
      console.error('Erro ao executar análise pública de Raio-X:', err)
      const msg = err?.message || err?.detail || 'Falha ao processar a análise.'
      errorMessage.value = msg

      if (msg.toLowerCase().includes('limite') && conviteInfo.value) {
        conviteInfo.value.analises_restantes = 0
      }

      raioXData.value = null
      descobertaData.value = null
    } finally {
      isLoading.value = false
    }
  }

  function escolherSegmentoDoRanking(codigo: string) {
    selectedSegment.value = codigo
    setMode('direto')
  }

  function focarConcorrente(coord: [number, number], props: ConcorrenteProps) {
    focusedCompetitor.value = { coord, props }
  }

  function limpar() {
    selectedPoint.value = null
    raioXData.value = null
    descobertaData.value = null
    errorMessage.value = null
    focusedCompetitor.value = null
  }

  return {
    convite,
    conviteInfo,
    conviteStatus,
    conviteMotivo,
    conviteError,
    conviteErrorTitle,
    isActive,
    mode,
    selectedPoint,
    selectedSegment,
    segmentos,
    loadingSegmentos,
    isLoading,
    errorMessage,
    raioXData,
    descobertaData,
    focusedCompetitor,
    validar,
    abrirPaginaVendas,
    loadSegmentos,
    setMode,
    setPoint,
    executarAnalise,
    escolherSegmentoDoRanking,
    focarConcorrente,
    limpar,
  }
})
