// Shared trip expenses: any member adds what they paid, everyone sees the same live chart.
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api, errorMessage } from '../api'
import { EXPENSE_CATEGORIES } from '../types'
import type { Expense, ExpenseCategory } from '../types'

const COLORS = ['#6c5ce7', '#ff6b4a', '#00c2a8', '#ffc93c', '#3b82c4', '#e84393', '#8b8fa3']
const CAT_ICON: Record<ExpenseCategory, string> = { travel: '🚆', stay: '🏨', food: '🍜', activities: '🎟️', other: '🧾' }
const rupees = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')
const POLL_MS = 15000

interface Props {
  tripId: string
  totalBudget: number
}

export default function ExpenseTracker({ tripId, totalBudget }: Props) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [me, setMe] = useState<number | null>(null)
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('food')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    try {
      setExpenses(await api.listExpenses(tripId))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  useEffect(() => {
    api.me().then((u) => setMe(u.id)).catch(() => {})
    load()
    // refresh so everyone sees other members' expenses without reloading
    const t = window.setInterval(load, POLL_MS)
    return () => window.clearInterval(t)
  }, [tripId])

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = Number(amount)
    if (!description.trim() || !(value > 0)) {
      setError('Enter what was paid for and an amount above 0.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await api.addExpense(tripId, { description: description.trim(), amount: value, category })
      setDescription('')
      setAmount('')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    try {
      await api.deleteExpense(tripId, id)
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  // total paid by each member, biggest first
  const byPerson = new Map<string, number>()
  expenses.forEach((x) => byPerson.set(x.paid_by_name, (byPerson.get(x.paid_by_name) ?? 0) + x.amount))
  const people = [...byPerson.entries()].sort((a, b) => b[1] - a[1])
  const total = people.reduce((sum, [, v]) => sum + v, 0)
  const usedPct = totalBudget > 0 ? Math.min((total / totalBudget) * 100, 100) : 0
  const overBudget = totalBudget > 0 && total > totalBudget

  // donut geometry
  const R = 54
  const C = 2 * Math.PI * R
  let offset = 0

  return (
    <section className="expenses">
      <h2 className="section-label">💸 Trip expenses</h2>

      <div className="exp-grid">
        <div className="exp-chart-card">
          {total === 0 ? (
            <p className="empty-state" style={{ margin: 0 }}>No expenses yet. Add the first one.</p>
          ) : (
            <>
              <svg viewBox="0 0 140 140" className="donut" role="img" aria-label="Expenses paid by each member">
                <circle cx="70" cy="70" r={R} fill="none" stroke="#ece9fa" strokeWidth="18" />
                {people.map(([name, value], i) => {
                  const len = (value / total) * C
                  const el = (
                    <circle key={name} cx="70" cy="70" r={R} fill="none" stroke={COLORS[i % COLORS.length]}
                      strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset}
                      transform="rotate(-90 70 70)" className="donut-seg" />
                  )
                  offset += len
                  return el
                })}
                <text x="70" y="66" textAnchor="middle" className="donut-total">{rupees(total)}</text>
                <text x="70" y="84" textAnchor="middle" className="donut-sub">spent</text>
              </svg>
              <ul className="exp-legend">
                {people.map(([name, value], i) => (
                  <li key={name}>
                    <span className="swatch" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="exp-name">{name}</span>
                    <strong>{rupees(value)}</strong>
                    <span className="exp-pct">{Math.round((value / total) * 100)}%</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {totalBudget > 0 && (
            <div className="budget-bar-wrap">
              <div className="budget-bar"><div className={overBudget ? 'budget-fill over' : 'budget-fill'} style={{ width: `${usedPct}%` }} /></div>
              <p className="exp-note">
                {overBudget
                  ? `Over budget by ${rupees(total - totalBudget)}`
                  : `${rupees(totalBudget - total)} left of ${rupees(totalBudget)}`}
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleAdd} className="trip-form exp-form">
          <h3>Add an expense</h3>
          <input className="field" placeholder="What did you pay for? (e.g. Taxi to hotel)" maxLength={80}
            value={description} onChange={(e) => setDescription(e.target.value)} required />
          <input className="field" type="number" inputMode="decimal" min="1" step="any" placeholder="Amount in ₹"
            value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
            {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{CAT_ICON[c]} {c}</option>)}
          </select>
          <button className="btn-primary" type="submit" disabled={saving}>{saving ? 'Adding...' : 'Add expense'}</button>
          {error && <p className="form-error">{error}</p>}
        </form>
      </div>

      {expenses.length > 0 && (
        <ul className="exp-list">
          {expenses.map((x) => (
            <li key={x.id} className="exp-item">
              <span className="exp-icon">{CAT_ICON[x.category] ?? '🧾'}</span>
              <div className="exp-main">
                <strong>{x.description}</strong>
                <span>
                  {x.paid_by_name} paid{x.created_at ? ` · ${new Date(x.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : ''}
                </span>
              </div>
              <strong className="exp-amt">{rupees(x.amount)}</strong>
              {x.paid_by === me && (
                <button type="button" className="exp-del" aria-label={`Delete ${x.description}`} onClick={() => handleDelete(x.id)}>✕</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
