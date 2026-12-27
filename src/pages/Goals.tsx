import { useEffect, useState, useCallback } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import type { Goal } from '../types/database'

const CATEGORIES = ['fitness', 'career', 'family', 'personal', 'finance', 'other'] as const

const SEED_GOALS = [
  { title: 'Become leaner and more athletic', category: 'fitness' },
  { title: 'Build consistent running habits', category: 'fitness' },
  { title: 'Reach a 225-pound bench press', category: 'fitness' },
  { title: 'Increase annual income toward $200,000+', category: 'career' },
  { title: 'Develop valuable technical skills', category: 'career' },
  { title: 'Explore additional income opportunities', category: 'career' },
  { title: 'Build a viable side business', category: 'career' },
  { title: 'Be more present with wife and children', category: 'family' },
  { title: 'Reduce unnecessary phone usage', category: 'personal' },
  { title: 'Become more disciplined with time', category: 'personal' },
]

export default function Goals() {
  const { user } = useAuth()
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>('personal')
  const [description, setDescription] = useState('')

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .neq('status', 'archived')
      .order('sort_order')
    setGoals(data || [])
    setLoading(false)

    // Seed once if empty
    if (data && data.length === 0) {
      const rows = SEED_GOALS.map((g, i) => ({
        user_id: user.id,
        title: g.title,
        category: g.category,
        status: 'active',
        sort_order: i,
      }))
      await supabase.from('goals').insert(rows)
      const { data: seeded } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .order('sort_order')
      setGoals(seeded || [])
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const add = async () => {
    if (!user || !title.trim()) return
    const { data } = await supabase
      .from('goals')
      .insert({
        user_id: user.id,
        title: title.trim(),
        category,
        description: description || null,
        status: 'active',
        sort_order: goals.length,
      })
      .select()
      .single()
    if (data) {
      setGoals((g) => [...g, data])
      setTitle('')
      setDescription('')
      setShowAdd(false)
    }
  }

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('goals').update({ status }).eq('id', id)
    setGoals((gs) => gs.map((g) => (g.id === id ? { ...g, status } : g)))
  }

  const remove = async (id: string) => {
    await supabase.from('goals').update({ status: 'archived' }).eq('id', id)
    setGoals((gs) => gs.filter((g) => g.id !== id))
  }

  if (loading) return <div className="text-[var(--color-text-muted)] py-12 text-center">Loading…</div>

  const byCat = CATEGORIES.map((cat) => ({
    cat,
    items: goals.filter((g) => g.category === cat),
  })).filter((g) => g.items.length > 0)

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Goals</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Progress comes from recorded work, not invented percentages.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={16} /> Add
        </button>
      </header>

      {showAdd && (
        <div className="card space-y-3">
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Goal title" />
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <textarea
            className="input min-h-[60px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
          />
          <button type="button" className="btn btn-primary" onClick={add}>
            Save goal
          </button>
        </div>
      )}

      {byCat.map(({ cat, items }) => (
        <section key={cat} className="card">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)] mb-3">
            {cat}
          </h2>
          <ul className="space-y-3">
            {items.map((g) => (
              <li key={g.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{g.title}</p>
                  {g.description && (
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{g.description}</p>
                  )}
                  <div className="flex gap-2 mt-2">
                    {['active', 'completed', 'paused'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateStatus(g.id, s)}
                        className={`text-xs px-2 py-0.5 rounded ${
                          g.status === s
                            ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                            : 'text-[var(--color-text-subtle)] hover:bg-[var(--color-surface-2)]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(g.id)}
                  className="p-1 text-[var(--color-text-subtle)] hover:text-[var(--color-danger)] shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
