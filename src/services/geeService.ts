export interface NdviPeriodStats {
  ndvi_max: number
  ndvi_mean: number
  ndvi_min: number
  satellite: string
}

export interface NdviTileInfo {
  satellite: string
  tile_url: string
}

export interface NdviResponse {
  ndvi: Record<string, NdviPeriodStats>
  ndvi_tiles: Record<string, NdviTileInfo>
  project_info: {
    project_id: string
    status: string
  }
}

export interface PrecipitationPeriodStats {
  precipitation_daily_mean: number
  precipitation_sum: number
  source: string
}

export interface TemperaturePeriodStats {
  temperature_max_celsius: number
  temperature_mean_celsius: number
  temperature_min_celsius: number
  source: string
}

export interface ClimateResponse {
  precipitation: Record<string, PrecipitationPeriodStats>
  temperature: Record<string, TemperaturePeriodStats>
  processing_time_seconds: number
  project_info: {
    project_id: string
    status: string
  }
}

export interface SentinelRgbTileInfo {
  satellite: string
  tile_url: string
}

export interface SentinelRgbResponse {
  rgb_tiles?: Record<string, SentinelRgbTileInfo>
  tiles?: Record<string, SentinelRgbTileInfo>
  ndvi_tiles?: Record<string, SentinelRgbTileInfo>
  project_info?: {
    project_id: string
    status: string
  }
}

export interface MapBiomasClass {
  class_id: number
  class_name: string
  group: string
  color: string
  area_ha: number
  percentage: number
}

export interface MapBiomasYearData {
  year: number
  total_area_ha: number
  classes: MapBiomasClass[]
  mapbiomas_tile?: string
}

export interface MapBiomasCoverageResponse {
  status: string
  processing_time_seconds: number
  data: Record<string, MapBiomasYearData>
  project_info?: {
    mapbiomas_asset?: string
    project_id?: string
    status?: string
  }
}

export class GeeApiError extends Error {
  constructor(public status: number, public data: any) {
    super(`Earth Engine API Error ${status}`)
  }
}

export const DEFAULT_CORE_API_BASE_URL = 'https://core.somaping.online'

export function getCoreApiBaseUrl(): string {
  const rawBaseUrl = import.meta.env.VITE_CORE_API_BASE_URL || DEFAULT_CORE_API_BASE_URL
  return rawBaseUrl.replace(/\/+$/, '')
}

export function resolveGeeTileUrl(tileUrl: string | null | undefined): string | null {
  if (!tileUrl) return null
  if (/^https?:\/\//i.test(tileUrl)) return tileUrl
  const normalizedPath = tileUrl.startsWith('/') ? tileUrl : `/${tileUrl}`
  return `${getCoreApiBaseUrl()}${normalizedPath}`
}

async function geeFetch<T>(path: string, body: any): Promise<T> {
  const baseUrl = getCoreApiBaseUrl()
  const apiKey = import.meta.env.VITE_CORE_API_KEY || import.meta.env.VITE_GEE_API_KEY || 'dev-key-1'

  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const errorData = await res.json().catch(() => null)
    console.error('GEE API Fetch Error:', { status: res.status, data: errorData, path })
    throw new GeeApiError(res.status, errorData)
  }

  return res.json()
}

export const geeService = {
  async getNdviComposite(roi: { type: 'Polygon'; coordinates: number[][][] }, datePeriods: [string, string][]): Promise<NdviResponse> {
    return geeFetch<NdviResponse>('/ndvi_composite', {
      roi,
      date_periods: datePeriods,
    })
  },

  async getClimateStats(point: { type: 'Point'; coordinates: [number, number] }, datePeriods: [string, string][]): Promise<ClimateResponse> {
    return geeFetch<ClimateResponse>('/climate_stats', {
      point,
      date_periods: datePeriods,
    })
  },

  async getSentinelRgb(roi: { type: 'Polygon'; coordinates: number[][][] }, datePeriods: [string, string][]): Promise<SentinelRgbResponse> {
    return geeFetch<SentinelRgbResponse>('/sentinel_rgb', {
      roi,
      date_periods: datePeriods,
    })
  },

  async getMapBiomasCoverage(
    roi: { type: 'Polygon'; coordinates: number[][][] },
    years: number[] = [2020, 2023],
    includeTiles: boolean = true
  ): Promise<MapBiomasCoverageResponse> {
    return geeFetch<MapBiomasCoverageResponse>('/mapbiomas_coverage', {
      roi,
      years,
      include_tiles: includeTiles,
    })
  },
}
