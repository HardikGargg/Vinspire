import { createContext, useContext, useMemo, useReducer } from 'react'
import type { Dispatch, ReactNode } from 'react'
import {
  batchCodes,
  cohorts,
  prerequisites,
  selfPacedVideos,
  sessions,
  type Cohort,
  type Session,
} from '../data/course'

export type SessionStatus = 'complete' | 'live' | 'missed' | 'next' | 'upcoming'

export type Profile = {
  name: string
  email: string
  initials: string
  goal?: string
  background?: string
  ambition?: string
  bio?: string
  links?: string
}

type State = {
  signedIn: boolean
  onboarded: boolean
  enrolled: boolean
  batchCode?: string
  cohortId?: string
  profile: Profile
  completedSessionIds: string[]
  watchedVideoIds: string[]
  submittedDeliverableIds: string[]
  prerequisiteDoneIds: string[]
}

type Action =
  | { type: 'sign-in'; batchCode: string; cohortId: string; name: string; email: string }
  | { type: 'set-onboarding'; patch: Partial<Pick<Profile, 'goal' | 'background' | 'ambition'>> }
  | { type: 'finish-onboarding' }
  | { type: 'enroll' }
  | { type: 'update-profile'; patch: Partial<Profile> }
  | { type: 'toggle-video'; id: string }
  | { type: 'submit-deliverable'; id: string }
  | { type: 'toggle-prerequisite'; id: string }
  | { type: 'complete-session'; id: string }
  | { type: 'sign-out' }

const emptyProfile: Profile = { name: '', email: '', initials: '' }

const initialState: State = {
  signedIn: false,
  onboarded: false,
  enrolled: false,
  profile: emptyProfile,
  completedSessionIds: ['s01', 's02', 's03', 's04', 's05'],
  watchedVideoIds: selfPacedVideos.filter((v) => v.watched).map((v) => v.id),
  submittedDeliverableIds: sessions
    .filter((s) => s.deliverable?.submitted)
    .map((s) => s.deliverable!.id),
  prerequisiteDoneIds: prerequisites.filter((p) => p.done).map((p) => p.id),
}

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id]

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'sign-in':
      return {
        ...state,
        signedIn: true,
        batchCode: action.batchCode,
        cohortId: action.cohortId,
        profile: {
          ...state.profile,
          name: action.name,
          email: action.email,
          initials: initialsFrom(action.name),
        },
      }
    case 'set-onboarding':
      return { ...state, profile: { ...state.profile, ...action.patch } }
    case 'finish-onboarding':
      return { ...state, onboarded: true }
    case 'enroll':
      return { ...state, enrolled: true }
    case 'update-profile':
      return { ...state, profile: { ...state.profile, ...action.patch } }
    case 'toggle-video':
      return { ...state, watchedVideoIds: toggle(state.watchedVideoIds, action.id) }
    case 'submit-deliverable':
      return state.submittedDeliverableIds.includes(action.id)
        ? state
        : { ...state, submittedDeliverableIds: [...state.submittedDeliverableIds, action.id] }
    case 'toggle-prerequisite':
      return { ...state, prerequisiteDoneIds: toggle(state.prerequisiteDoneIds, action.id) }
    case 'complete-session':
      return state.completedSessionIds.includes(action.id)
        ? state
        : { ...state, completedSessionIds: [...state.completedSessionIds, action.id] }
    case 'sign-out':
      return initialState
    default:
      return state
  }
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '—'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Each profile field is worth a fixed share of the completion meter. */
const PROFILE_WEIGHTS: { key: keyof Profile; label: string; weight: number }[] = [
  { key: 'name', label: 'Name', weight: 15 },
  { key: 'email', label: 'Institution email', weight: 10 },
  { key: 'goal', label: 'What you are aiming at', weight: 20 },
  { key: 'background', label: 'Where you are starting from', weight: 15 },
  { key: 'ambition', label: 'What you want to build', weight: 10 },
  { key: 'bio', label: 'A line about you', weight: 20 },
  { key: 'links', label: 'Portfolio or repo link', weight: 10 },
]

export function profileBreakdown(profile: Profile) {
  return PROFILE_WEIGHTS.map((field) => ({
    ...field,
    filled: Boolean(profile[field.key]),
  }))
}

export function profileCompletion(profile: Profile): number {
  return profileBreakdown(profile)
    .filter((f) => f.filled)
    .reduce((sum, f) => sum + f.weight, 0)
}

export function resolveBatchCode(raw: string) {
  const code = raw.trim().toUpperCase()
  const match = batchCodes[code]
  if (!match) return null
  return { code, cohort: cohorts[match.cohortId] }
}

export function statusOf(session: Session, completed: string[], now: number): SessionStatus {
  const start = session.startsAt.getTime()
  const end = start + session.durationMin * 60 * 1000
  if (now >= start && now <= end) return 'live'
  if (completed.includes(session.id)) return 'complete'
  if (end < now) return 'missed'
  return 'upcoming'
}

type SessionContextValue = {
  state: State
  dispatch: Dispatch<Action>
  cohort: Cohort | undefined
  completion: number
}

const SessionContext = createContext<SessionContextValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const value = useMemo<SessionContextValue>(
    () => ({
      state,
      dispatch,
      cohort: state.cohortId ? cohorts[state.cohortId] : undefined,
      completion: profileCompletion(state.profile),
    }),
    [state],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>')
  return ctx
}
