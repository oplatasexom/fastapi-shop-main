export interface Category {
  id: number
  name: string
  slug: string
}

export interface Product {
  id: number
  name: string
  description: string | null
  price: number
  category_id: number
  image_url: string | null
  created_at: string
  category: Category | null
}

export interface ProductListResponse {
  products: Product[]
  total: number
}

export interface CartItem {
  product_id: number
  name: string
  price: number
  quantity: number
  subtotal: number
  image_url: string | null
}

export interface CartResponse {
  items: CartItem[]
  total: number
  items_count: number
}

export type CartMap = Record<number, number>
