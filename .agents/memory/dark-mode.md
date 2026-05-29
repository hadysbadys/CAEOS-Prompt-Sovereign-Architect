---
name: CAEOS Dark Mode Implementation
description: كيفية تطبيق dark/light mode في CAEOS — CSS filter approach بدل Tailwind dark: variants
---

# CAEOS Dark Mode

**The rule:** Dark mode IS the default design. Light mode is applied via CSS filter invert on the root div — NOT by adding `dark:` Tailwind classes throughout.

**Why:** The entire codebase uses hardcoded dark Tailwind utility classes (e.g. `bg-[#070b13]`, `text-gray-200`). Adding `dark:` variants to ~2500 lines of JSX would be a massive, risky refactor. The CSS filter approach is safe and non-breaking.

**How to apply:**
```tsx
<div
  style={!darkMode ? { filter: "invert(0.92) hue-rotate(180deg) saturate(0.85) brightness(1.08)" } : {}}
>
```
- `darkMode = true` → normal (dark) rendering, no filter applied
- `darkMode = false` → CSS filter inverts the entire UI to produce a light mode
- State persisted in `localStorage` key `caeos_dark_mode`
- Defaults to dark mode (`localStorage.getItem("caeos_dark_mode") !== "false"`)

**Toggle button:** Moon/Sun icon in header, uses `setDarkMode(d => !d)`
