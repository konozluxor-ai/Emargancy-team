import { useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { t } from '../i18n'

// صور التوثيق المرفقة باستدعاء: مصغّرات في الكارت، وضغطة بتفتح الصورة كاملة.
// أي صورة مش راضية تتحمّل بتتشال من العرض بدل ما تظهر مكسورة.
export default function AlertPhotos({ photos = [], compact = false }) {
  const [openAt, setOpenAt] = useState(-1)
  const [broken, setBroken] = useState([])

  const list = (Array.isArray(photos) ? photos : []).filter(
    (url, i) => url && !broken.includes(i),
  )
  if (!list.length) return null

  const markBroken = (url) =>
    setBroken((prev) => (prev.includes(photos.indexOf(url)) ? prev : [...prev, photos.indexOf(url)]))

  return (
    <>
      <div className="mt-3">
        <p className="text-[10px] font-semibold text-gray-400 mb-1.5">
          {t('صور الحدث')} · {list.length}
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {list.map((url, i) => (
            <button
              key={`${url}-${i}`}
              type="button"
              onClick={() => setOpenAt(i)}
              aria-label={t('عرض الصور')}
              className={`shrink-0 rounded-xl overflow-hidden border border-white/15 bg-black/40 ${
                compact ? 'w-16 h-16' : 'w-24 h-20'
              }`}
            >
              <img
                src={url}
                alt={t('الصور ({n})', { n: i + 1 })}
                loading="lazy"
                className="w-full h-full object-cover"
                onError={() => markBroken(url)}
              />
            </button>
          ))}
        </div>
      </div>

      {openAt >= 0 &&
        list[openAt] &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] bg-black/90 flex flex-col items-center justify-center p-4"
            style={{ height: 'var(--visual-height, 100dvh)' }}
            onClick={() => setOpenAt(-1)}
          >
            <button
              type="button"
              onClick={() => setOpenAt(-1)}
              aria-label={t('إغلاق')}
              className="absolute top-[calc(env(safe-area-inset-top,0px)+1rem)] end-4 w-11 h-11 rounded-full bg-white/10 border border-white/20 grid place-items-center text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={list[openAt]}
              alt={t('صور الحدث')}
              className="max-h-[80vh] max-w-full object-contain rounded-2xl"
              onError={() => {
                markBroken(list[openAt])
                setOpenAt(-1)
              }}
            />
            {list.length > 1 && (
              <div className="flex gap-2 mt-4">
                {list.map((url, i) => (
                  <button
                    key={`dot-${url}-${i}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setOpenAt(i)
                    }}
                    aria-label={t('الصور ({n})', { n: i + 1 })}
                    className={`w-12 h-12 rounded-lg overflow-hidden border ${
                      i === openAt ? 'border-white' : 'border-white/25 opacity-60'
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            <p className="mt-3 text-[11px] text-gray-400">
              {t('الصور ({n})', { n: openAt + 1 })} / {list.length}
            </p>
          </div>,
          document.getElementById('app-shell') || document.body,
        )}
    </>
  )
}
