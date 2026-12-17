"use client";

import { motion } from "motion/react";
import { useState, type FormEvent } from "react";

type PinFieldProps = {
  label: string;
  submitLabel: string;
  /** Resolves true when the PIN was accepted. */
  onSubmit: (pin: string) => Promise<boolean>;
  autoFocus?: boolean;
};

export function PinField({
  label,
  submitLabel,
  onSubmit,
  autoFocus,
}: PinFieldProps) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy || pin.length < 4) return;
    setBusy(true);
    setError(null);
    let ok = false;
    try {
      ok = await onSubmit(pin);
      if (!ok) setError("PIN hatalı, tekrar deneyin.");
    } catch {
      setError("Bağlantı kurulamadı, tekrar deneyin.");
    }
    setBusy(false);
    if (!ok) {
      setPin("");
      setShake((n) => n + 1);
    }
  }

  return (
    <form className="pin" onSubmit={handleSubmit}>
      <label className="pin__label" htmlFor="staff-pin">
        {label}
      </label>
      <motion.input
        key={shake}
        id="staff-pin"
        className="pin__input"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        pattern="[0-9]*"
        maxLength={8}
        value={pin}
        autoFocus={autoFocus}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "staff-pin-error" : undefined}
        onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
        initial={shake ? { x: 0 } : false}
        animate={shake ? { x: [0, -10, 10, -7, 7, -3, 0] } : undefined}
        transition={{ duration: 0.45 }}
      />
      <p id="staff-pin-error" className="pin__error" aria-live="polite">
        {error}
      </p>
      <button
        type="submit"
        className="lbtn lbtn--primary"
        disabled={busy || pin.length < 4}
      >
        {busy ? "Kontrol ediliyor…" : submitLabel}
      </button>
    </form>
  );
}
