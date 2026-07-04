import { render, screen, fireEvent } from '@testing-library/react'
import { test, expect, vi } from 'vitest'

// mock API to avoid network/XHR
vi.mock('../api', () => ({
  setAuthToken: () => {},
  saveToken: () => {},
  fetchKpis: async () => ({}),
  fetchRiskDistribution: async () => ({}),
  fetchStudents: async () => ([]),
  createStudent: async () => ({}),
}))

import App from '../App'

test('switches between login and register views', async () => {
  render(<App />)
  // wait for the create account button in Login
  const createBtn = await screen.findByRole('button', { name: /create an account/i })
  expect(createBtn).toBeInTheDocument()
  fireEvent.click(createBtn)
  const registerHeading = await screen.findByRole('heading', { name: /create account/i })
  expect(registerHeading).toBeInTheDocument()
  const backBtn = screen.getByRole('button', { name: /back to sign in/i })
  expect(backBtn).toBeInTheDocument()
})
