/**
 * useCheckpoints — Pipeline session persistence
 * Saves progress at each stage to localStorage (+ optionally PostgreSQL).
 * Allows resuming from last completed step after browser refresh or next session.
 */
import { useCallback, useEffect, useRef } from "react";

export interface PipelineCheckpoint {
  sessionId: string;
  projectName: string;
  step: number;
  analysis?: any;
  questions?: any[];
  answers?: string[];
  recommendations?: any[];
  constitution?: any;
  blueprint?: any;
  forecast?: any;
  savedAt: string;
}

const CHECKPOINT_KEY = "caeos_pipeline_checkpoint";
const SESSION_KEY    = "caeos_session_id";

function getOrCreateSessionId(): string {
  let sid = sessionStorage.getItem(SESSION_KEY);
  if (!sid) {
    sid = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(SESSION_KEY, sid);
  }
  return sid;
}

interface CheckpointDeps {
  projectName: string;
  step: number;
  analysis: any;
  questions: any[];
  answers: string[];
  recommendations: any[];
  constitution: any;
  blueprint: any;
  forecast: any;
}

export function useCheckpoints(deps: CheckpointDeps) {
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionId    = useRef(getOrCreateSessionId());

  // Debounced save on every meaningful state change
  const saveCheckpoint = useCallback(() => {
    if (deps.step === 0) return; // Don't save at the very start
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      try {
        const cp: PipelineCheckpoint = {
          sessionId: sessionId.current,
          projectName: deps.projectName,
          step: deps.step,
          analysis: deps.analysis || undefined,
          questions: deps.questions?.length ? deps.questions : undefined,
          answers: deps.answers?.length ? deps.answers : undefined,
          recommendations: deps.recommendations?.length ? deps.recommendations : undefined,
          constitution: deps.constitution || undefined,
          blueprint: deps.blueprint || undefined,
          forecast: deps.forecast || undefined,
          savedAt: new Date().toISOString(),
        };
        localStorage.setItem(CHECKPOINT_KEY, JSON.stringify(cp));
      } catch { /* ignore storage errors */ }
    }, 800);
  }, [deps]);

  // Auto-save whenever pipeline state changes
  useEffect(() => { saveCheckpoint(); }, [saveCheckpoint]);

  // Load checkpoint from localStorage
  const loadCheckpoint = useCallback((): PipelineCheckpoint | null => {
    try {
      const raw = localStorage.getItem(CHECKPOINT_KEY);
      if (!raw) return null;
      const cp = JSON.parse(raw) as PipelineCheckpoint;
      // Only return if checkpoint is < 48 hours old
      const age = Date.now() - new Date(cp.savedAt).getTime();
      if (age > 48 * 60 * 60 * 1000) { clearCheckpoint(); return null; }
      return cp;
    } catch { return null; }
  }, []);

  // Clear checkpoint (call after "start new project" or pipeline complete)
  const clearCheckpoint = useCallback(() => {
    localStorage.removeItem(CHECKPOINT_KEY);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
  }, []);

  return { loadCheckpoint, clearCheckpoint, saveCheckpoint };
}
