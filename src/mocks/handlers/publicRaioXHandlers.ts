import { http, HttpResponse } from 'msw'
import { RAIO_X_PLANO_AVULSO } from '../../config/raioXPlans'

const MOCK_PIX_BR_CODE =
  '00020126580014BR.GOV.BCB.PIX0136demo-chave-pix-somap-raio-x-curitiba520400005303986540544.905802BR5913SOMAP RAIO-X6008CURITIBA62150511RAIOXAVULSO6304ABCD'

export const publicRaioXHandlers = [
  // Consulta de status público de convite (F02 / F03)
  http.get('*/api/public/raio-x/convites/:codigo/status', ({ params }) => {
    const codigo = String(params.codigo ?? '').trim()

    if (!codigo || codigo === 'INVALIDO' || codigo === 'CODIGO_INVALIDO') {
      return HttpResponse.json({
        valido: false,
        motivo: 'inexistente',
        cotas_restantes: 0,
        expira_em: null,
      })
    }

    if (codigo === 'EXPIRADO-SOMAP') {
      return HttpResponse.json({
        valido: false,
        motivo: 'expirado',
        cotas_restantes: 0,
        expira_em: '2026-01-01T23:59:59Z',
      })
    }

    if (codigo === 'ESGOTADO-SOMAP') {
      return HttpResponse.json({
        valido: false,
        motivo: 'esgotado',
        cotas_restantes: 0,
        expira_em: '2026-12-31T23:59:59Z',
      })
    }

    if (codigo === 'NAO-ENCONTRADO-404') {
      return HttpResponse.json({ detail: 'Convite não encontrado.' }, { status: 404 })
    }

    if (codigo === 'LIMITE-SOMAP') {
      return HttpResponse.json(
        { detail: 'Rate limit excedido.' },
        { status: 429 },
      )
    }

    if (codigo === 'ERRO-SERVIDOR') {
      return HttpResponse.json(
        { detail: 'Serviço temporariamente indisponível (erro simulado).' },
        { status: 500 },
      )
    }

    return HttpResponse.json({
      valido: true,
      motivo: 'valido',
      cotas_restantes: RAIO_X_PLANO_AVULSO.consultas,
      expira_em: '2026-12-31T23:59:59Z',
    })
  }),

  // Criação de pedido Pix (F06 / F07 / F08)
  http.post('*/api/public/raio-x/pedidos', async ({ request }) => {
    const body = (await request.json().catch(() => null)) as {
      email?: string
      plano_slug?: string
      turnstile_token?: string
    } | null

    const email = (body?.email ?? '').trim().toLowerCase()
    if (!email || !email.includes('@')) {
      return HttpResponse.json(
        { detail: 'Informe um endereço de e-mail válido.' },
        { status: 422 },
      )
    }

    if (email === 'erro@teste.com') {
      return HttpResponse.json(
        { detail: 'Erro ao gerar cobrança Pix no servidor (simulado).' },
        { status: 500 },
      )
    }

    if (email === 'limite@teste.com') {
      return HttpResponse.json(
        { detail: 'Muitas tentativas seguidas. Aguarde um minuto para tentar novamente.' },
        { status: 429 },
      )
    }

    return HttpResponse.json(
      {
        pedido_id: `demo-${Date.now().toString(36)}`,
        valor: '44,90',
        pix_copia_e_cola: MOCK_PIX_BR_CODE,
      },
      { status: 201 },
    )
  }),

  // Endpoint legado de validação de convite
  http.get('*/api/public/raio-x/validar', ({ request }) => {
    const url = new URL(request.url)
    const convite = url.searchParams.get('convite') || request.headers.get('x-convite')

    if (!convite || convite === 'INVALIDO' || convite === 'CODIGO_INVALIDO') {
      return HttpResponse.json({ detail: 'Convite inválido.' }, { status: 404 })
    }
    if (convite === 'EXPIRADO-SOMAP') {
      return HttpResponse.json({ detail: 'Este convite expirou.' }, { status: 403 })
    }
    if (convite === 'ESGOTADO-SOMAP') {
      return HttpResponse.json({ detail: 'Este convite atingiu o limite de análises disponíveis.' }, { status: 403 })
    }
    if (convite === 'DESATIVADO-SOMAP') {
      return HttpResponse.json({ detail: 'Este convite foi desativado.' }, { status: 403 })
    }

    return HttpResponse.json({
      valido: true,
      nome: 'Cliente Demonstrativo',
      expira_em: '2026-12-31T23:59:59Z',
      limite_analises: 15,
      analises_usadas: 0,
      analises_restantes: 15,
    })
  }),

  // Segmentos públicos
  http.get('*/api/public/raio-x/segmentos', () => {
    return HttpResponse.json([
      { codigo: 'academia', nome: 'Academia' },
      { codigo: 'odontologia', nome: 'Consultório odontológico' },
      { codigo: 'farmacia', nome: 'Farmácia / drogaria' },
      { codigo: 'lavanderia', nome: 'Lavanderia' },
      { codigo: 'mercado', nome: 'Mercado / minimercado' },
      { codigo: 'padaria', nome: 'Padaria e confeitaria' },
    ])
  }),

  // Geocodificação pública
  http.get('*/api/public/raio-x/geocode', ({ request }) => {
    const url = new URL(request.url)
    const q = url.searchParams.get('q') || ''
    return HttpResponse.json([
      {
        nome: `${q}, Curitiba - PR`,
        lat: -25.4284,
        lon: -49.2731,
      },
    ])
  }),
]
