import { useEffect, useState, useCallback } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { todayISO, formatShortDate } from '../lib/utils'

type FoodLog = {
  id: string
  description: string
  calories: number | null
  protein_g: number | null
  created_at: string
}
type WaterLog = { id: string; amount_oz: number; note: string | null; created_at: string }
type WeightRow = { entry_date: string; weight_lbs: number }
type RunRow = { id: string; entry_date: string; distance_miles: number }
type ExerciseRow = {
  id: string
  exercise_name: string
  sets: number | null
  reps: number | null
  weight_lbs: number | null
  created_at: string
}

export default function Health() {
  const { user, profile } = useAuth()
  const today = todayISO()

  const [weights, setWeights] = useState<WeightRow[]>([])
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([])
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([])
  const [runs, setRuns] = useState<RunRow[]>([])
  const [exercises, setExercises] = useState<ExerciseRow[]>([])
  const [pushups, setPushups] = useState<ExerciseRow[]>([])
  const [loading, setLoading] = useState(true)

  const [wVal, setWVal] = useState('')
  const [foodDesc, setFoodDesc] = useState('')
  const [foodCal, setFoodCal] = useState('')
  const [foodProt, setFoodProt] = useState('')
  const [waterAmt, setWaterAmt] = useState('8')
  const [runDist, setRunDist] = useState('')
  const [exName, setExName] = useState('')
  const [exSets, setExSets] = useState('')
  const [exReps, setExReps] = useState('')
  const [exWeight, setExWeight] = useState('')

  const calorieTarget = profile?.calorie_target ?? 2200
  const proteinTarget = profile?.protein_target_g ?? 160
  const waterTarget = profile?.water_target_oz ?? 100

  const totalCalories = foodLogs.reduce((s, f) => s + (f.calories || 0), 0)
  const totalProtein = foodLogs.reduce((s, f) => s + (f.protein_g || 0), 0)
  const totalWater = waterLogs.reduce((s, w) => s + w.amount_oz, 0)
  const pushupTotal = pushups.reduce((s, p) => s + (p.reps || 0), 0)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const sessionRes = await supabase
      .from('workout_sessions')
      .select('id')
      .eq('user_id', user.id)
      .eq('entry_date', today)
      .maybeSingle()
    const sessionId = sessionRes.data?.id

    const [{ data: w }, { data: f }, { data: wa }, { data: r }, { data: ex }] = await Promise.all([
      supabase
        .from('weight_entries')
        .select('entry_date, weight_lbs')
        .eq('user_id', user.id)
        .order('entry_date', { ascending: false })
        .limit(60),
      supabase
        .from('food_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_date', today)
        .order('created_at', { ascending: true }),
      supabase
        .from('water_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_date', today)
        .order('created_at', { ascending: true }),
      supabase
        .from('running_entries')
        .select('id, entry_date, distance_miles')
        .eq('user_id', user.id)
        .order('entry_date', { ascending: false })
        .limit(20),
      sessionId
        ? supabase
            .from('workout_exercises')
            .select('id, exercise_name, sets, reps, weight_lbs, created_at')
            .eq('user_id', user.id)
            .eq('session_id', sessionId)
            .order('created_at', { ascending: true })
        : Promise.resolve({ data: [] }),
    ])
    setWeights((w || []) as WeightRow[])
    setFoodLogs((f || []) as FoodLog[])
    setWaterLogs((wa || []) as WaterLog[])
    setRuns((r || []) as RunRow[])
    const allEx = (ex || []) as ExerciseRow[]
    setPushups(allEx.filter((e) => e.exercise_name === 'Pushups'))
    setExercises(allEx.filter((e) => e.exercise_name !== 'Pushups'))
    setLoading(false)
  }, [user, today])

  useEffect(() => {
    load()
  }, [load])

  const saveWeight = async () => {
    if (!user || !wVal) return
    await supabase.from('weight_entries').upsert(
      { user_id: user.id, entry_date: today, weight_lbs: parseFloat(wVal) },
      { onConflict: 'user_id,entry_date' }
    )
    setWVal('')
    load()
  }

  const addFood = async () => {
    if (!user || !foodDesc.trim()) return
    await supabase.from('food_logs').insert({
      user_id: user.id,
      entry_date: today,
      description: foodDesc.trim(),
      calories: foodCal ? parseInt(foodCal) : null,
      protein_g: foodProt ? parseInt(foodProt) : null,
    })
    const newCal = totalCalories + (foodCal ? parseInt(foodCal) : 0)
    const newProt = totalProtein + (foodProt ? parseInt(foodProt) : 0)
    await supabase.from('nutrition_entries').upsert(
      { user_id: user.id, entry_date: today, calories: newCal, protein_g: newProt },
      { onConflict: 'user_id,entry_date' }
    )
    setFoodDesc('')
    setFoodCal('')
    setFoodProt('')
    load()
  }

  const deleteFood = async (id: string) => {
    await supabase.from('food_logs').delete().eq('id', id)
    load()
  }

  const addWater = async (oz?: number) => {
    if (!user) return
    const amount = oz ?? (waterAmt ? parseInt(waterAmt) : 0)
    if (!amount) return
    await supabase.from('water_logs').insert({
      user_id: user.id,
      entry_date: today,
      amount_oz: amount,
    })
    const newTotal = totalWater + amount
    await supabase.from('water_entries').upsert(
      { user_id: user.id, entry_date: today, amount_oz: newTotal },
      { onConflict: 'user_id,entry_date' }
    )
    load()
  }

  const deleteWater = async (id: string) => {
    await supabase.from('water_logs').delete().eq('id', id)
    load()
  }

  const addRun = async () => {
    if (!user || !runDist) return
    await supabase.from('running_entries').insert({
      user_id: user.id,
      entry_date: today,
      distance_miles: parseFloat(runDist),
    })
    setRunDist('')
    load()
  }

  const addExercise = async () => {
    if (!user || !exName.trim()) return
    const { data: existing } = await supabase
      .from('workout_sessions')
      .select('id')
      .eq('user_id', user.id)
      .eq('entry_date', today)
      .maybeSingle()
    let sessionId = existing?.id
    if (!sessionId) {
      const { data } = await supabase
        .from('workout_sessions')
        .insert({ user_id: user.id, entry_date: today, name: 'Workout' })
        .select('id')
        .single()
      sessionId = data?.id
    }
    if (!sessionId) return
    await supabase.from('workout_exercises').insert({
      user_id: user.id,
      session_id: sessionId,
      exercise_name: exName.trim(),
      sets: exSets ? parseInt(exSets) : null,
      reps: exReps ? parseInt(exReps) : null,
      weight_lbs: exWeight ? parseFloat(exWeight) : null,
    })
    setExName('')
    setExSets('')
    setExReps('')
    setExWeight('')
    load()
  }

  const deleteExercise = async (id: string) => {
    await supabase.from('workout_exercises').delete().eq('id', id)
    load()
  }

  const addPushups = async (reps = 20) => {
    if (!user) return
    const { data: existing } = await supabase
      .from('workout_sessions')
      .select('id')
      .eq('user_id', user.id)
      .eq('entry_date', today)
      .maybeSingle()
    let sessionId = existing?.id
    if (!sessionId) {
      const { data } = await supabase
        .from('workout_sessions')
        .insert({ user_id: user.id, entry_date: today, name: 'Workout' })
        .select('id')
        .single()
      sessionId = data?.id
    }
    if (!sessionId) return
    await supabase.from('workout_exercises').insert({
      user_id: user.id,
      session_id: sessionId,
      exercise_name: 'Pushups',
      sets: 1,
      reps,
      weight_lbs: null,
    })
    load()
  }

  const chartData = [...weights]
    .reverse()
    .map((w) => ({ date: formatShortDate(w.entry_date), weight: Number(w.weight_lbs) }))

  const avgWeight =
    weights.length > 0
      ? (
          weights.slice(0, 7).reduce((s, w) => s + Number(w.weight_lbs), 0) / Math.min(7, weights.length)
        ).toFixed(1)
      : null

  const weeklyMiles = runs
    .filter((r) => {
      const d = new Date(r.entry_date)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return d >= weekAgo
    })
    .reduce((s, r) => s + Number(r.distance_miles), 0)

  if (loading) return <div className="text-[var(--color-text-muted)] py-12 text-center">Loading…</div>

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Health & Fitness</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Target ~{profile?.weight_target_lbs ?? 165} lbs · Bench 225 · Log food & water as you go
        </p>
      </header>

      <section className="card">
        <h2 className="text-sm font-semibold mb-3">Weight</h2>
        <div className="flex gap-2 mb-4 flex-wrap">
          <input
            className="input w-28"
            type="number"
            step="0.1"
            value={wVal}
            onChange={(e) => setWVal(e.target.value)}
            placeholder="lbs"
          />
          <button type="button" className="btn btn-primary" onClick={saveWeight}>
            Log
          </button>
          {avgWeight && (
            <span className="text-sm text-[var(--color-text-muted)] self-center">7d avg: {avgWeight} lbs</span>
          )}
        </div>
        {chartData.length > 1 && (
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} width={40} />
                <Tooltip />
                <Line type="monotone" dataKey="weight" stroke="var(--color-accent)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Food today</h2>
          <div className="text-xs text-[var(--color-text-muted)] tabular-nums">
            <span className={totalCalories > calorieTarget ? 'text-[var(--color-warning)]' : ''}>
              {totalCalories} / {calorieTarget} cal
            </span>
            {' · '}
            <span className={totalProtein >= proteinTarget ? 'text-[var(--color-success)]' : ''}>
              {totalProtein}g / {proteinTarget}g protein
            </span>
          </div>
        </div>

        <div className="h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-[var(--color-accent)] transition-all"
            style={{ width: `${Math.min(100, Math.round((totalCalories / calorieTarget) * 100))}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_80px_70px_auto] gap-2 mb-3">
          <input
            className="input"
            value={foodDesc}
            onChange={(e) => setFoodDesc(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addFood()}
            placeholder="What did you eat?"
          />
          <input
            className="input"
            type="number"
            value={foodCal}
            onChange={(e) => setFoodCal(e.target.value)}
            placeholder="Cal"
          />
          <input
            className="input"
            type="number"
            value={foodProt}
            onChange={(e) => setFoodProt(e.target.value)}
            placeholder="Prot g"
          />
          <button type="button" className="btn btn-primary" onClick={addFood} disabled={!foodDesc.trim()}>
            <Plus size={16} /> Add
          </button>
        </div>

        {foodLogs.length === 0 ? (
          <p className="text-sm text-[var(--color-text-subtle)]">No food logged yet today.</p>
        ) : (
          <ul className="space-y-2">
            {foodLogs.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-2 text-sm group">
                <span className="min-w-0 truncate">{f.description}</span>
                <span className="text-[var(--color-text-muted)] tabular-nums shrink-0">
                  {f.calories != null ? `${f.calories} cal` : '—'}
                  {f.protein_g != null ? ` · ${f.protein_g}g` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => deleteFood(f.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[var(--color-text-subtle)] hover:text-[var(--color-danger)]"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Water today</h2>
          <span
            className={`text-xs tabular-nums ${totalWater >= waterTarget ? 'text-[var(--color-success)]' : 'text-[var(--color-text-muted)]'}`}
          >
            {totalWater} / {waterTarget} oz
          </span>
        </div>

        <div className="h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-[var(--color-accent)] transition-all"
            style={{ width: `${Math.min(100, Math.round((totalWater / waterTarget) * 100))}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {[8, 12, 16, 20].map((oz) => (
            <button key={oz} type="button" className="btn btn-secondary text-sm" onClick={() => addWater(oz)}>
              +{oz} oz
            </button>
          ))}
          <div className="flex gap-2">
            <input
              className="input w-20"
              type="number"
              value={waterAmt}
              onChange={(e) => setWaterAmt(e.target.value)}
              placeholder="oz"
            />
            <button type="button" className="btn btn-primary" onClick={() => addWater()}>
              Add
            </button>
          </div>
        </div>

        {waterLogs.length > 0 && (
          <ul className="space-y-1 text-sm">
            {waterLogs.map((w) => (
              <li key={w.id} className="flex justify-between text-[var(--color-text-muted)] group">
                <span>+{w.amount_oz} oz</span>
                <button
                  type="button"
                  onClick={() => deleteWater(w.id)}
                  className="opacity-0 group-hover:opacity-100 text-[var(--color-danger)]"
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold mb-3">
          Running · {weeklyMiles.toFixed(1)} mi this week
          {profile?.weekly_run_target_miles ? ` / ${profile.weekly_run_target_miles} target` : ''}
        </h2>
        <div className="flex gap-2 mb-3">
          <input
            className="input w-28"
            type="number"
            step="0.1"
            value={runDist}
            onChange={(e) => setRunDist(e.target.value)}
            placeholder="Miles"
          />
          <button type="button" className="btn btn-primary" onClick={addRun}>
            Log run
          </button>
        </div>
        <ul className="text-sm space-y-1">
          {runs.slice(0, 5).map((r) => (
            <li key={r.id} className="flex justify-between text-[var(--color-text-muted)]">
              <span>{formatShortDate(r.entry_date)}</span>
              <span className="font-medium text-[var(--color-text)]">{r.distance_miles} mi</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Pushups</h2>
          <span className={`text-xs tabular-nums ${pushupTotal >= 100 ? 'text-[var(--color-success)]' : 'text-[var(--color-text-muted)]'}`}>
            {pushupTotal} / 100
          </span>
        </div>
        <div className="h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-[var(--color-accent)] transition-all"
            style={{ width: `${Math.min(100, Math.round((pushupTotal / 100) * 100))}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          <button type="button" className="btn btn-primary" onClick={() => addPushups(20)}>
            +20
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => addPushups(10)}>
            +10
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => addPushups(25)}>
            +25
          </button>
        </div>
        {pushups.length > 0 ? (
          <ul className="space-y-1 text-sm">
            {pushups.map((p) => (
              <li key={p.id} className="flex justify-between items-center text-[var(--color-text-muted)] group">
                <span>+{p.reps} reps</span>
                <button
                  type="button"
                  onClick={() => deleteExercise(p.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[var(--color-danger)]"
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[var(--color-text-subtle)]">No pushups logged today.</p>
        )}
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold mb-3">Strength · Bench goal 225 lbs</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          <input className="input" value={exName} onChange={(e) => setExName(e.target.value)} placeholder="Exercise" />
          <input className="input" type="number" value={exSets} onChange={(e) => setExSets(e.target.value)} placeholder="Sets" />
          <input className="input" type="number" value={exReps} onChange={(e) => setExReps(e.target.value)} placeholder="Reps" />
          <input className="input" type="number" value={exWeight} onChange={(e) => setExWeight(e.target.value)} placeholder="Weight" />
        </div>
        <button type="button" className="btn btn-primary" onClick={addExercise}>
          Log set
        </button>

        {exercises.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm">
            {exercises.map((ex) => (
              <li key={ex.id} className="flex items-center justify-between gap-2 group">
                <span className="font-medium">{ex.exercise_name}</span>
                <span className="text-[var(--color-text-muted)] tabular-nums">
                  {ex.sets != null ? `${ex.sets}×` : ''}
                  {ex.reps != null ? `${ex.reps}` : ''}
                  {ex.weight_lbs != null ? ` @ ${ex.weight_lbs} lbs` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => deleteExercise(ex.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[var(--color-text-subtle)] hover:text-[var(--color-danger)]"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {exercises.length === 0 && (
          <p className="mt-3 text-sm text-[var(--color-text-subtle)]">No sets logged today yet.</p>
        )}
      </section>
    </div>
  )
}
