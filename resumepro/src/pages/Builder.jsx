// src/pages/Builder.jsx
import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { saveResume, updateResume, loadResumes } from '../utils/db'
import { callClaude, parseJSON } from '../utils/claude'
import { useToast } from '../components/Toast'
import styles from './Builder.module.css'

const EMPTY_EXP = () => ({ id: Date.now(), role: '', company: '', years: '', description: '', achievements: '' })
const EMPTY_EDU = () => ({ id: Date.now(), degree: '', institution: '', years: '' })

const SYSTEM_PROMPT = (lang, style) => `
You are a professional resume generator.
Generate a high-quality resume from the provided JSON data.
Rules: Do not invent facts. Improve wording professionally. Use strong action verbs.
Style: ${style} (classic=polished full sentences; modern=short sharp bullets; impact=results-driven with metrics emphasis)
Language: ${lang === 'he' ? 'Hebrew — all output in Hebrew' : 'English — all output in English'}
Return ONLY valid JSON:
{
  "name":"...","title":"...","contact":{"email":"...","phone":"...","location":"...","linkedin":"..."},
  "summary":"2-3 professional sentences",
  "experience":[{"role":"...","company":"...","years":"...","bullets":["...","...","..."]}],
  "education":[{"degree":"...","institution":"...","years":"..."}],
  "skills":["..."],
  "ats_score":82,"ats_reason":"brief reason"
}
JSON only.`

export default function Builder() {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const { user }  = useAuth()
  const toast     = useToast()

  const [lang,  setLang]  = useState('he')
  const [style, setStyle] = useState('classic')
  const [personal, setPersonal] = useState({ name:'', title:'', email:'', phone:'', location:'', linkedin:'' })
  const [summary, setSummary]   = useState('')
  const [exps, setExps]         = useState([EMPTY_EXP()])
  const [edus, setEdus]         = useState([EMPTY_EDU()])
  const [skills, setSkills]     = useState([])
  const [skillInput, setSkillInput] = useState('')

  const [result,   setResult]   = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [resumeId, setResumeId] = useState(id || null)
  const [loadingResume, setLoadingResume] = useState(!!id)

  // Load existing resume if editing
  useEffect(() => {
    if (!id || !user) return
    loadResumes(user.uid).then((list) => {
      const found = list.find((r) => r.id === id)
      if (found) {
        setLang(found.language === 'Hebrew' ? 'he' : 'en')
        setStyle(found.style || 'classic')
        setPersonal(found.personal || {})
        setSummary(found.summary || '')
        setExps(found.experience?.length ? found.experience.map(e => ({ ...e, id: Date.now() + Math.random() })) : [EMPTY_EXP()])
        setEdus(found.education?.length  ? found.education.map(e => ({ ...e, id: Date.now() + Math.random() })) : [EMPTY_EDU()])
        setSkills(found.skills || [])
        if (found.generatedResume) setResult(found.generatedResume)
      }
      setLoadingResume(false)
    })
  }, [id, user])

  const buildData = () => ({
    language: lang === 'he' ? 'Hebrew' : 'English',
    style,
    personal,
    summary,
    experience: exps,
    education: edus,
    skills,
  })

  const handleGenerate = async () => {
    if (!personal.name) { toast('הכנס שם מלא'); return }
    setLoading(true)
    try {
      const raw  = await callClaude(SYSTEM_PROMPT(lang, style), JSON.stringify(buildData()), 1400)
      const data = parseJSON(raw)
      setResult(data)
    } catch (e) {
      toast('שגיאה בייצור קורות חיים')
      console.error(e)
    }
    setLoading(false)
  }

  const handleSave = async () => {
    if (!user) return
    if (!personal.name) { toast('הכנס שם מלא לפני שמירה'); return }
    setSaving(true)
    try {
      const data = { ...buildData(), generatedResume: result }
      if (resumeId) {
        await updateResume(resumeId, data)
        toast('קורות החיים עודכנו ✓')
      } else {
        const newId = await saveResume(user.uid, data)
        setResumeId(newId)
        toast('קורות החיים נשמרו ✓')
      }
    } catch (e) {
      toast('שגיאה בשמירה')
      console.error(e)
    }
    setSaving(false)
  }

  const addSkill = () => {
    skillInput.trim().split(',').forEach(s => {
      const sk = s.trim()
      if (sk && !skills.includes(sk)) setSkills(p => [...p, sk])
    })
    setSkillInput('')
  }

  const updateExp = (id, field, val) => setExps(p => p.map(e => e.id === id ? { ...e, [field]: val } : e))
  const updateEdu = (id, field, val) => setEdus(p => p.map(e => e.id === id ? { ...e, [field]: val } : e))

  if (loadingResume) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh' }}>
      <div className="spinner spinner-dark" />
    </div>
  )

  const isHe = lang === 'he'

  return (
    <div className={styles.page}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sideHeader}>
          <div className={styles.sideTitle}>{isHe ? 'בניית קורות חיים' : 'Resume Builder'}</div>
          <div className={styles.sideUser}>
            <img src={user?.photoURL} alt="" className={styles.sideAvatar} />
            <span>{user?.displayName?.split(' ')[0]}</span>
          </div>
        </div>

        <div className={styles.sideBody}>
          {/* Lang */}
          <div className={styles.sideSection}>
            <div className="section-title">{isHe ? 'שפה' : 'Language'}</div>
            <div className={styles.segRow}>
              <button className={`${styles.seg} ${lang === 'he' ? styles.segOn : ''}`} onClick={() => setLang('he')}>עברית</button>
              <button className={`${styles.seg} ${lang === 'en' ? styles.segOn : ''}`} onClick={() => setLang('en')}>English</button>
            </div>
          </div>

          {/* Style */}
          <div className={styles.sideSection}>
            <div className="section-title">{isHe ? 'סגנון' : 'Style'}</div>
            <div className={styles.styleRow}>
              {['classic','modern','impact'].map(s => (
                <button key={s} className={`${styles.styleBtn} ${style === s ? styles.styleBtnOn : ''}`} onClick={() => setStyle(s)}>
                  {s === 'classic' ? (isHe ? 'קלאסי' : 'Classic') : s === 'modern' ? (isHe ? 'מודרני' : 'Modern') : 'Impact'}
                </button>
              ))}
            </div>
          </div>

          <div className="divider" />

          {/* Personal */}
          <div className={styles.sideSection}>
            <div className="section-title">{isHe ? 'פרטים אישיים' : 'Personal Details'}</div>
            <div className="field">
              <label>{isHe ? 'שם מלא' : 'Full Name'}</label>
              <input value={personal.name} onChange={e => setPersonal(p => ({ ...p, name: e.target.value }))} placeholder={isHe ? 'ישראל ישראלי' : 'Alex Cohen'} />
            </div>
            <div className="field">
              <label>{isHe ? 'תפקיד' : 'Job Title'}</label>
              <input value={personal.title} onChange={e => setPersonal(p => ({ ...p, title: e.target.value }))} placeholder={isHe ? 'מהנדס תוכנה' : 'Software Engineer'} />
            </div>
            <div className="grid2">
              <div className="field"><label>Email</label><input value={personal.email} onChange={e => setPersonal(p => ({ ...p, email: e.target.value }))} placeholder="email@..." className="ltr" /></div>
              <div className="field"><label>{isHe ? 'טלפון' : 'Phone'}</label><input value={personal.phone} onChange={e => setPersonal(p => ({ ...p, phone: e.target.value }))} /></div>
            </div>
            <div className="grid2">
              <div className="field"><label>{isHe ? 'מיקום' : 'Location'}</label><input value={personal.location} onChange={e => setPersonal(p => ({ ...p, location: e.target.value }))} placeholder={isHe ? 'תל אביב' : 'Tel Aviv'} /></div>
              <div className="field"><label>LinkedIn</label><input value={personal.linkedin} onChange={e => setPersonal(p => ({ ...p, linkedin: e.target.value }))} className="ltr" /></div>
            </div>
          </div>

          <div className="divider" />

          {/* Summary */}
          <div className={styles.sideSection}>
            <div className="section-title">{isHe ? 'תקציר' : 'Summary'}</div>
            <textarea rows={3} value={summary} onChange={e => setSummary(e.target.value)} placeholder={isHe ? 'רקע מקצועי קצר...' : 'Short professional background...'} />
          </div>

          <div className="divider" />

          {/* Experience */}
          <div className={styles.sideSection}>
            <div className="section-title">{isHe ? 'ניסיון תעסוקתי' : 'Work Experience'}</div>
            {exps.map((exp, i) => (
              <div key={exp.id} className={styles.blockCard}>
                <div className={styles.blockHead}>
                  <span>{isHe ? `משרה ${i + 1}` : `Position ${i + 1}`}</span>
                  {exps.length > 1 && <button className={styles.rmBtn} onClick={() => setExps(p => p.filter(e => e.id !== exp.id))}>×</button>}
                </div>
                <div className="field"><label>{isHe ? 'תפקיד' : 'Role'}</label><input value={exp.role} onChange={e => updateExp(exp.id, 'role', e.target.value)} /></div>
                <div className="field"><label>{isHe ? 'חברה' : 'Company'}</label><input value={exp.company} onChange={e => updateExp(exp.id, 'company', e.target.value)} /></div>
                <div className="field"><label>{isHe ? 'שנים' : 'Years'}</label><input value={exp.years} onChange={e => updateExp(exp.id, 'years', e.target.value)} placeholder="2021–2023" /></div>
                <div className="field"><label>{isHe ? 'תיאור' : 'Description'}</label><textarea rows={2} value={exp.description} onChange={e => updateExp(exp.id, 'description', e.target.value)} /></div>
                <div className="field"><label>{isHe ? 'הישגים' : 'Achievements'}</label><textarea rows={2} value={exp.achievements} onChange={e => updateExp(exp.id, 'achievements', e.target.value)} /></div>
              </div>
            ))}
            <button className={styles.addBtn} onClick={() => setExps(p => [...p, EMPTY_EXP()])}>
              {isHe ? '+ הוסף משרה' : '+ Add Position'}
            </button>
          </div>

          <div className="divider" />

          {/* Education */}
          <div className={styles.sideSection}>
            <div className="section-title">{isHe ? 'השכלה' : 'Education'}</div>
            {edus.map((edu, i) => (
              <div key={edu.id} className={styles.blockCard}>
                <div className={styles.blockHead}>
                  <span>{isHe ? `השכלה ${i + 1}` : `Education ${i + 1}`}</span>
                  {edus.length > 1 && <button className={styles.rmBtn} onClick={() => setEdus(p => p.filter(e => e.id !== edu.id))}>×</button>}
                </div>
                <div className="field"><label>{isHe ? 'תואר' : 'Degree'}</label><input value={edu.degree} onChange={e => updateEdu(edu.id, 'degree', e.target.value)} /></div>
                <div className="field"><label>{isHe ? 'מוסד' : 'Institution'}</label><input value={edu.institution} onChange={e => updateEdu(edu.id, 'institution', e.target.value)} /></div>
                <div className="field"><label>{isHe ? 'שנים' : 'Years'}</label><input value={edu.years} onChange={e => updateEdu(edu.id, 'years', e.target.value)} placeholder="2018–2022" /></div>
              </div>
            ))}
            <button className={styles.addBtn} onClick={() => setEdus(p => [...p, EMPTY_EDU()])}>
              {isHe ? '+ הוסף השכלה' : '+ Add Education'}
            </button>
          </div>

          <div className="divider" />

          {/* Skills */}
          <div className={styles.sideSection}>
            <div className="section-title">{isHe ? 'כישורים' : 'Skills'}</div>
            <div className={styles.skillTags}>
              {skills.map(sk => (
                <span key={sk} className={styles.skillTag}>
                  {sk}
                  <button onClick={() => setSkills(p => p.filter(s => s !== sk))}>×</button>
                </span>
              ))}
            </div>
            <div className={styles.skillRow}>
              <input
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { addSkill(); e.preventDefault() } }}
                placeholder={isHe ? 'Python, ניהול...' : 'Python, Management...'}
              />
              <button className="btn btn-outline" style={{ fontSize: 12, padding: '6px 12px', whiteSpace: 'nowrap' }} onClick={addSkill}>
                {isHe ? '+ הוסף' : '+ Add'}
              </button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className={styles.sideFooter}>
          <button className="btn btn-primary" style={{ width: '100%', marginBottom: 8 }} onClick={handleGenerate} disabled={loading}>
            {loading ? <><span className="spinner" />{'  '}{isHe ? 'מייצר...' : 'Generating...'}</> : `✦ ${isHe ? 'צור קורות חיים' : 'Generate Resume'}`}
          </button>
          <button className="btn btn-outline" style={{ width: '100%', fontSize: 13 }} onClick={handleSave} disabled={saving}>
            {saving ? <><span className="spinner spinner-dark" />{'  '}{isHe ? 'שומר...' : 'Saving...'}</> : `💾 ${isHe ? 'שמור' : 'Save'}`}
          </button>
        </div>
      </aside>

      {/* Canvas */}
      <main className={styles.canvas}>
        {!result && !loading && (
          <div className={styles.emptyCanvas}>
            <div className={styles.emptyIcon}>✦</div>
            <h2>{isHe ? 'מלא את הפרטים וצור קורות חיים' : 'Fill in your details and generate'}</h2>
            <p>{isHe ? 'הקורות חיים יופיעו כאן אחרי הגנרציה' : 'Your resume will appear here after generation'}</p>
          </div>
        )}

        {loading && (
          <div className={styles.loadCanvas}>
            <div className="spinner spinner-dark" style={{ width: 28, height: 28 }} />
            <p style={{ color: 'var(--text-2)', fontSize: 14, marginTop: 12 }}>
              {isHe ? 'מייצר קורות חיים מקצועיים...' : 'Generating your professional resume...'}
            </p>
          </div>
        )}

        {result && !loading && (
          <ResumePreview result={result} style={style} isHe={isHe} />
        )}
      </main>
    </div>
  )
}

function ResumePreview({ result, style, isHe }) {
  const c = result.contact || {}

  const sectionLabel = {
    summary:    isHe ? 'תקציר מקצועי'   : 'Professional Summary',
    experience: isHe ? 'ניסיון תעסוקתי' : 'Work Experience',
    education:  isHe ? 'השכלה'           : 'Education',
    skills:     isHe ? 'כישורים'         : 'Skills',
  }

  const contactParts = [c.email, c.phone, c.location, c.linkedin].filter(Boolean)

  return (
    <div className={`${styles.resumeDoc} ${styles[`style_${style}`]} ${isHe ? styles.rtl : ''}`}>
      {/* Header */}
      <div className={styles.rdHeader}>
        <h1 className={styles.rdName}>{result.name}</h1>
        <div className={styles.rdTitle}>{result.title}</div>
        <div className={styles.rdContact}>
          {contactParts.map((p, i) => <span key={i}>{p}</span>)}
        </div>
      </div>

      {/* Summary */}
      {result.summary && (
        <section className={styles.rdSection}>
          <div className={styles.rdSectionTitle}>{sectionLabel.summary}</div>
          <p className={styles.rdSummary}>{result.summary}</p>
        </section>
      )}

      {/* Experience */}
      {result.experience?.length > 0 && (
        <section className={styles.rdSection}>
          <div className={styles.rdSectionTitle}>{sectionLabel.experience}</div>
          {result.experience.map((exp, i) => (
            <div key={i} className={styles.rdExpEntry}>
              <div className={styles.rdExpHeader}>
                <span className={styles.rdExpRole}>{exp.role}</span>
                <span className={styles.rdExpDates}>{exp.years}</span>
              </div>
              <div className={styles.rdExpCompany}>{exp.company}</div>
              <ul className={styles.rdBullets}>
                {exp.bullets?.map((b, j) => <li key={j}>{b}</li>)}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {result.education?.length > 0 && (
        <section className={styles.rdSection}>
          <div className={styles.rdSectionTitle}>{sectionLabel.education}</div>
          {result.education.map((edu, i) => (
            <div key={i} className={styles.rdEduEntry}>
              <div>
                <div className={styles.rdEduDeg}>{edu.degree}</div>
                <div className={styles.rdEduInst}>{edu.institution}</div>
              </div>
              <div className={styles.rdEduYear}>{edu.years}</div>
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {result.skills?.length > 0 && (
        <section className={styles.rdSection}>
          <div className={styles.rdSectionTitle}>{sectionLabel.skills}</div>
          <div className={styles.rdSkills}>
            {result.skills.map((sk, i) => <span key={i} className={styles.rdSkill}>{sk}</span>)}
          </div>
        </section>
      )}

      {/* ATS */}
      {result.ats_score && (
        <div className={styles.atsRow}>
          <span className={styles.atsNum}>{result.ats_score}/100</span>
          <div>
            <div className={styles.atsLabel}>ATS Score</div>
            <div className={styles.atsBar}><div className={styles.atsFill} style={{ width: result.ats_score + '%' }} /></div>
            <div className={styles.atsReason}>{result.ats_reason}</div>
          </div>
        </div>
      )}
    </div>
  )
}
