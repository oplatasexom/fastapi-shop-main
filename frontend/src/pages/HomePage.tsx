import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { ProductCard } from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import type { Category, Product } from '../types'
import styles from './HomePage.module.css'

export function HomePage() {
  const { addItem, addItems } = useCart()
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [bulkAdding, setBulkAdding] = useState(false)

  const loadData = useCallback(async (categoryId: number | null) => {
    setLoading(true)
    setError(null)

    try {
      const [categoriesData, productsData] = await Promise.all([
        api.getCategories(),
        categoryId
          ? api.getProductsByCategory(categoryId)
          : api.getProducts(),
      ])

      setCategories(categoriesData)
      setProducts(productsData.products)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить каталог')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData(selectedCategory)
    // Сбрасываем выбор при смене категории — id могут стать невидимыми
    setSelectedIds(new Set())
  }, [selectedCategory, loadData])

  const handleAddToCart = (productId: number, quantity: number) =>
    addItem(productId, quantity)

  const toggleSelect = (productId: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) {
        next.delete(productId)
      } else {
        next.add(productId)
      }
      return next
    })
  }

  const allSelected = products.length > 0 && selectedIds.size === products.length

  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      prev.size === products.length ? new Set() : new Set(products.map((p) => p.id)),
    )
  }

  const clearSelection = () => setSelectedIds(new Set())

  const handleBulkAdd = async () => {
    if (selectedIds.size === 0) return

    setBulkAdding(true)
    try {
      await addItems([...selectedIds].map((productId) => ({ productId })))
      setSelectedIds(new Set())
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Не удалось добавить товары')
    } finally {
      setBulkAdding(false)
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Интернет-магазин</p>
          <h1 className={styles.title}>Найдите то, что нужно</h1>
          <p className={styles.subtitle}>
            Каталог товаров с фильтрацией по категориям и быстрым добавлением в корзину.
          </p>
        </div>
      </section>

      <section className={styles.filters}>
        <button
          type="button"
          className={selectedCategory === null ? styles.chipActive : styles.chip}
          onClick={() => setSelectedCategory(null)}
        >
          Все
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={selectedCategory === category.id ? styles.chipActive : styles.chip}
            onClick={() => setSelectedCategory(category.id)}
          >
            {category.name}
          </button>
        ))}

        {!loading && !error && products.length > 0 && (
          <button
            type="button"
            className={styles.selectAll}
            onClick={toggleSelectAll}
          >
            {allSelected ? 'Снять выбор' : 'Выбрать все'}
          </button>
        )}
      </section>

      {loading && <div className={styles.state}>Загрузка товаров…</div>}

      {error && (
        <div className={styles.error}>
          <p>{error}</p>
          <button type="button" onClick={() => void loadData(selectedCategory)}>
            Повторить
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className={styles.state}>В этой категории пока нет товаров</div>
      )}

      {!loading && !error && products.length > 0 && (
        <section className={styles.grid}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
              selected={selectedIds.has(product.id)}
              onToggleSelect={toggleSelect}
            />
          ))}
        </section>
      )}

      {selectedIds.size > 0 && (
        <div className={styles.bulkBar}>
          <span className={styles.bulkCount}>Выбрано товаров: {selectedIds.size}</span>
          <div className={styles.bulkActions}>
            <button
              type="button"
              className={styles.bulkGhost}
              onClick={clearSelection}
              disabled={bulkAdding}
            >
              Отмена
            </button>
            <button
              type="button"
              className={styles.bulkPrimary}
              onClick={() => void handleBulkAdd()}
              disabled={bulkAdding}
            >
              {bulkAdding ? 'Добавляем…' : `Добавить в корзину (${selectedIds.size})`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
