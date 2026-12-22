export const PRAZO_LIBERACAO = 'em até 2 horas, das 8h às 22h'

export interface RaioXPlanoConfig {
  slug: string
  nome: string
  subtitulo: string
  preco: number
  diasValidade: number
  consultas: number
  destaque?: string
  beneficios: string[]
}

export const RAIO_X_PLANO_AVULSO: RaioXPlanoConfig = {
  slug: 'avulso',
  nome: 'Acesso Avulso',
  subtitulo: 'Compare pontos comerciais com calma antes de fechar contrato',
  preco: 44.9,
  diasValidade: 7,
  consultas: 15,
  destaque: 'Pagamento único via Pix · sem assinatura nem renovação automática',
  beneficios: [
    '15 consultas completas de pontos comerciais',
    'Acesso liberado por 7 dias corridos após a confirmação',
    'Cobertura em Curitiba e Região Metropolitana (RMC)',
    'Funciona direto no celular ou computador, sem instalar nada',
  ],
}

export const RAIO_X_REPORT_PREVIEW_CONFIG = {
  /**
   * Imagem real de exemplo do relatório exibida na página de venda (F04).
   * Para trocar no futuro, substitua o arquivo em `public/images/` ou atualize o caminho abaixo.
   */
  imageUrl: `${import.meta.env.BASE_URL}images/raio-x-og.jpg` as string | null,
  imageAlt: 'Exemplo de relatório do Raio-X do Ponto em Curitiba mostrando alcance a pé, concorrência e zoneamento',
}

export function formatarMoedaBRL(valor: number | string): string {
  if (typeof valor === 'number' && Number.isFinite(valor)) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor)
  }

  const texto = String(valor ?? '').trim()
  const limpo = texto.replace(/[^\d.,-]/g, '')
  const normalizado =
    limpo.includes(',') && limpo.includes('.')
      ? limpo.replace(/\./g, '').replace(',', '.')
      : limpo.replace(',', '.')

  const numero = Number(normalizado)
  if (Number.isFinite(numero)) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(numero)
  }

  return texto.startsWith('R$') ? texto : `R$ ${texto}`
}

export function formatarDataBR(isoDate: string | null | undefined): string | null {
  if (!isoDate) return null
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return null
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsed)
}

export function formatarDataCurtaBR(isoDate: string | null | undefined): string | null {
  if (!isoDate) return null
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return null
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(parsed)
}
