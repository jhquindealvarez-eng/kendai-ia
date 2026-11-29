import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return NextResponse.json(
        { error: 'Escribe una descripción para generar la imagen.' },
        { status: 400 }
      );
    }

    const encodedPrompt = encodeURIComponent(prompt);
    const sourceUrl = `https://gen.pollinations.ai/image/${encodedPrompt}`;

    const imgResponse = await fetch(sourceUrl, {
      cache: 'no-store',
    });

    const contentType = imgResponse.headers.get('content-type') || '';

    if (!imgResponse.ok || !contentType.startsWith('image/')) {
      return NextResponse.json(
        { error: 'No se pudo obtener una imagen válida del proveedor gratuito.' },
        { status: 502 }
      );
    }

    const arrayBuffer = await imgResponse.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const imageUrl = `data:${contentType};base64,${base64}`;

    return NextResponse.json({
      imageUrl,
      prompt,
      reply: `¡Aquí tienes tu imagen generada con Kendai para: "${prompt}"!`,
    });
  } catch (err) {
    console.error('Error en /api/image:', err);
    return NextResponse.json(
      { error: 'Error interno al procesar la solicitud de imagen.' },
      { status: 500 }
    );
  }
}
