"use client";

import { motion } from "motion/react";
import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import { LOGO_MARK } from "@/data/menu-pages";
import { PinField } from "./PinField";

type Code = { svg: string; rotateMs: number; issuedAt: number };
type Status = "loading" | "login" | "ready" | "offline";

/**
 * Counter screen: shows a QR that is good for one stamp per phone and is
 * replaced every 30 seconds, or as soon as staff tap "Yeni kod".
 */
export function KasaScreen() {
  const [status, setStatus] = useState<Status>("loading");
  const [code, setCode] = useState<Code | null>(null);
  // Bumping the round fetches a new code; each code schedules the next.
  const [round, setRound] = useState(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      let data: { ok: boolean; token?: string; rotateMs?: number };
      try {
        const res = await fetch("/api/sadakat/kasa/token", { cache: "no-store" });
        if (cancelled) return;
        if (res.status === 401) {
          setStatus("login");
          return;
        }
        data = await res.json();
      } catch {
        if (cancelled) return;
        setStatus("offline");
        timer.current = window.setTimeout(() => setRound((n) => n + 1), 5000);
        return;
      }
      if (cancelled) return;
      if (!data.ok || !data.token) {
        setStatus("login");
        return;
      }
      const url = `${window.location.origin}/sadakat?t=${encodeURIComponent(data.token)}`;
      const svg = await QRCode.toString(url, {
        type: "svg",
        errorCorrectionLevel: "M",
        margin: 0,
        color: { dark: "#51020cff", light: "#00000000" },
      });
      if (cancelled) return;
      const rotateMs = data.rotateMs ?? 30_000;
      setCode({ svg, rotateMs, issuedAt: Date.now() });
      setStatus("ready");
      timer.current = window.setTimeout(() => setRound((n) => n + 1), rotateMs);
    }

    void load();
    return () => {
      cancelled = true;
      window.clearTimeout(timer.current);
    };
  }, [round]);

  const refresh = () => setRound((n) => n + 1);

  // Keep the counter screen awake while it shows codes.
  useEffect(() => {
    if (status !== "ready" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let released = false;
    const acquire = () => {
      navigator.wakeLock
        .request("screen")
        .then((sentinel) => {
          if (released) void sentinel.release();
          else lock = sentinel;
        })
        .catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") acquire();
    };
    acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      released = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, [status]);

  async function login(pin: string) {
    const res = await fetch("/api/sadakat/kasa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (!res.ok) return false;
    refresh();
    return true;
  }

  async function logout() {
    window.clearTimeout(timer.current);
    await fetch("/api/sadakat/kasa", { method: "DELETE" }).catch(() => {});
    setCode(null);
    setStatus("login");
  }

  return (
    <main className="kasa">
      <header className="loyalty__head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_MARK} alt="Guytu Döner" className="loyalty__logo" />
        <span className="loyalty__rule" aria-hidden />
        <h1 className="loyalty__title">Sadakat Sistemi · Damga QR</h1>
      </header>

      {status === "loading" ? <span className="dlg__spinner" aria-label="Yükleniyor" /> : null}

      {status === "login" ? (
        <section className="kasa__panel">
          <p className="kasa__lead">
            Müşterilere damga QR&apos;ı göstermek için personel PIN&apos;ini girin.
          </p>
          <PinField label="Personel PIN" submitLabel="Giriş yap" onSubmit={login} autoFocus />
        </section>
      ) : null}

      {status === "offline" ? (
        <section className="kasa__panel">
          <p className="kasa__lead">Bağlantı yok, yeniden deneniyor…</p>
        </section>
      ) : null}

      {status === "ready" && code ? (
        <section className="kasa__panel kasa__panel--qr">
          <p className="kasa__lead">Müşteriniz bu kodu telefonuyla okutsun</p>
          <motion.div
            key={code.issuedAt}
            className="kasa__qr"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            // The SVG markup comes from the qrcode library, not from users.
            dangerouslySetInnerHTML={{ __html: code.svg }}
          />
          <div className="kasa__timer" aria-hidden>
            <span
              key={code.issuedAt}
              className="kasa__timer-bar"
              style={{ animationDuration: `${code.rotateMs}ms` }}
            />
          </div>
          <p className="kasa__hint">
            Her kod tek damga verir ve {Math.round(code.rotateMs / 1000)} saniyede
            bir yenilenir.
          </p>
          <div className="kasa__actions">
            <button type="button" className="lbtn lbtn--primary" onClick={refresh}>
              Yeni kod
            </button>
            <button type="button" className="lbtn lbtn--ghost" onClick={() => void logout()}>
              Çıkış
            </button>
          </div>
        </section>
      ) : null}
    </main>
  );
}
