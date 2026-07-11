import type {
  CartMap,
  CartResponse,
  Category,
  Product,
  ProductListResponse,
} from '../types'

const API_BASE = import.meta.env.VITE_API_URL ?? ''

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail ?? 'Request failed')
  }

  return response.json() as Promise<T>
}

export const api = {
  getCategories: () => request<Category[]>('/api/categories'),

  getCategory: (id: number) => request<Category>(`/api/categories/${id}`),

  getProducts: () => request<ProductListResponse>('/api/products'),

  getProduct: (id: number) => request<Product>(`/api/products/${id}`),

  getProductsByCategory: (categoryId: number) =>
    request<ProductListResponse>(`/api/products/category/${categoryId}`),

  getCartDetails: (cart: CartMap) =>
    request<CartResponse>('/api/cart', {
      method: 'POST',
      body: JSON.stringify(cart),
    }),

  addToCart: (productId: number, quantity: number, cart: CartMap) =>
    request<{ cart: CartMap }>('/api/cart/add', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity, cart }),
    }),

  addToCartBulk: (
    items: { product_id: number; quantity: number }[],
    cart: CartMap,
  ) =>
    request<{ cart: CartMap }>('/api/cart/add-bulk', {
      method: 'POST',
      body: JSON.stringify({ items, cart }),
    }),

  updateCartItem: (productId: number, quantity: number, cart: CartMap) =>
    request<{ cart: CartMap }>('/api/cart/update', {
      method: 'PUT',
      body: JSON.stringify({ product_id: productId, quantity, cart }),
    }),

  removeFromCart: (productId: number, cart: CartMap) =>
    request<{ cart: CartMap }>(`/api/cart/remove/${productId}`, {
      method: 'DELETE',
      body: JSON.stringify({ cart }),
    }),
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(price)
}

export function productImageUrl(imageUrl: string | null): string {
  if (!imageUrl) {
    return 'https://placehold.co/400x400/e8e4df/6b6560?text=No+Image'
  }
  if (imageUrl.startsWith('http')) {
    return imageUrl
  }
  return `${API_BASE}${imageUrl}`
}
