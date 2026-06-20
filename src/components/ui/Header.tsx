"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AppleBalance } from "./AppleBalance";
import { Button } from "./Button";

export function Header({ apples }: { apples: number }) {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex items-center justify-between gap-3 border-b border-border bg-surface/70 px-5 py-3 backdrop-blur">
      <span className="font-pixel text-sm text-accent-strong">StudyPet</span>
      <div className="flex items-center gap-2">
        <AppleBalance apples={apples} />
        <Button variant="ghost" size="sm" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </header>
  );
}
