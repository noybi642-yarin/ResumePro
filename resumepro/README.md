# ResumePro 🎯

אפליקציית בניית קורות חיים חכמה עם AI, כניסה עם Google, ושמירה אישית בענן.

## Tech Stack

- **React 18** + Vite
- **Firebase** — Authentication (Google) + Firestore
- **Claude AI** (Anthropic API) — לגנרציה מקצועית של קורות חיים
- **React Router v6** — ניהול עמודים

---

## הגדרה ראשונית

### 1. שכפל את הריפו

```bash
git clone https://github.com/YOUR_USERNAME/resumepro.git
cd resumepro
npm install
```

---

### 2. הגדר Firebase

#### יצירת פרויקט
1. לך ל-[https://console.firebase.google.com](https://console.firebase.google.com)
2. לחץ **"Add project"** ← תן שם ← צור
3. לחץ **"Web"** ( `</>` ) ← רשום את האפליקציה ← העתק את `firebaseConfig`

#### הפעלת Google Auth
1. **Authentication** → **Sign-in method** → **Google** → Enable → Save

#### יצירת Firestore
1. **Firestore Database** → **Create database** → **Production mode** → בחר region → Done

#### הוספת Security Rules
1. **Firestore** → **Rules** → החלף בתוכן של `firestore.rules` שבפרויקט → Publish

---

### 3. עדכן `src/firebase.js`

פתח את הקובץ והחלף את הערכים:

```js
const firebaseConfig = {
  apiKey:            "AIzaSy...",
  authDomain:        "my-project.firebaseapp.com",
  projectId:         "my-project",
  storageBucket:     "my-project.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abc123",
}
```

---

### 4. הרץ לוקאלית

```bash
npm run dev
```

פתח [http://localhost:5173](http://localhost:5173)

---

## Deploy ל-GitHub Pages / Vercel

### Vercel (מומלץ)
```bash
npm run build
# גרור את תיקיית dist ל-vercel.com
# או חבר את GitHub Repo ישירות ב-Vercel
```

### GitHub Pages
```bash
npm run build
# העלה את תיקיית dist
```

> **חשוב:** ב-Firebase Console → Authentication → Authorized domains — הוסף את הדומיין של ה-deploy שלך.

---

## מבנה הפרויקט

```
resumepro/
├── src/
│   ├── components/
│   │   ├── TopNav.jsx          # ניווט עליון + תפריט משתמש
│   │   ├── TopNav.module.css
│   │   ├── ProtectedRoute.jsx  # הגנה על עמודים פרטיים
│   │   └── Toast.jsx           # הודעות חולפות
│   ├── hooks/
│   │   └── useAuth.jsx         # Context לניהול Auth גלובלי
│   ├── pages/
│   │   ├── Login.jsx           # דף כניסה עם Google
│   │   ├── Login.module.css
│   │   ├── Dashboard.jsx       # לוח בקרה — קורות חיים שמורים
│   │   ├── Dashboard.module.css
│   │   ├── Builder.jsx         # בונה קורות חיים + Claude AI
│   │   └── Builder.module.css
│   ├── utils/
│   │   ├── db.js               # Firestore CRUD (per-user)
│   │   └── claude.js           # Claude API wrapper
│   ├── styles/
│   │   └── global.css
│   ├── firebase.js             # ← עדכן עם הפרטים שלך
│   └── main.jsx
├── firestore.rules             # העלה ל-Firebase Console
├── index.html
├── vite.config.js
└── package.json
```

---

## איך זה עובד — User Flow

```
/ → /login
        ↓ Google Sign-In
   /dashboard  ← רואה רק את הקורות חיים של המשתמש הזה
        ↓
   /builder    ← יצירה חדשה
   /builder/:id ← עריכת קיים
```

כל קורות חיים ב-Firestore מאוחסנים עם `userId` של המשתמש.
Rules ב-Firestore מונעים גישה בין משתמשים — **אפילו לא דרך ה-API**.

---

## License

MIT
