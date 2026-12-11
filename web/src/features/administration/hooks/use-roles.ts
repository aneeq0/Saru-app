import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/services/api/query-keys'
import { getRole, listRoles, updateRole } from '../api/roles-api'
import type { RoleRecord } from '@/types/entities'

export function useRolesList() {
  return useQuery({
    queryKey: queryKeys.roles.list,
    queryFn: ({ signal }) => listRoles({ page: 1, pageSize: 50 }, signal),
  })
}

export function useRole(id: string) {
  return useQuery({
    queryKey: [...queryKeys.roles.all, 'detail', id],
    queryFn: ({ signal }) => getRole(id, signal),
    enabled: Boolean(id),
  })
}

export function useUpdateRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string
      body: Partial<Pick<RoleRecord, 'name' | 'description' | 'permissions'>>
    }) => updateRole(id, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.roles.all })
    },
  })
}
