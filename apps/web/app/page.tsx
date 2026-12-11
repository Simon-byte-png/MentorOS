import { redirect } from "next/navigation";
import { shouldOfferLocalDemo } from "@/lib/demo-access";

export default function LandingPage() {
  // Zero-config local path: skip auth gate and open the static mock demo.
  // Production / Supabase-configured deploys keep the existing /chat entry.
  if (shouldOfferLocalDemo()) {
    redirect("/chat/demo");
  }

  redirect("/chat");
}
