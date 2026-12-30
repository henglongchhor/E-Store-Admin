import { apiClient } from '../../../services/apiClient'
import type {
  ApiResponse,
  PageResponse,
  Product,
  ProductPayload,
} from '../../../types/api'

const PRODUCTS_PATH = '/api/v1/products'

export interface GetProductsParams {
  page?: number
  size?: number
}

function normalizePageResponse(
  data: PageResponse<Product> | Product[],
): PageResponse<Product> {
  if (Array.isArray(data)) {
    return {
      content: data,
      totalElements: data.length,
      totalPages: data.length > 0 ? 1 : 0,
      last: true,
      numberOfElements: data.length,
      size: data.length,
      number: 0,
      first: true,
      empty: data.length === 0,
    }
  }
  return data
}

export const productsApi = {
  async getAll(
    params?: GetProductsParams,
  ): Promise<ApiResponse<PageResponse<Product>>> {
    const response = await apiClient.get<
      ApiResponse<PageResponse<Product> | Product[]>
    >(PRODUCTS_PATH, { params })

    return {
      ...response.data,
      data: normalizePageResponse(response.data.data),
    }
  },

  async create(payload: ProductPayload): Promise<ApiResponse<Product>> {
    const response = await apiClient.post<ApiResponse<Product>>(
      PRODUCTS_PATH,
      payload,
    )
    return response.data
  },

  async update(
    id: string | number,
    payload: ProductPayload,
  ): Promise<ApiResponse<Product>> {
    const response = await apiClient.put<ApiResponse<Product>>(
      `${PRODUCTS_PATH}/${encodeURIComponent(String(id))}`,
      payload,
    )
    return response.data
  },

  async remove(id: string | number): Promise<ApiResponse<null>> {
    const response = await apiClient.delete<ApiResponse<null>>(
      `${PRODUCTS_PATH}/${encodeURIComponent(String(id))}`,
    )
    return response.data
  },
}
