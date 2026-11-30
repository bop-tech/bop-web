"use client";

import { useEffect, useRef, useState, useTransition, type CSSProperties, type FormEvent } from "react";
import { submitPreSignup } from "@/app/actions/presignup";
import {
  AREAS,
  INTERESTS,
  KEY,
  LABEL,
  MAX_NAME_LENGTH,
  MAX_PICKS,
  MODES,
  STEPS,
  groupsFor,
  validateStep,
  type Field,
  type Mode,
} from "@/lib/presignup";

/** The "Pre-sign up" button plus the 4-step pre-sign-up dialog it opens. */
export default function PreSignUp() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const focusPending = useRef(false);

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [mode, setMode] = useState<Mode | "">("");
  const [interests, setInterests] = useState<string[]>([]);
  const [fname, setFname] = useState("");
  const [area, setArea] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [adult, setAdult] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [error, setError] = useState<{ msg: string; field?: Field } | null>(null);
  const [done, setDone] = useState(false);
  const [saving, startSaving] = useTransition();
  const honeypotRef = useRef<HTMLInputElement>(null);

  const groups = groupsFor(mode);

  /** Focus the first usable field of the visible step (or the success panel). */
  function focusCurrent(n = step) {
    if (done) return doneRef.current?.focus();
    formRef.current
      ?.querySelector<HTMLElement>(`[data-step="${n}"] input:not(:disabled), [data-step="${n}"] select`)
      ?.focus({ preventScroll: true });
  }

  // After Continue/Back re-renders the form, move focus into the new step.
  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    focusCurrent(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on step changes
  }, [step]);

  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  function open(e: React.MouseEvent) {
    e.preventDefault();
    const dlg = dialogRef.current;
    if (!dlg || dlg.open) return;
    dlg.showModal();
    document.documentElement.classList.add("su-open");
    setTimeout(() => focusCurrent(), 60);
  }

  function close() {
    dialogRef.current?.close();
  }

  function onClose() {
    document.documentElement.classList.remove("su-open");
    ctaRef.current?.focus({ preventScroll: true });
  }

  function fail(msg: string, field: Field) {
    setError({ msg, field });
    const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
    el?.focus();
    return false;
  }

  function clearError(field?: Field) {
    if (!field || error?.field === field) setError(null);
  }

  const input = { email, mode, interests, firstName: fname, area, privacyConsent, adult, marketingConsent };

  function valid() {
    const err = validateStep(step, input);
    return err ? fail(err.msg, err.field) : true;
  }

  function save() {
    startSaving(async () => {
      let result;
      try {
        result = await submitPreSignup({ ...input, website: honeypotRef.current?.value ?? "" });
      } catch {
        result = { ok: false as const, error: "We couldn’t reach BoP. Check your connection and try again." };
      }
      if (result.ok) return setDone(true);
      // The server re-checks everything; jump back to the step it complained about.
      if (result.step && result.step !== step) show(result.step);
      setError({ msg: result.error, field: result.field });
    });
  }

  function show(n: number) {
    if (n === 3) {
      // Drop picks from a group that no longer applies (e.g. switched Both → Business).
      const available = new Set(groups.flatMap((g) => INTERESTS[g]));
      setInterests((prev) => prev.filter((v) => available.has(v)));
    }
    setError(null);
    focusPending.current = true;
    setStep(n);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving || !valid()) return;
    if (step < STEPS) show(step + 1);
    else save();
  }

  function toggleInterest(value: string, checked: boolean) {
    setInterests((prev) => (checked ? [...prev, value] : prev.filter((v) => v !== value)));
    clearError();
  }

  const modeKey = mode ? KEY[mode] : "b";
  const invalid = (field: Field) => (error?.field === field ? true : undefined);

  return (
    <>
      <a
        ref={ctaRef}
        className="cta"
        href="#join"
        role="button"
        aria-haspopup="dialog"
        data-bop-rise
        style={{ "--i": 5 } as CSSProperties}
        onClick={open}
      >
        Pre-sign up
      </a>

      <dialog
        ref={dialogRef}
        className="su"
        aria-labelledby="suH"
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="su-in">
          <button type="button" className="su-x" aria-label="Close" onClick={close}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <h2 className="su-h" id="suH">
            Get BoP’d.
          </h2>
          <p className="su-lead">Pre-sign up for the Seoul launch. It takes about a minute.</p>

          <div className="su-flow">
            {done ? (
              <div className="su-done" tabIndex={-1} ref={doneRef}>
                <span
                  className={`su-big ${modeKey === "b" ? "d-b" : modeKey === "p" ? "d-p" : "d-both"}`}
                  aria-hidden="true"
                />
                <strong>You’re on the list, {fname.trim()}.</strong>
                <span className="su-hint">We’ll email {email.trim()} when BoP opens in Seoul.</span>
                <div className="su-tags">
                  <span className={`su-chip ${modeKey}`}>{LABEL[modeKey]}</span>
                  <span className="su-chip n">{area}</span>
                  {interests.map((v) => (
                    <span key={v} className={`su-chip ${INTERESTS.b.includes(v) ? "b" : "p"}`}>
                      {v}
                    </span>
                  ))}
                </div>
                <button type="button" className="su-btn su-next" onClick={close}>
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="su-prog" aria-hidden="true">
                  <i style={{ width: `${(step / STEPS) * 100}%` }} />
                </div>
                <p className="su-count" aria-live="polite">
                  Step {step} of {STEPS}
                </p>
                <form ref={formRef} noValidate onSubmit={onSubmit}>
                  <fieldset className="su-step" data-step="1" hidden={step !== 1}>
                    <legend className="su-q">What’s your email?</legend>
                    <p className="su-hint">We’ll use it to let you in when BoP opens.</p>
                    <label htmlFor="suEmail" className="sr">
                      Email
                    </label>
                    <input
                      className="su-field"
                      id="suEmail"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-describedby="suErr"
                      data-field="email"
                      aria-invalid={invalid("email")}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearError("email");
                      }}
                    />
                  </fieldset>

                  <fieldset className="su-step" data-step="2" hidden={step !== 2}>
                    <legend className="su-q">What are you here for?</legend>
                    <div className="su-opts">
                      {MODES.map((m, i) => (
                        <label className="su-opt" key={m.value}>
                          <input
                            type="radio"
                            name="mode"
                            value={m.value}
                            checked={mode === m.value}
                            data-field={i === 0 ? "mode" : undefined}
                            aria-invalid={i === 0 ? invalid("mode") : undefined}
                            onChange={() => {
                              setMode(m.value);
                              clearError();
                            }}
                          />
                          <span className={`su-dot ${m.dot}`} aria-hidden="true" />
                          <span>
                            <b>{m.title}</b>
                            <small>{m.blurb}</small>
                          </span>
                          <span className="su-tick" aria-hidden="true" />
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="su-step" data-step="3" hidden={step !== 3}>
                    <legend className="su-q">What are you into?</legend>
                    <p className="su-hint">Pick up to 5. We’ll use these for your first plans.</p>
                    <div className="su-groups">
                      {groups.map((g, gi) => (
                        <div className="su-group" key={g}>
                          {groups.length > 1 && <span className="su-ghead">{LABEL[g]}</span>}
                          <div className="su-tags">
                            {INTERESTS[g].map((v, vi) => {
                              const checked = interests.includes(v);
                              return (
                                <label className={`su-tag ${g}`} key={v}>
                                  <input
                                    type="checkbox"
                                    name="interest"
                                    value={v}
                                    checked={checked}
                                    disabled={!checked && interests.length >= MAX_PICKS}
                                    data-field={gi === 0 && vi === 0 ? "tags" : undefined}
                                    aria-invalid={gi === 0 && vi === 0 ? invalid("tags") : undefined}
                                    onChange={(e) => toggleInterest(v, e.target.checked)}
                                  />
                                  <span>{v}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="su-picked">
                      {interests.length} of {MAX_PICKS} picked
                      {interests.length >= MAX_PICKS ? ". Unpick one to swap." : ""}
                    </p>
                  </fieldset>

                  <fieldset className="su-step" data-step="4" hidden={step !== 4}>
                    <legend className="su-q">A bit about you.</legend>
                    <label className="su-lbl" htmlFor="suName">
                      First name
                      <input
                        className="su-field"
                        id="suName"
                        name="fname"
                        autoComplete="given-name"
                        placeholder="Ji-won"
                        maxLength={MAX_NAME_LENGTH}
                        data-field="fname"
                        aria-invalid={invalid("fname")}
                        value={fname}
                        onChange={(e) => {
                          setFname(e.target.value);
                          clearError("fname");
                        }}
                      />
                    </label>
                    <label className="su-lbl" htmlFor="suArea">
                      Where in Seoul will you mostly meet?
                      <select
                        className="su-field"
                        id="suArea"
                        name="area"
                        data-field="area"
                        aria-invalid={invalid("area")}
                        value={area}
                        onChange={(e) => {
                          setArea(e.target.value);
                          clearError("area");
                        }}
                      >
                        <option value="">Choose an area</option>
                        {AREAS.map((a) => (
                          <option key={a}>{a}</option>
                        ))}
                      </select>
                    </label>
                    <div className="su-consents">
                      <div className="su-consent">
                        <label className="su-check">
                          <input
                            type="checkbox"
                            name="privacyConsent"
                            data-field="privacy"
                            aria-invalid={invalid("privacy")}
                            aria-describedby="suPrivacyDetails"
                            checked={privacyConsent}
                            onChange={(e) => {
                              setPrivacyConsent(e.target.checked);
                              clearError("privacy");
                            }}
                          />
                          <span>
                            <em className="su-req">Required</em> I agree to the collection and use of my personal information.
                          </span>
                        </label>
                        {/* The four items PIPA requires people to see before consenting. */}
                        <details className="su-details" id="suPrivacyDetails">
                          <summary>What this covers</summary>
                          <dl>
                            <dt>What we collect</dt>
                            <dd>Your email, first name, what you’re here for, interests, area, and that you’re 19 or older.</dd>
                            <dt>Why</dt>
                            <dd>To manage the pre-sign-up list, tell you when BoP launches, and prepare your first meet-ups.</dd>
                            <dt>How long we keep it</dt>
                            <dd>Until you create a BoP account or one year after launch, whichever comes first.</dd>
                            <dt>Your choice</dt>
                            <dd>You can say no, but then we can’t add you to the pre-sign-up list.</dd>
                          </dl>
                          <a href="/privacy" target="_blank" rel="noopener">
                            Read the full privacy policy
                          </a>
                        </details>
                      </div>
                      <label className="su-check">
                        <input
                          type="checkbox"
                          id="suAdult"
                          name="adult"
                          data-field="adult"
                          aria-invalid={invalid("adult")}
                          checked={adult}
                          onChange={(e) => {
                            setAdult(e.target.checked);
                            clearError("adult");
                          }}
                        />
                        <span>
                          <em className="su-req">Required</em> I’m 19 or older.
                        </span>
                      </label>
                      <label className="su-check">
                        <input
                          type="checkbox"
                          name="marketingConsent"
                          checked={marketingConsent}
                          onChange={(e) => setMarketingConsent(e.target.checked)}
                        />
                        <span>
                          <em className="su-req su-opt-tag">Optional</em> Send me BoP news and events by email. You can unsubscribe anytime.
                        </span>
                      </label>
                    </div>
                  </fieldset>

                  {/* Spam trap: hidden from people, often filled in by bots. */}
                  <input
                    ref={honeypotRef}
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="su-trap"
                  />

                  <div className="su-actions">
                    <button
                      className="su-btn su-back"
                      type="button"
                      hidden={step === 1}
                      disabled={saving}
                      onClick={() => show(step - 1)}
                    >
                      Back
                    </button>
                    <button className="su-btn su-next" type="submit" disabled={saving} aria-busy={saving}>
                      {step === STEPS ? (saving ? "Saving…" : "Pre-sign up") : "Continue"}
                    </button>
                  </div>
                </form>
                <p className="su-err" id="suErr" role="alert">
                  {error?.msg}
                </p>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
