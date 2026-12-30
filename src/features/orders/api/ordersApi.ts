import { apiClient } from '../../../services/apiClient'
import type { ApiResponse, Order, OrderStatus } from '../../../types/api'

const ORDERS_PATH = '/api/v1/orders'

export const ordersApi = {
  async getAll(): Promise<ApiResponse<Order[]>> {
    const response = await apiClient.get<ApiResponse<Order[]>>(ORDERS_PATH)
    return response.data
  },

  async getById(id: string | number): Promise<ApiResponse<Order>> {
    const response = await apiClient.get<ApiResponse<Order>>(
      `${ORDERS_PATH}/${encodeURIComponent(String(id))}`,
    )
    return response.data
  },

  async updateStatus(
    id: string | number,
    status: OrderStatus,
  ): Promise<ApiResponse<Order>> {
    const response = await apiClient.patch<ApiResponse<Order>>(
      `${ORDERS_PATH}/${encodeURIComponent(String(id))}/status`,
      { status },
    )
    return response.data
  },
}
