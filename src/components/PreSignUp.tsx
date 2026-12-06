"use client";

import { Fragment, useEffect, useMemo, useRef, useState, useTransition, type CSSProperties, type FormEvent } from "react";
import { submitPreSignup } from "@/app/actions/presignup";
import {
  AGE_RANGES,
  SEXES,
  INTERESTS,
  KEY,
  MAX_NAME_LENGTH,
  MAX_OTHER_LENGTH,
  MAX_BASED_LENGTH,
  cleanOther,
  MODES,
  STEPS,
  groupsFor,
  validateStep,
  type Field,
  type Group,
  type Mode,
} from "@/lib/presignup";
import { COPY, optionLabel, type Locale } from "@/lib/i18n";
import { COUNTRIES } from "@/lib/countries";

/** The "Pre-sign up" button plus the 4-step pre-sign-up dialog it opens. */
export default function PreSignUp({ locale = "en" }: { locale?: Locale }) {
  const t = COPY[locale];
  const f = t.form;
  const label = (v: string) => optionLabel(locale, v);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const focusPending = useRef(false);

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [mode, setMode] = useState<Mode | "">("");
  const [interests, setInterests] = useState<string[]>([]);
  const [interestOther, setInterestOther] = useState<Record<Group, string>>({ b: "", p: "" });
  const [fname, setFname] = useState("");
  const [nationality, setNationality] = useState("");
  const [based, setBased] = useState("");
  const [sex, setSex] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [adult, setAdult] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [error, setError] = useState<{ msg: string; field?: Field } | null>(null);
  const [done, setDone] = useState(false);
  const [saving, startSaving] = useTransition();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const pressedOutside = useRef(false);

  const groups = groupsFor(mode);

  // Countries in the visitor's language, A→Z (가나다 in Korean).
  const countries = useMemo(() => {
    const i = locale === "ko" ? 1 : 0;
    const collator = new Intl.Collator(locale);
    return Object.entries(COUNTRIES)
      .map(([code, names]) => [code, names[i]] as const)
      .sort((a, b) => collator.compare(a[1], b[1]));
  }, [locale]);

  /** A required single-choice row of pills (sex). */
  function pills(field: "sex", legend: string, options: string[], value: string, set: (v: string) => void) {
    return (
      <fieldset className="su-lbl su-pills">
        <legend>{legend}</legend>
        <div className="su-tags">
          {options.map((v, i) => (
            <label key={v} className="su-tag n">
              <input
                type="radio"
                name={field}
                value={v}
                checked={value === v}
                data-field={i === 0 ? field : undefined}
                aria-invalid={i === 0 ? invalid(field) : undefined}
                onChange={() => {
                  set(v);
                  clearError(field);
                }}
              />
              <span>{label(v)}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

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
    document.dispatchEvent(new Event("bop:hold")); // pause the night behind the dialog
    setTimeout(() => focusCurrent(), 60);
  }

  function close() {
    dialogRef.current?.close();
  }

  function onClose() {
    document.documentElement.classList.remove("su-open");
    document.dispatchEvent(new Event("bop:release"));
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

  const input = { email, mode, interests, interestOther, firstName: fname, nationality, based, sex, ageRange, privacyConsent, adult, marketingConsent };

  function valid() {
    const err = validateStep(step, input, locale);
    return err ? fail(err.msg, err.field) : true;
  }

  function save() {
    startSaving(async () => {
      let result;
      try {
        result = await submitPreSignup({ ...input, locale, website: honeypotRef.current?.value ?? "" });
      } catch {
        result = { ok: false as const, error: f.offline };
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
        {t.cta}
      </a>

      <dialog
        ref={dialogRef}
        className="su"
        aria-labelledby="suH"
        onClose={onClose}
        // Close on a click outside the dialog, but only if the press also started outside:
        // pressing inside and releasing outside (a small drag) must not close it.
        onPointerDown={(e) => {
          pressedOutside.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && pressedOutside.current) close();
        }}
      >
        <div className="su-in">
          <button type="button" className="su-x" aria-label={f.close} onClick={close}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <h2 className="su-h" id="suH">
            {f.title}
          </h2>
          <p className="su-lead">{f.lead}</p>

          <div className="su-flow">
            {done ? (
              <div className="su-done" tabIndex={-1} ref={doneRef}>
                <span
                  className={`su-big ${modeKey === "b" ? "d-b" : modeKey === "p" ? "d-p" : "d-both"}`}
                  aria-hidden="true"
                />
                <strong>{f.done.title(fname.trim())}</strong>
                <span className="su-hint">
                  {f.done.hint(email.trim())}
                  <br />
                  <small className="su-updated">{f.done.updated}</small>
                </span>
                <div className="su-tags">
                  <span className={`su-chip ${modeKey}`}>{t.groups[modeKey]}</span>
                  {interests.map((v) => (
                    <span key={v} className={`su-chip ${INTERESTS.b.includes(v) ? "b" : "p"}`}>
                      {label(v)}
                    </span>
                  ))}
                  {groups.map((g) =>
                    cleanOther(interestOther[g]) ? (
                      <span key={`other-${g}`} className={`su-chip ${g}`}>
                        {cleanOther(interestOther[g])}
                      </span>
                    ) : null,
                  )}
                </div>
                <button type="button" className="su-btn su-next" onClick={close}>
                  {f.done.button}
                </button>
              </div>
            ) : (
              <>
                <div className="su-prog" aria-hidden="true">
                  <i style={{ width: `${(step / STEPS) * 100}%` }} />
                </div>
                <p className="su-count" aria-live="polite">
                  {f.step(step, STEPS)}
                </p>
                <form ref={formRef} noValidate onSubmit={onSubmit}>
                  <fieldset className="su-step" data-step="1" hidden={step !== 1}>
                    <legend className="su-q">{f.email.q}</legend>
                    <p className="su-hint">{f.email.hint}</p>
                    <label htmlFor="suEmail" className="sr">
                      {f.email.label}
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
                    <legend className="su-q">{f.mode.q}</legend>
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
                            <b>{t.modes[m.value].title}</b>
                            <small>{t.modes[m.value].blurb}</small>
                          </span>
                          <span className="su-tick" aria-hidden="true" />
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="su-step" data-step="3" hidden={step !== 3}>
                    <legend className="su-q">{f.tags.q}</legend>
                    <p className="su-hint">{f.tags.hint}</p>
                    <div className="su-groups">
                      {groups.map((g, gi) => (
                        <div className="su-group" key={g}>
                          {groups.length > 1 && <span className="su-ghead">{t.groups[g]}</span>}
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
                                    data-field={gi === 0 && vi === 0 ? "tags" : undefined}
                                    aria-invalid={gi === 0 && vi === 0 ? invalid("tags") : undefined}
                                    onChange={(e) => toggleInterest(v, e.target.checked)}
                                  />
                                  <span>{label(v)}</span>
                                </label>
                              );
                            })}
                          </div>
                          <input
                            className={`su-field su-other ${g}`}
                            name={`interestOther-${g}`}
                            autoComplete="off"
                            aria-label={`${t.groups[g]} – ${locale === "ko" ? "기타" : "Other"}`}
                            placeholder={f.tags.other[g]}
                            maxLength={MAX_OTHER_LENGTH}
                            data-field={gi === 0 ? "other" : undefined}
                            aria-invalid={gi === 0 ? invalid("other") : undefined}
                            value={interestOther[g]}
                            onChange={(e) => {
                              const v = e.target.value;
                              setInterestOther((prev) => ({ ...prev, [g]: v }));
                              clearError();
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <p className="su-picked">
                      {f.tags.picked(interests.length)}
                    </p>
                  </fieldset>

                  <fieldset className="su-step" data-step="4" hidden={step !== 4}>
                    <legend className="su-q">{f.about.q}</legend>
                    <label className="su-lbl" htmlFor="suName">
                      {f.about.name}
                      <input
                        className="su-field"
                        id="suName"
                        name="fname"
                        autoComplete="name"
                        placeholder={f.about.namePlaceholder}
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
                    <label className="su-lbl" htmlFor="suNationality">
                      {f.about.nationality}
                      <select
                        className="su-field"
                        id="suNationality"
                        name="nationality"
                        data-field="nationality"
                        aria-invalid={invalid("nationality")}
                        value={nationality}
                        onChange={(e) => {
                          setNationality(e.target.value);
                          clearError("nationality");
                        }}
                      >
                        <option value="">{f.about.nationalityPlaceholder}</option>
                        {countries.map(([code, name]) => (
                          <option key={code} value={code}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="su-lbl" htmlFor="suBased">
                      {f.about.based}
                      <input
                        className="su-field"
                        id="suBased"
                        name="based"
                        autoComplete="off"
                        placeholder={f.about.basedPlaceholder}
                        maxLength={MAX_BASED_LENGTH}
                        data-field="based"
                        aria-invalid={invalid("based")}
                        value={based}
                        onChange={(e) => {
                          setBased(e.target.value);
                          clearError("based");
                        }}
                      />
                    </label>
                    {pills("sex", f.about.sex, SEXES, sex, setSex)}
                    <label className="su-lbl" htmlFor="suAge">
                      {f.about.age}
                      <select
                        className="su-field"
                        id="suAge"
                        name="age"
                        data-field="age"
                        aria-invalid={invalid("age")}
                        value={ageRange}
                        onChange={(e) => {
                          setAgeRange(e.target.value);
                          clearError("age");
                        }}
                      >
                        <option value="">{f.about.agePlaceholder}</option>
                        {AGE_RANGES.map((v) => (
                          <option key={v} value={v}>
                            {label(v)}
                          </option>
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
                            <em className="su-req">{f.consent.required}</em> {f.consent.privacy}
                          </span>
                        </label>
                        {/* The four items PIPA requires people to see before consenting. */}
                        <details className="su-details" id="suPrivacyDetails">
                          <summary>{f.consent.covers}</summary>
                          <dl>
                            {f.consent.items.map(([dt, dd]) => (
                              <Fragment key={dt}>
                                <dt>{dt}</dt>
                                <dd>{dd}</dd>
                              </Fragment>
                            ))}
                          </dl>
                          <a href={t.privacy.href} target="_blank" rel="noopener">
                            {f.consent.fullPolicy}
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
                          <em className="su-req">{f.consent.required}</em> {f.consent.adult}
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
                          <em className="su-req su-opt-tag">{f.consent.optional}</em> {f.consent.marketing}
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
                      {f.back}
                    </button>
                    <button
                      className="su-btn su-next"
                      type="submit"
                      // Last step: "Pre-sign up" stays off until both required boxes are ticked.
                      disabled={saving || (step === STEPS && !(privacyConsent && adult))}
                      aria-busy={saving}
                    >
                      {step === STEPS ? (saving ? f.saving : f.submit) : f.next}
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
