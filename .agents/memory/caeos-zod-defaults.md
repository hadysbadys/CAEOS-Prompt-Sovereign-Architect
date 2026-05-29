---
name: CAEOS Zod Defaults
description: كيفية تمرير قيم افتراضية صحيحة لـ Zod schemas المتداخلة
---

# Zod Default Values في CAEOS

## المشكلة
```ts
const ForecastMetric = z.object({
  score: z.number().default(0),
  labelAr: z.string().default(""),
  // ...
});

// ❌ خطأ TypeScript — {} لا يرضي المطلوب
ForecastMetric.default({});
```

## الحل
```ts
// ✅ تعريف الكائن كاملاً بكل الحقول
const defaultMetric = { score: 0, labelAr: "", labelEn: "", status: "stable", detailsAr: "", detailsEn: "" };
ForecastMetric.default(defaultMetric);
```

**Why:** Zod يتحقق من type الـ default value في وقت التعريف، ليس وقت التنفيذ. `{}` لا يتطابق مع الـ schema الكامل.

**How to apply:** دائماً عرّف كائن افتراضي كامل الحقول قبل استخدامه في `.default()`.
