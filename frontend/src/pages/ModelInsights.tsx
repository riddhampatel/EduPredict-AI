import { useEffect, useState } from 'react'

import { fetchModelComparison, fetchShapSummary } from '../api'
import type { ModelComparisonRow } from '../types'

type ShapRow = {
  feature: string
  mean_abs_shap: number
}

export default function ModelInsightsPage() {
  const [comparison, setComparison] = useState<ModelComparisonRow[]>([])
  const [shapSummary, setShapSummary] = useState<ShapRow[]>([])

  useEffect(() => {
    fetchModelComparison().then((rows) => setComparison(rows as ModelComparisonRow[]))
    fetchShapSummary().then(setShapSummary)
  }, [])

  const topShap = [...shapSummary].sort((a, b) => a.mean_abs_shap - b.mean_abs_shap)

  return (
    <section className="space-y-6">
      <header className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-brand-500">Model Insights</p>
        <h2 className="mt-1 text-3xl font-bold text-slate-900">Compare models and inspect feature importance</h2>
        <p className="mt-2 text-slate-600">This page surfaces the benchmark table and the global SHAP importance ranking exported from Week 2 and Week 3.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Model comparison</h3>
          <p className="mt-1 text-sm text-slate-600">A CSV-backed benchmark table that can be exported into the README or dashboard screenshots.</p>
          <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Model</th>
                  <th className="px-3 py-2">ROC-AUC</th>
                  <th className="px-3 py-2">F1</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.model} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-medium text-slate-900">{row.model}</td>
                    <td className="px-3 py-2">{row.roc_auc.toFixed(4)}</td>
                    <td className="px-3 py-2">{row.f1.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Global SHAP importance</h3>
          <p className="mt-1 text-sm text-slate-600">Features with higher mean absolute SHAP values have a larger impact on model predictions.</p>
          <div className="mt-4 space-y-3">
            {topShap.map((row) => {
              const width = Math.min(100, row.mean_abs_shap)
              return (
                <div key={row.feature} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{row.feature}</span>
                    <span className="text-slate-500">{row.mean_abs_shap.toFixed(2)}</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100">
                    <div className="h-3 rounded-full bg-brand-500" style={{ width: `${width}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </article>
      </div>
    </section>
  )
}
