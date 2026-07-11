import { Link } from 'react-router-dom'
import { formatPrice, productImageUrl } from '../api'
import { useCart } from '../context/CartContext'
import styles from './CartPage.module.css'

export function CartPage() {
  const { cartDetails, loading, updateItem, removeItem, clearCart } = useCart()

  const items = cartDetails?.items ?? []
  const total = cartDetails?.total ?? 0
  const isEmpty = items.length === 0

  const handleQuantityChange = async (productId: number, quantity: number) => {
    try {
      if (quantity < 1) {
        await removeItem(productId)
      } else {
        await updateItem(productId, quantity)
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Не удалось обновить корзину')
    }
  }

  const handleRemove = async (productId: number) => {
    try {
      await removeItem(productId)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Не удалось удалить товар')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Корзина</h1>
          <p className={styles.subtitle}>
            {isEmpty ? 'Корзина пуста' : `${cartDetails?.items_count ?? 0} товар(ов)`}
          </p>
        </div>

        {!isEmpty && (
          <button type="button" className={styles.clearButton} onClick={clearCart}>
            Очистить
          </button>
        )}
      </div>

      {loading && !isEmpty && <div className={styles.state}>Обновление корзины…</div>}

      {isEmpty && (
        <div className={styles.empty}>
          <p>Добавьте товары из каталога</p>
          <Link to="/" className={styles.linkButton}>
            Перейти в каталог
          </Link>
        </div>
      )}

      {!isEmpty && (
        <div className={styles.layout}>
          <ul className={styles.list}>
            {items.map((item) => (
              <li key={item.product_id} className={styles.item}>
                <img
                  src={productImageUrl(item.image_url)}
                  alt={item.name}
                  className={styles.image}
                />

                <div className={styles.itemInfo}>
                  <Link to={`/product/${item.product_id}`} className={styles.itemName}>
                    {item.name}
                  </Link>
                  <p className={styles.itemPrice}>{formatPrice(item.price)}</p>
                </div>

                <div className={styles.controls}>
                  <div className={styles.quantity}>
                    <button
                      type="button"
                      onClick={() => void handleQuantityChange(item.product_id, item.quantity - 1)}
                      aria-label="Уменьшить количество"
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => void handleQuantityChange(item.product_id, item.quantity + 1)}
                      aria-label="Увеличить количество"
                    >
                      +
                    </button>
                  </div>

                  <span className={styles.subtotal}>{formatPrice(item.subtotal)}</span>

                  <button
                    type="button"
                    className={styles.removeButton}
                    onClick={() => void handleRemove(item.product_id)}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className={styles.summary}>
            <h2>Итого</h2>
            <div className={styles.summaryRow}>
              <span>Товары</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className={styles.summaryTotal}>
              <span>К оплате</span>
              <span>{formatPrice(total)}</span>
            </div>
            <button type="button" className={styles.checkoutButton} disabled>
              Оформить заказ
            </button>
            <p className={styles.note}>Оформление заказа пока недоступно — это демо-корзина.</p>
          </aside>
        </div>
      )}
    </div>
  )
}
