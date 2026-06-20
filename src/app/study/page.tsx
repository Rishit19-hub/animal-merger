import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StudyApp } from "@/components/StudyApp";
import type { Pet, Profile, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function StudyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Profile + pet rows are normally seeded by the on-signup trigger; upsert
  // defensively so the app still works if a row is missing.
  let { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    const { data } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        display_name: user.user_metadata?.full_name ?? null,
      })
      .select()
      .single();
    profile = data;
  }

  let { data: pet } = await supabase
    .from("pet")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!pet) {
    const { data } = await supabase
      .from("pet")
      .upsert({ user_id: user.id })
      .select()
      .single();
    pet = data;
  }

  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <StudyApp
      userId={user.id}
      initialProfile={profile as Profile}
      initialPet={pet as Pet}
      initialTasks={(tasks ?? []) as Task[]}
    />
  );
}
