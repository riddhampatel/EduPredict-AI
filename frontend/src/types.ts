export type Kpis = {
  total_students: number
  average_attendance: number
  average_marks: number
  high_risk_students: number
  medium_risk_students: number
  low_risk_students: number
}

export type Student = {
  id: number
  name: string
  attendance_pct: number
  avg_marks: number
  assignment_completion_rate: number
  study_hours_score: number
  risk_probability: number
  risk_level: 'high' | 'medium' | 'low'
  created_at: string
}

export type PredictionResponse = {
  student_id?: number
  risk_score?: number
  risk_label?: string
  probability: number
  label: string
  shap_values: Record<string, number>
  top_risk_factor?: string
  recommendation?: string
}

export type ModelComparisonRow = {
  model: string
  accuracy: number
  precision: number
  recall: number
  f1: number
  roc_auc: number
}
