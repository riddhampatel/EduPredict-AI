import { useEffect, useMemo, useState } from 'react'

import { createStudent, deleteStudent, fetchStudents, updateStudent } from '../api'
import StudentModal, { type StudentDraft } from '../components/StudentModal'
import type { Student } from '../types'

const blankStudent: StudentDraft = {
  name: '',
  attendance_pct: 70,
  avg_marks: 65,
  assignment_completion_rate: 70,
  study_hours_score: 60,
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)

  const load = async () => {
    setStudents(await fetchStudents())
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(
    () => students.filter((student) => student.name.toLowerCase().includes(search.toLowerCase())),
    [students, search],
  )

  return (
    <section className="space-y-6">
      <header className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-brand-500">Students</p>
        <h2 className="mt-1 text-3xl font-bold text-slate-900">Manage students</h2>
        <p className="mt-2 text-slate-600">Search, add, edit, and delete student profiles used by the prediction model.</p>
      </header>

      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 md:max-w-md"
          placeholder="Search students"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button
          type="button"
          className="rounded-lg bg-brand-900 px-4 py-2 font-medium text-white hover:bg-brand-700"
          onClick={() => {
            setEditing(null)
            setOpen(true)
          }}
        >
          Add student
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Attendance</th>
              <th className="px-4 py-3">Marks</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((student) => (
              <tr key={student.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-900">{student.name}</td>
                <td className="px-4 py-3">{student.attendance_pct}%</td>
                <td className="px-4 py-3">{student.avg_marks}%</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${student.risk_level === 'high' ? 'bg-red-100 text-red-700' : student.risk_level === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {student.risk_level}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700"
                      onClick={() => {
                        setEditing(student)
                        setOpen(true)
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-red-200 px-3 py-1.5 font-medium text-red-700"
                      onClick={async () => {
                        await deleteStudent(student.id)
                        await load()
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <StudentModal
        open={open}
        title={editing ? `Edit ${editing.name}` : 'Add student'}
        initialValue={editing ? {
          name: editing.name,
          attendance_pct: editing.attendance_pct,
          avg_marks: editing.avg_marks,
          assignment_completion_rate: editing.assignment_completion_rate,
          study_hours_score: editing.study_hours_score,
        } : blankStudent}
        onClose={() => setOpen(false)}
        onSubmit={async (value) => {
          if (editing) await updateStudent(editing.id, value)
          else await createStudent(value)
          setOpen(false)
          setEditing(null)
          await load()
        }}
      />
    </section>
  )
}
