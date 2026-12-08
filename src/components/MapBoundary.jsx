import { Component } from 'react'
import { MapPinOff, RefreshCw } from 'lucide-react'

// The map library can throw while it is mounting or tearing down (a fast tab
// switch does it). Without a boundary that exception takes the whole screen
// down; here it stops at the map and offers a retry.
export default class MapBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    /* swallowed on purpose: the retry button re-mounts the map */
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="h-full w-full grid place-items-center bg-black/40 px-6">
          <div className="text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/10 grid place-items-center">
              <MapPinOff className="w-6 h-6 text-gray-400" />
            </div>
            <p className="mt-3 text-sm text-gray-200">الخريطة مفتحتش</p>
            <p className="mt-1 text-[11px] text-gray-500 leading-relaxed">
              حصل خطأ في تحميل الخريطة — بيانات الفريق ومواقعه تحت في القائمة.
            </p>
            <button
              onClick={() => {
                if (this.props.onRetry) this.props.onRetry()
              }}
              className="mt-3 h-10 px-4 rounded-xl bg-white/[0.08] border border-white/10 text-gray-200 text-xs font-semibold inline-flex items-center gap-2 active:scale-95 transition"
            >
              <RefreshCw className="w-4 h-4" />
              إعادة المحاولة
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
