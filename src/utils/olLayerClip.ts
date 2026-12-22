import type TileLayer from 'ol/layer/Tile'
import type VectorSource from 'ol/source/Vector'
import type RenderEvent from 'ol/render/Event'
import type { EventsKey } from 'ol/events'
import type Polygon from 'ol/geom/Polygon'
import MultiPolygon from 'ol/geom/MultiPolygon'
import { isEmpty } from 'ol/extent'
import { unByKey } from 'ol/Observable'
import { getVectorContext } from 'ol/render'
import { Fill, Style } from 'ol/style'

const CLIP_MASK_STYLE = new Style({
  fill: new Fill({
    color: 'rgba(0, 0, 0, 1)',
  }),
})

/**
 * Aplica recorte visual (clip(roi)) client-side no canvas de uma TileLayer OpenLayers
 * usando os polígonos presentes na VectorSource da ROI.
 *
 * IMPORTANTE: A TileLayer deve ser criada com um `className` exclusivo (diferente do
 * padrão `'ol-layer'`) para que o OpenLayers a renderize em um canvas isolado e o
 * `destination-in` não recorte o mapa base nem outras camadas.
 */
export function attachRoiClip(tileLayer: TileLayer, roiSource: VectorSource): () => void {
  const syncExtent = () => {
    const features = roiSource.getFeatures()
    if (features.length === 0) {
      tileLayer.setExtent(undefined)
    } else {
      const extent = roiSource.getExtent()
      tileLayer.setExtent(extent && !isEmpty(extent) ? extent : undefined)
    }
    tileLayer.changed()
  }

  const onPostRender = (event: RenderEvent) => {
    const ctx = event.context
    if (!(ctx instanceof CanvasRenderingContext2D)) return

    const features = roiSource.getFeatures()
    if (features.length === 0) {
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      ctx.restore()
      return
    }

    const vectorContext = getVectorContext(event)

    ctx.save()
    try {
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'destination-in'

      if (features.length === 1) {
        const feature = features[0]
        if (feature) {
          vectorContext.drawFeature(feature, CLIP_MASK_STYLE)
        }
      } else {
        const polygonCoords: number[][][][] = []
        for (const feature of features) {
          const geom = feature.getGeometry()
          if (!geom) continue
          const geomType = geom.getType()
          if (geomType === 'Polygon') {
            polygonCoords.push((geom as Polygon).getCoordinates())
          } else if (geomType === 'MultiPolygon') {
            polygonCoords.push(...(geom as MultiPolygon).getCoordinates())
          }
        }
        if (polygonCoords.length > 0) {
          vectorContext.setStyle(CLIP_MASK_STYLE)
          vectorContext.drawGeometry(new MultiPolygon(polygonCoords))
        }
      }
    } finally {
      ctx.restore()
    }
  }

  const keys: EventsKey[] = [
    tileLayer.on('postrender', onPostRender),
    roiSource.on('addfeature', syncExtent),
    roiSource.on('removefeature', syncExtent),
    roiSource.on('changefeature', syncExtent),
    roiSource.on('clear', syncExtent),
  ]

  syncExtent()

  return () => {
    unByKey(keys)
    tileLayer.setExtent(undefined)
  }
}
