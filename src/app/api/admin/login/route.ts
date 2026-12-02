import { getCampaignDeps } from "@/services/deps";
import { loginAdmin, readBootstrapCredentialsFromEnv } from "@/services/login-admin";
import { issueAdminSession } from "@/services/admin-session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    const deps = getCampaignDeps();
    const result = await loginAdmin(
      { email: body.email, password: body.password },
      { adminUsers: deps.adminUsers, bootstrap: readBootstrapCredentialsFromEnv() },
    );
    if (!result.ok) {
      return Response.json({ error: result.error }, { status: result.status });
    }

    const session = issueAdminSession(result.adminUser);
    if (!session.ok) {
      return Response.json({ error: session.error }, { status: session.status });
    }

    return Response.json(
      {
        id: session.adminUser.id,
        email: session.adminUser.email,
        role: session.adminUser.role,
      },
      { headers: { "set-cookie": session.setCookie } },
    );
  } catch (error) {
    console.error("admin login error", error);
    return Response.json({ error: "Login is temporarily unavailable." }, { status: 500 });
  }
}
