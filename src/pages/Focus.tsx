import { useEffect, useState, useCallback, useRef } from 'react'
import { Play, Square } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { formatShortDate } from '../lib/utils'
import type { FocusSession } from '../types/database'

export default function Focus() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<FocusSession[]>([])
  const [duration, setDuration] = useState(25)
  const [running, setRunning] = useState(false)
  const [remaining, setRemaining] = useState(0)
  const [phoneOk, setPhoneOk] = useState<boolean | null>(null)
  const [familyPhoneFree, setFamilyPhoneFree] = useState<boolean | null>(null)
  const timerRef = useRef<number | null>(null)

  const load = useCallback(async () => {
    if (!user) return
    const { data } = await supabase
      .from('focus_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('started_at', { ascending: false })
      .limit(20)
    setSessions(data || [])
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!running) return
    timerRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false)
          if (timerRef.current) clearInterval(timerRef.current)
          // Auto-save session
          if (user) {
            supabase
              .from('focus_sessions')
              .insert({
                user_id: user.id,
                duration_minutes: duration,
                completed: true,
              })
              .then(() => load())
          }
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [running, duration, user, load])

  const start = () => {
    setRemaining(duration * 60)
    setRunning(true)
  }

  const stop = async () => {
    setRunning(false)
    if (timerRef.current) clearInterval(timerRef.current)
    const elapsed = duration * 60 - remaining
    if (user && elapsed > 60) {
      await supabase.from('focus_sessions').insert({
        user_id: user.id,
        duration_minutes: Math.round(elapsed / 60),
        completed: false,
      })
      load()
    }
  }

  const mm = Math.floor(remaining / 60)
  const ss = remaining % 60

  const totalWeek = sessions
    .filter((s) => {
      const d = new Date(s.started_at)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return d >= weekAgo
    })
    .reduce((sum, s) => sum + s.duration_minutes, 0)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Focus</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          {totalWeek} focused minutes this week
        </p>
      </header>

      <section className="card text-center">
        <div className="text-5xl font-semibold tabular-nums tracking-tight py-6">
          {running
            ? `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
            : `${duration}:00`}
        </div>
        {!running ? (
          <div className="flex items-center justify-center gap-3 mb-4">
            {[15, 25, 45, 60].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDuration(d)}
                className={`btn ${duration === d ? 'btn-primary' : 'btn-secondary'} text-sm`}
              >
                {d}m
              </button>
            ))}
          </div>
        ) : null}
        <button
          type="button"
          className={`btn ${running ? 'btn-secondary' : 'btn-primary'} px-8`}
          onClick={running ? stop : start}
        >
          {running ? (
            <>
              <Square size={16} /> Stop
            </>
          ) : (
            <>
              <Play size={16} /> Start focus
            </>
          )}
        </button>
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold mb-3">Phone discipline</h2>
        <div className="space-y-3">
          <div>
            <p className="text-sm mb-2">Met phone-use intention today?</p>
            <div className="flex gap-2">
              <button
                type="button"
                className={`btn ${phoneOk === true ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPhoneOk(true)}
              >
                Yes
              </button>
              <button
                type="button"
                className={`btn ${phoneOk === false ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPhoneOk(false)}
              >
                No
              </button>
            </div>
          </div>
          <div>
            <p className="text-sm mb-2">Phone-free family period?</p>
            <div className="flex gap-2">
              <button
                type="button"
                className={`btn ${familyPhoneFree === true ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFamilyPhoneFree(true)}
              >
                Yes
              </button>
              <button
                type="button"
                className={`btn ${familyPhoneFree === false ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFamilyPhoneFree(false)}
              >
                Not yet
              </button>
            </div>
          </div>
          <p className="text-xs text-[var(--color-text-subtle)]">
            Manual tracking only. This app cannot read iPhone Screen Time automatically.
          </p>
        </div>
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold mb-3">Recent sessions</h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-[var(--color-text-subtle)]">No sessions yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {sessions.map((s) => (
              <li key={s.id} className="flex justify-between text-[var(--color-text-muted)]">
                <span>{formatShortDate(s.started_at.slice(0, 10))}</span>
                <span className="font-medium text-[var(--color-text)]">
                  {s.duration_minutes} min {s.completed ? '' : '(stopped early)'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
