import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PixelCat } from "@/components/pet/PixelCat";
import { GoogleSignInButton } from "./GoogleSignInButton";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/study");

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mb-4 flex justify-center">
          <PixelCat animation="idle" size={120} />
        </div>
        <h1 className="font-pixel text-lg leading-relaxed text-accent-strong">
          StudyPet
        </h1>
        <p className="mt-3 text-sm text-muted">
          A cozy study timer with a pixel cat companion. Study to earn apples,
          then feed and play with your cat.
        </p>
        <div className="mt-8">
          <GoogleSignInButton />
        </div>
        <p className="mt-6 text-xs text-muted">
          We only use Google sign-in. No password to remember.
        </p>
      </div>
    </main>
  );
}
