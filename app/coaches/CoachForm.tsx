"use client";
import { useState } from "react";

const SIZES = ["Under 15", "15–30", "30–60", "60–120", "120+"];
const GOALS = [
  "Training with top clubs",
  "A tournament",
  "Games against local teams",
  "Learning for our coaches",
  "Time for families to enjoy Spain",
];
const INPUT =
  "w-full mt-1.5 h-12 px-3.5 bg-white border border-[#14202B]/45 text-base text-[#14202B] focus:outline-none focus-visible:border-[#D3262E] focus-visible:ring-2 focus-visible:ring-[#D3262E]/30";

export default function CoachForm({ whatsapp, calendly }: { whatsapp: string; calendly: string }) {
  const [who, setWho] = useState({ name: "", email: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const form = new FormData(e.currentTarget);
    const goals = form.getAll("goals").join(", ");
    form.delete("goals");
    const d = Object.fromEntries(form.entries()) as Record<string, string>;
    const from = new URLSearchParams(window.location.search).get("utm_campaign");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...d,
          tourType: "Soccer club tour (coaches page)",
          message:
            `What they want to achieve: ${goals || "not chosen"}\n\n` +
            (d.message?.trim() || "No extra message.") + (from ? `\n\nCame from: ${from.slice(0, 80)}` : ""),
        }),
      });
      if (!res.ok) throw new Error();
      (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.("event", "generate_lead", {
        event_label: "coaches_page",
      });
      setWho({ name: d.name, email: d.email });
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError("Your message was not sent. Try again, or write to us on WhatsApp.");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" ref={(el) => el?.scrollIntoView({ block: "center" })} className="py-10 lg:min-h-[720px] lg:flex lg:flex-col lg:items-start lg:justify-center">
        <p className="text-2xl font-bold">Juan has your message</p>
        <p className="mt-2 text-lg leading-relaxed">
          We received it at juan@odisea-tours.com. He will read it and write back to you by email.
        </p>
        <p className="mt-8 text-lg font-bold">Want to talk sooner?</p>
        <a
          href={`${calendly}?${new URLSearchParams(who)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-grid place-items-center h-14 px-7 bg-[#D3262E] hover:bg-[#B51D25] text-white text-lg font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#14202B]"
        >
          Pick a time for a call
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="grid sm:grid-cols-2 gap-x-5 gap-y-5">
        <Field label="Your name" name="name" autoComplete="name" required />
        <Field label="Club or school" name="org" autoComplete="organization" required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Phone or WhatsApp (optional)" name="phone" type="tel" autoComplete="tel" />
        <Field label="When would you like to travel?" name="travelMonth" placeholder="June 2027, or not sure yet" required />
        <label className="block font-semibold">
          How many people?
          <select name="groupSize" required defaultValue="" className={INPUT}>
            <option value="" disabled>Choose a size</option>
            {SIZES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="font-semibold">What do you want to achieve? Choose all that fit</legend>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {GOALS.map((g) => (
              <label key={g} className="min-h-12 px-4 py-2.5 flex items-center gap-2.5 bg-white border border-[#14202B]/45 hover:border-[#14202B] cursor-pointer has-checked:border-[#D3262E] has-checked:ring-1 has-checked:ring-[#D3262E] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#14202B]">
                <input type="checkbox" name="goals" value={g} className="size-4 accent-[#D3262E]" />
                {g}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block font-semibold sm:col-span-2">
          Anything else? (optional)
          <textarea name="message" rows={3} placeholder="Age group, cities you like, clubs you want to train with" className={INPUT + " h-auto py-3 resize-y"} />
        </label>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {error && <p role="alert" className="mt-5 font-semibold text-[#A3161D]">{error}</p>}

      <div className="mt-7 flex flex-col sm:flex-row gap-3">
        <button type="submit" disabled={status === "sending"} className="h-14 px-8 bg-[#D3262E] hover:bg-[#B51D25] text-white text-lg font-bold cursor-pointer disabled:opacity-60 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#14202B]">
          {status === "sending" ? "Sending" : "Send to Juan"}
        </button>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="h-14 px-7 grid place-items-center bg-white border border-[#14202B]/45 hover:border-[#14202B] text-lg font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#14202B]">
          Write on WhatsApp
        </a>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-[#14202B]/80">
        We only use your details to answer you. <a href="/terms" className="underline">How we handle your data</a>
      </p>
    </form>
  );
}

function Field({ label, ...p }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block font-semibold">
      {label}
      <input type="text" {...p} className={INPUT} />
    </label>
  );
}
