import axios from 'axios'
import type { Kpis, PredictionResponse, Student } from './types'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000',
})

export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common.Authorization
  }
}

export const saveToken = (token: string | null) => {
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem('edupredict_token', token)
    else localStorage.removeItem('edupredict_token')
  }
  setAuthToken(token)
}

export const registerAndLogin = async (email: string, password: string) => {
  try {
    const registerResponse = await api.post('/auth/register', { email, password, role: 'admin' })
    saveToken(registerResponse.data.access_token)
    return registerResponse.data.access_token as string
  } catch {
    const loginResponse = await api.post('/auth/login', { email, password })
    saveToken(loginResponse.data.access_token)
    return loginResponse.data.access_token as string
  }
}

export const login = async (email: string, password: string) => {
  const resp = await api.post('/auth/login', { email, password })
  saveToken(resp.data.access_token)
  return resp.data.access_token as string
}

export const register = async (email: string, password: string, role = 'student') => {
  const resp = await api.post('/auth/register', { email, password, role })
  saveToken(resp.data.access_token)
  return resp.data.access_token as string
}

export const fetchKpis = async (): Promise<Kpis> => {
  const response = await api.get('/analytics/kpis')
  return response.data
}

export const fetchRiskDistribution = async (): Promise<Record<string, number>> => {
  const response = await api.get('/analytics/risk-distribution')
  return response.data
}

export const fetchStudents = async (): Promise<Student[]> => {
  const response = await api.get('/students')
  return response.data
}

export const fetchStudent = async (studentId: number): Promise<Student> => {
  const response = await api.get(`/students/${studentId}`)
  return response.data
}

export const createStudent = async (student: Omit<Student, 'id' | 'risk_probability' | 'risk_level' | 'created_at'>) => {
  const response = await api.post('/students', student)
  return response.data as Student
}

export const updateStudent = async (
  studentId: number,
  student: Partial<Omit<Student, 'id' | 'created_at'>>,
) => {
  const response = await api.put(`/students/${studentId}`, student)
  return response.data as Student
}

export const deleteStudent = async (studentId: number) => {
  const response = await api.delete(`/students/${studentId}`)
  return response.data
}

export const scorePrediction = async (payload: {
  attendance_pct: number
  avg_marks: number
  assignment_completion_rate: number
  study_hours_score: number
}): Promise<PredictionResponse> => {
  const response = await api.post('/predictions/score', payload)
  return response.data
}

export const predictExistingStudent = async (studentId: number): Promise<PredictionResponse> => {
  const response = await api.post(`/predict/student/${studentId}`)
  return response.data
}

export const predictBulkStudents = async (studentIds: number[]) => {
  const response = await api.post('/predict/bulk', { student_ids: studentIds })
  return response.data as { items: PredictionResponse[] }
}

export const fetchModelComparison = async (): Promise<Array<Record<string, unknown>>> => {
  const response = await api.get('/analytics/model-comparison')
  return response.data
}

export const fetchShapSummary = async (): Promise<Array<{ feature: string; mean_abs_shap: number }>> => {
  const response = await api.get('/analytics/shap-summary')
  return response.data
}
