import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Landing: send authenticated users straight to the study screen,
// everyone else to the login page.
export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? "/study" : "/login");
}
