import { useEffect, useState, useCallback } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import type { Project } from '../types/database'

export default function Projects() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [nextAction, setNextAction] = useState('')
  const [description, setDescription] = useState('')

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .neq('status', 'archived')
      .order('priority')
      .order('sort_order')
    setProjects(data || [])
    setLoading(false)
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const add = async () => {
    if (!user || !name.trim()) return
    const { data } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        name: name.trim(),
        next_action: nextAction || null,
        description: description || null,
        status: 'active',
        priority: 2,
      })
      .select()
      .single()
    if (data) {
      setProjects((p) => [...p, data])
      setName('')
      setNextAction('')
      setDescription('')
      setShowAdd(false)
    }
  }

  const updateNext = async (id: string, next: string) => {
    await supabase.from('projects').update({ next_action: next }).eq('id', id)
    setProjects((ps) => ps.map((p) => (p.id === id ? { ...p, next_action: next } : p)))
  }

  const archive = async (id: string) => {
    await supabase.from('projects').update({ status: 'archived' }).eq('id', id)
    setProjects((ps) => ps.filter((p) => p.id !== id))
  }

  if (loading) return <div className="text-[var(--color-text-muted)] py-12 text-center">Loading…</div>

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Focus on the next action, not the full list.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={16} /> Add
        </button>
      </header>

      {showAdd && (
        <div className="card space-y-3">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" />
          <input
            className="input"
            value={nextAction}
            onChange={(e) => setNextAction(e.target.value)}
            placeholder="Next action"
          />
          <textarea
            className="input min-h-[60px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
          />
          <button type="button" className="btn btn-primary" onClick={add}>
            Save project
          </button>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="card text-sm text-[var(--color-text-subtle)]">
          No active projects. Add one to track your next actions.
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <div key={p.id} className="card">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">{p.name}</h3>
                  {p.description && (
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{p.description}</p>
                  )}
                  <div className="mt-3">
                    <label className="label">Next action</label>
                    <input
                      className="input text-sm"
                      defaultValue={p.next_action || ''}
                      onBlur={(e) => updateNext(p.id, e.target.value)}
                      placeholder="What is the very next physical action?"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => archive(p.id)}
                  className="p-1 text-[var(--color-text-subtle)] hover:text-[var(--color-danger)]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
