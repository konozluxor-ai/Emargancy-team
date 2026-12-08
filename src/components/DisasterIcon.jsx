import {
  Flame,
  Bomb,
  Wind,
  FlaskConical,
  Building2,
  Waves,
  Activity,
  CloudLightning,
  Car,
  Zap,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react'

// أيقونة كل نوع كارثة — مستخدمة في الصفحة والتنبيه والخريطة.
const ICONS = {
  fire: Flame,
  explosion: Bomb,
  gas: Wind,
  chemical: FlaskConical,
  collapse: Building2,
  flood: Waves,
  quake: Activity,
  storm: CloudLightning,
  road: Car,
  power: Zap,
  security: ShieldAlert,
  other: AlertTriangle,
}

export function disasterIconOf(key) {
  return ICONS[key] || AlertTriangle
}

export default function DisasterIcon({ type, className = 'w-4 h-4', strokeWidth }) {
  const Icon = disasterIconOf(type)
  return <Icon className={className} strokeWidth={strokeWidth} />
}
