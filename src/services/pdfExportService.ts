import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export interface HtmlPdfExportOptions {
  filename?: string
  onProgress?: (step: string) => void
}

/**
 * Exporta elementos `.pdf-page` formatados em A4 (210x297mm) para um arquivo PDF.
 * Reseta escalas CSS de preview mobile no clone offscreen para garantir captura nítida em 200 DPI.
 */
export async function exportHtmlPagesToPdf(
  containerEl: HTMLElement,
  options: HtmlPdfExportOptions = {},
): Promise<void> {
  const filename = options.filename || `Relatorio-Raio-X-${Date.now().toString(36).toUpperCase()}.pdf`
  const onProgress = options.onProgress || (() => {})

  onProgress('Preparando páginas do relatório…')
  const pageElements = containerEl.querySelectorAll<HTMLElement>('.pdf-page')

  if (pageElements.length === 0) {
    throw new Error('Nenhuma página de relatório encontrada para exportação.')
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready
  }

  // Tailwind Preflight define `img { display: block }`, o que quebra a sonda
  // interna 1x1 de baseline do html2canvas (FontMetrics) no documento principal
  // e desloca textos para baixo, cortando linhas com overflow hidden.
  const metricsFixStyle = document.createElement('style')
  metricsFixStyle.setAttribute('data-html2canvas-metrics-fix', 'true')
  metricsFixStyle.textContent =
    'body > div > img[width="1"][height="1"], img[src^="data:image/gif;base64,R0lGODlhAQAB"] { display: inline !important; }'
  document.head.appendChild(metricsFixStyle)

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })

  const a4WidthMm = 210
  const a4HeightMm = 297

  try {
    for (let i = 0; i < pageElements.length; i++) {
      const page = pageElements[i]
      if (!page) continue

      onProgress(`Gerando página ${i + 1} de ${pageElements.length}…`)

      if (i > 0) {
        pdf.addPage()
      }

      const canvas = await html2canvas(page, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1024,
        scrollX: 0,
        scrollY: 0,
        onclone: (clonedDoc) => {
          // Remove qualquer transform de zoom do preview mobile no documento clonado
          clonedDoc.querySelectorAll<HTMLElement>('[data-pdf-scale-wrapper]').forEach((el) => {
            el.style.transform = 'none'
            el.style.width = 'auto'
            el.style.height = 'auto'
          })
        },
      })

      const imgData = canvas.toDataURL('image/jpeg', 0.94)
      pdf.addImage(imgData, 'JPEG', 0, 0, a4WidthMm, a4HeightMm, undefined, 'FAST')
    }
  } finally {
    metricsFixStyle.remove()
  }

  onProgress('Salvando arquivo PDF…')
  pdf.save(filename)
}
