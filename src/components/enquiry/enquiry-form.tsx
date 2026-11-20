"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Send, X } from "lucide-react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { trackLead } from "@/lib/analytics";
import { useEnquiryList } from "@/lib/enquiry-list";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Turnstile, type TurnstileHandle } from "./turnstile";
import { cn } from "@/lib/utils";

export type EnquiryEngine = { id: string; title: string; brand: string; hp: number; price?: number | null };

type Props = {
  engines?: EnquiryEngine[];
  mode?: "engine" | "list" | "general";
  /** Called after a successful submit, before navigating to the thank-you page. */
  onSuccess?: () => void;
  onRemoveEngine?: (id: string) => void;
  compact?: boolean;
};

export function EnquiryForm({ engines = [], mode = engines.length ? "engine" : "general", onSuccess, onRemoveEngine, compact }: Props) {
  const router = useRouter();
  const list = useEnquiryList();
  const [state, setState] = useState<EnquiryState>({});
  const [pending, start] = useTransition();
  const [token, setToken] = useState("");
  const [preferred, setPreferred] = useState<"EMAIL" | "PHONE">("EMAIL");
  const turnstile = useRef<TurnstileHandle>(null);
  const err = (k: string) => state.errors?.[k]?.[0];

  const defaultMessage =
    engines.length === 1
      ? `Hi, I'm interested in the ${engines[0].brand} ${engines[0].title}. Could you send me a quote?`
      : engines.length > 1
        ? "Hi, could you quote for the engines listed above?"
        : "";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("productIds", engines.map((x) => x.id).join(","));
    fd.set("source", window.location.href.slice(0, 500));
    if (token) fd.set("cf-turnstile-response", token);
    start(async () => {
      try {
        const res = await submitEnquiry({}, fd);
        if (res.ok) {
          trackLead({
            enquiryType: mode,
            engines: engines.map((x) => `${x.brand} ${x.title}`),
            value: engines.length === 1 && engines[0].price ? engines[0].price : undefined,
          });
          if (mode === "list") list.clear();
          onSuccess?.();
          router.push(`/enquiry/thank-you?ref=${encodeURIComponent(res.enquiryId ?? "")}`);
          return;
        }
        // Keep everything the customer typed; only the human check resets.
        setState(res);
        turnstile.current?.reset();
      } catch {
        setState({ message: "We could not send your enquiry. Check your connection and try again. Your details are still here." });
        turnstile.current?.reset();
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-describedby={state.message ? "enquiry-error" : undefined}>
      {engines.length > 0 && (
        <div className="rounded-lg border bg-grey-50 p-3">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {engines.length === 1 ? "Enquiring about" : `Enquiring about ${engines.length} engines`}
          </p>
          <ul className="space-y-1">
            {engines.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-2 text-sm font-semibold">
                <span>
                  {x.brand} {x.title}
                </span>
                {onRemoveEngine && engines.length > 1 && (
                  <button type="button" onClick={() => onRemoveEngine(x.id)} className="text-muted-foreground hover:text-foreground" aria-label={`Remove ${x.title}`}>
                    <X className="size-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={cn("grid gap-4", !compact && "sm:grid-cols-2")}>
        <F label="Your name" name="name" error={err("name")} required>
          <Input id="name" name="name" autoComplete="name" required aria-invalid={!!err("name")} />
        </F>
        <F label="Email" name="email" error={err("email")} required>
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required aria-invalid={!!err("email")} />
        </F>
        <F label="Phone" name="phone" error={err("phone")} required={preferred === "PHONE"}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" aria-invalid={!!err("phone")} />
        </F>
        <F label="ZIP code" name="postcode" error={err("postcode")} hint="Helps us quote delivery">
          <Input id="postcode" name="postcode" autoComplete="postal-code" />
        </F>
      </div>

      <fieldset className="rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">Your boat (optional, helps us quote accurately)</legend>
        <div className={cn("grid gap-3", !compact && "sm:grid-cols-3")}>
          <Input name="boatMake" placeholder="Make and model" aria-label="Boat make and model" />
          <Input name="boatLength" placeholder="Length, e.g. 16 ft" aria-label="Boat length" />
          <Input name="currentEngine" placeholder="Current engine" aria-label="Current engine" />
        </div>
      </fieldset>

      <F label="Message" name="message" error={err("message")} required>
        <Textarea id="message" name="message" rows={4} required defaultValue={defaultMessage} aria-invalid={!!err("message")} />
      </F>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">How should we contact you?</legend>
        <div className="flex gap-2">
          {(["EMAIL", "PHONE"] as const).map((v) => (
            <label
              key={v}
              className={cn(
                "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm",
                preferred === v ? "border-navy bg-navy text-white" : "hover:border-navy",
              )}
            >
              <input
                type="radio"
                name="preferredContact"
                value={v}
                checked={preferred === v}
                onChange={() => setPreferred(v)}
                className="sr-only"
              />
              {v === "EMAIL" ? "Email" : "Phone call"}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Honeypot: hidden from people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company website
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Turnstile ref={turnstile} onToken={setToken} />

      {state.message && (
        <div id="enquiry-error" role="alert" className="flex gap-2 rounded-md border border-destructive/30 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{state.message}</p>
        </div>
      )}

      <button type="submit" className="btn-enquire w-full py-3.5 text-base" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        {pending ? "Sending…" : engines.length > 1 ? `Send enquiry for ${engines.length} engines` : "Send enquiry"}
      </button>
      <p className="text-center text-xs text-muted-foreground">
        No payment is taken online. We reply with a written quote. See our{" "}
        <Link href="/policies/privacy" className="underline">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}

function F({
  label,
  name,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>
        {label}
        {required ? <span className="text-marine"> *</span> : <span className="font-normal text-muted-foreground"> (optional)</span>}
      </Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
