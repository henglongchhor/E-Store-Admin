export interface ApiResponse<T> {
  success: boolean
  status: number
  message: string
  data: T
  timestamp: string
}

export interface PageSort {
  unsorted: boolean
  sorted: boolean
  empty: boolean
}

export interface Pageable {
  pageNumber: number
  pageSize: number
  sort: PageSort
  offset: number
  unpaged: boolean
  paged: boolean
}

export interface PageResponse<T> {
  content: T[]
  pageable?: Pageable
  totalElements: number
  totalPages: number
  last: boolean
  numberOfElements: number
  size: number
  number: number
  sort?: PageSort
  first: boolean
  empty: boolean
}

export interface Category {
  id: string | number
  name: string
  description?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface CategoryPayload {
  name: string
  description?: string
}

export interface ProductImage {
  id: number
  productId: number
  imageUrl: string
  isPrimary: boolean
  createdAt?: string
}

export interface ProductVariant {
  id: number
  productId: number
  sku: string
  color?: string | null
  storage?: string | null
  price: number
  status: string
}

export interface Product {
  id: number
  categoryId: number
  categoryName?: string | null
  brandId?: number | null
  brandName?: string | null
  name: string
  description?: string | null
  sku?: string | null
  costPrice?: number
  price: number
  warrantyMonths?: number
  status: string
  createdAt?: string
  updatedAt?: string
  images?: ProductImage[]
  variants?: ProductVariant[]
}

export interface ProductPayload {
  categoryId: number
  brandId?: number
  name: string
  description?: string
  sku?: string
  costPrice?: number
  price: number
  warrantyMonths?: number
  status?: string
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'

export interface OrderItem {
  productId: string | number
  productName: string
  quantity: number
  unitPrice: number
}

export interface Order {
  id: string | number
  userId?: string
  customerName?: string
  customerEmail?: string
  status: OrderStatus
  totalAmount: number
  items?: OrderItem[]
  createdAt: string
  updatedAt?: string
}
