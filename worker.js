const BACKEND_URL = "https://zuplay-backend.zuplay-id.workers.dev";
const LIVE_TAG = '<script src="/zuplay-live.js"></script><script src="/game-live.js"></script><script src="/admin-theme.js"></script><script src="/label-live.js"></script><script src="/operator-live.js"></script><script src="/cek-nama-live.js"></script>';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Pemeriksaan frontend
    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        service: "zuplay-site"
      });
    }

    // Teruskan API ke backend
    if (url.pathname.startsWith("/api/")) {
      try {
        const target = new URL(
          url.pathname + url.search,
          BACKEND_URL
        );

        const response = await fetch(
          new Request(target, request)
        );

        return response;
      } catch {
        return Response.json({
          ok: false,
          message: "Backend tidak dapat dihubungi"
        }, { status: 502 });
      }
    }

    // Tampilkan file website
    if (!env.ASSETS) {
      return new Response("ASSETS binding tidak ditemukan", {
        status: 500
      });
    }

    const isPage =
      url.pathname === "/" || url.pathname.endsWith(".html");

    let assetRequest = request;

    if (isPage) {
      // Pastikan halaman selalu dikirim utuh agar skrip tambahan ikut terpasang
      const headers = new Headers(request.headers);
      headers.delete("if-none-match");
      headers.delete("if-modified-since");
      assetRequest = new Request(request, { headers });
    }

    const response = await env.ASSETS.fetch(assetRequest);
    const type = response.headers.get("content-type") || "";

    // Pasang zuplay-live.js di akhir halaman HTML
    if (
      isPage &&
      response.status === 200 &&
      type.includes("text/html") &&
      response.body
    ) {
      const encoder = new TextEncoder();

      const stream = response.body.pipeThrough(
        new TransformStream({
          flush(controller) {
            controller.enqueue(encoder.encode(LIVE_TAG));
          }
        })
      );

      const headers = new Headers(response.headers);
      headers.delete("content-length");
      headers.delete("etag");

      return new Response(stream, { status: 200, headers });
    }

    return response;
  }
};
