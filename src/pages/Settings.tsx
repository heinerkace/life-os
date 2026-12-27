import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

export default function Settings() {
  const { user, profile, signOut, updateProfile } = useAuth()
  const [saved, setSaved] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))
  }, [])

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('lifeos-theme', next ? 'dark' : 'light')
  }

  const handleSave = async (field: string, value: string | number | null) => {
    await updateProfile({ [field]: value } as never)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Signed in as {user?.email}
        </p>
      </header>

      {saved && (
        <p className="text-sm text-[var(--color-success)] bg-[var(--color-success-soft)] px-3 py-2 rounded-lg">
          Saved
        </p>
      )}

      <section className="card space-y-3">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="text-sm">Dark mode</span>
          <button
            type="button"
            role="switch"
            aria-checked={dark}
            onClick={toggleDark}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              dark ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border)]'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                dark ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </label>
      </section>

      <section className="card space-y-3">
        <h2 className="text-sm font-semibold">Profile</h2>
        <div>
          <label className="label">Display name</label>
          <input
            className="input"
            defaultValue={profile?.full_name || ''}
            onBlur={(e) => handleSave('full_name', e.target.value || null)}
          />
        </div>
        <div>
          <label className="label">Default daily focus statement</label>
          <input
            className="input"
            defaultValue={profile?.daily_focus_default || ''}
            onBlur={(e) => handleSave('daily_focus_default', e.target.value || null)}
          />
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-sm font-semibold">Health targets</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Weight target (lbs)</label>
            <input
              className="input"
              type="number"
              step="0.1"
              defaultValue={profile?.weight_target_lbs ?? 165}
              onBlur={(e) =>
                handleSave('weight_target_lbs', e.target.value ? parseFloat(e.target.value) : null)
              }
            />
          </div>
          <div>
            <label className="label">Calorie target</label>
            <input
              className="input"
              type="number"
              defaultValue={profile?.calorie_target ?? 2200}
              onBlur={(e) =>
                handleSave('calorie_target', e.target.value ? parseInt(e.target.value) : null)
              }
            />
          </div>
          <div>
            <label className="label">Protein target (g)</label>
            <input
              className="input"
              type="number"
              defaultValue={profile?.protein_target_g ?? 160}
              onBlur={(e) =>
                handleSave('protein_target_g', e.target.value ? parseInt(e.target.value) : null)
              }
            />
          </div>
          <div>
            <label className="label">Water target (oz)</label>
            <input
              className="input"
              type="number"
              defaultValue={profile?.water_target_oz ?? 100}
              onBlur={(e) =>
                handleSave('water_target_oz', e.target.value ? parseInt(e.target.value) : null)
              }
            />
          </div>
          <div>
            <label className="label">Weekly run target (miles)</label>
            <input
              className="input"
              type="number"
              step="0.5"
              defaultValue={profile?.weekly_run_target_miles ?? 10}
              onBlur={(e) =>
                handleSave(
                  'weekly_run_target_miles',
                  e.target.value ? parseFloat(e.target.value) : null
                )
              }
            />
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold mb-3">Account</h2>
        <button type="button" className="btn btn-secondary" onClick={() => signOut()}>
          Sign out
        </button>
        <p className="text-xs text-[var(--color-text-subtle)] mt-4">
          After creating your account, you can disable public sign-ups in Supabase → Authentication →
          Providers → Email if you want this to stay private.
        </p>
      </section>
    </div>
  )
}
