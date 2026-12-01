import { useEffect, useState } from "react";
import {
  useForm,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Lock, Send, Users } from "lucide-react";
import { EVENT } from "./data";
import { DISPLAY, MONO } from "./styles";
import { SwapButton } from "./ui";
import { pad } from "./useCountdown";

/* =============================================================
   Config
   Apps Script web-app URL (see google-apps-script/venturex-registration.gs).
   Set it in .env (next to VITE_RECRUITMENT_SHEET_URL) AND in Vercel → Settings → Environment Variables:
     VITE_VENTUREX_SCRIPT_URL=https://script.google.com/macros/s/XXXX/exec
   ============================================================= */
const SCRIPT_URL =
  (import.meta.env.VITE_VENTUREX_SCRIPT_URL as string | undefined)?.trim() ||
  undefined;
const DONE_KEY = "venturex-registered"; // remembers a successful registration on this device
const TIMEOUT_MS = 15_000;

/* ---------- validation ---------- */
const name = z
  .string()
  .trim()
  .min(2, "Enter the full name")
  .max(60, "Too long");
// college email: 2026 + 2-letter dept code (cs, ad, it, ...) + 4 digits @svce.ac.in, e.g. 2026cs0182@svce.ac.in
const email = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^2026[a-z]{2}\d{4}@svce\.ac\.in$/, "Must be like 2026xxxxxx@svce.ac.in. Please correct it");
const deptSec = z.string().trim().min(2, "e.g. CSE - A").max(20, "Too long");
const regNo = z
  .string()
  .trim()
  .toUpperCase()
  // 2026 + 2-letter dept code + 4 digits, e.g. 2026CS0182
  .regex(/^2026[A-Z]{2}\d{4}$/, "Must be like 2026AAXXXX (AA = dept like CS/AD, XXXX = 4 digits). Please correct it");

const schema = z
  .object({
    teamName: z
      .string()
      .trim()
      .min(2, "Enter a team name")
      .max(40, "Keep it under 40 characters"),
    m1Name: name,
    m1Email: email,
    m1DeptSec: deptSec,
    m1RegNo: regNo,
    m2Name: name,
    m2Email: email,
    m2DeptSec: deptSec,
    m2RegNo: regNo,
    website: z.string().max(0).optional(), // honeypot – real people never fill this
  })
  .refine((d) => d.m1RegNo !== d.m2RegNo, {
    path: ["m2RegNo"],
    message: "Both members can't have the same register number",
  })
  .refine((d) => d.m1Email !== d.m2Email, {
    path: ["m2Email"],
    message: "Both members can't use the same email",
  });

type FormValues = z.infer<typeof schema>;

type ScriptResponse = {
  ok: boolean;
  message?: string;
  registered?: number;
  max?: number;
  slot?: number;
  teamName?: string;
};
type Done = { teamName: string; slot?: number };

/* ---------- network ---------- */
async function callScript(init?: RequestInit): Promise<ScriptResponse> {
  if (!SCRIPT_URL) throw new Error("Registration isn't connected yet.");
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(SCRIPT_URL, { ...init, signal: ctrl.signal });
    const text = await res.text();
    try {
      return JSON.parse(text) as ScriptResponse;
    } catch {
      throw new Error(
        "The registration server sent an unexpected reply. Please try again.",
      );
    }
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError")
      throw new Error(
        "The server took too long. Check your connection and try again.",
      );
    // fetch rejects with a TypeError ("Failed to fetch") when offline or when the server blocks the request
    if (e instanceof TypeError)
      throw new Error("Couldn't reach the registration server. Check your connection and try again.");
    throw e instanceof Error
      ? e
      : new Error("Network error. Please try again.");
  } finally {
    window.clearTimeout(timer);
  }
}

/* ---------- field ---------- */
const inputCls =
  "peer w-full border-0 border-b border-[#FFFFFF]/15 bg-transparent px-0 py-2.5 text-base text-[#FFFFFF] placeholder:text-[#A3A3A3]/35 outline-none transition-colors hover:border-[#D9A43B]/50 aria-[invalid=true]:border-[#FFC72C]/70 disabled:opacity-50";

type FieldProps = {
  name: Exclude<keyof FormValues, "website">;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
  disabled?: boolean;
};

function Field({
  name,
  label,
  type = "text",
  placeholder,
  autoComplete,
  register,
  errors,
  disabled,
}: FieldProps) {
  const err = errors[name]?.message;
  const id = `vx-${name}`;
  return (
    <div className="group/field">
      <label
        htmlFor={id}
        className={`block text-[0.62rem] text-[#A3A3A3] transition-colors group-focus-within/field:text-[#FFC72C] ${MONO}`}
      >
        {label} <span className="text-[#D9A43B]">*</span>
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${id}-err` : undefined}
          className={inputCls}
          {...register(name)}
        />
        {/* gold underline draws in from the left on focus */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-[#FFC72C] transition-transform duration-300 ease-out peer-focus:scale-x-100 motion-reduce:transition-none"
        />
      </div>
      {err && (
        <p
          id={`${id}-err`}
          role="alert"
          className="mt-1.5 font-['JetBrains_Mono',ui-monospace,monospace] text-[0.68rem] leading-relaxed text-[#FFC72C]"
        >
          ! {err}
        </p>
      )}
    </div>
  );
}

/* ---------- success card ---------- */
function SuccessCard({ done, onReset }: { done: Done; onReset: () => void }) {
  return (
    <div role="status" className="flex flex-col items-start gap-5 py-6">
      <CheckCircle2 aria-hidden className="h-10 w-10 text-[#FFC72C]" />
      <p className={`text-[0.65rem] text-[#D9A43B] ${MONO}`}>
        Registration confirmed
      </p>
      <h3 className={`${DISPLAY} text-4xl leading-none sm:text-5xl`}>
        {done.teamName}
        {done.slot ? (
          <span className="text-[#D9A43B]"> · #{pad(done.slot)}</span>
        ) : null}
      </h3>
      <p className="max-w-md text-[#A3A3A3]">
        You're in. See you on{" "}
        <span className="text-[#FFFFFF]">{EVENT.dateLabel}</span> at{" "}
        <span className="text-[#FFFFFF]">{EVENT.venue}</span>. Bring your laptop
        with offline presentation software and a charger.
      </p>
      <p className="max-w-md text-[#A3A3A3]">
        <span className="text-[#FFFFFF]">Next step:</span> join the participants'
        WhatsApp group for updates and announcements.
      </p>
      <SwapButton
        href="https://chat.whatsapp.com/FpkO5WcgMxqLk5X4LlgY6l"
        label="Join WhatsApp group"
        hoverLabel="Get updates"
      />
      <button
        type="button"
        onClick={onReset}
        className={`text-[0.65rem] text-[#A3A3A3] underline underline-offset-4 hover:text-[#D9A43B] ${MONO}`}
      >
        Register another team
      </button>
    </div>
  );
}

/* =============================================================
   Form
   ============================================================= */
export default function RegisterForm() {
  const qc = useQueryClient();
  const [done, setDone] = useState<Done | null>(null);

  // restore "already registered on this device"
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DONE_KEY);
      if (saved) setDone(JSON.parse(saved) as Done);
    } catch {
      /* ignore */
    }
  }, []);

  const slots = useQuery({
    queryKey: ["venturex-slots"],
    queryFn: () => callScript(),
    enabled: !!SCRIPT_URL,
    refetchInterval: 60_000,
    retry: 1,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: "onTouched" });

  const submit = useMutation({
    mutationFn: (values: FormValues) =>
      callScript({
        method: "POST",
        // text/plain avoids a CORS preflight, which Apps Script can't answer
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(values),
      }),
    onSuccess: (r, values) => {
      if (r.ok) {
        const d: Done = {
          teamName: r.teamName ?? values.teamName,
          slot: r.slot,
        };
        setDone(d);
        try {
          localStorage.setItem(DONE_KEY, JSON.stringify(d));
        } catch {
          /* ignore */
        }
        toast.success(r.message ?? "Team registered!");
        reset();
      } else {
        toast.error(r.message ?? "Registration failed. Please try again.");
      }
      qc.invalidateQueries({ queryKey: ["venturex-slots"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const max = slots.data?.max ?? EVENT.maxTeams;
  const left =
    slots.data?.registered != null
      ? Math.max(0, max - slots.data.registered)
      : null;
  const full = left === 0;
  const closed = Date.now() >= EVENT.startsAt.getTime();
  const notConnected = !SCRIPT_URL;
  const disabled = submit.isPending || full || closed || notConnected;

  if (done) {
    return (
      <SuccessCard
        done={done}
        onReset={() => {
          try {
            localStorage.removeItem(DONE_KEY);
          } catch {
            /* ignore */
          }
          setDone(null);
        }}
      />
    );
  }

  const f = { register, errors, disabled: submit.isPending };

  return (
    <form
      onSubmit={handleSubmit((v) => submit.mutate(v))}
      className="space-y-8"
      noValidate
      aria-busy={submit.isPending}
    >
      {/* slots / status line */}
      <div
        className={`inline-flex items-center gap-3 rounded-full border border-[#D9A43B]/30 bg-[#D9A43B]/5 px-4 py-2 text-[0.68rem] ${MONO}`}
        aria-live="polite"
      >
        {closed || full || notConnected ? (
          <Lock aria-hidden className="h-4 w-4 text-[#FFC72C]" />
        ) : (
          <Users aria-hidden className="h-4 w-4 text-[#D9A43B]" />
        )}
        {closed ? (
          <span className="text-[#FFC72C]">Registrations are closed</span>
        ) : notConnected ? (
          <span className="text-[#FFC72C]">Registration opens soon</span>
        ) : full ? (
          <span className="text-[#FFC72C]">Registration closed · all {max} slots are taken</span>
        ) : left != null ? (
          <span className="text-[#A3A3A3]">
            <b className="text-[#FFC72C]">{left}</b> of {max} team slots left
          </span>
        ) : (
          <span className="text-[#A3A3A3]">Only {max} team slots</span>
        )}
      </div>

      <Field
        {...f}
        name="teamName"
        label="Team name"
        placeholder="e.g. Byte Founders"
        autoComplete="off"
      />

      {([1, 2] as const).map((n) => (
        <fieldset
          key={n}
          className="border border-[#FFFFFF]/10 bg-[#0A0A0A] p-5 sm:p-6"
        >
          <legend className="sr-only">Member {n}</legend>
          <div aria-hidden className="mb-6 flex items-center gap-3">
            <span
              className={`grid h-8 w-8 place-items-center rounded-full bg-[#D9A43B] text-[0.7rem] font-bold text-[#000000] ${MONO}`}
            >
              {pad(n)}
            </span>
            <span className={`text-[0.7rem] text-[#FFFFFF] ${MONO}`}>
              Member {pad(n)}
            </span>
            <span className={`ml-auto text-[0.6rem] text-[#A3A3A3] ${MONO}`}>
              {n === 1 ? "Team lead" : "Co-founder"}
            </span>
          </div>
          <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
            <Field
              {...f}
              name={`m${n}Name`}
              label="Full name"
              placeholder="Your full name"
              autoComplete={n === 1 ? "name" : "off"}
            />
            <Field
              {...f}
              name={`m${n}Email`}
              label="College email"
              type="email"
              placeholder="2026xxxxxx@svce.ac.in"
              autoComplete={n === 1 ? "email" : "off"}
            />
            <Field
              {...f}
              name={`m${n}DeptSec`}
              label="Dept & Sec"
              placeholder="CSE - A"
              autoComplete="off"
            />
            <Field
              {...f}
              name={`m${n}RegNo`}
              label="Reg No"
              placeholder="2026AAXXXX"
              autoComplete="off"
            />
          </div>
        </fieldset>
      ))}

      {/* honeypot: hidden from people and screen readers */}
      <div
        aria-hidden
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="vx-website">Website</label>
        <input
          id="vx-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      <SwapButton
        type="submit"
        disabled={disabled}
        className="w-full sm:w-auto"
        icon={
          submit.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
          ) : (
            <Send className="h-4 w-4" />
          )
        }
        label={
          closed
            ? "Registrations closed"
            : full
              ? "Registrations closed"
              : notConnected
                ? "Opening soon"
                : submit.isPending
                  ? "Registering…"
                  : "Register team"
        }
        hoverLabel="Lock it in"
      />
      <p
        className={`-mt-4 text-[0.62rem] leading-relaxed text-[#A3A3A3] ${MONO}`}
      >
        <span className="text-[#D9A43B]">*</span> All fields required · a
        confirmation is emailed to both members
      </p>
    </form>
  );
}
