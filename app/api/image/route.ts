import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return NextResponse.json(
        { error: 'Debes escribir una descripción para generar la imagen.' },
        { status: 400 }
      );
    }

    const encodedPrompt = encodeURIComponent(prompt);
    const seed = Math.floor(Math.random() * 1000000);
    const url = `https://gen.pollinations.ai/image/${encodedPrompt}?width=1024&height=1024&seed=${seed}&nologo=true`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    let imgRes: Response;
    try {
      imgRes = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'image/*',
          'User-Agent': 'Kendai-IA/1.0',
        },
        signal: controller.signal,
        cache: 'no-store',
      });
    } finally {
      clearTimeout(timeout);
    }

    const contentType = imgRes.headers.get('content-type') || '';

    if (!imgRes.ok || !contentType.toLowerCase().startsWith('image/')) {
      const textPreview = (await imgRes.text().catch(() => '')).slice(0, 180);
      return NextResponse.json(
        {
          error: `El proveedor de imágenes devolvió una respuesta no válida (HTTP ${imgRes.status}). ${
            textPreview.includes('<!DOCTYPE') ? 'Recibió HTML en lugar de imagen.' : textPreview
          }`.trim(),
        },
        { status: 502 }
      );
    }

    const arrayBuffer = await imgRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = contentType.split(';')[0].trim() || 'image/jpeg';
    const imageUrl = `data:${mimeType};base64,${base64}`;

    return NextResponse.json({ imageUrl });
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'La generación de imagen tardó demasiado y se agotó el tiempo de espera.'
        : err instanceof Error
        ? err.message
        : 'Error inesperado al generar la imagen.';

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
