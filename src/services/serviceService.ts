import { apiClient } from './apiClient'
import type { Paginated, Service } from '../types/hotel'

export interface ServiceSearchParams {
  kw?: string
  min_price?: number
  max_price?: number
  page?: number
}

export async function listServices(
  params: ServiceSearchParams = {},
): Promise<Paginated<Service>> {
  const { data } = await apiClient.get<Paginated<Service>>('/services/', {
    params,
  })
  return data
}
