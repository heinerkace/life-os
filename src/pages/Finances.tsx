import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { format } from 'date-fns'
import type { FinancialEntry } from '../types/database'

export default function Finances() {
  const { user, profile, updateProfile } = useAuth()
  const [entry, setEntry] = useState<FinancialEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const monthKey = format(new Date(), 'yyyy-MM-01')

  const [income, setIncome] = useState('')
  const [expenses, setExpenses] = useState('')
  const [savings, setSavings] = useState('')
  const [emergency, setEmergency] = useState('')
  const [investments, setInvestments] = useState('')

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('financial_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('entry_month', monthKey)
      .maybeSingle()
    setEntry(data)
    if (data) {
      setIncome(data.monthly_income != null ? String(data.monthly_income) : '')
      setExpenses(data.monthly_expenses != null ? String(data.monthly_expenses) : '')
      setSavings(data.savings != null ? String(data.savings) : '')
      setEmergency(data.emergency_fund != null ? String(data.emergency_fund) : '')
      setInvestments(data.investment_contributions != null ? String(data.investment_contributions) : '')
    }
    setLoading(false)
  }, [user, monthKey])

  useEffect(() => {
    load()
  }, [load])

  const save = async () => {
    if (!user) return
    await supabase.from('financial_entries').upsert(
      {
        user_id: user.id,
        entry_month: monthKey,
        monthly_income: income ? parseFloat(income) : null,
        monthly_expenses: expenses ? parseFloat(expenses) : null,
        savings: savings ? parseFloat(savings) : null,
        emergency_fund: emergency ? parseFloat(emergency) : null,
        investment_contributions: investments ? parseFloat(investments) : null,
      },
      { onConflict: 'user_id,entry_month' }
    )
    load()
  }

  const emergencyTarget = profile?.emergency_fund_target ?? 20000
  const emergencyVal = emergency ? parseFloat(emergency) : 0
  const emergencyPct = Math.min(100, Math.round((emergencyVal / emergencyTarget) * 100))

  const incomeGoal = profile?.income_goal ?? 200000
  const currentSalary = profile?.current_salary ?? 100000
  const incomePct = Math.min(100, Math.round((currentSalary / incomeGoal) * 100))

  if (loading) return <div className="text-[var(--color-text-muted)] py-12 text-center">Loading…</div>

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Finances</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Manual overview. Not a bank connection or budget app.
        </p>
      </header>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-sm font-semibold mb-2">Emergency fund</h2>
          <div className="h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden mb-2">
            <div
              className="h-full bg-[var(--color-accent)] rounded-full transition-all"
              style={{ width: `${emergencyPct}%` }}
            />
          </div>
          <p className="text-sm tabular-nums">
            ${emergencyVal.toLocaleString()} / ${emergencyTarget.toLocaleString()} ({emergencyPct}%)
          </p>
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold mb-2">Income goal</h2>
          <div className="h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden mb-2">
            <div
              className="h-full bg-[var(--color-success)] rounded-full transition-all"
              style={{ width: `${incomePct}%` }}
            />
          </div>
          <p className="text-sm tabular-nums">
            ${currentSalary.toLocaleString()} / ${incomeGoal.toLocaleString()} ({incomePct}%)
          </p>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-sm font-semibold">This month ({format(new Date(), 'MMMM yyyy')})</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Monthly income</label>
            <input className="input" type="number" value={income} onChange={(e) => setIncome(e.target.value)} />
          </div>
          <div>
            <label className="label">Monthly expenses</label>
            <input className="input" type="number" value={expenses} onChange={(e) => setExpenses(e.target.value)} />
          </div>
          <div>
            <label className="label">Savings (total)</label>
            <input className="input" type="number" value={savings} onChange={(e) => setSavings(e.target.value)} />
          </div>
          <div>
            <label className="label">Emergency fund</label>
            <input className="input" type="number" value={emergency} onChange={(e) => setEmergency(e.target.value)} />
          </div>
          <div>
            <label className="label">Investment contributions</label>
            <input
              className="input"
              type="number"
              value={investments}
              onChange={(e) => setInvestments(e.target.value)}
            />
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={save}>
          Save month
        </button>
      </section>

      <section className="card space-y-3">
        <h2 className="text-sm font-semibold">Long-term targets (editable)</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="label">Current annual salary</label>
            <input
              className="input"
              type="number"
              defaultValue={currentSalary}
              onBlur={(e) =>
                updateProfile({ current_salary: e.target.value ? parseInt(e.target.value) : null })
              }
            />
          </div>
          <div>
            <label className="label">Income goal</label>
            <input
              className="input"
              type="number"
              defaultValue={incomeGoal}
              onBlur={(e) =>
                updateProfile({ income_goal: e.target.value ? parseInt(e.target.value) : null })
              }
            />
          </div>
          <div>
            <label className="label">Emergency target</label>
            <input
              className="input"
              type="number"
              defaultValue={emergencyTarget}
              onBlur={(e) =>
                updateProfile({
                  emergency_fund_target: e.target.value ? parseInt(e.target.value) : null,
                })
              }
            />
          </div>
        </div>
      </section>
    </div>
  )
}
