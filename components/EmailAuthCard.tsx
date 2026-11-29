"use client";

import React, { useState } from "react";

type AuthMode = "login" | "register";

export default function EmailAuthCard() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage("");
    setSuccessMessage("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === "register" && cleanName.length < 2) {
      setErrorMessage("Escribe tu nombre completo (mínimo 2 caracteres).");
      return;
    }

    if (!emailPattern.test(cleanEmail)) {
      setErrorMessage("Ingresa un correo electrónico válido.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";

      const payload =
        mode === "register"
          ? { name: cleanName, email: cleanEmail, password }
          : { email: cleanEmail, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data?.error || "No se pudo completar la solicitud.");
        return;
      }

      setSuccessMessage(
        data?.message ||
          (mode === "register"
            ? "¡Cuenta creada correctamente en Kendai!"
            : "¡Bienvenido de nuevo a Kendai!")
      );
      setPassword("");
      localStorage.setItem('kendai_auth_v1', 'true');
window.location.reload();
    } catch {
      setErrorMessage("Ocurrió un error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-6 text-slate-100 shadow-2xl">
     <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/icon-512.png"
            alt="Kendai AI Logo"
            className="mb-3 h-24 w-24 rounded-2xl object-contain shadow-lg"
          />
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-wide text-white">
            KENDAI AI
          </h1>
     
        </div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          Kendai · Acceso por correo
        </p>
        <h2 className="mt-1 text-2xl font-bold text-white">
          {mode === "login" ? "Inicia sesión" : "Crea tu cuenta"}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {mode === "login"
            ? "Ingresa con tu correo electrónico y contraseña."
            : "Regístrate con tu correo para comenzar en Kendai."}
        </p>
      </div>

      {/* Selector de pestañas */}
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-800 p-1">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`rounded-lg py-2 text-sm font-medium transition ${
            mode === "login"
              ? "bg-indigo-600 text-white"
              : "text-slate-300 hover:text-white"
          }`}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          className={`rounded-lg py-2 text-sm font-medium transition ${
            mode === "register"
              ? "bg-indigo-600 text-white"
              : "text-slate-300 hover:text-white"
          }`}
        >
          Registrarse
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label
              htmlFor="auth-name"
              className="mb-1.5 block text-sm font-medium text-slate-200"
            >
              Nombre completo
            </label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
             placeholder=""
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-sm font-medium text-slate-200"
          >
            Correo electrónico
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="mb-1.5 block text-sm font-medium text-slate-200"
          >
            Contraseña
          </label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
          />
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-300">
            {successMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Procesando..."
            : mode === "login"
            ? "Entrar a Kendai"
            : "Crear cuenta en Kendai"}
        </button>
      </form>
    </div>
  );
}
