/**
 * MapView — Interactive Leaflet map with bundled CSS and default marker assets.
 * Uses OpenStreetMap tiles without external CDN dependencies for styles or icons.
 */
import { useEffect, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { deviceWords } from '../lib/_device-words.js'

export default function MapView({
  center = [30.0444, 31.2357],
  zoom = 13,
  markers = [],
  onMarkerClick,
  onMapClick,
  showUserLocation = false,
  className = '',
  style,
}) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersLayerRef = useRef(null)
  const [L, setL] = useState(null)

  // Load Leaflet dynamically
  useEffect(() => {
    let alive = true
    import('leaflet').then((mod) => {
      if (alive) setL(mod.default || mod)
    })
    return () => {
      alive = false
    }
  }, [])

  // Initialize map
  useEffect(() => {
    if (!L || !mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView(center, zoom)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      maxZoom: 19,
    }).addTo(map)

    delete L.Icon.Default.prototype._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: markerIcon2x,
      iconUrl: markerIcon,
      shadowUrl: markerShadow,
    })

    if (onMapClick) {
      map.on('click', (e) => {
        onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng })
      })
    }

    mapInstanceRef.current = map
    markersLayerRef.current = L.layerGroup().addTo(map)

    if (showUserLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userLatLng = [pos.coords.latitude, pos.coords.longitude]
          L.circleMarker(userLatLng, {
            radius: 8,
            fillColor: '#3B82F6',
            color: '#fff',
            weight: 2,
            fillOpacity: 1,
          })
            .addTo(map)
            .bindPopup(deviceWords().youAreHere)
        },
        () => {},
        { enableHighAccuracy: true },
      )
    }

    return () => {
      map.remove()
      mapInstanceRef.current = null
      markersLayerRef.current = null
    }
  }, [L]) // eslint-disable-line react-hooks/exhaustive-deps

  // Update center/zoom
  useEffect(() => {
    if (!mapInstanceRef.current) return
    mapInstanceRef.current.setView(center, zoom)
  }, [center[0], center[1], zoom]) // eslint-disable-line react-hooks/exhaustive-deps

  // Update markers
  useEffect(() => {
    if (!L || !markersLayerRef.current) return

    markersLayerRef.current.clearLayers()

    markers.forEach((m) => {
      if (m.lat == null || m.lng == null) return

      const marker = L.marker([m.lat, m.lng])

      if (m.popup || m.label) {
        marker.bindPopup(m.popup || m.label)
      }

      if (onMarkerClick) {
        marker.on('click', () => onMarkerClick(m))
      }

      markersLayerRef.current.addLayer(marker)
    })
  }, [L, markers, onMarkerClick])

  const containerClass = className
    ? `overflow-hidden ${className}`
    : 'w-full h-[300px] rounded-xl overflow-hidden'

  return <div ref={mapRef} className={containerClass} style={style} />
}
