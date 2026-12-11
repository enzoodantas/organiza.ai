import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DemoProvider } from "@/components/demo-provider";
import { Shell } from "@/components/shell";
import { serverClient } from "@/lib/supabase/server";
import { ReleaseNotice } from "@/components/release-notice";
import { CURRENT_RELEASE } from "@/domain/releases";
export const metadata: Metadata = { title: { default: "Nosso Futuro · Um passo, juntos", template: "%s · Nosso Futuro" }, description: "Clareza financeira e sonhos construídos a dois.", applicationName: "Nosso Futuro", appleWebApp: { capable: true, title: "Nosso Futuro", statusBarStyle: "default" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#315740" };
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await serverClient();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const [profile, photo, noticeRead] = supabase && data.user ? await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", data.user.id).maybeSingle(),
    supabase.from("profile_photos").select("image_data").eq("user_id", data.user.id).maybeSingle(),
    supabase.from("app_announcement_reads").select("version").eq("user_id", data.user.id).eq("version", CURRENT_RELEASE).maybeSingle(),
  ]) : [null, null, null];
  return <html lang="pt-BR"><body><DemoProvider><Shell initialAuthenticated={!!data.user} privateApp={process.env.APP_PRIVATE === "true"} profileName={profile?.data?.display_name ?? "Minha conta"} profilePhoto={photo?.data?.image_data ?? null}>{data.user && profile?.data && <ReleaseNotice key={`${data.user.id}:${CURRENT_RELEASE}`} initialRead={!!noticeRead?.data} />}{children}</Shell></DemoProvider></body></html>;
}
