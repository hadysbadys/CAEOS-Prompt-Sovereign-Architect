---
name: CAEOS Video Background Fix
description: Hero section background video visibility + light mode counter-filter
---

## المشكلة
فيديو الخلفية في قسم الهيرو غير مرئي بسبب:
1. `opacity-[0.07]` = 7% شفافية منخفضة جداً
2. في وضع النهار: CSS filter على root div يُقلب الفيديو أيضاً

## الحل المُطبَّق
```tsx
// في App.tsx — container الفيديو
<div
  style={!darkMode ? { filter: "invert(1) hue-rotate(180deg)" } : {}}
>
  <video
    style={{ opacity: darkMode ? 0.20 : 0.18 }}
  />
  <div className={`gradient ${darkMode ? "from-[#04060b]/40 ..." : "from-white/40 ..."}`} />
</div>
```

## القاعدة
عند تطبيق CSS filter على عنصر parent، الـ children تتأثر. لعكس التأثير، طبّق نفس الـ filter على الـ child (invert(1) hue-rotate(180deg) مرتين = بدون تأثير).

**Why:** الغرادينت overlay كان يستخدم لون dark fixed (#04060b) حتى في light mode، مما يجعله مرئياً بشكل مُشوَّه بعد filter inversion.
