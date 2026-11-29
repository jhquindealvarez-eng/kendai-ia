import { NextRequest, NextResponse } from 'next/server';

async function fetchValidImage(url: string, timeoutMs: number): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'image/*',
        'User-Agent': 'Kendai-IA/1.0',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.toLowerCase().startsWith('image/')) {
      return null;
    }

    const arrayBuffer = await res.arrayBuffer();
    if (!arrayBuffer.byteLength) {
      return null;
    }

    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = contentType.split(';')[0].trim() || 'image/jpeg';
    return `data:${mimeType};base64,${base64}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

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
    const seed1 = Math.floor(Math.random() * 1000000);
    const seed2 = Math.floor(Math.random() * 1000000);

    const candidates = [
      `https://gen.pollinations.ai/image/${encodedPrompt}?width=1024&height=1024&seed=${seed1}&nologo=true`,
      `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${seed2}&nologo=true`,
    ];

    for (const candidateUrl of candidates) {
      const imageUrl = await fetchValidImage(candidateUrl, 18000);
      if (imageUrl) {
        return NextResponse.json({ imageUrl });
      }
    }

    return NextResponse.json(
      {
        error:
          'Los proveedores gratuitos no devolvieron una imagen válida en este momento. Intenta de nuevo en unos segundos.',
      },
      { status: 502 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error inesperado al generar la imagen.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
