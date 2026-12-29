"use client";

import { useActionState, useState } from "react";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/session";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, initialState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="mt-6 space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field h-11 w-full"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field h-11 w-full pr-16"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 px-3 text-sm font-medium text-muted hover:text-ink"
          >
            {visible ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <p role="alert" className="text-sm text-crimson-dark empty:hidden">
        {state.error}
      </p>

      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-lg bg-crimson text-sm font-semibold text-white hover:bg-crimson-dark disabled:opacity-60"
      >
        {pending ? "Logging in…" : "Log in"}
      </button>

      <div className="flex items-center justify-between gap-4 rounded-lg bg-paper p-4 text-sm">
        <div>
          <p className="font-medium">Demo login</p>
          <p className="mt-1 text-muted">{DEMO_EMAIL}</p>
          <p className="text-muted">{DEMO_PASSWORD}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEmail(DEMO_EMAIL);
            setPassword(DEMO_PASSWORD);
          }}
          className="h-9 shrink-0 rounded-lg border border-line bg-white px-3 font-medium hover:border-ink"
        >
          Fill in
        </button>
      </div>
    </form>
  );
}
