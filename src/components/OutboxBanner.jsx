import { useEffect, useState } from 'react'
import { CloudOff, RefreshCw, Trash2, AlertTriangle, Loader2 } from 'lucide-react'
import { outbox } from '../lib/outbox'
import { useOutboxStatus } from '../lib/useOffline'
import { t } from '../i18n'

// Anything this phone could not save yet is listed here — a call-out queued on
// no signal must never look like it was sent.
export default function OutboxBanner() {
  const { pending, failed, syncing } = useOutboxStatus()
  const [rows, setRows] = useState([])
  const [busy, setBusy] = useState('')

  useEffect(() => {
    setRows(outbox.failed())
  }, [failed, pending])

  const hasPending = pending > 0
  const hasFailed = rows.length > 0 || failed > 0
  if (!hasPending && !hasFailed) return null

  async function syncNow() {
    setBusy('flush')
    try {
      await outbox.flush()
    } catch {
      /* stays queued; the banner keeps showing the count */
    } finally {
      setBusy('')
      setRows(outbox.failed())
    }
  }

  function retryAll() {
    outbox.retryFailed()
    setRows(outbox.failed())
  }

  function discard(id) {
    outbox.discardFailed(id)
    setRows(outbox.failed())
  }

  return (
    <div className="mt-4 flex flex-col gap-2">
      {hasPending && (
        <div className="rounded-2xl bg-amber-400/10 border border-amber-300/30 px-4 py-3 flex items-start gap-3">
          <CloudOff className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-amber-200">
              {t('{n} عندك لسه ما اتبعتش للسيرفر', { n: pending })}
            </p>
            <p className="text-[11px] text-amber-200/70 mt-1 leading-relaxed">
              {syncing
                ? t('بيتبعتوا دلوقتي…')
                : t('محفوظة على جهازك — هتتبعت لوحدها أول ما الشبكة ترجع.')}
            </p>
          </div>
          <button
            onClick={syncNow}
            disabled={busy === 'flush' || syncing}
            className="shrink-0 h-9 px-3 rounded-xl bg-amber-400 text-black text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-60"
          >
            {busy === 'flush' || syncing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            {t('مزامنة الآن')}
          </button>
        </div>
      )}

      {hasFailed && (
        <div className="rounded-2xl bg-primary/10 border border-primary/30 px-4 py-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-primary">
                {failed || rows.length} {t('عملية رفضها السيرفر')}
              </p>
              <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                {t('مش هتتبعت لوحدها — راجع السبب وجرّب تاني أو شيلها.')}
              </p>
            </div>
            <button
              onClick={retryAll}
              className="shrink-0 h-8 px-2.5 rounded-lg bg-white/[0.08] border border-white/10 text-gray-200 text-[10px] font-bold flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> {t('الكل')}
            </button>
          </div>

          <div className="mt-2 flex flex-col gap-1.5">
            {rows.map((r) => (
              <div
                key={r.id}
                className="rounded-xl bg-black/30 px-3 py-2 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-gray-200 truncate">
                    {r.data?.text || r.data?.name || r.data?.title || r.collection}
                  </p>
                  <p className="text-[10px] text-primary/80 leading-relaxed">{r.say || r.reason}</p>
                </div>
                <div className="shrink-0 flex items-center gap-1">
                  <button
                    onClick={retryAll}
                    className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 grid place-items-center text-gray-300"
                    aria-label={t('إعادة المحاولة')}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => discard(r.id)}
                    className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 grid place-items-center text-gray-400"
                    aria-label={t('حذف من الطابور')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {rows.length === 0 && (
              <p className="text-[10px] text-gray-500">{t('اضغط «إعادة المحاولة» لمراجعة العناصر المرفوضة.')}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
