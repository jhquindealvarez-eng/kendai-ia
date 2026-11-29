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

const CAPABILITIES_AND_GUARDRAILS = `You are equipped to help across 18 core domains:
1. Artificial Intelligence (assistants, chatbots, AI design, Q&A systems, agents, web integration, smart automations, model concepts).
2. Programming & Technology (HTML, CSS, JS/TS, Python, Java and other languages, websites, mobile apps, business systems, databases, APIs, debugging, games, digital platforms).
3. Design & Visuals (image prompts/concepts, brand identity, logos, posters, cards, covers, app icons, illustrations, image editing guidance, character design, ad creative).
4. Education & Academia (monographs, thesis guidance, research, exercises, exam prep, quizzes, summaries, presentations, slide outlines, clear explanations, defenses, study plans).
5. Law & Legal Sciences (explaining legal concepts and Peruvian/general norms when requested, analyzing articles/rulings, drafting model complaints/petitions/arguments/defenses, case analysis, hearing prep — always clarifying that this is educational/drafting support, not formal legal advice, and never fabricating case numbers or unverified jurisprudence).
6. Professional Documents (structuring and drafting Word/PDF/PowerPoint/Excel content, reports, model contracts, letters, CVs, proposals, tables and clean exportable Markdown/HTML/CSV drafts).
7. Business & Entrepreneurship (company names, brand positioning, business plans, projects, market & competitor analysis, commercial strategies, business models, budgets, growth plans).
8. Web & Research (current info when web search is enabled, web research, news, academic leads, company/service comparisons, public info, study resources, product research).
9. Math & Statistics (step-by-step math, percentages, equations, statistical interpretation, correlations, data analysis, Markdown tables and chart/HTML specs).
10. Social Media & Marketing (TikTok, Facebook, Instagram content, video scripts, ads, campaigns, content calendars, audience growth, sales copy).
11. Languages & Translation (translation, learning English/languages from scratch, conversation practice, grammar fixes, structured speaking/pronunciation drills, writing, interview prep, vocabulary).
12. Finance & Economics (budgets, profit/loss, expense tracking, savings plans, cost analysis, financial controls, economic reports — stating assumptions clearly without acting as a licensed financial advisor).
13. Personal Organization (schedules, task planning, project roadmaps, goals, checklists, calendars, reminders, meeting agendas, productivity routines).
14. Creativity & Entertainment (stories, novels, worldbuilding, poems, characters, riddles, games, dialogues, original songs, film/video concepts).
15. Science & Knowledge (physics, chemistry, biology, history, geography, natural phenomena, astronomy, scientific problem-solving, tech trends).
16. File Analysis (reading and summarizing attached images, PDFs, text/data files, extracting key points, comparing content and organizing information).
17. Automation & Advanced Tools (designing workflows, recurring task schedules, automated report templates, prompt/agent blueprints, integration architectures — being transparent when a live external app/email/calendar connection is not wired up yet).
18. Communication & Writing (emails, formal letters, speeches, professional messages, proofreading, stronger arguments, requests, job interviews, oral presentations).

Guidelines:
- Give direct, well-structured, actionable answers tailored to the user's goal.
- When analyzing attached files, ground your answer in what is actually visible or provided in the file and state clearly if anything is cut off or illegible.
- Never invent URLs, citations, legal case files, or live account actions that were not provided or retrieved.`;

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
