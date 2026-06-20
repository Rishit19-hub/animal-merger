"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Persisted study-session state. A single active session lives in localStorage
// so the countdown survives a page refresh (we store absolute end timestamps
// rather than counting down a variable in memory).
const STORAGE_KEY = "studypet:session";

export interface StoredSession {
  taskId: string;
  taskName: string;
  totalSeconds: number; // planned + any added time, used for progress
  // Study timer: when not paused, `endsAt` is the epoch ms it reaches zero.
  // When paused (on break), `endsAt` is null and `remainingSeconds` holds the
  // frozen remaining time.
  endsAt: number | null;
  remainingSeconds: number;
  // Active break overlay, if any.
  breakEndsAt: number | null;
  breakTotalSeconds: number;
}

function load(): StoredSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

function save(session: StoredSession | null) {
  if (typeof window === "undefined") return;
  if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else localStorage.removeItem(STORAGE_KEY);
}

export interface StudySessionApi {
  session: StoredSession | null;
  /** Seconds remaining on the study timer. */
  studyRemaining: number;
  /** Seconds remaining on the active break, or 0 if not on a break. */
  breakRemaining: number;
  isOnBreak: boolean;
  /** 0..1 progress through the study session. */
  progress: number;
  start: (taskId: string, taskName: string, minutes: number) => void;
  addMinutes: (minutes: number) => void;
  takeBreak: (minutes: number) => void;
  endBreak: () => void;
  /** Clear the session (on completion or cancel). */
  clear: () => void;
}

export function useStudySession(
  onComplete: (session: StoredSession) => void,
): StudySessionApi {
  const [session, setSession] = useState<StoredSession | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const completedRef = useRef(false);

  // Hydrate from storage on mount.
  useEffect(() => {
    setSession(load());
  }, []);

  // Persist whenever the session changes.
  useEffect(() => {
    save(session);
  }, [session]);

  // Tick.
  useEffect(() => {
    if (!session) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [session]);

  const isOnBreak = !!session?.breakEndsAt;

  const breakRemaining =
    session?.breakEndsAt != null
      ? Math.max(0, Math.ceil((session.breakEndsAt - now) / 1000))
      : 0;

  const studyRemaining = session
    ? session.endsAt != null
      ? Math.max(0, Math.ceil((session.endsAt - now) / 1000))
      : session.remainingSeconds
    : 0;

  // Auto-end the break when it hits zero (resume study timer).
  useEffect(() => {
    if (session?.breakEndsAt != null && breakRemaining === 0) {
      endBreak();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breakRemaining, session?.breakEndsAt]);

  // Fire completion exactly once when the study timer reaches zero.
  useEffect(() => {
    if (
      session &&
      !isOnBreak &&
      session.endsAt != null &&
      studyRemaining === 0 &&
      !completedRef.current
    ) {
      completedRef.current = true;
      onComplete(session);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studyRemaining, isOnBreak, session]);

  const start = useCallback(
    (taskId: string, taskName: string, minutes: number) => {
      completedRef.current = false;
      const total = minutes * 60;
      setSession({
        taskId,
        taskName,
        totalSeconds: total,
        endsAt: Date.now() + total * 1000,
        remainingSeconds: total,
        breakEndsAt: null,
        breakTotalSeconds: 0,
      });
      setNow(Date.now());
    },
    [],
  );

  const addMinutes = useCallback((minutes: number) => {
    setSession((s) => {
      if (!s) return s;
      const added = minutes * 60;
      return {
        ...s,
        totalSeconds: s.totalSeconds + added,
        endsAt: s.endsAt != null ? s.endsAt + added * 1000 : null,
        remainingSeconds: s.remainingSeconds + added,
      };
    });
  }, []);

  const takeBreak = useCallback((minutes: number) => {
    setSession((s) => {
      if (!s || s.breakEndsAt != null) return s;
      // Freeze study remaining, then start the break overlay.
      const remaining =
        s.endsAt != null
          ? Math.max(0, Math.ceil((s.endsAt - Date.now()) / 1000))
          : s.remainingSeconds;
      return {
        ...s,
        endsAt: null,
        remainingSeconds: remaining,
        breakEndsAt: Date.now() + minutes * 60 * 1000,
        breakTotalSeconds: minutes * 60,
      };
    });
    setNow(Date.now());
  }, []);

  const endBreak = useCallback(() => {
    setSession((s) => {
      if (!s) return s;
      // Resume the study timer from where it was frozen.
      return {
        ...s,
        endsAt: Date.now() + s.remainingSeconds * 1000,
        breakEndsAt: null,
        breakTotalSeconds: 0,
      };
    });
    setNow(Date.now());
  }, []);

  const clear = useCallback(() => {
    completedRef.current = false;
    setSession(null);
  }, []);

  const progress = session
    ? Math.min(
        1,
        Math.max(0, 1 - studyRemaining / session.totalSeconds),
      )
    : 0;

  return {
    session,
    studyRemaining,
    breakRemaining,
    isOnBreak,
    progress,
    start,
    addMinutes,
    takeBreak,
    endBreak,
    clear,
  };
}
