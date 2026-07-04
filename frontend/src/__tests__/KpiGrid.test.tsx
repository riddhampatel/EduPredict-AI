import { render, screen } from '@testing-library/react'
import { KpiGrid } from '../components/KpiGrid'

const mockKpis = {
  total_students: 120,
  average_attendance: 92,
  average_marks: 78,
  high_risk_students: 10,
  medium_risk_students: 30,
  low_risk_students: 80,
}

test('renders KPI cards and exposes accessible list semantics', () => {
  render(<KpiGrid data={mockKpis as any} />)

  const list = screen.getByRole('list', { name: /key performance indicators/i })
  expect(list).toBeInTheDocument()

  const items = screen.getAllByRole('listitem')
  expect(items).toHaveLength(6)

  items.forEach((item) => {
    expect(item).toHaveAttribute('tabindex', '0')
  })
})
