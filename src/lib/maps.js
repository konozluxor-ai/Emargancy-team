const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org'

export const maps = {
  getCurrentLocation(options = {}) {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        reject(new Error('Geolocation is not supported'))
        return
      }
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          }),
        (err) => reject(new Error(`Location error: ${err.message}`)),
        {
          enableHighAccuracy: options.highAccuracy !== false,
          timeout: options.timeout || 10000,
          maximumAge: 0,
        },
      )
    })
  },

  async geocode(query) {
    const url = `${NOMINATIM_BASE}/search?format=json&q=${encodeURIComponent(query)}&limit=1`
    const res = await fetch(url)
    if (!res.ok) throw new Error('Geocoding failed')
    const data = await res.json()
    if (!Array.isArray(data) || data.length === 0) return null
    return {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
      displayName: data[0].display_name,
    }
  },

  async reverseGeocode(lat, lng) {
    const url = `${NOMINATIM_BASE}/reverse?format=json&lat=${lat}&lon=${lng}`
    const res = await fetch(url)
    if (!res.ok) throw new Error('Reverse geocoding failed')
    const data = await res.json()
    return {
      address: data.display_name || '',
      details: data.address || {},
    }
  },

  distance(lat1, lng1, lat2, lng2) {
    const R = 6371000
    const toRad = (deg) => (deg * Math.PI) / 180
    const dLat = toRad(lat2 - lat1)
    const dLng = toRad(lng2 - lng1)
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  },

  watchLocation(callback, options = {}) {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return { stop: () => {} }
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) =>
        callback({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      () => {},
      {
        enableHighAccuracy: options.highAccuracy !== false,
        maximumAge: 5000,
      },
    )
    return { stop: () => navigator.geolocation.clearWatch(watchId) }
  },
}
