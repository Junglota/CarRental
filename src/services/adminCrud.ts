import { apiFetch } from './api'

export type RecordStatus = 'Active' | 'Inactive'

export type BaseCatalog = {
  id: number
  description: string
  status: RecordStatus
}

export async function listResource<T>(path: string) {
  return apiFetch<T[]>(path)
}

export async function createResource<T>(path: string, payload: T) {
  return apiFetch<T>(path, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateResource<T extends { id: number }>(path: string, payload: T) {
  return apiFetch<void>(`${path}/${payload.id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
    skipJson: true,
  })
}

export async function deleteResource(path: string, id: number) {
  return apiFetch<void>(`${path}/${id}`, {
    method: 'DELETE',
    skipJson: true,
  })
}

export function catalogCode(prefix: string, id: number) {
  return `${prefix}-${String(id).padStart(3, '0')}`
}
