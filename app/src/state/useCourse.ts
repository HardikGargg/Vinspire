import { useMemo } from 'react'
import { sessions, type Session } from '../data/course'
import { useNow } from '../lib/useNow'
import { statusOf, useSession, type SessionStatus } from './session'

export type DecoratedSession = Session & {
  status: SessionStatus
  deliverableSubmitted: boolean
}

export function useCourse() {
  const { state } = useSession()
  const now = useNow(1000)

  return useMemo(() => {
    const decorated: DecoratedSession[] = sessions.map((session) => ({
      ...session,
      status: statusOf(session, state.completedSessionIds, now),
      deliverableSubmitted: session.deliverable
        ? state.submittedDeliverableIds.includes(session.deliverable.id)
        : false,
    }))

    const live = decorated.find((s) => s.status === 'live')
    const next = decorated.find((s) => s.status === 'upcoming')
    const focus = live ?? next ?? decorated[decorated.length - 1]

    return {
      now,
      sessions: decorated,
      live,
      next,
      /** The session the learner should be looking at right now. */
      focus,
      completedCount: state.completedSessionIds.length,
      position: focus.index,
      openDeliverables: decorated.filter(
        (s) => s.deliverable && !s.deliverableSubmitted && s.deliverable.dueAt.getTime() > now,
      ),
    }
  }, [now, state.completedSessionIds, state.submittedDeliverableIds])
}
