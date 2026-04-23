// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { loadResumes, deleteResume } from '../utils/db'
import { useToast } from '../components/Toast'
import styles from './Dashboard.module.css'

function ResumeCard({ resume, onDelete, onEdit }) {
  const [deleting, setDeleting] = useState(false)
  const date = resume.updatedAt?.toDate?.()?.toLocaleDateString('he-IL') || '—'

  const handleDelete = async () => {
    if (!confirm('למחוק את קורות החיים הללו?')) return
    setDeleting(true)
    await onDelete(resume.id)
  }

  const styleLabel = { classic: 'קלאסי', modern: 'מודרני', impact: 'Impact' }

  return (
    <div className={styles.resumeCard}>
      <div className={styles.cardPreview}>
        <div className={styles.previewLines}>
          <div className={styles.previewName} />
          <div className={styles.previewTitle} />
          <div className={styles.previewLine} style={{ width: '90%' }} />
          <div className={styles.previewLine} style={{ width: '75%' }} />
          <div className={styles.previewLine} style={{ width: '60%' }} />
          <div className={styles.previewSection} />
          <div className={styles.previewLine} style={{ width: '85%' }} />
          <div className={styles.previewLine} style={{ width: '70%' }} />
        </div>
        <div className={styles.cardHover}>
          <button className="btn btn-primary" style={{ fontSize: 12, padding: '7px 14px' }} onClick={() => onEdit(resume.id)}>
            ערוך
          </button>
        </div>
      </div>

      <div className={styles.cardInfo}>
        <div className={styles.cardTop}>
          <div className={styles.cardName}>
            {resume.personal?.name || 'ללא שם'}
          </div>
          <div className={styles.cardMeta}>
            <span className="badge">{styleLabel[resume.style] || resume.style}</span>
          </div>
        </div>
        <div className={styles.cardTitle}>{resume.personal?.title || ''}</div>
        <div className={styles.cardDate}>עודכן: {date}</div>
        <div className={styles.cardActions}>
          <button className="btn btn-outline" style={{ fontSize: 12, padding: '6px 12px', flex: 1 }} onClick={() => onEdit(resume.id)}>
            ערוך
          </button>
          <button
            className="btn"
            style={{ fontSize: 12, padding: '6px 12px', background: '#fef2f2', color: 'var(--danger)', border: '1px solid #fecaca' }}
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? <span className="spinner spinner-dark" style={{ width: 12, height: 12 }} /> : 'מחק'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const toast     = useToast()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    loadResumes(user.uid)
      .then(setResumes)
      .finally(() => setLoading(false))
  }, [user])

  const handleDelete = async (id) => {
    await deleteResume(id)
    setResumes((r) => r.filter((x) => x.id !== id))
    toast('קורות החיים נמחקו')
  }

  const handleEdit = (id) => navigate(`/builder/${id}`)

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>
              שלום, {user?.displayName?.split(' ')[0]} 👋
            </h1>
            <p className={styles.sub}>
              {resumes.length > 0
                ? `${resumes.length} קורות חיים שמורים`
                : 'עדיין אין קורות חיים — צור את הראשון!'}
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/builder')}>
            + קורות חיים חדשים
          </button>
        </div>

        {loading ? (
          <div className={styles.loadWrap}>
            <div className="spinner spinner-dark" style={{ width: 24, height: 24 }} />
          </div>
        ) : resumes.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📄</div>
            <h2>עדיין אין קורות חיים</h2>
            <p>לחץ על "קורות חיים חדשים" כדי להתחיל לבנות</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/builder')}>
              + צור עכשיו
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {resumes.map((r) => (
              <ResumeCard
                key={r.id}
                resume={r}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
