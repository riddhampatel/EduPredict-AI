import { useEffect, useState } from 'react'

import { createStudent, fetchKpis, fetchRiskDistribution, fetchStudents } from '../api'
import { KpiGrid } from '../components/KpiGrid'
import { PredictionPanel } from '../components/PredictionPanel'
import { RiskCharts } from '../components/RiskCharts'
import { StudentTable } from '../components/StudentTable'
import type { Kpis, Student } from '../types'

const seedStudents = [
  { name: 'Aarav Singh', attendance_pct: 72, avg_marks: 66, assignment_completion_rate: 70, study_hours_score: 62 },
  { name: 'Diya Kapoor', attendance_pct: 91, avg_marks: 87, assignment_completion_rate: 93, study_hours_score: 82 },
  { name: 'Kabir Mehta', attendance_pct: 58, avg_marks: 51, assignment_completion_rate: 49, study_hours_score: 40 },
]

export default function Dashboard() {
  const [kpis, setKpis] = useState<Kpis | null>(null)
  const [distribution, setDistribution] = useState<Record<string, number>>({})
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const [kpiData, riskData, studentData] = await Promise.all([
        fetchKpis(),
        fetchRiskDistribution(),
        fetchStudents(),
      ])

      if (studentData.length === 0) {
        for (const student of seedStudents) {
          await createStudent(student)
        }
      }

      const [freshKpis, freshRiskData, freshStudents] = await Promise.all([
        fetchKpis(),
        fetchRiskDistribution(),
        fetchStudents(),
      ])

      setKpis(studentData.length === 0 ? freshKpis : kpiData)
      setDistribution(studentData.length === 0 ? freshRiskData : riskData)
      setStudents(studentData.length === 0 ? freshStudents : studentData)
      setLoading(false)
    }

    load()
  }, [])

  return (
    <section className="space-y-6">
      <header className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-brand-500">Dashboard</p>
        <h2 className="mt-1 text-3xl font-bold text-slate-900">Student performance analytics</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Track overall risk, compare attendance and grades, and inspect student-level SHAP explanations in one place.
        </p>
        <p className="mt-3 text-sm text-slate-500" aria-live="polite">
          {loading ? 'Loading dashboard data...' : `Loaded ${students.length} students`}
        </p>
      </header>

      <KpiGrid data={kpis} />

      {Object.keys(distribution).length > 0 ? <RiskCharts distribution={distribution} /> : null}

      <PredictionPanel />

      <StudentTable students={students} />
    </section>
  )
}
