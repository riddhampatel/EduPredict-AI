import { useState } from 'react'

import { scorePrediction } from '../api'
import type { PredictionResponse } from '../types'

const initialState = {
  attendance_pct: 70,
  avg_marks: 65,
  assignment_completion_rate: 70,
  study_hours_score: 60,
}

export const PredictionPanel = () => {
  const [form, setForm] = useState(initialState)
  const [result, setResult] = useState<PredictionResponse | null>(null)
  const [loading, setLoading] = useState(false)

  const onPredict = async () => {
    setLoading(true)
    try {
      const response = await scorePrediction(form)
      setResult(response)
    } finally {
      setLoading(false)
    }
  }

  const sortedShap = result
    ? Object.entries(result.shap_values).sort((a, b) => Math.abs(Number(b[1])) - Math.abs(Number(a[1])))
    : []
  const riskScore = result?.risk_score ?? result?.probability
  const riskLabel = result?.risk_label ?? result?.label

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-lg font-semibold text-slate-900">SHAP Dashboard</h3>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {Object.entries(form).map(([key, value]) => (
          <label key={key} className="text-sm text-slate-600">
            <span className="capitalize">{key.replaceAll('_', ' ')}</span>
            <input
              type="number"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={value}
              min={0}
              max={100}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  [key]: Number(event.target.value),
                }))
              }
            />
          </label>
        ))}
      </div>

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={onPredict}
          disabled={loading}
          className="rounded-lg bg-brand-500 px-4 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? 'Scoring...' : 'Predict Risk'}
        </button>
        <div aria-live="polite" className="text-sm text-slate-600 self-center">
          {result ? `Risk ${((riskScore ?? 0) * 100).toFixed(1)}% (${riskLabel ?? 'unknown'})` : ''}
        </div>
      </div>

      {result ? (
        <div className="mt-4 rounded-lg bg-slate-50 p-4">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-700">
            {result.top_risk_factor ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-800">
                Top factor: {result.top_risk_factor.replaceAll('_', ' ')}
              </span>
            ) : null}
            {result.recommendation ? (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                {result.recommendation}
              </span>
            ) : null}
          </div>
          <p className="text-base font-semibold text-slate-900">Feature contributions</p>
          <div className="mt-3 space-y-3">
            {sortedShap.map(([feature, contribution]) => {
              const val = Number(contribution)
              const width = Math.min(100, Math.abs(val) * 4) // scale for visibility
              const isPositive = val >= 0
              return (
                <div key={feature} className="flex items-center gap-3" tabIndex={0} aria-label={`${feature.replaceAll('_', ' ')} contribution ${val.toFixed(2)}`}>
                  <div className="w-40 text-sm text-slate-700 capitalize">{feature.replaceAll('_', ' ')}</div>
                  <div className="flex-1">
                    <div className="relative h-6 rounded bg-slate-100" role="presentation">
                      <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(width)}
                        aria-label={`${feature.replaceAll('_', ' ')} contribution`}
                        className={`absolute top-0 left-0 h-6 rounded ${isPositive ? 'bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                  <div className="w-24 text-right text-sm text-slate-700">{val.toFixed(2)}</div>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </article>
  )
}
