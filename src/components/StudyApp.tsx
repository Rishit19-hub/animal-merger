"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  useStudySession,
  type StoredSession,
} from "@/hooks/useStudySession";
import type { CatAnimation, Pet, Profile, Task } from "@/lib/types";
import { INTERACTION_COSTS, type InteractionType } from "@/lib/rewards";

import { Header } from "@/components/ui/Header";
import { NewTaskForm } from "@/components/tasks/NewTaskForm";
import { SavedTasks } from "@/components/tasks/SavedTasks";
import { TaskHistorySidebar } from "@/components/tasks/TaskHistorySidebar";
import { TaskTimer } from "@/components/timer/TaskTimer";
import { PetCompanion } from "@/components/pet/PetCompanion";
import { FeedControls } from "@/components/pet/FeedControls";

const INTERACTION_ANIM: Record<InteractionType, CatAnimation> = {
  feed: "eat",
  treat: "purr",
  play: "play",
};
const INTERACTION_EMOJI: Record<InteractionType, string> = {
  feed: "🍎",
  treat: "🐟",
  play: "🧶",
};

export function StudyApp({
  userId,
  initialProfile,
  initialPet,
  initialTasks,
}: {
  userId: string;
  initialProfile: Profile;
  initialPet: Pet;
  initialTasks: Task[];
}) {
  const supabase = useMemo(() => createClient(), []);

  const [apples, setApples] = useState(initialProfile.apples);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cat animation + floating-emoji reaction.
  const [catAnim, setCatAnim] = useState<CatAnimation>("idle");
  const [floatEmoji, setFloatEmoji] = useState<string | null>(null);
  const [floatKey, setFloatKey] = useState(0);
  const animTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const playAnim = useCallback(
    (anim: CatAnimation, emoji?: string, ms = 1100) => {
      if (animTimer.current) clearTimeout(animTimer.current);
      setCatAnim(anim);
      if (emoji) {
        setFloatEmoji(emoji);
        setFloatKey((k) => k + 1);
      }
      animTimer.current = setTimeout(() => {
        setCatAnim("idle");
        setFloatEmoji(null);
      }, ms);
    },
    [],
  );

  // --- Session completion: authoritative reward grant via RPC. ---
  const handleComplete = useCallback(
    async (session: StoredSession) => {
      const minutes = Math.round(session.totalSeconds / 60);
      const { data, error } = await supabase.rpc("complete_task", {
        p_task_id: session.taskId,
        p_actual_minutes: minutes,
      });
      if (error) {
        setError(error.message);
        return;
      }
      const row = (Array.isArray(data) ? data[0] : data) as Task;
      setTasks((ts) => ts.map((t) => (t.id === row.id ? row : t)));
      setApples((a) => a + row.apples_earned);
      clear();
      playAnim("jump", "⭐", 1600);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [supabase],
  );

  const {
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
  } = useStudySession(handleComplete);

  // --- Task creation ---
  async function createTask(name: string, minutes: number, startNow: boolean) {
    setBusy(true);
    setError(null);
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        user_id: userId,
        name,
        planned_minutes: minutes,
        status: startNow ? "active" : "pending",
        started_at: startNow ? new Date().toISOString() : null,
      })
      .select()
      .single();
    setBusy(false);
    if (error || !data) {
      setError(error?.message ?? "Could not create task");
      return;
    }
    setTasks((ts) => [data as Task, ...ts]);
    if (startNow) start(data.id, data.name, minutes);
  }

  async function startSavedTask(task: Task) {
    if (session) return; // one active session at a time
    const { error } = await supabase
      .from("tasks")
      .update({ status: "active", started_at: new Date().toISOString() })
      .eq("id", task.id);
    if (error) {
      setError(error.message);
      return;
    }
    setTasks((ts) =>
      ts.map((t) => (t.id === task.id ? { ...t, status: "active" } : t)),
    );
    start(task.id, task.name, task.planned_minutes);
  }

  async function deleteTask(task: Task) {
    setTasks((ts) => ts.filter((t) => t.id !== task.id));
    await supabase.from("tasks").delete().eq("id", task.id);
  }

  // --- End session early: mark abandoned, no reward. ---
  async function cancelSession() {
    if (!session) return;
    const elapsed = Math.max(
      0,
      Math.round((session.totalSeconds - studyRemaining) / 60),
    );
    const taskId = session.taskId;
    clear();
    const { data } = await supabase
      .from("tasks")
      .update({
        status: "abandoned",
        actual_minutes: elapsed,
        completed_at: new Date().toISOString(),
      })
      .eq("id", taskId)
      .select()
      .single();
    if (data) {
      setTasks((ts) => ts.map((t) => (t.id === taskId ? (data as Task) : t)));
    }
  }

  // --- Pet interactions (spend apples). ---
  async function interact(type: InteractionType) {
    const cost = INTERACTION_COSTS[type];
    if (apples < cost || busy) return;
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.rpc("spend_apples", {
      p_cost: cost,
    });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    setApples(typeof data === "number" ? data : apples - cost);
    playAnim(INTERACTION_ANIM[type], INTERACTION_EMOJI[type]);
  }

  function petCat() {
    playAnim("happy", "💛", 800);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header apples={apples} />

      {error && (
        <div className="mx-auto mt-3 w-full max-w-5xl px-4">
          <p className="rounded-xl bg-apple/10 px-4 py-2 text-sm text-apple">
            {error}
          </p>
        </div>
      )}

      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-5 px-4 py-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Left column: timer or task creation */}
        <section className="space-y-5">
          {session ? (
            <TaskTimer
              taskName={session.taskName}
              studyRemaining={studyRemaining}
              breakRemaining={breakRemaining}
              isOnBreak={isOnBreak}
              progress={progress}
              onAddMinutes={addMinutes}
              onTakeBreak={takeBreak}
              onEndBreak={endBreak}
              onCancel={cancelSession}
            />
          ) : (
            <>
              <NewTaskForm onCreate={createTask} busy={busy} />
              <SavedTasks
                tasks={tasks}
                disabled={!!session}
                onStart={startSavedTask}
                onDelete={deleteTask}
              />
            </>
          )}
        </section>

        {/* Right column: pet + care + history */}
        <section className="space-y-5">
          <PetCompanion
            animation={catAnim}
            name={initialPet.name}
            mood={initialPet.mood}
            floatEmoji={floatEmoji}
            floatKey={floatKey}
            onPet={petCat}
          />
          <FeedControls apples={apples} busy={busy} onInteract={interact} />
          <TaskHistorySidebar tasks={tasks} />
        </section>
      </main>
    </div>
  );
}
