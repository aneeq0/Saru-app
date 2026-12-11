import { api } from '@/services/api/client'
import { appendListQuery } from '@/services/api/list-query'
import type { PaginatedRequest, PaginatedResponse } from '@/types/api'
import type { RoleRecord } from '@/types/entities'

export function listRoles(params: PaginatedRequest = { page: 1, pageSize: 50 }, signal?: AbortSignal) {
  const q = appendListQuery({
    page: params.page,
    pageSize: params.pageSize,
    search: params.search,
    sortBy: params.sortBy,
    sortDir: params.sortDir,
  })
  return api.get<PaginatedResponse<RoleRecord>>(`/settings/roles?${q.toString()}`, { signal })
}

export function getRole(id: string, signal?: AbortSignal) {
  return api.get<RoleRecord>(`/settings/roles/${id}`, { signal })
}

export function updateRole(
  id: string,
  body: Partial<Pick<RoleRecord, 'name' | 'description' | 'permissions'>>,
) {
  return api.patch<RoleRecord>(`/settings/roles/${id}`, body)
}
