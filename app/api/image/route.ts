import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.FAL_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Falta configurar FAL_KEY en las variables de entorno de Vercel.' },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return NextResponse.json(
        { error: 'Escribe una descripción para generar la imagen.' },
        { status: 400 }
      );
    }

    const response = await fetch('https://fal.run/fal-ai/flux/schnell', {
      method: 'POST',
      headers: {
        Authorization: `Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        image_size: 'landscape_16_9',
        num_images: 1,
      }),
    });

    const raw = await response.text();
    let data: { images?: Array<{ url?: string }>; error?: string } = {};
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      return NextResponse.json(
        { error: 'El proveedor de imágenes devolvió una respuesta no válida.' },
        { status: 502 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error || 'No se pudo generar la imagen con el proveedor externo.' },
        { status: response.status }
      );
    }

    const imageUrl = data?.images?.[0]?.url;
    if (!imageUrl) {
      return NextResponse.json(
        { error: 'No se recibió la URL de la imagen generada.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ imageUrl, prompt });
  } catch (err) {
    console.error('Error en /api/image:', err);
    return NextResponse.json(
      { error: 'Error interno al procesar la solicitud de imagen.' },
      { status: 500 }
    );
  }
}
