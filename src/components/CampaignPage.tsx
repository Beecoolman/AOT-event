"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CALLING_CODES, countriesFor } from "@/domain/countries";
import type { RegistrationErrorCode } from "@/domain/types";
import { campaignCopy, LANGUAGES, type Language } from "@/i18n/campaign";
import { CampaignRules } from "./CampaignRules";
import { RegisteredDialog } from "./RegisteredDialog";
import { prepareReceipt } from "@/lib/prepare-receipt";

type RegistrationResult = { participantId: string; message: string; emailSent: boolean };
type ClaimResult = { claimId: string; status: string; message: string };
type StatusResult = {
  participantId: string;
  claimCount: number;
  verifiedCount: number;
  pendingCount: number;
  rejectedCount?: number;
  rightsAwarded?: number;
  coupons?: Array<{ id: string; status: string; qrReference: string; claimId: string }>;
  instantRewards?: Array<{
    id: string;
    skuCode: string;
    skuNameTh: string;
    status: string;
    claimId: string;
  }>;
};

const DEFAULT_CALLING_CODE = "+66";

export function CampaignPage() {
  const [language, setLanguage] = useState<Language>("th");
  const [registration, setRegistration] = useState<RegistrationResult | null>(null);
  const [claim, setClaim] = useState<ClaimResult | null>(null);
  const [status, setStatus] = useState<StatusResult | null>(null);
  const [busy, setBusy] = useState<"register" | "claim" | "status" | null>(null);
  const [error, setError] = useState("");
  const [country, setCountry] = useState("");
  const [callingCode, setCallingCode] = useState(DEFAULT_CALLING_CODE);
  /** Keys every form, so raising it clears whatever the last visitor typed. */
  const [visitor, setVisitor] = useState(0);
  const formTitle = useRef<HTMLHeadingElement>(null);
  const t = campaignCopy[language];
  const countries = countriesFor(language);

  useEffect(() => {
    document.documentElement.lang = LANGUAGES.find((entry) => entry.code === language)!.htmlLang;
  }, [language]);

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("register");
    setError("");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...body, language }),
      });
      const data = await response.json();
      if (!response.ok) {
        const code = data.code as RegistrationErrorCode | undefined;
        setError((code && t.registerErrors[code]) || t.registerErrors.unavailable);
        return;
      }
      setRegistration(data);
    } catch {
      setError(t.registerErrors.unavailable);
    } finally {
      setBusy(null);
    }
  }

  /** The screen may be shared at the venue: leave nothing of this visitor for the next one. */
  function startNextVisitor() {
    setRegistration(null);
    setClaim(null);
    setStatus(null);
    setError("");
    setCountry("");
    setCallingCode(DEFAULT_CALLING_CODE);
    setVisitor((current) => current + 1);
    formTitle.current?.focus({ preventScroll: true });
  }

  async function onSubmitClaim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("claim");
    setError("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const receipt = formData.get("receipt");
      if (receipt instanceof File) formData.set("receipt", await prepareReceipt(receipt));
      const response = await fetch("/api/claim", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Submission failed");
      setClaim(data);
      form.reset();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again");
    } finally {
      setBusy(null);
    }
  }

  async function checkStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("status");
    setError("");
    const id = String(new FormData(event.currentTarget).get("participantId") || "");
    try {
      const response = await fetch(`/api/status?id=${encodeURIComponent(id)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Participant not found");
      setStatus(data);
    } catch (reason) {
      setStatus(null);
      setError(reason instanceof Error ? reason.message : "Please try again");
    } finally {
      setBusy(null);
    }
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label={t.campaignName}>
          <img className="header-aot-logo" src="/aot-suvarnabhumi-logo-white.webp" alt="AOT Suvarnabhumi Airport" />
          <span className="brand-divider" aria-hidden="true" />
          <img className="header-campaign-logo" src="/campaign-emblem-20.webp" alt="20th Anniversary AOT Suvarnabhumi Airport" />
        </a>
        <nav aria-label="Main navigation">
          <a href="#how">{t.navHow}</a>
          <a href="#prize">{t.navPrize}</a>
          <a href="#status">{t.navStatus}</a>
          <a href="#rules">{t.navRules}</a>
        </nav>
        <div className="header-actions">
          <a className="header-rules-link" href="#rules">{t.navRulesShort}</a>
          <select className="language" value={language} onChange={(event) => { setLanguage(event.target.value as Language); setError(""); }} aria-label="Language / ภาษา / 语言">
            {LANGUAGES.map((entry) => <option key={entry.code} value={entry.code}>{entry.label}</option>)}
          </select>
          <a className="button button-small" href="#register">{t.register}</a>
        </div>
      </header>

      <section className="hero" id="top">
        <img className="hero-image" src="/hero-earth.webp" alt="" />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow">{t.eyebrow.split(" · ").map((part) => <span key={part}>{part}</span>)}</p>
          <h1 className="sr-only">{t.campaignName}</h1>
          <img className="campaign-logo" src="/campaign-logo-20.webp" width={905} height={1012} alt="20th Anniversary — A Wonderful Journey Driven by Suvarnabhumi Airport — SHOP. SMILE. FIND MORE." />
          <p className="hero-intro">{t.intro}</p>
          <div className="hero-actions">
            <a className="button button-coral" href="#register">{t.start}</a>
            <a className="button button-ghost" href="#how">{t.learn}</a>
            <a className="button button-ghost" href="#rules">{t.navRules}</a>
          </div>
        </div>
        <img className="hero-car" src="/hero-car.webp" width={1670} height={757} alt={t.prize} />
        <div className="prize-band" id="prize">
          <div className="prize-accent" aria-hidden="true" />
          <div><span>{t.prizeLabel}</span><strong>{t.prize}</strong></div>
          <span className="electric">100% ELECTRIC</span>
        </div>
      </section>

      <section className="section how" id="how">
        <div className="section-heading">
          <p className="section-kicker">SHOP · SMILE · FIND MORE</p>
          <h2>{t.howTitle}</h2>
          <p>{t.howSub}</p>
        </div>
        <div className="steps">
          {t.steps.map((step, index) => (
            <article className="step" key={step[0]}>
              <div className={`step-number step-${index + 1}`}>{String(index + 1).padStart(2, "0")}</div>
              <span>{step[0]}</span>
              <h3>{step[1]}</h3>
              <p>{step[2]}</p>
            </article>
          ))}
        </div>
      </section>

      <CampaignRules />

      <section className="registration-zone" id="register">
        <div className="registration-copy">
          <p className="section-kicker">START YOUR WONDERFUL JOURNEY</p>
          <h2 ref={formTitle} tabIndex={-1}>{t.formTitle}</h2>
          <p>{t.formSub}</p>
          <div className="trust-list">
            {t.trust.map((item) => <span key={item}>● {item}</span>)}
          </div>
        </div>
        <form key={visitor} className="form-card" onSubmit={submitRegistration}>
          <div className="form-progress" aria-hidden="true"><b>1</b><span /><i>2</i><span /><i>3</i></div>
          <div className="form-grid">
            <label>{t.firstName}<input name="firstName" autoComplete="given-name" required maxLength={80} /></label>
            <label>{t.lastName}<input name="lastName" autoComplete="family-name" required maxLength={80} /></label>
            <label className="full">{t.email}<input name="email" type="email" autoComplete="email" required maxLength={120} /></label>
            <label>{t.country}
              <select
                name="country"
                autoComplete="country-name"
                required
                value={country}
                onChange={(event) => {
                  setCountry(event.target.value);
                  const selected = countries.find((entry) => entry.en === event.target.value);
                  if (selected) setCallingCode(selected.callingCode);
                }}
              >
                <option value="" disabled>{t.countryPlaceholder}</option>
                {countries.map((entry) => <option key={entry.code} value={entry.en}>{entry[language]}</option>)}
              </select>
            </label>
            <div className="mobile-field">
              <span className="mobile-group-label">{t.mobile}</span>
              <div className="mobile-fields">
                <select
                  className="calling-code"
                  name="callingCode"
                  aria-label={t.callingCode}
                  value={callingCode}
                  onChange={(event) => setCallingCode(event.target.value)}
                  required
                >
                  {CALLING_CODES.map((code) => <option key={code} value={code}>{code}</option>)}
                </select>
                <input
                  className="mobile-national"
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  required
                  maxLength={15}
                  placeholder="812345678"
                  aria-label={t.mobileNational}
                  aria-describedby="mobile-hint"
                />
              </div>
              <p className="field-hint" id="mobile-hint">{t.mobileHint}</p>
            </div>
          </div>
          <label className="consent"><input name="consent" type="checkbox" value="accepted" required /><span>{t.accept}</span></label>
          <button className="button button-coral button-block" disabled={busy === "register"}>{busy === "register" ? "…" : t.submitRegister}</button>
        </form>
      </section>

      <section className="section claim-zone" id="claim">
        <div className="section-heading compact">
          <p className="section-kicker">RECEIPT VERIFICATION</p>
          <h2>{t.claimTitle}</h2>
          <p>{t.claimSub}</p>
        </div>
        <form key={visitor} className="claim-form" onSubmit={onSubmitClaim}>
          <label>{t.participantId}<input name="participantId" required placeholder="AA01" /></label>
          <label>{t.merchant}<input name="merchant" required maxLength={120} /></label>
          <label>{t.receiptNo}<input name="receiptNo" required maxLength={80} /></label>
          <label>{t.purchaseDate}<input name="purchaseDate" type="date" required /></label>
          <label>{t.amount}<input name="amount" type="number" inputMode="decimal" min="0.01" step="0.01" required /></label>
          <label className="upload">{t.receiptImage}<input name="receipt" type="file" accept="image/jpeg,image/png,image/webp" required /><small>JPG, PNG, WEBP · Auto-optimized before upload</small></label>
          <button className="button button-navy" disabled={busy === "claim"}>{busy === "claim" ? "…" : t.submitClaim}</button>
          {claim && <div className="success inline" role="status"><span>{t.claimSent}</span><strong>{claim.claimId}</strong></div>}
        </form>
      </section>

      <section className="status-zone" id="status">
        <div>
          <p className="section-kicker">PARTICIPANT ID</p>
          <h2>{t.statusTitle}</h2>
          <p>{t.statusSub}</p>
        </div>
        <form key={visitor} className="status-form" onSubmit={checkStatus}>
          <label className="sr-only" htmlFor="status-id">{t.participantId}</label>
          <input id="status-id" name="participantId" required placeholder="AA01" />
          <button className="button button-amber" disabled={busy === "status"}>{busy === "status" ? "…" : t.check}</button>
        </form>
        {status && <div className="status-results" role="status">
          <div><span>{t.claims}</span><strong>{status.claimCount}</strong></div>
          <div><span>{t.verified}</span><strong>{status.verifiedCount}</strong></div>
          <div><span>{t.pending}</span><strong>{status.pendingCount}</strong></div>
          <div><span>{t.rights}</span><strong>{status.rightsAwarded ?? 0}</strong></div>
          <div className="status-list">
            <span>{t.coupons}</span>
            {(status.coupons?.length ?? 0) === 0 ? (
              <strong>{t.noCoupons}</strong>
            ) : (
              <ul>
                {status.coupons?.map((coupon) => (
                  <li key={coupon.id}>
                    {coupon.id} · {coupon.status}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="status-list">
            <span>{t.instantRewards}</span>
            {(status.instantRewards?.length ?? 0) === 0 ? (
              <strong>{t.noRewards}</strong>
            ) : (
              <ul>
                {status.instantRewards?.map((reward) => (
                  <li key={reward.id}>
                    {reward.skuCode} · {reward.skuNameTh} · {reward.status}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>}
      </section>

      {registration && <RegisteredDialog participantId={registration.participantId} emailSent={registration.emailSent} copy={t} onClose={startNextVisitor} />}
      {error && <div className="error-toast" role="alert"><button onClick={() => setError("")} aria-label="Close">×</button>{error}</div>}
      <footer>
        <div className="footer-logos">
          <img className="footer-aot-logo" src="/aot-suvarnabhumi-logo-white.webp" alt="AOT Suvarnabhumi Airport" />
          <img className="footer-campaign-logo" src="/campaign-emblem-20.webp" alt="20th Anniversary AOT Suvarnabhumi Airport" />
        </div>
        <div className="footer-copy"><strong>{t.footer}</strong><span>{t.airport}</span></div>
      </footer>
    </main>
  );
}
