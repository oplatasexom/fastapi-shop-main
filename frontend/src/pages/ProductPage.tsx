import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, formatPrice, productImageUrl } from '../api'
import { useCart } from '../context/CartContext'
import type { Product } from '../types'
import styles from './ProductPage.module.css'

export function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    if (!id) return

    setLoading(true)
    setError(null)
    setAdded(false)

    api
      .getProduct(Number(id))
      .then(setProduct)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = async () => {
    if (!product) return

    setAdding(true)
    try {
      await addItem(product.id, quantity)
      setAdded(true)
      setJustAdded(true)
      window.setTimeout(() => setJustAdded(false), 1500)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Не удалось добавить товар')
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return <div className={styles.state}>Загрузка товара…</div>
  }

  if (error || !product) {
    return (
      <div className={styles.error}>
        <p>{error ?? 'Товар не найден'}</p>
        <Link to="/">Вернуться в каталог</Link>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>
        ← Назад к каталогу
      </Link>

      <div className={styles.layout}>
        <div className={styles.imageWrap}>
          <img
            src={productImageUrl(product.image_url)}
            alt={product.name}
            className={styles.image}
          />
        </div>

        <div className={styles.info}>
          {product.category && (
            <span className={styles.category}>{product.category.name}</span>
          )}

          <h1 className={styles.title}>{product.name}</h1>
          <p className={styles.price}>{formatPrice(product.price)}</p>

          <p className={styles.description}>
            {product.description ?? 'Описание отсутствует'}
          </p>

          <div className={styles.actions}>
            <label className={styles.quantityLabel}>
              Количество
              <input
                type="number"
                min={1}
                max={99}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className={styles.quantityInput}
              />
            </label>

            <button
              type="button"
              className={`${styles.button} ${justAdded ? styles.buttonAdded : ''}`}
              onClick={() => void handleAddToCart()}
              disabled={adding}
            >
              {justAdded
                ? '✓ Добавлено'
                : adding
                  ? 'Добавляем…'
                  : 'Добавить в корзину'}
            </button>
          </div>

          {added && (
            <p className={styles.success}>
              Товар добавлен.{' '}
              <Link to="/cart">Перейти в корзину →</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
