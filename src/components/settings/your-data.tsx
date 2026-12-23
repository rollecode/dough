"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Database } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import { formError } from "./send-form";

// A copy of everything the household has, and the way out: deleting your account, which takes the
// whole household with it when you are its last member.
export function YourDataCard() {
  const { locale } = useLocale();
  const fi = locale === "fi";
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [exportPassword, setExportPassword] = useState("");
  const [exportError, setExportError] = useState("");
  const [exporting, setExporting] = useState(false);

  async function downloadData(event: React.FormEvent) {
    event.preventDefault();
    setExporting(true);
    setExportError("");
    try {
      const response = await fetch("/api/account/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: exportPassword }),
      });
      if (!response.ok) {
        setExportError(formError(response.status, fi));
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await response.blob());
      link.download = /filename="([^"]+)"/.exec(response.headers.get("content-disposition") ?? "")?.[1] ?? "dough.db";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      setExportPassword("");
    } catch (err) {
      console.warn("[settings] Could not download the data:", err);
      setExportError(formError(0, fi));
    } finally {
      setExporting(false);
    }
  }

  async function deleteAccount() {
    setDeleting(true);
    setError("");
    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.status === 429) {
        setError(fi ? "Liian monta yritystä, kokeile myöhemmin uudelleen" : "Too many attempts, try again later");
        return;
      }
      if (response.status === 403) {
        setError(fi ? "Väärä salasana" : "Wrong password");
        return;
      }
      if (!response.ok) {
        setError(fi ? "Tilin poisto epäonnistui" : "Could not delete the account");
        return;
      }
      window.location.href = "/login";
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Card className="settings-card">
      <CardHeader>
        <CardTitle className="settings-card-title">
          <Database />
          {fi ? "Tietosi" : "Your data"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="settings-help">
          {fi
            ? "Lataa koko talouden tiedot yhtenä SQLite-tiedostona. Mukana ovat tallennetut pankki- ja tekoälyavaimet. Samalla tiedostolla voit myös siirtyä omalle palvelimelle."
            : "Download all of the household's data as one SQLite file. It includes the saved bank and AI keys. The same file lets you move to your own server."}
        </p>
        <form className="form-field" onSubmit={downloadData}>
          <Label htmlFor="export-password">{fi ? "Vahvista salasanalla" : "Confirm with your password"}</Label>
          <Input
            id="export-password"
            type="password"
            autoComplete="current-password"
            value={exportPassword}
            onChange={(e) => setExportPassword(e.target.value)}
          />
          <div className="settings-row">
            <Button type="submit" variant="outline" size="sm" disabled={!exportPassword || exporting}>
              {fi ? "Lataa tiedot" : "Download data"}
            </Button>
          </div>
          {exportError && <p className="settings-error" role="alert">{exportError}</p>}
        </form>

        <p className="settings-help">
          {fi
            ? "Tilin poisto poistaa omat keskustelusi ja avaimesi. Jos olet talouden viimeinen jäsen, koko talous tietoineen poistetaan."
            : "Deleting your account removes your own chats and keys. If you are the household's last member, the whole household and its data are deleted."}
        </p>
        {confirming ? (
          <div className="form-field">
            <Label htmlFor="delete-account-password">{fi ? "Vahvista salasanalla" : "Confirm with your password"}</Label>
            <Input
              id="delete-account-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="settings-row">
              <Button type="button" variant="destructive" size="sm" disabled={!password || deleting} onClick={deleteAccount}>
                {fi ? "Poista tili lopullisesti" : "Delete account for good"}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => { setConfirming(false); setPassword(""); setError(""); }}>
                {fi ? "Peruuta" : "Cancel"}
              </Button>
            </div>
            {error && <p className="settings-error">{error}</p>}
          </div>
        ) : (
          <div className="settings-row">
            <Button type="button" variant="destructive" size="sm" onClick={() => setConfirming(true)}>
              {fi ? "Poista tili" : "Delete account"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
