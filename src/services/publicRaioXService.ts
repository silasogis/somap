import type {
  Segmento,
  RaioXResult,
  DescobertaResult,
  ConviteValidacao,
  ConviteStatusResponse,
  CriarPedidoPayload,
  CriarPedidoResponse,
} from '../types/raioX'
import type { NominatimResult } from '../types/geocoding'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')
const DEFAULT_TIMEOUT_MS = 12_000
const ANALISE_TIMEOUT_MS = 30_000

export class PublicRaioXError extends Error {
  constructor(
    public status: number,
    public detail: string,
    public isNetworkError = false,
    public isTimeout = false,
  ) {
    super(detail)
    this.name = 'PublicRaioXError'
  }
}

function extrairMensagemErro(errorBody: unknown, status: number): string {
  if (status === 429) {
    return 'Muitas tentativas. Aguarde um minuto e tente novamente.'
  }

  if (errorBody && typeof errorBody === 'object' && 'detail' in errorBody) {
    const detail = (errorBody as { detail?: unknown }).detail
    if (typeof detail === 'string' && detail.trim()) {
      return detail
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const primeiro = detail[0] as { msg?: string }
      if (primeiro?.msg) {
        return primeiro.msg
      }
    }
  }

  if (status >= 500) {
    return 'Nosso serviço está temporariamente indisponível. Tente novamente em alguns minutos.'
  }

  return `Não foi possível concluir a solicitação (erro ${status}).`
}

async function requestPublic<T>(
  path: string,
  options?: {
    method?: 'GET' | 'POST'
    convite?: string
    body?: unknown
    timeoutMs?: number
  },
): Promise<T> {
  const method = options?.method ?? 'GET'
  const convite = options?.convite
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const url = new URL(`${BASE_URL}/api/public/raio-x${path}`, window.location.origin)

  if (convite) {
    url.searchParams.set('convite', convite)
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (convite) {
    headers['X-Convite'] = convite
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  let res: Response
  try {
    res = await fetch(url.toString(), {
      method,
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    })
  } catch (err: unknown) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError'
    if (isAbort) {
      throw new PublicRaioXError(
        0,
        'A resposta do servidor demorou mais que o esperado. Tente novamente em instantes.',
        false,
        true,
      )
    }
    throw new PublicRaioXError(
      0,
      'Não foi possível conectar ao servidor. Verifique sua internet ou tente novamente em instantes.',
      true,
      false,
    )
  } finally {
    clearTimeout(timeoutId)
  }

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null)
    const detail = extrairMensagemErro(errorBody, res.status)
    throw new PublicRaioXError(res.status, detail)
  }

  return await res.json()
}

export const publicRaioXService = {
  /**
   * Consulta o status público de um convite sem expor dados internos.
   * Tanto 200 { motivo: 'inexistente' } quanto HTTP 404 resultam em motivo 'inexistente'.
   */
  async consultarStatusConvite(codigo: string): Promise<ConviteStatusResponse> {
    try {
      return await requestPublic<ConviteStatusResponse>(
        `/convites/${encodeURIComponent(codigo)}/status`,
      )
    } catch (err: unknown) {
      if (err instanceof PublicRaioXError && err.status === 404) {
        return {
          valido: false,
          motivo: 'inexistente',
          cotas_restantes: 0,
          expira_em: null,
        }
      }
      throw err
    }
  },

  /**
   * Cria um pedido pendente de acesso ao Raio-X e retorna o Pix copia-e-cola.
   */
  async criarPedido(payload: CriarPedidoPayload): Promise<CriarPedidoResponse> {
    return requestPublic<CriarPedidoResponse>('/pedidos', {
      method: 'POST',
      body: payload,
    })
  },

  /**
   * Endpoint legado mantido caso alguma tela ainda precise validar diretamente.
   */
  async validarConvite(convite: string): Promise<ConviteValidacao> {
    return requestPublic<ConviteValidacao>('/validar', { convite })
  },

  /**
   * Retorna os segmentos de negócios disponíveis para consulta (não consome cota).
   */
  async getSegmentos(convite: string): Promise<Segmento[]> {
    return requestPublic<Segmento[]>('/segmentos', { convite })
  },

  /**
   * Executa a análise direta de um segmento comercial em um ponto específico.
   * Consome 1 análise do convite.
   */
  async analisar(lon: number, lat: number, segmento: string, convite: string): Promise<RaioXResult> {
    const params = new URLSearchParams({
      lon: lon.toString(),
      lat: lat.toString(),
      segmento,
    })
    return requestPublic<RaioXResult>(`/analise?${params.toString()}`, {
      convite,
      timeoutMs: ANALISE_TIMEOUT_MS,
    })
  },

  /**
   * Executa o modo descoberta (multissegmento) para avaliar o potencial do ponto.
   * Consome 1 análise do convite.
   */
  async descobrir(lon: number, lat: number, convite: string): Promise<DescobertaResult> {
    const params = new URLSearchParams({
      lon: lon.toString(),
      lat: lat.toString(),
    })
    return requestPublic<DescobertaResult>(`/descoberta?${params.toString()}`, {
      convite,
      timeoutMs: ANALISE_TIMEOUT_MS,
    })
  },

  /**
   * Geocodificação pública de endereços em Curitiba/RMC (não consome cota).
   */
  async geocode(q: string, convite: string): Promise<NominatimResult[]> {
    try {
      const params = new URLSearchParams({ q, limit: '5' })
      const res = await requestPublic<any[]>(`/geocode?${params.toString()}`, { convite })
      if (Array.isArray(res)) {
        return res.map((item: any, i: number): NominatimResult => ({
          place_id: item.place_id || i + 1,
          licence: item.licence || '',
          osm_type: item.osm_type || 'node',
          osm_id: item.osm_id || i + 1,
          boundingbox: item.boundingbox || ['', '', '', ''],
          lat: item.lat?.toString() || '0',
          lon: item.lon?.toString() || '0',
          display_name: item.nome || item.display_name || item.endereco || '',
          class: item.class || 'place',
          type: item.type || 'point',
          importance: item.importance || 0,
          address: item.address || {},
        }))
      }
      return []
    } catch {
      // Fallback para o geocodingService padrão do projeto se o endpoint específico falhar
      const { geocodingService } = await import('./geocodingService')
      return await geocodingService.search(q)
    }
  },
}
