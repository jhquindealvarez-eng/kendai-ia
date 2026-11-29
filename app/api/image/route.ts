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
    const imageUrl = `https://gen.pollinations.ai/image/${encodedPrompt}`;

    return NextResponse.json({ imageUrl, prompt });
  } catch (err) {
    console.error('Error en /api/image:', err);
    return NextResponse.json(
      { error: 'Error interno al procesar la solicitud de imagen.' },
      { status: 500 }
    );
  }
}
