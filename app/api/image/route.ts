import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return NextResponse.json(
        { error: 'Debes escribir una descripción para generar la imagen.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      error:
        'La generación directa de imágenes aún no tiene un proveedor configurado en /api/image. Usa Estándar o Canvas para dirección de arte y prompts detallados.',
      prompt,
    });
  } catch (err) {
    console.error('Error en /api/image:', err);
    return NextResponse.json(
      { error: 'Error interno al procesar la solicitud de imagen.' },
      { status: 500 }
    );
  }
}
