import { render, screen } from '@testing-library/react'
import { vi, test, expect } from 'vitest'

// mock heavy visual components to avoid importing chart libs in tests
vi.mock('../components/KpiGrid', () => ({ KpiGrid: () => <div data-testid="kpi-grid" /> }))
vi.mock('../components/PredictionPanel', () => ({ PredictionPanel: () => <div data-testid="prediction-panel" /> }))
vi.mock('../components/RiskCharts', () => ({ RiskCharts: () => <div data-testid="risk-charts" /> }))
vi.mock('../components/StudentTable', () => ({ StudentTable: () => <div data-testid="student-table" /> }))

// mock API calls to avoid network/XHR in test environment
vi.mock('../api', () => ({
  fetchKpis: async () => ({ total_students: 2, average_attendance: 80, average_marks: 75, high_risk_students: 0, medium_risk_students: 1, low_risk_students: 1 }),
  fetchRiskDistribution: async () => ({ high: 0, medium: 1, low: 1 }),
  fetchStudents: async () => ([{ id: '1', name: 'Test', attendance_pct: 80, avg_marks: 75, assignment_completion_rate: 80, study_hours_score: 60, risk_probability: 0.1, risk_level: 'low' }]),
  createStudent: async () => ({}),
  setAuthToken: () => {},
  saveToken: () => {},
}))

import App from '../App'

test('renders header when token set', async () => {
  // set token in localStorage to emulate logged-in user
  localStorage.setItem('edupredict_token', 'test-token')
  render(<App />)
  const heading = await screen.findByText(/EduPredict AI Dashboard/i)
  expect(heading).toBeInTheDocument()
})
