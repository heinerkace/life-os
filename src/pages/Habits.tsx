import { useEffect, useState, useCallback } from 'react'
import { Plus, Trash2, Check } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { todayISO, cn, formatShortDate } from '../lib/utils'
import type { Habit, HabitCompletion } from '../types/database'
import { subDays, format, eachDayOfInterval, parseISO } from 'date-fns'

export default function Habits() {
  const { user } = useAuth()
  const [habits, setHabits] = useState<Habit[]>([])
  const [completions, setCompletions] = useState<HabitCompletion[]>([])
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(true)
  const today = todayISO()
  const start = format(subDays(new Date(), 27), 'yyyy-MM-dd')

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const [{ data: h }, { data: c }] = await Promise.all([
      supabase.from('habits').select('*').eq('user_id', user.id).eq('is_active', true).order('sort_order'),
      supabase
        .from('habit_completions')
        .select('*')
        .eq('user_id', user.id)
        .gte('completion_date', start)
        .lte('completion_date', today),
    ])
    setHabits(h || [])
    setCompletions(c || [])
    setLoading(false)
  }, [user, start, today])

  useEffect(() => {
    load()
  }, [load])

  const addHabit = async () => {
    if (!user || !newName.trim()) return
    const { data } = await supabase
      .from('habits')
      .insert({ user_id: user.id, name: newName.trim(), sort_order: habits.length })
      .select()
      .single()
    if (data) {
      setHabits((hs) => [...hs, data])
      setNewName('')
    }
  }

  const deleteHabit = async (id: string) => {
    await supabase.from('habits').update({ is_active: false }).eq('id', id)
    setHabits((hs) => hs.filter((h) => h.id !== id))
  }

  const toggle = async (habitId: string, date: string) => {
    if (!user) return
    const existing = completions.find((c) => c.habit_id === habitId && c.completion_date === date)
    if (existing) {
      await supabase.from('habit_completions').delete().eq('id', existing.id)
      setCompletions((cs) => cs.filter((c) => c.id !== existing.id))
    } else {
      const { data } = await supabase
        .from('habit_completions')
        .insert({ user_id: user.id, habit_id: habitId, completion_date: date })
        .select()
        .single()
      if (data) setCompletions((cs) => [...cs, data])
    }
  }

  const days = eachDayOfInterval({
    start: parseISO(start),
    end: parseISO(today),
  }).reverse()

  if (loading) return <div className="text-[var(--color-text-muted)] py-12 text-center">Loading…</div>

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Habits</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">Track consistency, not perfection.</p>
      </header>

      <div className="card">
        <div className="flex gap-2 mb-4">
          <input
            className="input flex-1"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addHabit()}
            placeholder="New habit…"
          />
          <button type="button" className="btn btn-primary" onClick={addHabit}>
            <Plus size={16} /> Add
          </button>
        </div>

        {habits.length === 0 ? (
          <p className="text-sm text-[var(--color-text-subtle)]">No active habits. Add one above.</p>
        ) : (
          <div className="space-y-4">
            {habits.map((habit) => {
              const doneToday = completions.some(
                (c) => c.habit_id === habit.id && c.completion_date === today
              )
              const recent = days.slice(0, 14)
              const count = completions.filter((c) => c.habit_id === habit.id).length
              return (
                <div key={habit.id} className="border-b border-[var(--color-border)] pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => toggle(habit.id, today)}
                      className="flex items-center gap-2 text-left"
                    >
                      <span
                        className={cn(
                          'w-5 h-5 rounded-md border-2 flex items-center justify-center',
                          doneToday
                            ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
                            : 'border-[var(--color-border)]'
                        )}
                      >
                        {doneToday && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className="text-sm font-medium">{habit.name}</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[var(--color-text-subtle)]">{count}/28d</span>
                      <button
                        type="button"
                        onClick={() => deleteHabit(habit.id)}
                        className="p-1 text-[var(--color-text-subtle)] hover:text-[var(--color-danger)]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-0.5 overflow-x-auto">
                    {recent.map((d) => {
                      const ds = format(d, 'yyyy-MM-dd')
                      const done = completions.some(
                        (c) => c.habit_id === habit.id && c.completion_date === ds
                      )
                      return (
                        <button
                          key={ds}
                          type="button"
                          title={formatShortDate(ds)}
                          onClick={() => toggle(habit.id, ds)}
                          className={cn(
                            'w-4 h-4 rounded-sm shrink-0',
                            done ? 'bg-[var(--color-success)]' : 'bg-[var(--color-surface-2)]'
                          )}
                        />
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
