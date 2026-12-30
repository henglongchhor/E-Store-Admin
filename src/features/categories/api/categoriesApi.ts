import { apiClient } from '../../../services/apiClient'
import type { ApiResponse, Category, CategoryPayload } from '../../../types/api'

const CATEGORIES_PATH = '/api/v1/categories'

function extractCategoryList(data: unknown): Category[] {
  if (Array.isArray(data)) {
    return data as Category[]
  }
  if (data && typeof data === 'object' && 'content' in data) {
    const content = (data as { content?: unknown }).content
    if (Array.isArray(content)) {
      return content as Category[]
    }
  }
  return []
}

export const categoriesApi = {
  async getAll(): Promise<ApiResponse<Category[]>> {
    const response =
      await apiClient.get<ApiResponse<Category[]>>(CATEGORIES_PATH)
    return {
      ...response.data,
      data: extractCategoryList(response.data.data),
    }
  },

  async create(payload: CategoryPayload): Promise<ApiResponse<Category>> {
    const response = await apiClient.post<ApiResponse<Category>>(
      CATEGORIES_PATH,
      payload,
    )
    return response.data
  },

  async update(
    id: string | number,
    payload: CategoryPayload,
  ): Promise<ApiResponse<Category>> {
    const response = await apiClient.put<ApiResponse<Category>>(
      `${CATEGORIES_PATH}/${encodeURIComponent(String(id))}`,
      payload,
    )
    return response.data
  },

  async remove(id: string | number): Promise<ApiResponse<null>> {
    const response = await apiClient.delete<ApiResponse<null>>(
      `${CATEGORIES_PATH}/${encodeURIComponent(String(id))}`,
    )
    return response.data
  },
}
