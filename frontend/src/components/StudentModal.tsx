import { useEffect, useState } from 'react'

import type { Student } from '../types'

export type StudentDraft = Omit<Student, 'id' | 'risk_probability' | 'risk_level' | 'created_at'>

type Props = {
  open: boolean
  title: string
  initialValue: StudentDraft
  onClose: () => void
  onSubmit: (value: StudentDraft) => void
}

export default function StudentModal({ open, title, initialValue, onClose, onSubmit }: Props) {
  const [form, setForm] = useState(initialValue)

  useEffect(() => {
    setForm(initialValue)
  }, [initialValue, open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-brand-500">Students</p>
            <h3 className="text-2xl font-bold text-slate-900">{title}</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
            Close
          </button>
        </div>

        <form
          className="mt-6 grid gap-4 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(form)
          }}
        >
          <label className="md:col-span-2">
            <span className="text-sm font-medium text-slate-700">Name</span>
            <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          </label>
          {(['attendance_pct', 'avg_marks', 'assignment_completion_rate', 'study_hours_score'] as const).map((field) => (
            <label key={field}>
              <span className="text-sm font-medium text-slate-700">{field.replaceAll('_', ' ')}</span>
              <input
                type="number"
                min={0}
                max={100}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                value={form[field]}
                onChange={(event) => setForm((current) => ({ ...current, [field]: Number(event.target.value) }))}
              />
            </label>
          ))}
          <div className="md:col-span-2 flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-brand-900 px-4 py-2 font-medium text-white hover:bg-brand-700">
              Save student
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
