import { useEffect, useRef, useState } from 'react'
import { LngLatBounds, Map as LibreMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { CoachCard } from '../../../shared/contracts'
import './coach-map.css'

setWorkerUrl(workerUrl)

export function CoachMap({ coaches }: { coaches: CoachCard[] }) {
  const container = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<LibreMap | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!container.current) return
    let instance: LibreMap
    try {
      instance = new LibreMap({
        container: container.current,
        center: [-51, -15],
        zoom: 3,
        maxZoom: 10,
        cooperativeGestures: true,
        renderWorldCopies: false,
        style: {
          version: 8,
          sources: {
            base: {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '<a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
            },
          },
          layers: [{ id: 'base', type: 'raster', source: 'base' }],
        },
      })
    } catch {
      setFailed(true)
      return
    }
    instance.on('error', () => setFailed(true))
    instance.addControl(new NavigationControl({ showCompass: false }))
    setMap(instance)
    return () => instance.remove()
  }, [])

  useEffect(() => {
    if (!map) return
    const bounds = new LngLatBounds()
    const markers = coaches.flatMap((coach) => {
      if (!coach.mapLocation) return []
      const point: [number, number] = [coach.mapLocation.lon, coach.mapLocation.lat]
      bounds.extend(point)
      const marker = document.createElement('button')
      marker.type = 'button'
      marker.className = 'coach-map-marker'
      marker.textContent = coach.name.trim().slice(0, 1).toUpperCase()
      marker.setAttribute('aria-label', 'Ver ficha de ' + coach.name)
      marker.onclick = () => document.getElementById('coach-' + coach.userId)?.focus()
      return [new Marker({ element: marker }).setLngLat(point).addTo(map)]
    })
    if (markers.length) map.fitBounds(bounds, { padding: 48, maxZoom: 8, duration: 0 })
    return () => markers.forEach((marker) => marker.remove())
  }, [coaches, map])

  return (
    <>
      {failed && <p role="status">O mapa base esta indisponivel. Consulte os mesmos treinadores na lista abaixo.</p>}
      <div ref={container} className="coach-map-canvas" aria-label="Mapa de regioes aproximadas" />
    </>
  )
}
