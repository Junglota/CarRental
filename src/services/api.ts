export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:5108'

export type UserRole = 'Customer' | 'Employee' | 'Admin'

export type AuthUser = {
  id: number
  fullName: string
  email: string
  role: UserRole
  clientId: number | null
  employeeId: number | null
}

type ApiFetchOptions = RequestInit & {
  skipJson?: boolean
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `Request failed with status ${response.status}`)
  }

  if (options.skipJson || response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export async function getCurrentUser() {
  return apiFetch<AuthUser>('/api/auth/me')
}

export async function getCurrentAdmin() {
  const user = await getCurrentUser()

  if (user.role !== 'Admin') {
    throw new Error('Current user is not an administrator.')
  }

  return user
}

export async function getCurrentStaff() {
  const user = await getCurrentUser()

  if (user.role !== 'Admin' && user.role !== 'Employee') {
    throw new Error('Current user is not staff.')
  }

  return user
}

export async function getCurrentCustomer() {
  const user = await getCurrentUser()

  if (user.role !== 'Customer' || !user.clientId) {
    throw new Error('Current user is not a customer.')
  }

  return user
}
