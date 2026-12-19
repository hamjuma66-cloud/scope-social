interface Env {
  ASSETS: Fetcher;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        status: "ok",
        application: "SCOPE Social",
        backend: "Cloudflare Workers"
      });
    }

    if (url.pathname === "/api/me") {
      const token = request.headers
        .get("Authorization")
        ?.replace(/^Bearer\s+/i, "");

      if (!token) {
        return Response.json(
          { error: "Authentication required." },
          { status: 401 }
        );
      }

      const response = await fetch(
        `${env.SUPABASE_URL}/auth/v1/user`,
        {
          headers: {
            apikey: env.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        return Response.json(
          { error: "Invalid or expired session." },
          { status: 401 }
        );
      }

      const user = await response.json();

      return Response.json({
        authenticated: true,
        user: {
          id: user.id,
          email: user.email
        }
      });
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json(
        { error: "API endpoint not found." },
        { status: 404 }
      );
    }

    return env.ASSETS.fetch(request);
  }
};
