---
name: CAEOS Phase 10 Quick Wins
description: Lazy Loading implementation + Suspense boundaries for heavy components in App.tsx
---

## القاعدة
استخدم `React.lazy()` مع `.then(m => ({ default: m.ComponentName }))` للمكونات التي تُصدَّر كـ named exports.

## المكونات التي تم تحويلها للـ lazy
- ArchitectureGraph, SovereignAgentGuide, SovereignAuditor, SovereignComparison
- SovereignFinalReport, SovereignVoiceNarrator
- VideoModal, TutorialModal
- HealthScoreWidget, AIAdvisor, DriftDetector

## الـ Suspense Boundary
- واحد شامل يغلّف كامل `<main>` section
- اثنان منفصلان للـ VideoModal و TutorialModal (في نهاية الـ JSX)
- Fallback: `<StageLoadingSkeleton variant="analysis" locale={locale} />`
  - **مهم:** prop هو `variant` لا `type`

## البنية
```tsx
// في main section
<Suspense fallback={<StageLoadingSkeleton variant="analysis" locale={locale} />}>
  {/* all content */}
</Suspense>

// للمودالات المشروطة
{showVideoModal && (
  <Suspense fallback={<spinner />}>
    <VideoModal ... />
  </Suspense>
)}
```

**Why:** المكونات الثقيلة (D3.js في ArchitectureGraph ~400KB، SovereignFinalReport 1315 سطر) كانت تُحمَّل كلها عند أول load — Lazy Loading يقسم الـ bundle ويُسرّع الـ FCP بشكل ملحوظ.
