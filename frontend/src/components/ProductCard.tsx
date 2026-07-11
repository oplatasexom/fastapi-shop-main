import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice, productImageUrl } from '../api'
import type { Product } from '../types'
import styles from './ProductCard.module.css'

const MAX_QUANTITY = 99

interface ProductCardProps {
  product: Product
  onAddToCart?: (productId: number, quantity: number) => Promise<void>
  selected?: boolean
  onToggleSelect?: (productId: number) => void
}

export function ProductCard({
  product,
  onAddToCart,
  selected = false,
  onToggleSelect,
}: ProductCardProps) {
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [quantity, setQuantity] = useState(1)

  const changeQuantity = (delta: number) => {
    setQuantity((q) => Math.min(MAX_QUANTITY, Math.max(1, q + delta)))
  }

  const handleAdd = async () => {
    if (!onAddToCart || adding) return

    setAdding(true)
    try {
      await onAddToCart(product.id, quantity)
      setAdded(true)
      setQuantity(1)
      window.setTimeout(() => setAdded(false), 1500)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Не удалось добавить товар')
    } finally {
      setAdding(false)
    }
  }

  return (
    <article className={`${styles.card} ${selected ? styles.cardSelected : ''}`}>
      {onToggleSelect && (
        <label
          className={styles.selectBox}
          title="Выбрать для добавления"
        >
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect(product.id)}
          />
        </label>
      )}

      <Link to={`/product/${product.id}`} className={styles.imageLink}>
        <img
          src={productImageUrl(product.image_url)}
          alt={product.name}
          className={styles.image}
          loading="lazy"
        />
      </Link>

      <div className={styles.body}>
        {product.category && (
          <span className={styles.category}>{product.category.name}</span>
        )}

        <Link to={`/product/${product.id}`} className={styles.title}>
          {product.name}
        </Link>

        <p className={styles.description}>
          {product.description ?? 'Описание отсутствует'}
        </p>

        <div className={styles.footer}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          {onAddToCart && (
            <div className={styles.buyRow}>
              <div className={styles.stepper}>
                <button
                  type="button"
                  onClick={() => changeQuantity(-1)}
                  disabled={adding || quantity <= 1}
                  aria-label="Уменьшить количество"
                >
                  −
                </button>
                <span className={styles.stepperValue}>{quantity}</span>
                <button
                  type="button"
                  onClick={() => changeQuantity(1)}
                  disabled={adding || quantity >= MAX_QUANTITY}
                  aria-label="Увеличить количество"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className={`${styles.button} ${added ? styles.buttonAdded : ''}`}
                onClick={() => void handleAdd()}
                disabled={adding}
              >
                {added ? '✓ Добавлено' : adding ? 'Добавляем…' : 'В корзину'}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
