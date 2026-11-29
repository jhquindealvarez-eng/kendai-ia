'use client';

import { useState, useRef, useEffect, ChangeEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import EmailAuthCard from '@/components/EmailAuthCard';
type Lang = 'es' | 'en' | 'pt';
type KendaiMode = 'general' | 'coder' | 'writer' | 'tutor' | 'image';

interface FileAttachment {
  base64: string;
  mimeType: string;
  name: string;
  previewUrl?: string;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  attachment?: FileAttachment;imageUrl?: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

interface UserProfile {
  name: string;
  role: string;
  country: string;
  notes: string;
}

const UI_TEXT: Record<
  Lang,
  {
    newChat: string;
    recent: string;
    greeting: string;
    subGreeting: string;
    placeholder: string;
    send: string;
    thinking: string;
    disclaimer: string;
    copy: string;
    copied: string;
    listen: string;
    stop: string;
    openCanvas: string;
    canvasTitle: string;
    editTab: string;
    previewTab: string;
    downloadBtn: string;
    personalizeBtn: string;
    profileTitle: string;
    profileSubtitle: string;
    nameLabel: string;
    roleLabel: string;
    countryLabel: string;
    notesLabel: string;
    saveProfile: string;
    analyzeDefault: string;
    fileTooBig: string;
    webSearch: string;
    listeningVoice: string;
    createdBy: string;
    modes: Record<KendaiMode, string>;
    suggestions: string[];
  }
> = {
  es: {
    newChat: 'Nuevo chat',
    recent: 'Recientes',
    greeting: 'Hola, soy Kendai',
    subGreeting: '¿En qué puedo ayudarte hoy?',
    placeholder: 'Escribe tu consulta, dicta por voz o sube un archivo...',
    send: 'Enviar',
    thinking: 'Kendai está pensando...',
    disclaimer: 'Kendai puede cometer errores. Verifica la información importante.',
    copy: 'Copiar',
    copied: 'Copiado',
    listen: 'Escuchar',
    stop: 'Detener',
    openCanvas: 'Canvas',
    canvasTitle: 'Kendai Canvas • Espacio de Trabajo',
    editTab: 'Editar',
    previewTab: 'Vista previa',
    downloadBtn: 'Descargar',
    personalizeBtn: 'Personalizar Kendai',
    profileTitle: 'Memoria de Usuario',
    profileSubtitle: 'Kendai recordará estos datos en todas tus conversaciones.',
    nameLabel: 'Tu nombre',
    roleLabel: 'Profesión o actividad',
    countryLabel: 'País o ciudad',
    notesLabel: 'Preferencias (ej. respuestas breves, ejemplos prácticos...)',
    saveProfile: 'Guardar memoria',
    analyzeDefault: 'Analiza este archivo detalladamente.',
    fileTooBig: 'El archivo supera el límite de 4 MB.',
    webSearch: 'Web',
    listeningVoice: 'Escuchando...',
    createdBy: 'Creado por QUINDE ALVAREZ',
    modes: {
      general: 'Estándar',
      coder: 'Programador',
      writer: 'Escritor',
      tutor: 'Tutor',
      image: 'Imagen',
    },
    suggestions: [
      'Crea una landing page moderna en HTML para mi negocio',
      'Redacta un correo profesional en inglés para un cliente',
      'Crea un plan de estudio de 7 días para aprender Python',
      'Dame 5 ideas innovadoras de negocio digital global',
    ],
  },
  en: {
    newChat: 'New chat',
    recent: 'Recent',
    greeting: 'Hello, I am Kendai',
    subGreeting: 'How can I help you today?',
    placeholder: 'Ask anything, speak by voice, or upload a file...',
    send: 'Send',
    thinking: 'Kendai is thinking...',
    disclaimer: 'Kendai can make mistakes. Verify important information.',
    copy: 'Copy',
    copied: 'Copied',
    listen: 'Listen',
    stop: 'Stop',
    openCanvas: 'Canvas',
    canvasTitle: 'Kendai Canvas • Workspace',
    editTab: 'Edit',
    previewTab: 'Preview',
    downloadBtn: 'Download',
    personalizeBtn: 'Personalize Kendai',
    profileTitle: 'User Memory',
    profileSubtitle: 'Kendai will remember these details across all your chats.',
    nameLabel: 'Your name',
    roleLabel: 'Profession or role',
    countryLabel: 'Country or city',
    notesLabel: 'Preferences (e.g. concise answers, practical examples...)',
    saveProfile: 'Save memory',
    analyzeDefault: 'Analyze this file in detail.',
    fileTooBig: 'File exceeds the 4 MB limit.',
    webSearch: 'Web',
    listeningVoice: 'Listening...',
    createdBy: 'Created by QUINDE ALVAREZ',
    modes: {
      general: 'Standard',
      coder: 'Coder',
      writer: 'Writer',
      tutor: 'Tutor',
      image: 'Image',
    },
    suggestions: [
      'Create a modern HTML landing page for my business',
      'Draft a professional email to an international client',
      'Create a 7-day study plan to learn Python',
      'Give me 5 innovative global digital business ideas',
    ],
  },
  pt: {
    newChat: 'Novo chat',
    recent: 'Recentes',
    greeting: 'Olá, eu sou Kendai',
    subGreeting: 'Como posso ajudar você hoje?',
    placeholder: 'Digite sua pergunta, fale por voz ou envie um arquivo...',
    send: 'Enviar',
    thinking: 'Kendai está pensando...',
    disclaimer: 'Kendai pode cometer erros. Verifique informações importantes.',
    copy: 'Copiar',
    copied: 'Copiado',
    listen: 'Ouvir',
    stop: 'Parar',
    openCanvas: 'Canvas',
    canvasTitle: 'Kendai Canvas • Espaço de Trabalho',
    editTab: 'Editar',
    previewTab: 'Visualizar',
    downloadBtn: 'Baixar',
    personalizeBtn: 'Personalizar Kendai',
    profileTitle: 'Memória do Usuário',
    profileSubtitle: 'Kendai lembrará desses dados em todas as suas conversas.',
    nameLabel: 'Seu nome',
    roleLabel: 'Profissão ou atividade',
    countryLabel: 'País ou cidade',
    notesLabel: 'Preferências (ex. respostas curtas, exemplos práticos...)',
    saveProfile: 'Salvar memória',
    analyzeDefault: 'Analise este arquivo em detalhes.',
    fileTooBig: 'O arquivo excede o limite de 4 MB.',
    webSearch: 'Web',
    listeningVoice: 'Ouvindo...',
    createdBy: 'Criado por QUINDE ALVAREZ',
    modes: {
      general: 'Padrão',
      coder: 'Programador',
      writer: 'Escritor',
      tutor: 'Tutor',
      image: 'Imagem',
    },
    suggestions: [
      'Crie uma landing page moderna em HTML para o meu negócio',
      'Escreva um e-mail profissional em inglês para um cliente',
      'Crie um plano de estudos de 7 dias para aprender Python',
      'Dê 5 ideias inovadoras de negócios digitais globais',
    ],
  },
};

function extractHtmlIfPresent(text: string): string | null {
  const htmlBlock = text.match(/```html\s*([\s\S]*?)```/i);
  if (htmlBlock) return htmlBlock[1].trim();
  if (text.includes('<!DOCTYPE html>') || text.includes('<html')) return text;
  return null;
}

export default function KendaiHome() {
  const [lang, setLang] = useState<Lang>('es');
  const [mode, setMode] = useState<KendaiMode>('general');
  const [useSearch, setUseSearch] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<FileAttachment | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  // Estados de Memoria de Usuario
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: '',
    role: '',
    country: '',
    notes: '',
  });
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Estados de Canvas (Espacio de Trabajo Dividido)
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [canvasContent, setCanvasContent] = useState('');
  const [canvasTab, setCanvasTab] = useState<'edit' | 'preview'>('preview');

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
const handleAuthSuccess = () => {
    localStorage.setItem('kendai_auth_v1', 'true');
    setIsAuthenticated(true);
  };
  useEffect(() => {
    const browserLang = navigator.language.slice(0, 2).toLowerCase();
    if (browserLang === 'en' || browserLang === 'pt' || browserLang === 'es') {
      setLang(browserLang);
    }

    const savedProfile = localStorage.getItem('kendai_user_profile_v1');
    if (savedProfile) {
      try {
        setUserProfile(JSON.parse(savedProfile));
      } catch {
        // Ignora
      }
    }

    const savedSessions = localStorage.getItem('kendai_sessions_v1');
    if (savedSessions) {
      try {
        const parsed: ChatSession[] = JSON.parse(savedSessions);
        if (parsed.length > 0) {
          setSessions(parsed);
          setActiveId(parsed[0].id);
          setMessages(parsed[0].messages);
          return;
        }
      } catch {
        localStorage.removeItem('kendai_sessions_v1');
      }
    }
    setActiveId(Date.now().toString());
    const savedAuth = localStorage.getItem('kendai_auth_v1');
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);
if (process.env.NEXT_PUBLIC_MAINTENANCE_MODE === 'true') {
    return (
      <main className="min-h-screen flex items-center justify-center bg-neutral-950 text-white p-6">
        <div className="max-w-md w-full rounded-2xl border border-neutral-800 bg-neutral-900 p-8 text-center space-y-4">
          <p className="text-xs uppercase tracking-widest text-amber-400">Kendai · Estado del sistema</p>
          <h1 className="text-2xl font-semibold">Plataforma en mantenimiento</h1>
          <p className="text-sm text-neutral-300">
            Estamos realizando mejoras en Kendai. Vuelve a intentarlo en unos minutos.
          </p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-950 text-white px-4 py-12">
        <EmailAuthCard />
        <button
          type="button"
          onClick={onClick={handleAuthSuccess}
          className="text-xs text-slate-300 underline hover:text-white cursor-pointer"
        >
          Entrar al chat de Kendai
        </button>
        <p className="text-xs text-slate-400">{UI_TEXT[lang].createdBy}</p>
      </main>
    );
  }
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('kendai_user_profile_v1', JSON.stringify(userProfile));
    setShowProfileModal(false);
  };

  const handleOpenCanvas = (text: string) => {
    const html = extractHtmlIfPresent(text);
    setCanvasContent(html ?? text);
    setCanvasTab(html ? 'preview' : 'edit');
    setCanvasOpen(true);
  };

  const handleDownloadCanvas = () => {
    const isHtml =
      canvasContent.trim().startsWith('<!DOCTYPE') ||
      canvasContent.trim().startsWith('<html');
    const filename = isHtml ? 'kendai-proyecto.html' : 'kendai-documento.md';
    const mime = isHtml ? 'text/html;charset=utf-8' : 'text/markdown;charset=utf-8';
    const blob = new Blob([canvasContent], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const persistSessions = (updated: ChatSession[]) => {
    setSessions(updated);
    try {
      const compact = updated.slice(0, 20).map((s) => ({
        ...s,
        messages: s.messages.map(({ role, text }) => ({ role, text })),
      }));
      localStorage.setItem('kendai_sessions_v1', JSON.stringify(compact));
    } catch {
      // Ignora
    }
  };

  const syncCurrentChat = (newMessages: Message[]) => {
    setMessages(newMessages);
    if (newMessages.length === 0) return;

    const firstUserMsg = newMessages.find((m) => m.role === 'user')?.text || 'Chat';
    const title = firstUserMsg.slice(0, 34) + (firstUserMsg.length > 34 ? '...' : '');

    setSessions((prev) => {
      const exists = prev.some((s) => s.id === activeId);
      const updated = exists
        ? prev.map((s) =>
            s.id === activeId ? { ...s, title, messages: newMessages, updatedAt: Date.now() } : s
          )
        : [{ id: activeId, title, messages: newMessages, updatedAt: Date.now() }, ...prev];

      try {
        const compact = updated.slice(0, 20).map((s) => ({
          ...s,
          messages: s.messages.map(({ role, text }) => ({ role, text })),
        }));
        localStorage.setItem('kendai_sessions_v1', JSON.stringify(compact));
      } catch {
        // Ignora
      }
      return updated;
    });
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1280;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          const base64 = compressedDataUrl.split(',')[1];
          setSelectedFile({
            base64,
            mimeType: 'image/jpeg',
            name: file.name,
            previewUrl: compressedDataUrl,
          });
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    } else {
      if (file.size > 4 * 1024 * 1024) {
        alert(UI_TEXT[lang].fileTooBig);
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const base64 = dataUrl.split(',')[1];
        setSelectedFile({
          base64,
          mimeType: file.type || 'application/pdf',
          name: file.name,
        });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const toggleVoiceInput = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognitionAPI =
      (
        window as unknown as {
          SpeechRecognition?: new () => unknown;
          webkitSpeechRecognition?: new () => unknown;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      alert('Tu navegador no soporta dictado por voz.');
      return;
    }

    const recognition = new SpeechRecognitionAPI() as {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    };

    recognition.lang = lang === 'es' ? 'es-ES' : lang === 'pt' ? 'pt-BR' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    setIsRecording(true);
    recognition.start();
  };

  const handleNewChat = () => {
    window.speechSynthesis?.cancel();
    setSpeakingIndex(null);
    setActiveId(Date.now().toString());
    setMessages([]);
    setSelectedFile(null);
  };

  const handleSelectSession = (session: ChatSession) => {
    window.speechSynthesis?.cancel();
    setSpeakingIndex(null);
    setActiveId(session.id);
    setMessages(session.messages);
    setSelectedFile(null);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = sessions.filter((s) => s.id !== id);
    persistSessions(filtered);
    if (id === activeId) {
      if (filtered.length > 0) {
        setActiveId(filtered[0].id);
        setMessages(filtered[0].messages);
      } else {
        handleNewChat();
      }
    }
  };

  const handleCopy = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSpeak = (text: string, index: number) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    if (speakingIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[#*`_~]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang === 'es' ? 'es-ES' : lang === 'pt' ? 'pt-BR' : 'en-US';
    utterance.onend = () => setSpeakingIndex(null);
    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt ?? input).trim();
    if ((!textToSend && !selectedFile) || loading) return;

    const userMessage: Message = {
      role: 'user',
      text: textToSend || UI_TEXT[lang].analyzeDefault,
      attachment: selectedFile ?? undefined,
    };

    const updatedMessages = [...messages, userMessage];
    syncCurrentChat(updatedMessages);
    setInput('');
    setSelectedFile(null);
    setLoading(true);

    try {
      const payload = updatedMessages.map((m) => ({
        role: m.role,
        text: m.text,
        attachment: m.attachment
          ? {
              base64: m.attachment.base64,
              mimeType: m.attachment.mimeType,
              name: m.attachment.name,
            }
          : undefined,
      }));
if (mode === 'image') {
  try {
    const res = await fetch('/api/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: textToSend }),
    });

    const data = await res.json();

    if (!res.ok || data.error) {
      throw new Error(data.error || 'Error al generar la imagen');
    }

    const assistantMessage = {
      id: crypto.randomUUID(),
      role: 'assistant' as const,
      text: `Imagen generada para: "${textToSend}"`,
      imageUrl: data.imageUrl,
    };

    const finalMessages = [...updatedMessages, assistantMessage];
    setMessages(finalMessages);
    syncCurrentChat(finalMessages);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const errorMessage = {
      id: crypto.randomUUID(),
      role: 'assistant' as const,
      text: `Aviso: No se pudo generar la imagen (${msg}).`,
    };
    const finalMessages = [...updatedMessages, errorMessage];
    setMessages(finalMessages);
    syncCurrentChat(finalMessages);
  } finally {
    setLoading(false);
  }
  return;
}
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payload,
          mode,
          useSearch,
          userProfile,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || 'Error de respuesta');
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('Stream no disponible');

      const decoder = new TextDecoder();
      let assistantText = '';

      syncCurrentChat([...updatedMessages, { role: 'assistant', text: '' }]);
      setLoading(false);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        syncCurrentChat([
          ...updatedMessages,
          { role: 'assistant', text: assistantText },
        ]);
      }
    } catch (err: unknown) {
      const detail = err instanceof Error ? err.message : 'Error desconocido';
      syncCurrentChat([
        ...updatedMessages,
        { role: 'assistant', text: `Aviso: ${detail}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const t = UI_TEXT[lang];
  const isHtmlCanvas =
    canvasContent.trim().startsWith('<!DOCTYPE') ||
    canvasContent.trim().startsWith('<html') ||
    canvasContent.includes('<body');

  return (
    <div className="flex h-screen bg-white text-neutral-900 font-sans overflow-hidden">
      {/* Barra lateral izquierda */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col justify-between bg-[#f8f9fa] p-4 border-r border-neutral-200">
        <div className="flex flex-col min-h-0 flex-1">
          <div className="flex items-center gap-2.5 px-2 py-3 mb-4">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center font-bold text-white text-sm shadow-sm">
              K
            </div>
            <span className="text-xl font-semibold tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Kendai
            </span>
          </div>

          <button
            onClick={handleNewChat}
            className="w-full flex items-center gap-3 rounded-full bg-white hover:bg-neutral-100 border border-neutral-200 text-neutral-800 px-4 py-2.5 text-sm font-medium shadow-xs transition cursor-pointer mb-5"
          >
            <span className="text-lg text-blue-600">+</span> {t.newChat}
          </button>

          {sessions.length > 0 && (
            <div className="flex-1 overflow-y-auto space-y-1 pr-1">
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider px-3 mb-2">
                {t.recent}
              </div>
              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => handleSelectSession(session)}
                  className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs cursor-pointer transition ${
                    session.id === activeId
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900'
                  }`}
                >
                  <span className="truncate pr-2">{session.title}</span>
                  <button
                    onClick={(e) => handleDeleteSession(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-red-600 px-1 transition cursor-pointer"
                    title="Eliminar"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3 pt-3 border-t border-neutral-200">
          <button
            onClick={() => setShowProfileModal(true)}
            className="w-full flex items-center justify-between rounded-xl bg-white hover:bg-neutral-100 border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 transition cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <span>🧠</span>
              <span className="truncate">
                {userProfile.name ? userProfile.name : t.personalizeBtn}
              </span>
            </span>
            <span className="text-neutral-400">⚙</span>
          </button>

          <div className="flex items-center gap-1 bg-neutral-200/70 p-1 rounded-full">
            {(['es', 'en', 'pt'] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`flex-1 py-1 text-xs font-medium rounded-full uppercase transition cursor-pointer ${
                  lang === code
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <div className="px-2 space-y-0.5">
            <div className="text-xs font-medium text-neutral-600">
              {t.createdBy}
            </div>
            <div className="text-[11px] text-neutral-400">
              Kendai AI • Global Edition
            </div>
          </div>
        </div>
      </aside>

      {/* Área central de chat */}
      <main className="flex-1 flex flex-col relative bg-white min-w-0">
        <header className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 md:border-none">
          <div className="flex items-center gap-2">
            <span className="text-xl font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Kendai
            </span>
            <span className="text-xs bg-neutral-100 text-neutral-600 border border-neutral-200 px-2.5 py-0.5 rounded-full font-medium">
              {t.modes[mode]}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProfileModal(true)}
              className="md:hidden text-xs bg-neutral-100 text-neutral-700 border border-neutral-200 px-2.5 py-1 rounded-full"
            >
              🧠
            </button>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="md:hidden bg-neutral-100 text-xs text-neutral-700 rounded-full px-2.5 py-1 border border-neutral-200 outline-none uppercase"
            >
              <option value="es">ES</option>
              <option value="en">EN</option>
              <option value="pt">PT</option>
            </select>
            {messages.length > 0 && (
              <button
                onClick={handleNewChat}
                className="md:hidden text-xs bg-neutral-100 text-neutral-800 border border-neutral-200 px-3 py-1.5 rounded-full"
              >
                + {t.newChat}
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto py-6 space-y-6">
            {messages.length === 0 ? (
              <div className="mt-12 md:mt-20 space-y-8">
                <div>
                  <h1 className="text-4xl md:text-5xl font-semibold tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 bg-clip-text text-transparent">
                    {userProfile.name ? `${t.greeting}, ${userProfile.name}` : t.greeting}
                  </h1>
                  <p className="text-xl md:text-2xl text-neutral-500 mt-2">
                    {t.subGreeting}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {t.suggestions.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => sendMessage(item)}
                      className="text-left p-4 rounded-2xl bg-[#f8f9fa] hover:bg-neutral-100 border border-neutral-200/80 text-sm text-neutral-700 transition cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-4 ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-tr from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center text-xs font-bold text-white mt-1 shadow-xs">
                      K
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-5 py-3.5 max-w-[85%] leading-relaxed text-[15px] space-y-2 ${
                      msg.role === 'user'
                        ? 'bg-[#f1f3f4] text-neutral-900 whitespace-pre-wrap'
                        : 'text-neutral-800'
                    }`}
                  >
                    {msg.attachment &&
                      (msg.attachment.previewUrl ? (
                        <img
                          src={msg.attachment.previewUrl}
                          alt={msg.attachment.name}
                          className="max-h-60 rounded-xl border border-neutral-200 object-contain"
                        />
                      ) : (
                        <div className="inline-flex items-center gap-2 bg-white border border-neutral-200 px-3 py-1.5 rounded-lg text-xs text-neutral-700">
                          📄 {msg.attachment.name}
                        </div>
                      ))}
                    {msg.role === 'assistant' ? (
                      <div className="space-y-2">
                        <div className="prose max-w-none prose-p:my-1.5 prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-strong:text-neutral-950 prose-code:bg-neutral-100 prose-code:text-neutral-900 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-neutral-900 prose-pre:text-neutral-100 prose-pre:p-3 prose-pre:rounded-xl prose-pre:overflow-x-auto">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                        
                        {msg.text && (
                          <div className="pt-1 flex flex-wrap items-center gap-3">
                            <button
                              onClick={() => handleCopy(msg.text, i)}
                              className="text-[11px] text-neutral-400 hover:text-neutral-700 transition cursor-pointer"
                            >
                              {copiedIndex === i ? `✓ ${t.copied}` : t.copy}
                            </button>
                            <button
                              onClick={() => handleSpeak(msg.text, i)}
                              className="text-[11px] text-neutral-400 hover:text-neutral-700 transition cursor-pointer"
                            >
                              {speakingIndex === i ? `⏹ ${t.stop}` : `🔊 ${t.listen}`}
                            </button>
                            <button
                              onClick={() => handleOpenCanvas(msg.text)}
                              className="text-[11px] text-blue-600 hover:text-blue-800 font-medium transition cursor-pointer"
                            >
                              ◫ {t.openCanvas}
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>{msg.text}</div>
                    )}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex gap-4 items-center">
                <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center text-xs font-bold text-white animate-pulse">
                  K
                </div>
                <div className="text-sm text-neutral-500 animate-pulse">
                  {t.thinking}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <div className="p-4 bg-white">
          <div className="max-w-3xl mx-auto space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-1.5 flex-wrap">
               {(['general', 'coder', 'writer', 'tutor', 'image'] as KendaiMode[]).map((m) => (
                    <button key={m}
                    onClick={() => setMode(m)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer border ${
                      mode === m
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-[#f8f9fa] text-neutral-600 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    {t.modes[m]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setUseSearch((prev) => !prev)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer border flex items-center gap-1.5 ${
                  useSearch
                    ? 'bg-blue-50 text-blue-700 border-blue-300'
                    : 'bg-[#f8f9fa] text-neutral-600 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                <span>🌐</span> {t.webSearch}
              </button>
            </div>

            {selectedFile && (
              <div className="inline-flex items-center gap-2 bg-[#f8f9fa] border border-neutral-200 rounded-2xl p-2">
                {selectedFile.previewUrl ? (
                  <img
                    src={selectedFile.previewUrl}
                    alt="Preview"
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                ) : (
                  <div className="px-3 py-2 text-xs text-neutral-700 flex items-center gap-2">
                    📄 <span className="max-w-[200px] truncate">{selectedFile.name}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="text-xs text-neutral-400 hover:text-neutral-800 px-2 py-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 bg-[#f8f9fa] border border-neutral-200 focus-within:border-blue-500 focus-within:bg-white rounded-full px-4 py-2.5 shadow-sm transition"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf,text/plain"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 w-9 rounded-full hover:bg-neutral-200/70 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition cursor-pointer shrink-0"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                  />
                </svg>
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isRecording ? t.listeningVoice : t.placeholder}
                className="flex-1 bg-transparent outline-none text-neutral-900 placeholder-neutral-400 text-[15px]"
              />

              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`h-9 w-9 rounded-full flex items-center justify-center transition cursor-pointer shrink-0 ${
                  isRecording
                    ? 'bg-red-100 text-red-600 animate-pulse'
                    : 'hover:bg-neutral-200/70 text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"
                  />
                </svg>
              </button>

              <button
                type="submit"
                disabled={(!input.trim() && !selectedFile) || loading}
                className="rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:hover:bg-blue-600 text-white px-4 py-1.5 text-sm font-medium transition cursor-pointer"
              >
                {t.send}
              </button>
            </form>
          </div>
          <p className="text-center text-[11px] text-neutral-400 mt-2">
            {t.disclaimer} • {t.createdBy}
          </p>
        </div>
      </main>

      {/* Panel derecho: Kendai Canvas (Vista previa y edición) */}
      {canvasOpen && (
        <section className="fixed inset-0 z-40 md:static md:w-[46%] lg:w-[44%] flex flex-col bg-[#f8f9fa] border-l border-neutral-200">
          <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-800">
                {t.canvasTitle}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {isHtmlCanvas && (
                <div className="flex bg-neutral-100 p-0.5 rounded-lg border border-neutral-200 text-xs">
                  <button
                    onClick={() => setCanvasTab('preview')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition ${
                      canvasTab === 'preview'
                        ? 'bg-white text-neutral-900 font-medium shadow-2xs'
                        : 'text-neutral-500'
                    }`}
                  >
                    {t.previewTab}
                  </button>
                  <button
                    onClick={() => setCanvasTab('edit')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition ${
                      canvasTab === 'edit'
                        ? 'bg-white text-neutral-900 font-medium shadow-2xs'
                        : 'text-neutral-500'
                    }`}
                  >
                    {t.editTab}
                  </button>
                </div>
              )}

              <button
                onClick={handleDownloadCanvas}
                className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg font-medium transition cursor-pointer"
              >
                ⬇ {t.downloadBtn}
              </button>

              <button
                onClick={() => setCanvasOpen(false)}
                className="text-neutral-500 hover:text-neutral-900 px-2 py-1 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden p-4">
            {isHtmlCanvas && canvasTab === 'preview' ? (
              <iframe
                title="Kendai Live Preview"
                srcDoc={canvasContent}
                sandbox="allow-scripts"
                className="w-full h-full bg-white rounded-xl border border-neutral-200 shadow-xs"
              />
            ) : (
              <textarea
                value={canvasContent}
                onChange={(e) => setCanvasContent(e.target.value)}
                className="w-full h-full bg-white rounded-xl border border-neutral-200 p-4 text-sm font-mono text-neutral-800 outline-none resize-none leading-relaxed"
              />
            )}
          </div>
        </section>
      )}

      {/* Ventana Modal: Memoria de Usuario */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md bg-white rounded-2xl border border-neutral-200 shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-neutral-900">
                  {t.profileTitle}
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {t.profileSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  {t.nameLabel}
                </label>
                <input
                  type="text"
                  value={userProfile.name}
                  onChange={(e) =>
                    setUserProfile({ ...userProfile, name: e.target.value })
                  }
                  placeholder="Ej. Quinde Alvarez"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  {t.roleLabel}
                </label>
                <input
                  type="text"
                  value={userProfile.role}
                  onChange={(e) =>
                    setUserProfile({ ...userProfile, role: e.target.value })
                  }
                  placeholder="Ej. Emprendedor, Desarrollador, Estudiante..."
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  {t.countryLabel}
                </label>
                <input
                  type="text"
                  value={userProfile.country}
                  onChange={(e) =>
                    setUserProfile({ ...userProfile, country: e.target.value })
                  }
                  placeholder="Ej. Perú"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  {t.notesLabel}
                </label>
                <textarea
                  rows={2}
                  value={userProfile.notes}
                  onChange={(e) =>
                    setUserProfile({ ...userProfile, notes: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-blue-500 resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2 rounded-full text-xs font-medium text-neutral-600 hover:bg-neutral-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
              >
                {t.saveProfile}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
