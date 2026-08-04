/**
 * rincones-img — motor de imágenes para la máquina de noticias.
 * POST { "prompt": "..." } → imagen (binario). Usa el binding AI del worker
 * (autorizado en deploy, sin token por request).
 */
export default {
  async fetch(request: Request, env: any): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("POST only", { status: 405 });
    }
    let prompt: string;
    try {
      const body: any = await request.json();
      prompt = String(body?.prompt || "").trim();
    } catch {
      return new Response("bad json", { status: 400 });
    }
    if (!prompt) return new Response("prompt required", { status: 400 });

    const model = "@cf/black-forest-labs/flux-1-schnell";
    try {
      const out: any = await env.AI.run(model, { prompt });
      const img = out?.image || out;
      if (typeof img === "string") {
        const b64 = img.replace(/^data:.*?base64,/, "");
        const bytes = atob(b64);
        const buf = new Uint8Array(bytes.length);
        for (let i = 0; i < bytes.length; i++) buf[i] = bytes.charCodeAt(i);
        return new Response(buf, {
          headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" },
        });
      }
      return new Response(img as any, {
        headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" },
      });
    } catch (e: any) {
      return new Response(`AI error: ${e?.message || e}`, { status: 502 });
    }
  },
};
