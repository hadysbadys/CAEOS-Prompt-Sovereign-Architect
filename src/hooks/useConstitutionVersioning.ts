import { useRef, useCallback } from "react";

export interface VersioningDeps {
  constitution: any;
  locale: "ar" | "en";
  setConstitutionVersions: (v: any[]) => void;
  setLoadingVersions: (v: boolean) => void;
  setCompareVersionA: (v: any) => void;
  setCompareVersionB: (v: any) => void;
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
}

export function useConstitutionVersioning(deps: VersioningDeps) {
  const depsRef = useRef(deps);
  depsRef.current = deps;

  const saveConstitutionVersion = useCallback(async (proj: any, constitutionData: any, ratifier: string) => {
    try {
      await fetch("/api/constitution-versions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: proj?.dbId || null,
          intentHash: constitutionData.hash,
          laws: constitutionData.laws,
          hash: constitutionData.hash,
          voiceSummaryAr: constitutionData.voiceSummaryAr,
          voiceSummaryEn: constitutionData.voiceSummaryEn,
          changeSummaryAr: "إصدار جديد من الدستور الهندسي",
          changeSummaryEn: "New constitutional engineering version",
          ratifier: ratifier || null,
        }),
      });
    } catch (_) { /* non-fatal */ }
  }, []);

  const fetchConstitutionVersions = useCallback(async () => {
    const d = depsRef.current;
    if (!d.constitution?.hash) return;
    d.setLoadingVersions(true);
    d.setConstitutionVersions([]);
    d.setCompareVersionA(null);
    d.setCompareVersionB(null);
    try {
      const res = await fetch(`/api/constitution-versions?intentHash=${encodeURIComponent(d.constitution.hash)}`);
      if (res.ok) {
        const data = await res.json();
        d.setConstitutionVersions(data.versions || []);
      }
    } catch (_) {}
    d.setLoadingVersions(false);
  }, []);

  const computeLawDiff = useCallback((lawsA: any[], lawsB: any[]) => {
    const maxLen = Math.max(lawsA?.length || 0, lawsB?.length || 0);
    return Array.from({ length: maxLen }, (_, i) => {
      const la = lawsA?.[i];
      const lb = lawsB?.[i];
      return {
        la, lb, idx: i,
        changed: la && lb && (la.descriptionAr !== lb.descriptionAr || la.titleAr !== lb.titleAr),
        added: !la && !!lb,
        removed: !!la && !lb,
      };
    });
  }, []);

  return { saveConstitutionVersion, fetchConstitutionVersions, computeLawDiff };
}
