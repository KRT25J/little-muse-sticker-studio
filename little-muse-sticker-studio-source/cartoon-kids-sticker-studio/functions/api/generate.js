// Cloudflare Pages Function: keeps Workers AI binding server-side.
// Configure the AI binding in the Cloudflare Pages project before deploying.
const MODEL = "@cf/black-forest-labs/flux-2-klein-9b";
const MAX_BODY = 18 * 1024 * 1024;

export async function onRequestPost({ request, env }) {
  if (!env.AI) {
    return json({ error: "Cloudflare Workers AI binding is missing. Add an AI binding named AI to this Pages project." }, 503);
  }

  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY) return json({ error: "Upload too large. Please use smaller reference photos." }, 413);

  let incoming;
  try {
    incoming = await request.formData();
  } catch {
    return json({ error: "Could not read the uploaded form data." }, 400);
  }

  const prompt = String(incoming.get("prompt") || "").trim();
  if (!prompt) return json({ error: "A scene description is required." }, 400);

  const form = new FormData();
  form.append("prompt", prompt.slice(0, 12000));
  form.append("width", "1024");
  form.append("height", "1024");

  let imageCount = 0;
  for (let i = 0; i < 4; i++) {
    const file = incoming.get(`input_image_${i}`);
    if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
      if (file.size > 2 * 1024 * 1024) return json({ error: "Each resized reference image must be under 2 MB." }, 413);
      const bytes = await file.arrayBuffer();
      form.append(`input_image_${i}`, new Blob([bytes], { type: file.type || "image/jpeg" }), `reference-${i}.jpg`);
      imageCount++;
    }
  }
  if (!imageCount) return json({ error: "At least one reference image is required." }, 400);

  try {
    // Workers AI expects multipart body + content type in this binding format.
    const serialized = new Response(form);
    const result = await env.AI.run(MODEL, {
      multipart: {
        body: serialized.body,
        contentType: serialized.headers.get("content-type")
      }
    });

    if (!result || !result.image) return json({ error: "The image model returned an empty result." }, 502);
    return json({ image: result.image, model: MODEL });
  } catch (error) {
    return json({ error: safeError(error) }, 502);
  }
}

function safeError(error) {
  const message = String(error?.message || error || "Unknown generation error");
  if (/quota|neuron|limit|billing/i.test(message)) {
    return "The Cloudflare Workers AI daily allowance or account limit may have been reached. Try again after the daily reset or check your Workers AI dashboard.";
  }
  return message.slice(0, 500);
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}
