// src/components/TopNav.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import styles from './TopNav.module.css'

export default function TopNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className={styles.nav}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>ResumePro</Link>

        <div className={styles.right}>
          {user ? (
            <>
              <Link to="/dashboard" className={styles.link}>הקורות חיים שלי</Link>
              <div className={styles.userWrap}>
                <button
                  className={styles.avatar}
                  onClick={() => setMenuOpen((o) => !o)}
                  title={user.displayName}
                >
                  {user.photoURL
                    ? <img src={user.photoURL} alt={user.displayName} />
                    : <span>{user.displayName?.[0] || '?'}</span>}
                </button>
                {menuOpen && (
                  <div className={styles.dropdown}>
                    <div className={styles.dropUser}>
                      <strong>{user.displayName}</strong>
                      <span>{user.email}</span>
                    </div>
                    <div className={styles.dropDivider} />
                    <button className={styles.dropItem} onClick={() => { navigate('/dashboard'); setMenuOpen(false) }}>
                      הקורות חיים שלי
                    </button>
                    <button className={styles.dropItem} onClick={() => { navigate('/builder'); setMenuOpen(false) }}>
                      + צור קורות חיים חדשים
                    </button>
                    <div className={styles.dropDivider} />
                    <button className={`${styles.dropItem} ${styles.dropDanger}`} onClick={handleLogout}>
                      התנתק
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ padding: '7px 16px', fontSize: 13 }}>
              כניסה
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
