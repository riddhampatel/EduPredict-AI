import type { Student } from '../types'

type Props = {
  students: Student[]
}

export const StudentTable = ({ students }: Props) => {
  return (
    <article aria-label="Student table" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-lg font-semibold text-slate-900">Students</h3>

      {/* Desktop/table view */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">List of students and risk metrics</caption>
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th scope="col" className="px-3 py-2">Name</th>
              <th scope="col" className="px-3 py-2">Attendance</th>
              <th scope="col" className="px-3 py-2">Marks</th>
              <th scope="col" className="px-3 py-2">Assignments</th>
              <th scope="col" className="px-3 py-2">Study Score</th>
              <th scope="col" className="px-3 py-2">Risk %</th>
              <th scope="col" className="px-3 py-2">Risk Level</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-t border-slate-100" tabIndex={0}>
                <td className="px-3 py-2">{student.name}</td>
                <td className="px-3 py-2">{student.attendance_pct}%</td>
                <td className="px-3 py-2">{student.avg_marks}%</td>
                <td className="px-3 py-2">{student.assignment_completion_rate}%</td>
                <td className="px-3 py-2">{student.study_hours_score}</td>
                <td className="px-3 py-2">{(student.risk_probability * 100).toFixed(1)}%</td>
                <td className="px-3 py-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      student.risk_level === 'high'
                        ? 'bg-red-100 text-red-700'
                        : student.risk_level === 'medium'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {student.risk_level}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile/card view */}
      <div className="space-y-3 md:hidden">
        {students.map((student) => (
          <div key={student.id} tabIndex={0} className="rounded-lg border border-slate-100 p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-slate-900">{student.name}</div>
              <div className="text-xs text-slate-500">{(student.risk_probability * 100).toFixed(1)}%</div>
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-sm text-slate-600">
              <div>
                <dt className="font-medium">Attendance</dt>
                <dd>{student.attendance_pct}%</dd>
              </div>
              <div>
                <dt className="font-medium">Marks</dt>
                <dd>{student.avg_marks}%</dd>
              </div>
              <div>
                <dt className="font-medium">Assignments</dt>
                <dd>{student.assignment_completion_rate}%</dd>
              </div>
              <div>
                <dt className="font-medium">Study Score</dt>
                <dd>{student.study_hours_score}</dd>
              </div>
              <div>
                <dt className="font-medium">Risk Level</dt>
                <dd>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    student.risk_level === 'high'
                      ? 'bg-red-100 text-red-700'
                      : student.risk_level === 'medium'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                  }`}
                  >
                    {student.risk_level}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </article>
  )
}
