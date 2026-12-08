import { firebaseAuth } from './firebase'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export async function searchNearbyEmergencyServices({
  lat,
  lng,
  category = 'hospital',
  query = '',
  lang = 'ar',
}) {
  const user = firebaseAuth.currentUser
  if (!user) {
    throw new Error('يجب تسجيل الدخول أولًا لاستخدام البحث عن خدمات الطوارئ.')
  }

  const token = await user.getIdToken()
  const res = await fetch(`${API_BASE}/api/maps/nearby`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      lat,
      lng,
      category,
      query,
      lang,
    }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error || `تعذر البحث عن الخدمات القريبة (${res.status})`)
  }
  return data
}
