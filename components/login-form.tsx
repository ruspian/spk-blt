"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/submit-button";
import { Alert, btnPrimary, inputClass, labelClass } from "@/components/ui";
import { LoginState } from "@/types/action.auth";

const STATE_AWAL: LoginState = { error: null };

export function LoginForm() {
  const [state, formAction] = useActionState<LoginState, FormData>(
    loginAction,
    STATE_AWAL,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <Alert jenis="error">{state.error}</Alert> : null}

      <div>
        <label htmlFor="username" className={labelClass}>
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>

      <SubmitButton teksProses="Memeriksa..." className={`${btnPrimary} w-full`}>
        Masuk
      </SubmitButton>
    </form>
  );
}
