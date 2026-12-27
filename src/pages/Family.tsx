import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { todayISO, formatShortDate } from '../lib/utils'
import type { FamilyEntry } from '../types/database'

export default function Family() {
  const { user } = useAuth()
  const today = todayISO()
  const [entry, setEntry] = useState<FamilyEntry | null>(null)
  const [intention, setIntention] = useState('')
  const [activity, setActivity] = useState('')
  const [notes, setNotes] = useState('')
  const [phoneFree, setPhoneFree] = useState(false)
  const [history, setHistory] = useState<FamilyEntry[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const [{ data: todayEntry }, { data: hist }] = await Promise.all([
      supabase
        .from('family_entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_date', today)
        .maybeSingle(),
      supabase
        .from('family_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('entry_date', { ascending: false })
        .limit(14),
    ])
    setEntry(todayEntry)
    if (todayEntry) {
      setIntention(todayEntry.intention || '')
      setActivity(todayEntry.activity || '')
      setNotes(todayEntry.notes || '')
      setPhoneFree(!!todayEntry.phone_free)
    }
    setHistory(hist || [])
    setLoading(false)
  }, [user, today])

  useEffect(() => {
    load()
  }, [load])

  const save = async () => {
    if (!user) return
    await supabase.from('family_entries').upsert(
      {
        user_id: user.id,
        entry_date: today,
        intention,
        activity,
        notes,
        phone_free: phoneFree,
      },
      { onConflict: 'user_id,entry_date' }
    )
    load()
  }

  if (loading) return <div className="text-[var(--color-text-muted)] py-12 text-center">Loading…</div>

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Family</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Be present. Keep it simple and positive.
        </p>
      </header>

      <section className="card space-y-4">
        <div>
          <label className="label">Today&apos;s family intention</label>
          <input
            className="input"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            placeholder="e.g. Read with the kids after dinner, no phones"
          />
        </div>
        <div>
          <label className="label">Activity or plan</label>
          <input
            className="input"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            placeholder="Optional"
          />
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={phoneFree}
            onChange={(e) => setPhoneFree(e.target.checked)}
            className="rounded border-[var(--color-border)]"
          />
          Phone-free family time today
        </label>
        <div>
          <label className="label">Notes / memories</label>
          <textarea
            className="input min-h-[80px] resize-y"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional"
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={save}>
          Save
        </button>
      </section>

      {history.length > 0 && (
        <section className="card">
          <h2 className="text-sm font-semibold mb-3">Recent</h2>
          <ul className="space-y-3 text-sm">
            {history.map((h) => (
              <li key={h.id} className="border-b border-[var(--color-border)] pb-2 last:border-0">
                <div className="flex justify-between text-[var(--color-text-muted)]">
                  <span>{formatShortDate(h.entry_date)}</span>
                  {h.phone_free && (
                    <span className="text-xs text-[var(--color-success)]">Phone-free</span>
                  )}
                </div>
                {h.intention && <p className="mt-0.5">{h.intention}</p>}
                {h.activity && (
                  <p className="text-[var(--color-text-muted)] text-xs mt-0.5">{h.activity}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
