/**
 * Utilitário para capturar o canvas ativo do OpenLayers (mapa + isócronas + concorrentes)
 * e gerar croqui vetorial SVG de fallback a partir dos GeoJSONs da análise.
 */

export interface SvgCroquiPolygon {
  minutos: number
  path: string
  fill: string
  stroke: string
}

export interface SvgCroquiPoint {
  x: number
  y: number
}

export interface RaioXSvgCroqui {
  width: number
  height: number
  polygons: SvgCroquiPolygon[]
  competitors: SvgCroquiPoint[]
  center: SvgCroquiPoint | null
}

/**
 * Tenta capturar uma imagem PNG dos canvases do OpenLayers visíveis na tela.
 * Retorna null se não houver mapa montado ou se algum tile bloquear exportação por CORS.
 */
export function captureOpenLayersMapDataUrl(targetWidth = 960, targetHeight = 460): string | null {
  try {
    const viewport =
      document.querySelector<HTMLElement>('#public-ol-map-target .ol-viewport') ||
      document.querySelector<HTMLElement>('.ol-viewport')

    if (!viewport) return null

    const canvases = Array.from(viewport.querySelectorAll<HTMLCanvasElement>('canvas')).filter(
      (c) => c.width > 0 && c.height > 0,
    )
    if (canvases.length === 0) return null

    const rect = viewport.getBoundingClientRect()
    const vpWidth = Math.max(1, Math.round(rect.width))
    const vpHeight = Math.max(1, Math.round(rect.height))

    // Compõe todas as camadas do OpenLayers no tamanho do viewport
    const composed = document.createElement('canvas')
    composed.width = vpWidth
    composed.height = vpHeight
    const ctx = composed.getContext('2d')
    if (!ctx) return null

    ctx.fillStyle = '#f3f4f6'
    ctx.fillRect(0, 0, vpWidth, vpHeight)

    for (const layerCanvas of canvases) {
      const opacity = layerCanvas.parentElement?.style.opacity
      ctx.globalAlpha = opacity === '' || opacity === undefined ? 1 : Number(opacity)

      const transform = layerCanvas.style.transform
      const match = transform.match(/^matrix\(([^)]+)\)$/)
      ctx.save()
      if (match && match[1]) {
        const matrix = match[1].split(',').map(Number)
        if (matrix.length === 6 && matrix.every((n) => Number.isFinite(n))) {
          ctx.setTransform(
            matrix[0]!,
            matrix[1]!,
            matrix[2]!,
            matrix[3]!,
            matrix[4]!,
            matrix[5]!,
          )
        }
      }
      ctx.drawImage(layerCanvas, 0, 0)
      ctx.restore()
    }
    ctx.globalAlpha = 1

    // Recorta proporcionalmente centralizado (cover) para o quadro panorâmico do PDF
    const out = document.createElement('canvas')
    out.width = targetWidth
    out.height = targetHeight
    const outCtx = out.getContext('2d')
    if (!outCtx) return null

    const srcAspect = vpWidth / vpHeight
    const dstAspect = targetWidth / targetHeight
    let sx = 0
    let sy = 0
    let sw = vpWidth
    let sh = vpHeight

    if (srcAspect > dstAspect) {
      sw = vpHeight * dstAspect
      sx = (vpWidth - sw) / 2
    } else {
      sh = vpWidth / dstAspect
      sy = (vpHeight - sh) / 2
    }

    outCtx.fillStyle = '#ffffff'
    outCtx.fillRect(0, 0, targetWidth, targetHeight)
    outCtx.drawImage(composed, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight)

    return out.toDataURL('image/jpeg', 0.92)
  } catch {
    // Tainted canvas (basemap sem CORS) ou erro inesperado -> aciona fallback SVG
    return null
  }
}

function getIsoStyle(minutos: number): { fill: string; stroke: string } {
  if (minutos === 5) return { fill: 'rgba(11, 92, 126, 0.30)', stroke: '#0b5c7e' }
  if (minutos === 10) return { fill: 'rgba(63, 143, 179, 0.22)', stroke: '#3f8fb3' }
  return { fill: 'rgba(156, 201, 221, 0.22)', stroke: '#7fb6cf' }
}

function extractRings(geometry: any): number[][][] {
  if (!geometry) return []
  if (geometry.type === 'Polygon' && Array.isArray(geometry.coordinates)) {
    return geometry.coordinates
  }
  if (geometry.type === 'MultiPolygon' && Array.isArray(geometry.coordinates)) {
    const rings: number[][][] = []
    for (const poly of geometry.coordinates) {
      if (Array.isArray(poly)) {
        for (const ring of poly) {
          rings.push(ring)
        }
      }
    }
    return rings
  }
  return []
}

/**
 * Gera um croqui vetorial SVG das áreas de alcance (5/10/15 min), concorrentes e ponto central.
 * Usado como fallback confiável caso o canvas do mapa não possa ser capturado.
 */
export function buildRaioXSvgCroqui(
  isocronas: any,
  concorrentes: any,
  selectedPoint: [number, number] | null,
  width = 680,
  height = 300,
): RaioXSvgCroqui | null {
  const allCoords: [number, number][] = []

  const isoFeatures: any[] = Array.isArray(isocronas?.features) ? isocronas.features : []
  for (const feat of isoFeatures) {
    for (const ring of extractRings(feat.geometry)) {
      for (const coord of ring) {
        if (Array.isArray(coord) && coord.length >= 2) {
          allCoords.push([Number(coord[0]), Number(coord[1])])
        }
      }
    }
  }

  const concFeatures: any[] = Array.isArray(concorrentes?.features) ? concorrentes.features : []
  for (const feat of concFeatures) {
    const coord = feat?.geometry?.coordinates
    if (Array.isArray(coord) && coord.length >= 2) {
      allCoords.push([Number(coord[0]), Number(coord[1])])
    }
  }

  if (selectedPoint) {
    allCoords.push(selectedPoint)
  }

  if (allCoords.length === 0) return null

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  for (const [lon, lat] of allCoords) {
    if (lon < minX) minX = lon
    if (lon > maxX) maxX = lon
    if (lat < minY) minY = lat
    if (lat > maxY) maxY = lat
  }

  const padding = 24
  const spanX = Math.max(0.001, maxX - minX)
  const spanY = Math.max(0.001, maxY - minY)

  // Corrige distorção de longitude na latitude média de Curitiba (~-25.4°)
  const midLatRad = (((minY + maxY) / 2) * Math.PI) / 180
  const cosLat = Math.max(0.2, Math.cos(midLatRad))
  const effectiveSpanX = spanX * cosLat

  const availW = width - padding * 2
  const availH = height - padding * 2
  const scale = Math.min(availW / effectiveSpanX, availH / spanY)

  const drawnW = effectiveSpanX * scale
  const drawnH = spanY * scale
  const offsetX = (width - drawnW) / 2
  const offsetY = (height - drawnH) / 2

  const project = ([lon, lat]: [number, number]): SvgCroquiPoint => ({
    x: Number((offsetX + (lon - minX) * cosLat * scale).toFixed(1)),
    y: Number((offsetY + (maxY - lat) * scale).toFixed(1)),
  })

  // Ordena maior faixa primeiro (15 -> 10 -> 5 min) para empilhamento visual correto
  const sortedIso = [...isoFeatures].sort(
    (a, b) => Number(b?.properties?.minutos ?? 15) - Number(a?.properties?.minutos ?? 15),
  )

  const polygons: SvgCroquiPolygon[] = []
  for (const feat of sortedIso) {
    const minutos = Number(feat?.properties?.minutos ?? 10)
    const style = getIsoStyle(minutos)
    const rings = extractRings(feat.geometry)
    const pathParts: string[] = []
    for (const ring of rings) {
      if (ring.length < 3) continue
      const pts = ring.map((c) => project([Number(c[0]), Number(c[1])]))
      const first = pts[0]!
      const rest = pts.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ')
      pathParts.push(`M ${first.x} ${first.y} ${rest} Z`)
    }
    if (pathParts.length > 0) {
      polygons.push({
        minutos,
        path: pathParts.join(' '),
        fill: style.fill,
        stroke: style.stroke,
      })
    }
  }

  const competitors: SvgCroquiPoint[] = []
  for (const feat of concFeatures) {
    const coord = feat?.geometry?.coordinates
    if (Array.isArray(coord) && coord.length >= 2) {
      competitors.push(project([Number(coord[0]), Number(coord[1])]))
    }
  }

  const center = selectedPoint ? project(selectedPoint) : null

  return {
    width,
    height,
    polygons,
    competitors,
    center,
  }
}
