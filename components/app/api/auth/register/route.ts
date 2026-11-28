import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Ingresa un nombre válido de al menos 2 caracteres." },
        { status: 400 }
      );
    }

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    // TODO: Conectar con base de datos real (ej. Supabase) y hashear la contraseña
    return NextResponse.json(
      {
        ok: true,
        message: "¡Cuenta creada correctamente en Kendai!",
        user: {
          name,
          email,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "No se pudo procesar la solicitud de registro." },
      { status: 500 }
    );
  }
}
