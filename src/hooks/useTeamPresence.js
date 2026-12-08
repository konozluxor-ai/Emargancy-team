import { useEffect, useRef, useState } from 'react'
import { realtime } from '../lib/realtime'

// ── مين فاتح التطبيق دلوقتي ─────────────────────────────
// قناة حضور واحدة للفريق: كل عضو فاتح التطبيق بيسجّل نفسه، والبقية
// بيعرفوا مين متصل في اللحظة. الحضور لحظي — مش بيتخزن على السيرفر،
// وبينتهي أول ما الجهاز يقفل التطبيق (ده بالظبط اللي محتاجينه عشان
// نعرف مين لازم يوصله رسالة نصية).
const ROOM = 'team-online'

export function useTeamPresence(user, myName) {
  const [onlineList, setOnlineList] = useState([])
  const [ready, setReady] = useState(false)
  const nameRef = useRef(myName)
  nameRef.current = myName

  useEffect(() => {
    if (!user?.id) return undefined
    let room = null
    try {
      room = realtime.presence(ROOM, { name: nameRef.current || '', userId: user.id })
    } catch {
      return undefined
    }

    room.onSync((users) => {
      const ids = []
      for (const u of users || []) {
        const id = String(u?.id || u?.userId || '')
        if (id && !ids.includes(id)) ids.push(id)
      }
      setOnlineList(ids)
      // ready = القناة فتحت فعلًا. لو ما فتحتش، ما بنقولش إن الناس «مش متصلة»
      // — ما نعرفش، والسكوت أصدق من قايمة غلط.
      setReady(true)
    })

    return () => {
      try {
        room.leave()
      } catch {
        /* القناة اتقفلت خلاص */
      }
    }
  }, [user?.id])

  return { onlineIds: new Set(onlineList), onlineList, ready }
}

export default useTeamPresence
