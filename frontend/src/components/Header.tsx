import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import styles from './Header.module.css'

export function Header() {
  const { itemsCount } = useCart()
  const [bump, setBump] = useState(false)
  const prevCount = useRef(itemsCount)

  useEffect(() => {
    if (itemsCount > prevCount.current) {
      setBump(true)
      const timer = window.setTimeout(() => setBump(false), 350)
      prevCount.current = itemsCount
      return () => window.clearTimeout(timer)
    }
    prevCount.current = itemsCount
  }, [itemsCount])

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoMark}>S</span>
          Shop
        </Link>

        <nav className={styles.nav}>
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
            end
          >
            Каталог
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
          >
            Корзина
            {itemsCount > 0 && (
              <span className={`${styles.badge} ${bump ? styles.badgeBump : ''}`}>
                {itemsCount}
              </span>
            )}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
