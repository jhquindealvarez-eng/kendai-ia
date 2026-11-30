import { NextRequest, NextResponse } from "next/server";

function escapeCsvCell(value: string): string {
  const clean = value.replace(/\r?\n/g, " ").trim();
  if (clean.includes(",") || clean.includes('"')) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

function markdownTableToCsv(content: string): string {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|") && l.endsWith("|"));

  const dataRows = lines.filter(
    (line) => !line.replace(/[:|\-\s]/g, "").length === false
  );

  if (dataRows.length > 0) {
    return dataRows
      .map((row) =>
        row
          .slice(1, -1)
          .split("|")
          .map((cell) => escapeCsvCell(cell))
          .join(",")
      )
      .join("\n");
  }

  return content
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
    .map((l) => escapeCsvCell(l))
    .join("\n");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const format = String(body?.format || "csv").toLowerCase();
    const title = String(body?.title || "kendai-documento")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 60);
    const content = String(body?.content || "");

    if (!content.trim()) {
      return NextResponse.json(
        { error: "El contenido está vacío" },
        { status: 400 }
      );
    }

    if (format === "xlsx" || format === "csv") {
      const csvBody = markdownTableToCsv(content);
      const bom = "\uFEFF";
      const fileName = `${title}.csv`;

      return new NextResponse(bom + csvBody, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      });
    }

    if (format === "docx" || format === "doc" || format === "txt") {
      const fileName = `${title}.txt`;
      return new NextResponse(content, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      });
    }

    return NextResponse.json(
      { error: "Formato no soportado aún" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "No se pudo generar el archivo" },
      { status: 500 }
    );
  }
}
