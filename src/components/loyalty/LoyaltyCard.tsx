"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LOGO_MARK } from "@/data/menu-pages";
import {
  STAMPS_PER_REWARD,
  addStamp,
  loadLoyalty,
  redeemReward,
  saveLoyalty,
  tokenId,
  type LoyaltyState,
} from "@/lib/loyalty/storage";
import { AlertIcon, CheckIcon, StarIcon } from "./icons";
import { GiftBurst } from "./GiftBurst";
import { Modal } from "./Modal";
import { PinField } from "./PinField";
import { StampSlot } from "./StampSlot";

type ClaimError = "used" | "expired" | "invalid" | "network";

type Dialog =
  | { kind: "checking" }
  | { kind: "stamped"; count: number }
  | { kind: "error"; reason: ClaimError }
  | { kind: "gift" }
  | { kind: "gift-done" };

const ERRORS: Record<ClaimError, { title: string; body: string }> = {
  used: {
    title: "Bu kod zaten kullanıldı",
    body: "Her QR kodu yalnızca bir kez damga verir. Yeni damga için kasadaki güncel kodu okutun.",
  },
  expired: {
    title: "Kodun süresi dolmuş",
    body: "Kasadaki kod her 30 saniyede yenilenir. Ekrandaki güncel kodu tekrar okutun.",
  },
  invalid: {
    title: "Geçersiz kod",
    body: "Bu QR kodu Guytu Döner kasasına ait görünmüyor. Kasadaki kodu okuttuğunuzdan emin olun.",
  },
  network: {
    title: "Bağlantı kurulamadı",
    body: "İnternet bağlantınızı kontrol edip kasadaki kodu tekrar okutun.",
  },
};

/** Reads the QR token from the URL once, before the first render. */
function readToken() {
  return new URLSearchParams(window.location.search).get("t");
}

function initialDialog(token: string | null, state: LoyaltyState): Dialog | null {
  if (!token) return null;
  return state.used.includes(tokenId(token))
    ? { kind: "error", reason: "used" }
    : { kind: "checking" };
}

function remainingText(stamps: number) {
  const left = STAMPS_PER_REWARD - Math.min(stamps, STAMPS_PER_REWARD);
  return left === 0
    ? "Kartınız doldu, hediyeniz hazır!"
    : `Hediyeye ${left} dürüm kaldı`;
}

export function LoyaltyCard() {
  const [token] = useState(readToken);
  const [state, setState] = useState(loadLoyalty);
  // Stamps drawn on the card; trails `state` until the customer taps
  // "Tamam", so the new stamp is pressed in front of them.
  const [shown, setShown] = useState(() => state.stamps);
  const [pressIndex, setPressIndex] = useState<number | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(() =>
    initialDialog(token, state),
  );
  const [cardRef, animateCard] = useAnimate<HTMLDivElement>();
  const claimed = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  // Validate the scanned QR with the server, then record the stamp here.
  useEffect(() => {
    if (!token || claimed.current) return;
    claimed.current = true;
    // Drop the token from the address so a refresh does not re-scan it.
    window.history.replaceState(null, "", window.location.pathname);

    const id = tokenId(token);
    if (loadLoyalty().used.includes(id)) return;

    async function claim(value: string) {
      let reason: ClaimError | null = null;
      try {
        const res = await fetch("/api/sadakat/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: value }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          id?: string;
          reason?: "invalid" | "expired";
        };
        if (!data.ok) reason = data.reason ?? "invalid";
      } catch {
        reason = "network";
      }
      if (reason) {
        setDialog({ kind: "error", reason });
        return;
      }
      const latest = loadLoyalty();
      if (latest.used.includes(id)) {
        setDialog({ kind: "error", reason: "used" });
        return;
      }
      const next = addStamp(latest, id);
      saveLoyalty(next);
      setState(next);
      setShown(latest.stamps);
      setDialog({ kind: "stamped", count: next.stamps });
    }

    void claim(token);
  }, [token]);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function pressNewStamp() {
    setDialog(null);
    const index = shown;
    later(() => {
      setPressIndex(index);
      setShown(state.stamps);
      // The card gives a little under the stamp, as it lands.
      later(() => {
        void animateCard(
          cardRef.current,
          { y: [0, 5, -2, 0], rotate: [0, -0.6, 0.3, 0] },
          { duration: 0.42, ease: "easeOut" },
        );
        navigator.vibrate?.(25);
      }, 290);
      if (state.stamps >= STAMPS_PER_REWARD) {
        later(() => setDialog({ kind: "gift" }), 1500);
      }
    }, 320);
  }

  async function confirmGift(pin: string) {
    const res = await fetch("/api/sadakat/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (!res.ok) return false;
    setDialog({ kind: "gift-done" });
    return true;
  }

  function finishGift() {
    setDialog(null);
    const next = redeemReward(loadLoyalty());
    saveLoyalty(next);
    setState(next);
    setPressIndex(null);
    later(() => setShown(next.stamps), 280);
  }

  const visible = Math.min(shown, STAMPS_PER_REWARD);
  const carried = Math.max(0, state.stamps - STAMPS_PER_REWARD);
  const giftReady = shown >= STAMPS_PER_REWARD && state.stamps >= STAMPS_PER_REWARD;
  const totalDurum = state.rewards * STAMPS_PER_REWARD + state.stamps;

  return (
    <main className="loyalty">
      <header className="loyalty__head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_MARK} alt="Guytu Döner" className="loyalty__logo" />
        <span className="loyalty__rule" aria-hidden />
        <h1 className="loyalty__title">Sadakat Kartı</h1>
      </header>

      <motion.section
        ref={cardRef}
        className="lcard"
        data-ready={giftReady ? "true" : "false"}
        aria-label={`Damga kartı: ${visible} / ${STAMPS_PER_REWARD}`}
        initial={{ opacity: 0, y: 24, rotateX: 12 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="lcard__frame" aria-hidden />
        <div className="lcard__top">
          <span className="lcard__eyebrow">Damga kartı</span>
          <span className="lcard__deal">
            {STAMPS_PER_REWARD} dürüme 1 hediye
          </span>
        </div>
        <p className="lcard__name">Guytu Dostu</p>

        <div className="lcard__grid">
          {Array.from({ length: STAMPS_PER_REWARD }, (_, i) => (
            <StampSlot
              key={i}
              index={i}
              filled={i < visible}
              press={i === pressIndex}
              isGift={i === STAMPS_PER_REWARD - 1}
            />
          ))}
        </div>

        <div className="lcard__progress" aria-hidden>
          <motion.span
            className="lcard__bar"
            initial={false}
            animate={{ width: `${(visible / STAMPS_PER_REWARD) * 100}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
          />
        </div>
        <p className="lcard__status" aria-live="polite">
          <strong>
            {visible} / {STAMPS_PER_REWARD}
          </strong>
          <span>{remainingText(shown)}</span>
        </p>
        {carried > 0 && giftReady ? (
          <p className="lcard__carry">
            +{carried} damga yeni kartınıza aktarılacak
          </p>
        ) : null}
      </motion.section>

      <AnimatePresence>
        {giftReady && !dialog ? (
          <motion.button
            type="button"
            className="lbtn lbtn--gold loyalty__claim"
            onClick={() => setDialog({ kind: "gift" })}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <StarIcon size={18} /> Hediyemi al
          </motion.button>
        ) : null}
      </AnimatePresence>

      <section className="lstats" aria-label="Özet">
        <div className="lstat">
          <span className="lstat__label">Kazanılan hediye</span>
          <span className="lstat__value">
            <StarIcon size={22} className="lstat__star" />
            <motion.span
              key={state.rewards}
              initial={{ scale: state.rewards ? 1.8 : 1, color: "#c4a15a" }}
              animate={{ scale: 1, color: "#6e1c2a" }}
              transition={{ type: "spring", stiffness: 300, damping: 14 }}
            >
              {state.rewards}
            </motion.span>
          </span>
        </div>
        <div className="lstat">
          <span className="lstat__label">Toplam dürüm</span>
          <span className="lstat__value">{totalDurum}</span>
        </div>
      </section>

      {state.rewards > 0 ? (
        <div className="lstars" aria-hidden>
          {Array.from({ length: Math.min(state.rewards, 12) }, (_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 14,
                delay: 0.4 + i * 0.05,
              }}
            >
              <StarIcon size={20} />
            </motion.span>
          ))}
          {state.rewards > 12 ? (
            <span className="lstars__more">+{state.rewards - 12}</span>
          ) : null}
        </div>
      ) : null}

      <footer className="loyalty__foot">
        <p>Her dürüm alışınızda kasadaki QR kodunu okutun.</p>
        <p className="loyalty__fine">
          Kartınız bu telefonda saklanır. Tarayıcı verilerini silerseniz
          damgalarınız da silinir.
        </p>
      </footer>

      <Modal panelKey={dialog?.kind ?? null} labelledBy="loyalty-dialog-title">
        {dialog ? (
          <DialogBody
            dialog={dialog}
            onClose={() => setDialog(null)}
            onPress={pressNewStamp}
            onConfirmGift={confirmGift}
            onFinishGift={finishGift}
          />
        ) : null}
      </Modal>
    </main>
  );
}

type DialogBodyProps = {
  dialog: Dialog;
  onClose: () => void;
  onPress: () => void;
  onConfirmGift: (pin: string) => Promise<boolean>;
  onFinishGift: () => void;
};

function DialogBody({
  dialog,
  onClose,
  onPress,
  onConfirmGift,
  onFinishGift,
}: DialogBodyProps) {
  switch (dialog.kind) {
    case "checking":
      return (
        <div className="dlg">
          <span className="dlg__spinner" aria-hidden />
          <h2 id="loyalty-dialog-title" className="dlg__title">
            Kod kontrol ediliyor…
          </h2>
        </div>
      );

    case "stamped": {
      const count = Math.min(dialog.count, STAMPS_PER_REWARD);
      return (
        <div className="dlg">
          <motion.div
            className="dlg__badge"
            initial={{ scale: 0.3, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
          >
            <span className="dlg__badge-num">+1</span>
          </motion.div>
          <h2 id="loyalty-dialog-title" className="dlg__title">
            Yeni damga kazandınız!
          </h2>
          <p className="dlg__count">
            Damga sayınız{" "}
            <strong>
              {count} / {STAMPS_PER_REWARD}
            </strong>
          </p>
          <div className="dlg__pips" aria-hidden>
            {Array.from({ length: STAMPS_PER_REWARD }, (_, i) => (
              <motion.span
                key={i}
                data-on={i < count ? "true" : "false"}
                data-new={i === count - 1 ? "true" : "false"}
                initial={i === count - 1 ? { scale: 0 } : false}
                animate={{ scale: 1 }}
                transition={{ delay: 0.45, type: "spring", stiffness: 400, damping: 12 }}
              />
            ))}
          </div>
          <p className="dlg__text">{remainingText(dialog.count)}</p>
          <button type="button" className="lbtn lbtn--primary" onClick={onPress} autoFocus>
            Tamam
          </button>
        </div>
      );
    }

    case "error": {
      const copy = ERRORS[dialog.reason];
      return (
        <div className="dlg">
          <span className="dlg__icon dlg__icon--warn">
            <AlertIcon size={30} />
          </span>
          <h2 id="loyalty-dialog-title" className="dlg__title">
            {copy.title}
          </h2>
          <p className="dlg__text">{copy.body}</p>
          <button type="button" className="lbtn lbtn--primary" onClick={onClose} autoFocus>
            Tamam
          </button>
        </div>
      );
    }

    case "gift":
      return (
        <div className="dlg dlg--gift">
          <GiftBurst />
          <h2 id="loyalty-dialog-title" className="dlg__title dlg__title--big">
            Tebrikler!
          </h2>
          <p className="dlg__lead">
            {STAMPS_PER_REWARD} dürümü tamamladınız,
            <br />
            <strong>1 dürüm bizden hediye!</strong>
          </p>
          <p className="dlg__notice">
            Hediyenizi almak için bu ekranı kasadaki personele gösterin.
          </p>
          <PinField
            label="Personel onayı (PIN)"
            submitLabel="Hediyeyi onayla"
            onSubmit={onConfirmGift}
          />
          <button type="button" className="lbtn lbtn--ghost" onClick={onClose}>
            Daha sonra
          </button>
        </div>
      );

    case "gift-done":
      return (
        <div className="dlg">
          <motion.span
            className="dlg__icon dlg__icon--ok"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 14 }}
          >
            <CheckIcon size={32} />
          </motion.span>
          <h2 id="loyalty-dialog-title" className="dlg__title dlg__title--big">
            Afiyet olsun!
          </h2>
          <p className="dlg__text">
            Hediyeniz onaylandı ve yıldızınız kartınıza eklendi. Damga kartınız
            yeniden başlıyor.
          </p>
          <button type="button" className="lbtn lbtn--primary" onClick={onFinishGift} autoFocus>
            Tamam
          </button>
        </div>
      );
  }
}
