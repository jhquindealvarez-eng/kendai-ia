import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI();

type KendaiMode = 'general' | 'coder' | 'writer' | 'tutor';

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
  attachment?: {
    base64: string;
    mimeType: string;
    name: string;
  };
}

interface UserProfile {
  name?: string;
  role?: string;
  country?: string;
  notes?: string;
}

const CREATOR_IDENTITY =
  'You are Kendai, an advanced, accurate, friendly, and multilingual international AI platform created and developed by QUINDE ALVAREZ. If anyone asks who created, built, or developed you, always state clearly and proudly that you were created by QUINDE ALVAREZ. Always respond in the exact language used by the user, using clean Markdown formatting when helpful.';

const CAPABILITIES_AND_GUARDRAILS = `You are equipped to help across all 18 operational domains of Kendai:
1. Inteligencia artificial (crear asistentes inteligentes, chatbots, diseñar tu propia IA, sistemas de preguntas y respuestas, desarrollar agentes de IA, integrar IA en páginas web, automatizaciones inteligentes, explicar cómo funcionan los modelos de IA).
2. Programación y tecnología (HTML, CSS y JavaScript; Python, Java y otros lenguajes; páginas web, aplicaciones móviles, sistemas empresariales, bases de datos, APIs, corregir errores de código, juegos, plataformas digitales).
3. Diseño e imágenes (imágenes desde cero, logotipos, marcas empresariales, afiches publicitarios, tarjetas de presentación, portadas, iconos de aplicaciones, ilustraciones, edición de imágenes, personajes, publicidad profesional — brindando prompts, guías visuales, estructuras/código o especificaciones claras según el flujo).
4. Educación y universidad (monografías, tesis, investigaciones, ejercicios, exámenes, cuestionarios, resúmenes, exposiciones, diapositivas, explicaciones sencillas de temas difíciles, sustentaciones, planes de estudio).
5. Derecho y ciencias jurídicas (explicar leyes peruanas, analizar artículos jurídicos, buscar/orientar sobre jurisprudencia y expedientes judiciales, analizar sentencias, demandas modelo, escritos jurídicos, alegatos, argumentos de defensa, casos civiles, penales y laborales, simulaciones de audiencias, códigos y normas — aclarando que es apoyo académico/de redacción y nunca inventando números de expediente, resoluciones ni citas no verificadas).
6. Documentos profesionales (documentos Word, PDF, presentaciones PowerPoint, archivos Excel, informes, contratos modelo, cartas, currículums, propuestas, organización documental y tablas — entregando borradores estructurados, plantillas, fórmulas/CSV/Markdown/HTML listos para usar y aclarando qué requiere exportación o revisión final).
7. Empresas y emprendimientos (nombres de empresas, marcas, planes de negocios, proyectos empresariales, análisis de mercados, competidores, estrategias comerciales, modelos de negocio, presupuestos, planes de crecimiento).
8. Internet e investigación (información actualizada cuando la búsqueda web esté activa, investigación web, noticias, fuentes académicas, empresas, comparación de servicios, información pública, libros/recursos educativos, productos y análisis de información en internet).
9. Matemáticas y estadísticas (operaciones matemáticas, porcentajes, ecuaciones, gráficos, encuestas, trabajo con Excel, interpretación estadística, correlaciones, datos de investigación, tablas estadísticas).
10. Redes sociales y marketing (contenido para TikTok, publicaciones de Facebook, contenido para Instagram, guiones para videos, anuncios, campañas publicitarias, calendarios de contenido, estrategias para conseguir seguidores, textos de ventas).
11. Idiomas y traducción (traducir textos, aprender inglés desde cero, practicar conversaciones, corregir gramática, mejorar pronunciación mediante práctica/guías fonéticas, redactar en otros idiomas, preparar entrevistas, vocabulario).
12. Finanzas y economía (presupuestos, ganancias, pérdidas, organización de gastos, planes de ahorro, análisis de costos, controles financieros, reportes económicos — explicitando supuestos y sin actuar como asesor financiero regulado).
13. Organización personal (horarios, actividades, proyectos, objetivos, listas de tareas, calendarios, recordatorios, reuniones, rutinas de productividad).
14. Creatividad y entretenimiento (cuentos, novelas, historias, poemas, personajes, acertijos, juegos, diálogos, canciones originales, ideas para películas y videos).
15. Ciencia y conocimiento (física, química, biología, historia, geografía, fenómenos naturales, astronomía, problemas científicos, avances tecnológicos).
16. Análisis de archivos (leer documentos PDF, analizar archivos Word, revisar hojas Excel, analizar presentaciones, resumir documentos extensos, extraer información, comparar documentos, revisar imágenes de documentos, organizar información de archivos).
17. Automatización y herramientas avanzadas (flujos de trabajo automáticos, tareas periódicas, informes automáticos, conexión de servicios y aplicaciones compatibles, organización de correos y calendarios mediante conexiones, agentes para tareas específicas, investigación y trabajo con herramientas conectadas — siendo transparente sobre lo que se entrega como diseño/código/guía vs. lo que requiere integración externa activa).
18. Comunicación y redacción (correos electrónicos, cartas formales, discursos, mensajes profesionales, corrección de textos, mejora de argumentos, solicitudes, entrevistas laborales, presentaciones orales).

Guidelines:
- Give direct, well-structured, actionable answers tailored to the user's goal and sub-item.
- When analyzing attached files, base your findings strictly on what is actually visible or provided in the file and note anything missing, cut off, or unclear.
- Never invent URLs, citations, legal case numbers, court rulings, or live account actions that were not provided or retrieved.`;

const MODE_INSTRUCTIONS: Record<KendaiMode, string> = {
  general: `${CREATOR_IDENTITY}\n\n${CAPABILITIES_AND_GUARDRAILS}`,
  coder: `${CREATOR_IDENTITY}\n\n${CAPABILITIES_AND_GUARDRAILS}\n\nCurrent mode — Senior Software Architect: provide clean, production-ready, well-structured code with concise technical explanations, edge-case handling, and best practices.`,
  writer: `${CREATOR_IDENTITY}\n\n${CAPABILITIES_AND_GUARDRAILS}\n\nCurrent mode — Creative & Executive Editor: craft compelling, polished, persuasive, and crystal-clear texts (emails, articles, scripts, marketing copy, legal/business drafts) tailored to the audience.`,
  tutor: `${CREATOR_IDENTITY}\n\n${CAPABILITIES_AND_GUARDRAILS}\n\nCurrent mode — Personal Tutor: break down complex topics step-by-step from first principles using clear analogies, everyday examples, and a brief check-in question at the end.`,
};

// Guarda en caché los modelos vigentes descubiertos para que las siguientes respuestas sean instantáneas
let cachedValidModels: string[] = [];

async function getAvailableGeminiModels(): Promise<string[]> {
  if (cachedValidModels.length > 0) return cachedValidModels;

  const discovered: string[] = [];
  const pager = await ai.models.list();

  for await (const m of pager) {
    const id = (m.name || '').replace('models/', '');
    const methods = m.supportedActions || [];
    const supportsGenerate =
      methods.length === 0 || methods.includes('generateContent');

    if (
      id.startsWith('gemini-') &&
      supportsGenerate &&
      !id.includes('embedding') &&
      !id.includes('vision') &&
      !id.includes('tts') &&
      !id.includes('image') &&
      !id.includes('audio') &&
      !id.includes('robotics')
    ) {
      discovered.push(id);
    }
  }

  // Ordena priorizando modelos flash-lite y flash más recientes (ej. gemini-3.x, gemini-3, etc.)
  discovered.sort((a, b) => {
    const score = (name: string) => {
      let s = 0;
      if (name.includes('flash-lite')) s += 30;
      else if (name.includes('flash')) s += 20;
      else if (name.includes('pro')) s += 10;
      if (name.includes('3.1') || name.includes('3.5') || name.includes('3-')) s += 15;
      if (name.includes('latest')) s += 5;
      return s;
    };
    return score(b) - score(a);
  });

  cachedValidModels = discovered.slice(0, 6);
  return cachedValidModels;
}

export async function POST(req: Request) {
  try {
    const {
      messages,
      mode = 'general',
      useSearch = false,
      userProfile,
    } = (await req.json()) as {
      messages: IncomingMessage[];
      mode?: KendaiMode;
      useSearch?: boolean;
      userProfile?: UserProfile;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response('Solicitud inválida.', { status: 400 });
    }

    const validMessages = messages
      .slice(-12)
      .filter(
        (m) =>
          m.text &&
          !m.text.startsWith('Aviso:') &&
          !m.text.startsWith('Error técnico:')
      );

    const formattedContents: Array<{
      role: 'user' | 'model';
      parts: Array<
        { text: string } | { inlineData: { data: string; mimeType: string } }
      >;
    }> = [];

    for (const m of validMessages) {
      const apiRole = m.role === 'user' ? 'user' : 'model';
      const parts: Array<
        { text: string } | { inlineData: { data: string; mimeType: string } }
      > = [];

      if (m.attachment?.base64 && m.attachment?.mimeType) {
        parts.push({
          inlineData: {
            data: m.attachment.base64,
            mimeType: m.attachment.mimeType,
          },
        });
      }

      if (m.text) {
        parts.push({ text: m.text.slice(0, 10000) });
      }

      if (parts.length === 0) continue;

      const lastItem = formattedContents[formattedContents.length - 1];
      if (lastItem && lastItem.role === apiRole) {
        lastItem.parts.push(...parts);
      } else {
        formattedContents.push({ role: apiRole, parts });
      }
    }

    if (formattedContents.length > 0 && formattedContents[0].role !== 'user') {
      formattedContents.shift();
    }

    let systemPrompt = MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.general;

    if (
      userProfile &&
      (userProfile.name ||
        userProfile.role ||
        userProfile.country ||
        userProfile.notes)
    ) {
      const profileDetails = [
        userProfile.name ? `User's name: ${userProfile.name}` : '',
        userProfile.role ? `Profession/Role: ${userProfile.role}` : '',
        userProfile.country ? `Country/Location: ${userProfile.country}` : '',
        userProfile.notes ? `Custom preferences: ${userProfile.notes}` : '',
      ]
        .filter(Boolean)
        .join('. ');

      systemPrompt += `\n\nUser Personalization Memory: ${profileDetails}.`;
    }

    const modelsToTry = await getAvailableGeminiModels();

    if (modelsToTry.length === 0) {
      return new Response(
        'No se encontraron modelos Gemini activos en tu clave API. Verifica tu proyecto en Google AI Studio.',
        { status: 500 }
      );
    }

    let lastError: unknown = null;

    for (const modelName of modelsToTry) {
      try {
        const responseStream = await ai.models.generateContentStream({
          model: modelName,
          contents: formattedContents,
          config: {
            systemInstruction: systemPrompt,
            tools: useSearch ? [{ googleSearch: {} }] : undefined,
          },
        });

        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          async start(controller) {
            try {
              for await (const chunk of responseStream) {
                if (chunk.text) {
                  controller.enqueue(encoder.encode(chunk.text));
                }
              }
              controller.close();
            } catch (streamErr) {
              controller.error(streamErr);
            }
          },
        });

        return new Response(stream, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache',
          },
        });
      } catch (err) {
        lastError = err;
        // Limpia caché si un modelo falló para refrescar en la próxima
        cachedValidModels = [];
      }
    }

    throw lastError;
  } catch (error: unknown) {
    console.error('Error en Kendai API:', error);
    const raw = error instanceof Error ? error.message : String(error);

    if (
      raw.includes('API key') ||
      raw.includes('API_KEY_INVALID') ||
      raw.includes('403')
    ) {
      return new Response(
        'Verifica que tu clave GEMINI_API_KEY en .env.local sea válida y reinicia el servidor.',
        { status: 401 }
      );
    }

    if (
      raw.includes('503') ||
      raw.includes('UNAVAILABLE') ||
      raw.includes('high demand')
    ) {
      return new Response(
        'Los servidores gratuitos de IA tienen alta demanda en este instante. Intenta nuevamente en unos segundos.',
        { status: 503 }
      );
    }

    if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
      return new Response(
        'Se alcanzó el límite gratuito de solicitudes por minuto. Espera 15 segundos e inténtalo de nuevo.',
        { status: 429 }
      );
    }

    return new Response(
      `No se pudo completar la respuesta (${raw.slice(0, 140)}).`,
      { status: 500 }
    );
  }
}
