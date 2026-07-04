import { useEffect, useMemo, useState } from 'react'

import { fetchStudents, predictBulkStudents, predictExistingStudent } from '../api'
import { PredictionPanel } from '../components/PredictionPanel'
import type { PredictionResponse, Student } from '../types'

export default function PredictPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [selectedStudentId, setSelectedStudentId] = useState<number | ''>('')
  const [studentPrediction, setStudentPrediction] = useState<PredictionResponse | null>(null)
  const [bulkResult, setBulkResult] = useState<Array<PredictionResponse>>([])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetchStudents().then(setStudents)
  }, [])

  const selectedStudent = useMemo(
    () => students.find((student) => student.id === selectedStudentId) ?? null,
    [selectedStudentId, students],
  )

  return (
    <section className="space-y-6">
      <header className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-brand-500">Predict</p>
        <h2 className="mt-1 text-3xl font-bold text-slate-900">Risk prediction and SHAP waterfall</h2>
        <p className="mt-2 text-slate-600">Run custom predictions, score an existing student, or score a small bulk set for review.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <PredictionPanel />

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Existing student prediction</h3>
          <p className="mt-1 text-sm text-slate-600">Pick a saved student and score their current profile.</p>
          <div className="mt-4 space-y-3">
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              value={selectedStudentId}
              onChange={(event) => setSelectedStudentId(event.target.value ? Number(event.target.value) : '')}
            >
              <option value="">Select a student</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!selectedStudent || busy}
              className="rounded-lg bg-brand-900 px-4 py-2 font-medium text-white disabled:opacity-60"
              onClick={async () => {
                if (!selectedStudent) return
                setBusy(true)
                try {
                  setStudentPrediction(await predictExistingStudent(selectedStudent.id))
                } finally {
                  setBusy(false)
                }
              }}
            >
              {busy ? 'Scoring…' : 'Predict selected student'}
            </button>

            {studentPrediction ? (
              <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">{selectedStudent?.name}</p>
                <p>
                  Risk: {((studentPrediction.risk_score ?? studentPrediction.probability) * 100).toFixed(1)}% ({studentPrediction.risk_label ?? studentPrediction.label})
                </p>
                <p>Top factor: {studentPrediction.top_risk_factor}</p>
                <p>Recommendation: {studentPrediction.recommendation}</p>
              </div>
            ) : null}
          </div>
        </article>
      </div>

      <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Bulk student scoring</h3>
        <p className="mt-1 text-sm text-slate-600">Run a small batch prediction for the first three students or any selected subset.</p>
        <button
          type="button"
          className="mt-4 rounded-lg bg-brand-500 px-4 py-2 font-medium text-white"
          onClick={async () => {
            setBusy(true)
            try {
              const subset = students.slice(0, 3).map((student) => student.id)
              const response = await predictBulkStudents(subset)
              setBulkResult(response.items)
            } finally {
              setBusy(false)
            }
          }}
        >
          Predict first 3 students
        </button>

        {bulkResult.length > 0 ? (
          <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Student ID</th>
                  <th className="px-3 py-2">Risk</th>
                  <th className="px-3 py-2">Top factor</th>
                </tr>
              </thead>
              <tbody>
                {bulkResult.map((row) => (
                  <tr key={row.student_id} className="border-t border-slate-100">
                    <td className="px-3 py-2">{row.student_id}</td>
                    <td className="px-3 py-2">{((row.risk_score ?? row.probability) * 100).toFixed(1)}%</td>
                    <td className="px-3 py-2">{row.top_risk_factor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </article>
    </section>
  )
}
