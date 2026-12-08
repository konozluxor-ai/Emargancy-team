// أعلام اللغات — SVG صغيرة ومستقلة عن أي مكتبة خارجية.
// كل علم بيرسم بنفسه وبيرث الحجم من الكلاس اللي بيتحط عليه.

function Egypt() {
  return (
    <svg viewBox="0 0 60 40" className="w-full h-full block" aria-hidden="true" preserveAspectRatio="none">
      <rect width="60" height="13.34" fill="#CE1126" />
      <rect y="13.34" width="60" height="13.33" fill="#FFFFFF" />
      <rect y="26.67" width="60" height="13.33" fill="#1A1A1A" />
      {/* النسر الذهبي — مبسّط */}
      <path d="M30 15.2 l2.1 2.4 h2.4 l-1.7 1.9 .6 2.6 -3.4-1.7 -3.4 1.7 .6-2.6 -1.7-1.9 h2.4 z" fill="#C09300" />
    </svg>
  )
}

function UK() {
  const cid = 'uk-clip'
  return (
    <svg viewBox="0 0 60 40" className="w-full h-full block" aria-hidden="true" preserveAspectRatio="none">
      <clipPath id={cid}>
        <rect width="60" height="40" />
      </clipPath>
      <g clipPath={`url(#${cid})`}>
        <rect width="60" height="40" fill="#012169" />
        <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="9" />
        <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="13" />
        <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="7" />
      </g>
    </svg>
  )
}

function Germany() {
  return (
    <svg viewBox="0 0 60 40" className="w-full h-full block" aria-hidden="true" preserveAspectRatio="none">
      <rect width="60" height="13.34" fill="#1A1A1A" />
      <rect y="13.34" width="60" height="13.33" fill="#DD0000" />
      <rect y="26.67" width="60" height="13.33" fill="#FFCE00" />
    </svg>
  )
}

function Italy() {
  return (
    <svg viewBox="0 0 60 40" className="w-full h-full block" aria-hidden="true" preserveAspectRatio="none">
      <rect width="20" height="40" fill="#009246" />
      <rect x="20" width="20" height="40" fill="#FFFFFF" />
      <rect x="40" width="20" height="40" fill="#CE2B37" />
    </svg>
  )
}

function Korea() {
  return (
    <svg viewBox="0 0 60 40" className="w-full h-full block" aria-hidden="true" preserveAspectRatio="none">
      <rect width="60" height="40" fill="#FFFFFF" />
      {/* التايغوك */}
      <circle cx="30" cy="20" r="9.5" fill="#0047A0" />
      <path d="M30 10.5 a9.5 9.5 0 0 1 0 19 a4.75 4.75 0 0 0 0 -9.5 a4.75 4.75 0 0 1 0 -9.5 z" fill="#CD2E3A" />
      {/* الخطوط السوداء — مبسّطة */}
      <g fill="#1A1A1A">
        <rect x="10" y="8" width="7" height="1.6" transform="rotate(-38 13.5 8.8)" />
        <rect x="10" y="12" width="7" height="1.6" transform="rotate(-38 13.5 12.8)" />
        <rect x="43" y="26" width="7" height="1.6" transform="rotate(-38 46.5 26.8)" />
        <rect x="43" y="30" width="7" height="1.6" transform="rotate(-38 46.5 30.8)" />
      </g>
    </svg>
  )
}

function France() {
  return (
    <svg viewBox="0 0 60 40" className="w-full h-full block" aria-hidden="true" preserveAspectRatio="none">
      <rect width="20" height="40" fill="#0055A4" />
      <rect x="20" width="20" height="40" fill="#FFFFFF" />
      <rect x="40" width="20" height="40" fill="#EF4135" />
    </svg>
  )
}

const MAP = { ar: Egypt, en: UK, de: Germany, it: Italy, ko: Korea, fr: France }

export default function Flag({ code, className = '' }) {
  const Cmp = MAP[code] || UK
  return (
    <span
      className={`inline-block overflow-hidden rounded-[3px] ring-1 ring-black/30 shadow-sm align-middle ${className}`}
    >
      <Cmp />
    </span>
  )
}
