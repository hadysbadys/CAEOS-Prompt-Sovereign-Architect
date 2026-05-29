# CAEOS — خطة تطوير نظام الأوضاع
## Dark/Light Mode Revolution Plan
**التاريخ:** 29 مايو 2026

---

## المرحلة 1: CSS Custom Properties Foundation

### 1A: إضافة CSS Variables لكل theme في index.css
- `:root` — Dark Mode variables (الأصل)
- `[data-theme="light"]` — Light Mode overrides
- المتغيرات: surface, text, border, accent, glass, shadow

### 1B: تحديث utility classes لاستخدام Variables
- `.glass-card` → `background: var(--surface-card)`
- `.stage-section-header` → `background: var(--surface-header)`
- `.stat-card` → `background: var(--surface-card-alt)`
- `.btn-ghost` → `background: var(--surface-ghost)`, `color: var(--text-secondary)`
- `.law-card` → `background: var(--surface-law)`
- `.decision-opt-card` → `background: var(--surface-decision)`

### 1C: Light Mode Tailwind overrides في CSS
- Override لكل `bg-[#09101f]`, `bg-[#050810]`, `bg-[#06090f]`, `bg-[#070b13]`
- Override لـ `text-gray-400`, `text-gray-500`, `text-gray-300`, `text-white`
- Override لـ `border-emerald-950/X` في Light Mode

---

## المرحلة 2: App.tsx Switch

### 2A: إزالة filter style
```jsx
// قبل:
style={!darkMode ? { filter: "invert(1) hue-rotate(180deg) saturate(0.85) brightness(1.04)" } : {}}

// بعد: بلا style (نظيف)
```

### 2B: إضافة data-theme useEffect
```jsx
useEffect(() => {
  document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark', darkMode);
  document.documentElement.classList.toggle('light', !darkMode);
}, [darkMode]);
```

### 2C: تنظيف .lm-natural
- إزالة className="lm-natural" من الفيديو والصور
- الفيديو الآن يُعرض بشكل طبيعي في كلا الوضعين

---

## المرحلة 3: Light Mode Design Tokens

### ألوان الخلفية:
```
--surface-bg: #f8fafc         (خلفية الصفحة)
--surface-alt: #f1f5f9        (خلفية بديلة)
--surface-card: rgba(255,255,255,0.92)   (الكروت)
--surface-header: rgba(255,255,255,0.96) (الهيدر)
--surface-input: #ffffff       (حقول الإدخال)
--surface-ghost: rgba(0,0,0,0.04) (أزرار ghost)
```

### ألوان النصوص:
```
--text-1: #0f172a   (النص الأساسي — غامق جداً)
--text-2: #1e293b   (النص الثانوي)
--text-3: #475569   (النص المُعتَّم)
--text-4: #64748b   (النص الخافت)
--text-code: #0f172a (الكود)
```

### ألوان الحدود:
```
--border-1: rgba(0,0,0,0.07)
--border-2: rgba(0,0,0,0.12)
--border-accent: rgba(16,185,129,0.2)
--border-strong: rgba(16,185,129,0.35)
```

### ألوان الـ Accent:
```
--accent: #059669       (Emerald أغمق للـ Light BG)
--accent-soft: rgba(5,150,105,0.1)
--accent-glow: rgba(5,150,105,0.2)
```

---

## المرحلة 4: Advanced Features

### 4A: Smooth Transition
```css
*, *::before, *::after {
  transition: background-color 0.25s ease, color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
```

### 4B: System Preference Auto-detect
```jsx
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
```

### 4C: Print Mode
```css
@media print {
  [data-theme="dark"] { /* force light for print */ }
}
```

### 4D: Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; }
}
```

---

## الملفات المتأثرة:
1. `src/index.css` — إعادة كتابة شاملة مع CSS variables + light mode overrides
2. `src/App.tsx` — إزالة filter style + إضافة data-theme useEffect + تنظيف lm-natural
3. `CAEOS_THEME_REPORT_2026.md` — التقرير (هذا الملف)
4. `CAEOS_THEME_PLAN_2026.md` — الخطة (هذا الملف)
5. `replit.md` — تحديث الحالة

---

## التقييم المتوقع بعد التنفيذ: 92/100
