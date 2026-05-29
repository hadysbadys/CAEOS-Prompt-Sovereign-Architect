---
name: CAEOS App.tsx React Imports
description: قائمة الـ hooks المستوردة من React في App.tsx — مهم لتجنب crash عند إضافة hooks جديدة
---

## React imports في App.tsx

```typescript
import React, { useState, useEffect, useRef } from "react";
```

**Why:** عند إضافة hook جديد (useRef, useCallback, useMemo...) يجب إضافته للـ import وإلا ينهار التطبيق بـ blank screen مع رسالة "error occurred in App component".

**How to apply:** قبل استخدام أي React hook جديد، تحقق أنه موجود في السطر الأول من App.tsx.
