"use client";

import { useRef, useState } from "react";
import { safeNextUrl } from "@/lib/safe-next";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [codeNeeded, setCodeNeeded] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = formRef.current;
    if (!form) return;

    const formData = new FormData(form);
    const username = (formData.get("username") as string) || "";
    const password = (formData.get("password") as string) || "";

    if (!username || !password) {
      setError("Username and password required");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username, password, code: (formData.get("code") as string) || undefined }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.code_required ? "" : data.error || "Login failed");
        if (data.code_required) setCodeNeeded(true);
        setLoading(false);
        return;
      }

      window.location.href = safeNextUrl(new URLSearchParams(window.location.search).get("next"), window.location.origin);
    } catch {
      setError("Connection error");
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h1 className="login-title">
          <img src="/dough-logo.svg" alt="Dough" width={176} height={40} />
        </h1>

        <form ref={formRef} onSubmit={handleLogin} className="login-form">
          <input
            type="text"
            name="username"
            placeholder="Username"
            className="login-input"
            autoComplete="username"
            autoFocus
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            className="login-input"
            autoComplete="current-password"
            required
          />

          {codeNeeded && (
            <input
              type="text"
              name="code"
              placeholder="Code from your authenticator app"
              aria-label="Code from your authenticator app, or a recovery code"
              className="login-input"
              autoComplete="one-time-code"
              autoFocus
              required
            />
          )}

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? "Signing in..." : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
