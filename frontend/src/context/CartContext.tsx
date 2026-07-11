import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api } from '../api'
import type { CartMap, CartResponse } from '../types'

const CART_STORAGE_KEY = 'shop_cart'

interface CartContextValue {
  cart: CartMap
  cartDetails: CartResponse | null
  itemsCount: number
  loading: boolean
  addItem: (productId: number, quantity?: number) => Promise<void>
  addItems: (items: { productId: number; quantity?: number }[]) => Promise<void>
  updateItem: (productId: number, quantity: number) => Promise<void>
  removeItem: (productId: number) => Promise<void>
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function loadCartFromStorage(): CartMap {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY)
    return stored ? (JSON.parse(stored) as CartMap) : {}
  } catch {
    return {}
  }
}

function saveCartToStorage(cart: CartMap) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
}

function countItems(cart: CartMap): number {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0)
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartMap>(() => loadCartFromStorage())
  const [cartDetails, setCartDetails] = useState<CartResponse | null>(null)
  const [loading, setLoading] = useState(false)

  const itemsCount = useMemo(() => countItems(cart), [cart])

  const refreshCartDetails = useCallback(async (nextCart: CartMap) => {
    const keys = Object.keys(nextCart)
    if (keys.length === 0) {
      setCartDetails({ items: [], total: 0, items_count: 0 })
      return
    }

    setLoading(true)
    try {
      const details = await api.getCartDetails(nextCart)
      setCartDetails(details)
    } catch {
      setCartDetails(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    saveCartToStorage(cart)
    void refreshCartDetails(cart)
  }, [cart, refreshCartDetails])

  const addItem = useCallback(async (productId: number, quantity = 1) => {
    const { cart: updated } = await api.addToCart(productId, quantity, cart)
    setCart(updated)
  }, [cart])

  const addItems = useCallback(async (items: { productId: number; quantity?: number }[]) => {
    if (items.length === 0) return
    const payload = items.map(({ productId, quantity = 1 }) => ({
      product_id: productId,
      quantity,
    }))
    const { cart: updated } = await api.addToCartBulk(payload, cart)
    setCart(updated)
  }, [cart])

  const updateItem = useCallback(async (productId: number, quantity: number) => {
    const { cart: updated } = await api.updateCartItem(productId, quantity, cart)
    setCart(updated)
  }, [cart])

  const removeItem = useCallback(async (productId: number) => {
    const { cart: updated } = await api.removeFromCart(productId, cart)
    setCart(updated)
  }, [cart])

  const clearCart = useCallback(() => {
    setCart({})
    setCartDetails({ items: [], total: 0, items_count: 0 })
  }, [])

  const value = useMemo(
    () => ({
      cart,
      cartDetails,
      itemsCount,
      loading,
      addItem,
      addItems,
      updateItem,
      removeItem,
      clearCart,
    }),
    [cart, cartDetails, itemsCount, loading, addItem, addItems, updateItem, removeItem, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
