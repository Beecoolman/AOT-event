import { clearAdminSession } from "@/services/admin-session";

export async function POST() {
  const { setCookie } = clearAdminSession();
  return Response.json({ ok: true }, { headers: { "set-cookie": setCookie } });
}
