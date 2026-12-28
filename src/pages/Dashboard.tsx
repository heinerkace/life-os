import { useEffect, useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { format, parseISO, subDays } from 'date-fns'
import {
  Plus,
  Check,
  X,
  Droplets,
  Flame,
  Scale,
  ChevronRight,
  Target,
  CheckSquare,
  Heart,
  Timer,
  Users,
  FolderKanban,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { todayISO, greeting, cn } from '../lib/utils'
import type { DailyTask, Habit } from '../types/database'

type FoodLog = { id: string; description: string; calories: number | null; protein_g: number | null }
type WaterLog = { id: string; amount_oz: number }

export default function Dashboard() {
  const { user, profile } = useAuth()
  const today = todayISO()
  const seededRef = useRef(false)

  const [tasks, setTasks] = useState<DailyTask[]>([])
  const [habits, setHabits] = useState<Habit[]>([])
  const [completions, setCompletions] = useState<Set<string>>(new Set())
  const [weight, setWeight] = useState<number | null>(null)
  const [weightHistory, setWeightHistory] = useState<{ date: string; weight: number }[]>([])
  const [pushupTotal, setPushupTotal] = useState(0)
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([])
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([])
  const [newTask, setNewTask] = useState('')
  const [capture, setCapture] = useState('')
  const [intention, setIntention] = useState('')
  const [loading, setLoading] = useState(true)

  const calorieTarget = profile?.calorie_target ?? 2200
  const proteinTarget = profile?.protein_target_g ?? 160
  const waterTarget = profile?.water_target_oz ?? 100
  const weightTarget = profile?.weight_target_lbs ?? 165

  const totalCalories = foodLogs.reduce((s, f) => s + (f.calories || 0), 0)
  const totalProtein = foodLogs.reduce((s, f) => s + (f.protein_g || 0), 0)
  const totalWater = waterLogs.reduce((s, w) => s + w.amount_oz, 0)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [
        { data: taskData },
        { data: habitData },
        { data: compData },
        { data: weightData },
        { data: weightHist },
        { data: foodData },
        { data: waterData },
        { data: entryData },
        { data: pushData },
      ] = await Promise.all([
        supabase
          .from('daily_tasks')
          .select('*')
          .eq('user_id', user.id)
          .eq('entry_date', today)
          .order('priority')
          .order('sort_order'),
        supabase
          .from('habits')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .order('sort_order'),
        supabase
          .from('habit_completions')
          .select('habit_id')
          .eq('user_id', user.id)
          .eq('completion_date', today),
        supabase
          .from('weight_entries')
          .select('weight_lbs')
          .eq('user_id', user.id)
          .eq('entry_date', today)
          .maybeSingle(),
        supabase
          .from('weight_entries')
          .select('entry_date, weight_lbs')
          .eq('user_id', user.id)
          .gte('entry_date', format(subDays(new Date(), 90), 'yyyy-MM-dd'))
          .order('entry_date', { ascending: true }),
        supabase
          .from('food_logs')
          .select('id, description, calories, protein_g')
          .eq('user_id', user.id)
          .eq('entry_date', today)
          .order('created_at', { ascending: true }),
        supabase
          .from('water_logs')
          .select('id, amount_oz')
          .eq('user_id', user.id)
          .eq('entry_date', today)
          .order('created_at', { ascending: true }),
        supabase
          .from('daily_entries')
          .select('daily_intention')
          .eq('user_id', user.id)
          .eq('entry_date', today)
          .maybeSingle(),
        supabase
          .from('workout_exercises')
          .select('reps')
          .eq('user_id', user.id)
          .eq('exercise_name', 'Pushups')
          .gte('created_at', today + 'T00:00:00')
          .lt('created_at', today + 'T23:59:59'),
      ])

      setTasks(taskData || [])
      const seen = new Set<string>()
      const uniqueHabits = (habitData || []).filter((h) => {
        if (seen.has(h.name)) return false
        seen.add(h.name)
        return true
      })
      setHabits(uniqueHabits)
      setCompletions(new Set((compData || []).map((c) => c.habit_id)))
      setWeight(weightData && weightData.weight_lbs != null ? Number(weightData.weight_lbs) : null)
      setWeightHistory(
        (weightHist || []).map((w) => ({
          date: format(parseISO(w.entry_date), 'MMM d'),
          weight: Number(w.weight_lbs),
        }))
      )
      setFoodLogs(foodData || [])
      setWaterLogs(waterData || [])
      setPushupTotal((pushData || []).reduce((s, p) => s + (p.reps || 0), 0))
      setIntention((entryData && entryData.daily_intention) || profile?.daily_focus_default || '')
    } finally {
      setLoading(false)
    }
  }, [user, today, profile])

  useEffect(() => {
    load()
  }, [load])

  // Seed default habits once, safely
  useEffect(() => {
    if (!user || loading || seededRef.current) return
    if (habits.length > 0) {
      seededRef.current = true
      return
    }
    seededRef.current = true
    const defaults = [
      'Exercise or intentional movement',
      'Stay within calorie target',
      'Hit protein target',
      'Drink enough water',
      'Complete a focused work block',
      'Phone-free family time',
    ]
    ;(async () => {
      // Final guard: re-check count before insert
      const { count } = await supabase
        .from('habits')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_active', true)
      if (count && count > 0) return
      await supabase.from('habits').insert(
        defaults.map((name, i) => ({ user_id: user.id, name, sort_order: i }))
      )
      load()
    })()
  }, [user, loading, habits.length, load])

  const addTask = async () => {
    if (!user || !newTask.trim()) return
    const { data } = await supabase
      .from('daily_tasks')
      .insert({
        user_id: user.id,
        entry_date: today,
        title: newTask.trim(),
        priority: tasks.length < 3 ? 1 : 2,
        sort_order: tasks.length,
      })
      .select()
      .single()
    if (data) {
      setTasks((t) => [...t, data])
      setNewTask('')
    }
  }

  const toggleTask = async (task: DailyTask) => {
    const next = !task.is_completed
    setTasks((ts) => ts.map((t) => (t.id === task.id ? { ...t, is_completed: next } : t)))
    await supabase.from('daily_tasks').update({ is_completed: next }).eq('id', task.id)
  }

  const deleteTask = async (id: string) => {
    setTasks((ts) => ts.filter((t) => t.id !== id))
    await supabase.from('daily_tasks').delete().eq('id', id)
  }

  const toggleHabit = async (habitId: string) => {
    if (!user) return
    const done = completions.has(habitId)
    if (done) {
      setCompletions((s) => {
        const n = new Set(s)
        n.delete(habitId)
        return n
      })
      await supabase
        .from('habit_completions')
        .delete()
        .eq('habit_id', habitId)
        .eq('completion_date', today)
        .eq('user_id', user.id)
    } else {
      setCompletions((s) => new Set(s).add(habitId))
      await supabase.from('habit_completions').insert({
        user_id: user.id,
        habit_id: habitId,
        completion_date: today,
      })
    }
  }

  const saveIntention = async () => {
    if (!user) return
    await supabase.from('daily_entries').upsert(
      { user_id: user.id, entry_date: today, daily_intention: intention },
      { onConflict: 'user_id,entry_date' }
    )
  }

  const submitCapture = async () => {
    if (!user || !capture.trim()) return
    await supabase.from('captures').insert({
      user_id: user.id,
      content: capture.trim(),
      capture_type: 'note',
    })
    setCapture('')
  }

  const completedTasks = tasks.filter((t) => t.is_completed).length
  const completedHabits = habits.filter((h) => completions.has(h.id)).length
  const totalItems = habits.length + tasks.length
  const progress = totalItems > 0 ? Math.round(((completedHabits + completedTasks) / totalItems) * 100) : 0

  if (loading) {
    return <div className="text-[var(--color-text-muted)] py-12 text-center">Loading your day…</div>
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <header>
        <p className="text-sm text-[var(--color-text-muted)]">{format(new Date(), 'EEEE, MMMM d')}</p>
        <h1 className="text-2xl font-semibold tracking-tight mt-0.5">
          {greeting()}
          {profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}
        </h1>
        <div className="mt-3">
          <input
            className="input text-sm"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            onBlur={saveIntention}
            placeholder="What deserves your attention today?"
          />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--color-accent)] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs font-medium text-[var(--color-text-muted)] tabular-nums w-8 text-right">
            {progress}%
          </span>
        </div>
      </header>

      {/* Weight progression chart */}
      <section className="card">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold">Weight</h2>
          <span className="text-xs text-[var(--color-text-muted)]">
            {weightHistory.length} day{weightHistory.length === 1 ? '' : 's'}
            {weight != null ? ` · today ${weight} lbs` : ''}
          </span>
        </div>
        {weightHistory.length > 1 ? (
          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightHistory} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  interval={weightHistory.length > 30 ? Math.floor(weightHistory.length / 6) : 0}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={['dataMin - 2', 'dataMax + 2']}
                  tick={{ fontSize: 10 }}
                  width={36}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(v: number) => [`${v} lbs`, 'Weight']}
                />
                {weightTarget && (
                  <ReferenceLine y={weightTarget} stroke="var(--color-success)" strokeDasharray="3 3" />
                )}
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="var(--color-accent)"
                  strokeWidth={2}
                  dot={weightHistory.length < 20}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-[var(--color-text-subtle)] py-6 text-center">
            Log weight a few days in a row to see the trend.
          </p>
        )}
      </section>

      {/* Status overview cards — click through to sections */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatusCard
          to="/health"
          icon={<Scale size={16} />}
          label="Weight"
          value={weight != null ? `${weight}` : '—'}
          sub={weight != null ? `target ${weightTarget}` : 'Tap to log'}
          ok={weight != null}
        />
        <StatusCard
          to="/health"
          icon={<Flame size={16} />}
          label="Calories"
          value={`${totalCalories}`}
          sub={`of ${calorieTarget}`}
          ok={totalCalories > 0 && totalCalories <= calorieTarget}
          warn={totalCalories > calorieTarget}
        />
        <StatusCard
          to="/health"
          icon={<Flame size={16} />}
          label="Protein"
          value={`${totalProtein}g`}
          sub={`of ${proteinTarget}g`}
          ok={totalProtein >= proteinTarget}
        />
        <StatusCard
          to="/health"
          icon={<Droplets size={16} />}
          label="Water"
          value={`${totalWater}oz`}
          sub={`of ${waterTarget}oz`}
          ok={totalWater >= waterTarget}
        />
        <StatusCard
          to="/health"
          icon={<Scale size={16} />}
          label="Pushups"
          value={`${pushupTotal}`}
          sub="of 100"
          ok={pushupTotal >= 100}
        />
      </section>

      {/* Quick nav tiles */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { to: '/habits', icon: CheckSquare, label: 'Habits', detail: `${completedHabits}/${habits.length}` },
          { to: '/focus', icon: Timer, label: 'Focus', detail: 'Timer' },
          { to: '/family', icon: Users, label: 'Family', detail: 'Today' },
          { to: '/goals', icon: Target, label: 'Goals', detail: 'Track' },
          { to: '/projects', icon: FolderKanban, label: 'Projects', detail: 'Next actions' },
          { to: '/finances', icon: Wallet, label: 'Finances', detail: 'Overview' },
          { to: '/health', icon: Heart, label: 'Health', detail: 'Log food & workouts' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="card flex items-center gap-3 py-3 px-3 hover:border-[var(--color-accent)] transition-colors group"
          >
            <item.icon size={18} className="text-[var(--color-accent)] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{item.label}</p>
              <p className="text-xs text-[var(--color-text-subtle)] truncate">{item.detail}</p>
            </div>
            <ChevronRight size={14} className="text-[var(--color-text-subtle)] group-hover:text-[var(--color-accent)]" />
          </Link>
        ))}
      </section>

      {/* Priorities */}
      <section className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Today&apos;s priorities</h2>
          <span className="text-xs text-[var(--color-text-subtle)]">
            {completedTasks}/{tasks.length}
          </span>
        </div>
        <ul className="space-y-2">
          {tasks.map((task, i) => (
            <li key={task.id} className={cn('flex items-center gap-3 group', task.is_completed && 'opacity-60')}>
              <button
                type="button"
                onClick={() => toggleTask(task)}
                className={cn(
                  'shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center',
                  task.is_completed
                    ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
                    : 'border-[var(--color-border)] hover:border-[var(--color-accent)]'
                )}
              >
                {task.is_completed && <Check size={12} strokeWidth={3} />}
              </button>
              <span className={cn('flex-1 text-sm', task.is_completed && 'line-through text-[var(--color-text-muted)]')}>
                {i < 3 && !task.is_completed && (
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-accent)] mr-2">
                    P{i + 1}
                  </span>
                )}
                {task.title}
              </span>
              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 p-1 text-[var(--color-text-subtle)] hover:text-[var(--color-danger)]"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <input
            className="input flex-1 text-sm"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            placeholder="Add a priority…"
          />
          <button type="button" className="btn btn-primary" onClick={addTask} disabled={!newTask.trim()}>
            <Plus size={16} />
          </button>
        </div>
      </section>

      {/* Habits — compact, unique only */}
      <section className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Daily commitments</h2>
          <Link to="/habits" className="text-xs text-[var(--color-accent)] hover:underline">
            Manage →
          </Link>
        </div>
        {habits.length === 0 ? (
          <p className="text-sm text-[var(--color-text-subtle)]">No habits yet.</p>
        ) : (
          <ul className="space-y-2">
            {habits.map((habit) => {
              const done = completions.has(habit.id)
              return (
                <li key={habit.id}>
                  <button
                    type="button"
                    onClick={() => toggleHabit(habit.id)}
                    className="flex items-center gap-3 w-full text-left"
                  >
                    <span
                      className={cn(
                        'shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center',
                        done
                          ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
                          : 'border-[var(--color-border)]'
                      )}
                    >
                      {done && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className={cn('text-sm', done && 'text-[var(--color-text-muted)] line-through')}>
                      {habit.name}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Quick capture */}
      <section className="card">
        <h2 className="text-sm font-semibold mb-2">Quick capture</h2>
        <div className="flex gap-2">
          <input
            className="input flex-1 text-sm"
            value={capture}
            onChange={(e) => setCapture(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitCapture()}
            placeholder="Idea, task, reminder…"
          />
          <button type="button" className="btn btn-secondary" onClick={submitCapture} disabled={!capture.trim()}>
            Save
          </button>
        </div>
      </section>
    </div>
  )
}

function StatusCard({
  to,
  icon,
  label,
  value,
  sub,
  ok,
  warn,
}: {
  to: string
  icon: React.ReactNode
  label: string
  value: string
  sub: string
  ok?: boolean
  warn?: boolean
}) {
  return (
    <Link
      to={to}
      className={cn(
        'card py-3 px-3 block hover:border-[var(--color-accent)] transition-colors',
        warn && 'border-[var(--color-warning)]',
        ok && !warn && 'border-[var(--color-success)]/40'
      )}
    >
      <div className="flex items-center gap-1.5 text-[var(--color-text-muted)] mb-1">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="text-lg font-semibold tabular-nums leading-tight">{value}</p>
      <p className="text-[11px] text-[var(--color-text-subtle)] mt-0.5">{sub}</p>
    </Link>
  )
}
