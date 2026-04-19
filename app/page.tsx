"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { toPng } from "html-to-image";
import { BIRTH_HOURS, type BirthHour, type DharmaName } from "@/lib/types";
import { Buddha } from "./components/Buddha";

type Stage = "form" | "loading" | "result" | "error";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 107 }, (_, i) => String(CURRENT_YEAR - i));

export default function Home() {
  const [stage, setStage] = useState<Stage>("form");
  const [name, setName] = useState("");
  const [bdMonth, setBdMonth] = useState("");
  const [bdDay, setBdDay] = useState("");
  const [bdYear, setBdYear] = useState("");
  const [birthHour, setBirthHour] = useState<BirthHour>("unknown");

  const birthday =
    bdYear && bdMonth && bdDay
      ? `${bdYear}-${bdMonth.padStart(2, "0")}-${bdDay.padStart(2, "0")}`
      : "";
  const [result, setResult] = useState<DharmaName | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !birthday) return;
    setStage("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), birthday, birthHour }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Something went wrong.");
        setStage("error");
        return;
      }
      setResult(data as DharmaName);
      setStage("result");
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStage("error");
    }
  }

  function reset() {
    setResult(null);
    setErrorMsg("");
    setStage("form");
  }

  async function downloadCard() {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#0a0907",
      });
      const link = document.createElement("a");
      link.download = `dharma-${result?.romanization ?? "card"}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  }

  async function shareResult() {
    if (!result) return;
    const text = `Got my dharma name: ${result.hanja} (${result.romanization}) — ${result.meaning_en}\n\n"${result.teaching}"`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "My Dharma Name", text });
        return;
      } catch {
        /* fall through */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      alert("Copied to clipboard.");
    } catch {
      /* ignore */
    }
  }

  return (
    <main className="relative flex-1 flex flex-col items-center px-5 py-8 sm:py-14 overflow-x-hidden">
      <div className="buddha-watermark">
        <span className="mark">佛</span>
      </div>

      <div className="relative z-10 w-full max-w-xl">
        <header className="mb-10 sm:mb-14">
          <div className="flex items-center justify-between mb-6">
            <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.25em] font-bold text-[color:var(--saffron)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--saffron)] pulse-glow" />
              BLESSED BY THE ALGORITHM
            </span>
            <span className="font-hanja text-xs tracking-[0.4em] text-[color:var(--ink-muted)]">
              法 名
            </span>
          </div>

          <div className="relative aspect-[4/5] sm:aspect-[5/4] mb-6 overflow-hidden rounded-sm bg-[color:var(--bg-2)]">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "url(/buddha.jpg)",
                backgroundSize: "260%",
                backgroundPosition: "52% 14%",
                backgroundRepeat: "no-repeat",
              }}
              role="img"
              aria-label="Pensive Bodhisattva — Korean National Treasure No. 78"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--bg)] via-[rgba(10,9,7,0.45)] to-[rgba(10,9,7,0.15)]" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
              <h1 className="font-display text-[3.6rem] sm:text-[6.2rem] text-[color:var(--ink)] drop-shadow-[0_4px_30px_rgba(0,0,0,0.6)]">
                DHARMA<br />
                NAME<span className="text-[color:var(--saffron)]">.</span>
              </h1>
            </div>
          </div>

          <p className="text-[color:var(--ink-soft)] text-base sm:text-lg max-w-md font-medium leading-snug">
            Drop your name. Get a dharma name.
          </p>
        </header>

        {stage === "form" && (
          <FormCard
            name={name}
            setName={setName}
            bdMonth={bdMonth}
            setBdMonth={setBdMonth}
            bdDay={bdDay}
            setBdDay={setBdDay}
            bdYear={bdYear}
            setBdYear={setBdYear}
            birthHour={birthHour}
            setBirthHour={setBirthHour}
            canSubmit={!!name.trim() && !!birthday}
            onSubmit={handleSubmit}
          />
        )}

        {stage === "loading" && <Loading />}

        {stage === "error" && (
          <ErrorCard message={errorMsg} onRetry={() => setStage("form")} />
        )}

        {stage === "result" && result && (
          <div className="fade-up">
            <ShareCard ref={cardRef} data={result} />

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={downloadCard}
                disabled={downloading}
                className="btn-primary py-3.5 px-4 rounded-sm uppercase tracking-wider text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloading ? "Preparing…" : "Download Card"}
              </button>
              <button
                onClick={shareResult}
                className="btn-ghost py-3.5 px-4 rounded-sm uppercase tracking-wider text-sm"
              >
                Share
              </button>
              <button
                onClick={reset}
                className="py-3.5 px-4 text-[color:var(--ink-muted)] hover:text-[color:var(--ink)] uppercase tracking-wider text-sm font-semibold transition"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>

      <footer className="relative z-10 mt-auto pt-20 text-center text-[10px] tracking-widest text-[color:var(--ink-muted)] uppercase font-semibold space-y-2">
        <p>Not ordained. Just vibing.</p>
        <p className="text-[9px] tracking-wider normal-case font-normal text-[color:var(--ink-muted)]/70">
          Pensive Bodhisattva (National Treasure No. 78), collection of the{" "}
          <a
            href="https://www.museum.go.kr/site/eng/home"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[color:var(--saffron)]"
          >
            National Museum of Korea
          </a>{" "}
          ·{" "}
          <a
            href="https://www.kogl.or.kr/info/license.do#01-tab"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[color:var(--saffron)]"
          >
            KOGL Type 1
          </a>
        </p>
      </footer>
    </main>
  );
}

function FormCard({
  name,
  setName,
  bdMonth,
  setBdMonth,
  bdDay,
  setBdDay,
  bdYear,
  setBdYear,
  birthHour,
  setBirthHour,
  canSubmit,
  onSubmit,
}: {
  name: string;
  setName: (v: string) => void;
  bdMonth: string;
  setBdMonth: (v: string) => void;
  bdDay: string;
  setBdDay: (v: string) => void;
  bdYear: string;
  setBdYear: (v: string) => void;
  birthHour: BirthHour;
  setBirthHour: (v: BirthHour) => void;
  canSubmit: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-[color:var(--surface)] border border-[color:var(--border)] rounded-sm p-6 sm:p-8 fade-up"
    >
      <div className="space-y-7">
        <Field label="Your Name">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            required
            placeholder="Alex"
            className="input-field w-full py-2 text-lg font-bold"
          />
        </Field>

        <Field label="Date of Birth">
          <div className="grid grid-cols-3 gap-3">
            <select
              value={bdMonth}
              onChange={(e) => setBdMonth(e.target.value)}
              required
              className="input-field py-2 text-lg font-bold cursor-pointer"
              aria-label="Month"
            >
              <option value="">Month</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={String(i + 1)}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={bdDay}
              onChange={(e) => setBdDay(e.target.value)}
              required
              className="input-field py-2 text-lg font-bold cursor-pointer"
              aria-label="Day"
            >
              <option value="">Day</option>
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={bdYear}
              onChange={(e) => setBdYear(e.target.value)}
              required
              className="input-field py-2 text-lg font-bold cursor-pointer"
              aria-label="Year"
            >
              <option value="">Year</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </Field>

        <Field label="Hour of Birth (optional)">
          <select
            value={birthHour}
            onChange={(e) => setBirthHour(e.target.value as BirthHour)}
            className="input-field w-full py-2 text-lg font-bold cursor-pointer"
          >
            {BIRTH_HOURS.map((h) => (
              <option key={h.value} value={h.value}>
                {h.value === "unknown" ? "I don't know" : h.range}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="btn-primary mt-10 w-full py-4 rounded-sm uppercase tracking-wider text-sm disabled:opacity-30 disabled:cursor-not-allowed"
      >
        Receive My Name ⟶
      </button>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] tracking-[0.25em] uppercase text-[color:var(--ink-muted)] font-bold mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}

function Loading() {
  return (
    <div className="bg-[color:var(--surface)] border border-[color:var(--border)] rounded-sm p-14 text-center fade-up">
      <div className="flex justify-center gap-2 mb-6">
        <span
          className="w-2.5 h-2.5 rounded-full bg-[color:var(--saffron)] breath-dot"
          style={{ animationDelay: "0s" }}
        />
        <span
          className="w-2.5 h-2.5 rounded-full bg-[color:var(--saffron)] breath-dot"
          style={{ animationDelay: "0.25s" }}
        />
        <span
          className="w-2.5 h-2.5 rounded-full bg-[color:var(--saffron)] breath-dot"
          style={{ animationDelay: "0.5s" }}
        />
      </div>
      <p className="text-[10px] tracking-[0.3em] uppercase font-bold text-[color:var(--ink-muted)]">
        Consulting the Mountain
      </p>
    </div>
  );
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="bg-[color:var(--surface)] border border-[color:var(--border)] rounded-sm p-8 text-center fade-up">
      <p className="text-[color:var(--ink-soft)] mb-6 font-medium">{message}</p>
      <button
        onClick={onRetry}
        className="btn-ghost py-3 px-8 rounded-sm uppercase tracking-wider text-sm"
      >
        Try Again
      </button>
    </div>
  );
}

function ShareCard({
  ref,
  data,
}: {
  ref: React.Ref<HTMLDivElement>;
  data: DharmaName;
}) {
  return (
    <div
      ref={ref}
      className="relative bg-[color:var(--bg)] border border-[color:var(--border)] rounded-sm overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 80% 0%, rgba(232,118,27,0.18) 0%, rgba(232,118,27,0) 55%), linear-gradient(180deg, #161310 0%, #0a0907 100%)",
      }}
    >
      <Buddha
        className="absolute -right-8 -bottom-10 w-60 text-[color:var(--saffron)] opacity-[0.08] pointer-events-none"
      />

      <div className="relative z-10 px-7 py-10 sm:px-10 sm:py-14">
        <div className="flex items-center justify-between mb-10">
          <span className="text-[10px] tracking-[0.3em] font-bold text-[color:var(--saffron)]">
            DHARMA NAME
          </span>
          <span className="font-hanja text-xs tracking-[0.4em] text-[color:var(--ink-muted)]">
            法 名
          </span>
        </div>

        <div className="font-hanja text-[7rem] sm:text-[9rem] leading-none text-[color:var(--ink)] tracking-tight">
          {data.hanja}
        </div>

        <div className="mt-5 flex items-baseline gap-4 flex-wrap">
          <span className="font-hanja text-2xl text-[color:var(--ink-soft)]">
            {data.korean}
          </span>
          <span className="text-xl font-bold text-[color:var(--saffron)] tracking-tight">
            {data.romanization}
          </span>
        </div>

        <div className="mt-3 text-sm sm:text-base font-bold uppercase tracking-[0.15em] text-[color:var(--ink-soft)]">
          {data.meaning_en}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-5 max-w-sm">
          {data.breakdown.map((b, i) => (
            <div
              key={i}
              className="border-l-2 border-[color:var(--saffron)] pl-3"
            >
              <div className="font-hanja text-3xl text-[color:var(--ink)]">
                {b.char}
              </div>
              <div className="text-xs uppercase tracking-wider font-bold text-[color:var(--ink-muted)] mt-1">
                {b.meaning}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-[color:var(--border)]">
          <p className="text-base sm:text-lg text-[color:var(--ink)] leading-snug font-semibold max-w-md">
            &ldquo;{data.teaching}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
