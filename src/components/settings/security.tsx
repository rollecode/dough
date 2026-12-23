"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import { sendForm } from "./send-form";

interface TwoStep {
  enabled: boolean;
  recovery_codes_left: number;
  secret?: string;
  uri?: string;
}

// Password, two-step login and signing out everywhere.
export function SecurityCard() {
  const { locale } = useLocale();
  const fi = locale === "fi";
  return (
    <Card className="settings-card">
      <CardHeader>
        <CardTitle className="settings-card-title">
          <ShieldCheck />
          {fi ? "Turvallisuus" : "Security"}
        </CardTitle>
      </CardHeader>
      <CardContent className="settings-security">
        <PasswordForm fi={fi} />
        <TwoStepForm fi={fi} />
        <SignOutEverywhere fi={fi} />
      </CardContent>
    </Card>
  );
}

function PasswordForm({ fi }: { fi: boolean }) {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function change(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const result = await sendForm("POST", "/api/account/password", { current, password }, fi);
    setBusy(false);
    setError(result.error);
    if (result.error) return;
    setCurrent("");
    setPassword("");
    setMessage(fi ? "Salasana vaihdettu, muut laitteet kirjattu ulos" : "Password changed, other devices signed out");
  }

  return (
    <form className="form-field" onSubmit={change}>
      <Label htmlFor="security-current">{fi ? "Nykyinen salasana" : "Current password"}</Label>
      <Input id="security-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      <Label htmlFor="security-new">{fi ? "Uusi salasana, vähintään 10 merkkiä" : "New password, at least 10 characters"}</Label>
      <Input id="security-new" type="password" autoComplete="new-password" minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} />
      <p className="settings-help">
        {fi
          ? "Vaihto kirjaa ulos muut selaimet ja sovellukset, myös iPhone-sovelluksen. API-avaimet pysyvät voimassa."
          : "Changing it signs out other browsers and apps, the iPhone app included. API keys keep working."}
      </p>
      <div className="settings-row">
        <Button type="submit" variant="outline" size="sm" disabled={!current || password.length < 10 || busy}>
          {fi ? "Vaihda salasana" : "Change password"}
        </Button>
      </div>
      {error && <p className="settings-error" role="alert">{error}</p>}
      {message && <p className="settings-saved" role="status">{message}</p>}
    </form>
  );
}

function TwoStepForm({ fi }: { fi: boolean }) {
  const [state, setState] = useState<TwoStep | null>(null);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    fetch("/api/account/two-step")
      .then((r) => (r.ok ? r.json() : null))
      .then(setState)
      .catch((err) => console.warn("[settings] Could not load two-step login:", err));
  useEffect(() => { load(); }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!state) return;
    setBusy(true);
    const result = state.enabled
      ? await sendForm("DELETE", "/api/account/two-step", { password }, fi)
      : await sendForm("POST", "/api/account/two-step", { password, code, secret: state.secret ?? "" }, fi);
    setBusy(false);
    setError(result.error);
    if (result.error) return;
    setRecovery((result.data.recovery_codes as string[] | undefined) ?? []);
    setPassword("");
    setCode("");
    setOpen(false);
    load();
  }

  if (!state) return null;
  return (
    <form className="form-field" onSubmit={submit}>
      <p className="settings-help">
        {state.enabled
          ? fi
            ? `Kaksivaiheinen kirjautuminen on päällä. Palautuskoodeja jäljellä ${state.recovery_codes_left}.`
            : `Two-step login is on. Recovery codes left: ${state.recovery_codes_left}.`
          : fi
            ? "Kaksivaiheinen kirjautuminen kysyy salasanan jälkeen koodin tunnistautumissovelluksesta."
            : "Two-step login asks for a code from an authenticator app after your password."}
      </p>
      {recovery.length > 0 && (
        <>
          <p className="settings-help">
            {fi
              ? "Tallenna palautuskoodit nyt, niitä ei näytetä uudelleen. Jokainen toimii kerran, jos puhelin katoaa."
              : "Save these recovery codes now, they are not shown again. Each works once if you lose your phone."}
          </p>
          <pre className="settings-codes">{recovery.join("\n")}</pre>
        </>
      )}
      {open && (
        <>
          {!state.enabled && (
            <>
              <p className="settings-help">
                {fi ? "Lisää avain tunnistautumissovellukseen" : "Add this key to your authenticator app"}
                {", "}
                <a href={state.uri}>{fi ? "tai avaa sovellus tällä laitteella" : "or open the app on this device"}</a>
              </p>
              <pre className="settings-codes">{state.secret?.match(/.{4}/g)?.join(" ")}</pre>
              <Label htmlFor="two-step-code">{fi ? "Sovelluksen näyttämä koodi" : "Code from the app"}</Label>
              <Input id="two-step-code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} />
            </>
          )}
          <Label htmlFor="two-step-password">{fi ? "Vahvista salasanalla" : "Confirm with your password"}</Label>
          <Input id="two-step-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </>
      )}
      <div className="settings-row">
        {open ? (
          <>
            <Button type="submit" variant="outline" size="sm" disabled={!password || (!state.enabled && !code) || busy}>
              {state.enabled ? (fi ? "Poista käytöstä" : "Turn off") : fi ? "Ota käyttöön" : "Turn on"}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => { setOpen(false); setPassword(""); setCode(""); setError(""); }}>
              {fi ? "Peruuta" : "Cancel"}
            </Button>
          </>
        ) : (
          <Button type="button" variant="outline" size="sm" onClick={() => { setOpen(true); setRecovery([]); }}>
            {state.enabled
              ? fi ? "Poista kaksivaiheinen kirjautuminen" : "Turn off two-step login"
              : fi ? "Ota kaksivaiheinen kirjautuminen käyttöön" : "Set up two-step login"}
          </Button>
        )}
      </div>
      {error && <p className="settings-error" role="alert">{error}</p>}
    </form>
  );
}

function SignOutEverywhere({ fi }: { fi: boolean }) {
  const [error, setError] = useState("");
  async function signOut() {
    const result = await sendForm("POST", "/api/account/sign-out-everywhere", {}, fi);
    setError(result.error);
    if (!result.error) window.location.href = "/login";
  }
  return (
    <div className="form-field">
      <p className="settings-help">
        {fi
          ? "Kirjaa ulos kaikki selaimet ja sovellukset, myös tämän selaimen ja iPhone-sovelluksen."
          : "Signs out all browsers and apps, this browser and the iPhone app included."}
      </p>
      <div className="settings-row">
        <Button type="button" variant="outline" size="sm" onClick={signOut}>
          {fi ? "Kirjaudu ulos kaikkialta" : "Sign out everywhere"}
        </Button>
      </div>
      {error && <p className="settings-error" role="alert">{error}</p>}
    </div>
  );
}
