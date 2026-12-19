
interface Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        status: "ok",
        application: "SCOPE Social",
        backend: "Cloudflare Workers",
        timestamp: new Date().toISOString()
      });
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json(
        { error: "API endpoint not yet configured." },
        { status: 404 }
      );
    }

    return env.ASSETS.fetch(request);
  }
};
