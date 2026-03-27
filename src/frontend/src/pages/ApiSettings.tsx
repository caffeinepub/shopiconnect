import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Eye, EyeOff, Loader2, Save, Wifi } from "lucide-react";
import { useEffect, useState } from "react";
import { SiShopify, SiWhatsapp } from "react-icons/si";
import { toast } from "sonner";
import type { Settings } from "../backend";
import { useSaveSettings, useSettings } from "../hooks/useQueries";

// Server URL is fixed and not exposed in the UI
const FIXED_SERVER_URL = "https://theultimate.io/WAApi/send";

function MaskedInput({
  value,
  label,
  id,
  ocid,
}: { value: string; label: string; id: string; ocid: string }) {
  const [show, setShow] = useState(false);
  const masked = value ? "•".repeat(Math.min(value.length, 20)) : "Not set";
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          data-ocid={ocid}
          readOnly
          value={show ? value : masked}
          className="pr-10 font-mono text-sm"
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          onClick={() => setShow((s) => !s)}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

const DEFAULT_SETTINGS: Settings = {
  whatsapp: {
    userId: "",
    password: "",
    wabaNumber: "",
    serverUrl: FIXED_SERVER_URL,
  },
  shopify: { storeUrl: "", webhookSecret: "" },
};

export default function ApiSettings() {
  const { data: settings, isLoading } = useSettings();
  const save = useSaveSettings();

  const [form, setForm] = useState<Settings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (settings) {
      // Always enforce the fixed server URL
      setForm({
        ...settings,
        whatsapp: { ...settings.whatsapp, serverUrl: FIXED_SERVER_URL },
      });
      setEditing(false);
    }
  }, [settings]);

  async function handleSave() {
    try {
      // Ensure fixed server URL is always saved
      const payload = {
        ...form,
        whatsapp: { ...form.whatsapp, serverUrl: FIXED_SERVER_URL },
      };
      await save.mutateAsync(payload);
      setSaved(true);
      setEditing(false);
      toast.success("Settings saved successfully");
      setTimeout(() => setSaved(false), 3000);
    } catch {
      toast.error("Failed to save settings");
    }
  }

  const hasSaved = !!settings;
  const showInputs = !hasSaved || editing;

  return (
    <div data-ocid="settings.page" className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">API Settings</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Configure your WhatsApp Panel API and Shopify credentials
        </p>
      </div>

      {hasSaved && !editing && (
        <div
          className="flex items-center gap-3 p-4 rounded-lg border"
          style={{
            background: "oklch(0.95 0.05 152)",
            borderColor: "oklch(0.80 0.10 152)",
          }}
        >
          <CheckCircle2
            className="w-5 h-5 flex-shrink-0"
            style={{ color: "oklch(0.50 0.14 152)" }}
          />
          <div>
            <p
              className="text-sm font-semibold"
              style={{ color: "oklch(0.40 0.14 152)" }}
            >
              Credentials configured
            </p>
            <p className="text-xs" style={{ color: "oklch(0.50 0.10 152)" }}>
              Your API credentials are saved and active
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <Wifi
              className="w-4 h-4"
              style={{ color: "oklch(0.50 0.14 152)" }}
            />
            <span
              className="text-xs font-medium"
              style={{ color: "oklch(0.50 0.14 152)" }}
            >
              Connected
            </span>
          </div>
        </div>
      )}

      {/* WhatsApp Panel */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <SiWhatsapp
                className="w-5 h-5"
                style={{ color: "oklch(0.52 0.11 183)" }}
              />
              WhatsApp Panel API (HS Value Services)
            </CardTitle>
            {hasSaved && !editing && (
              <Button
                data-ocid="settings.whatsapp.edit_button"
                variant="outline"
                size="sm"
                onClick={() => setEditing(true)}
              >
                Edit Credentials
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-9 w-full rounded bg-muted animate-pulse"
                />
              ))}
            </div>
          ) : !showInputs ? (
            <>
              <MaskedInput
                value={form.whatsapp.userId}
                label="User ID"
                id="wa-user-id"
                ocid="settings.wa_user_id.input"
              />
              <MaskedInput
                value={form.whatsapp.password}
                label="Password"
                id="wa-password"
                ocid="settings.wa_password.input"
              />
              <MaskedInput
                value={form.whatsapp.wabaNumber}
                label="WABA Number"
                id="wa-waba-number"
                ocid="settings.wa_waba_number.input"
              />
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="wa-user-id">User ID</Label>
                <Input
                  id="wa-user-id"
                  data-ocid="settings.wa_user_id.input"
                  placeholder="your_user_id"
                  value={form.whatsapp.userId}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      whatsapp: { ...f.whatsapp, userId: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wa-password">Password</Label>
                <Input
                  id="wa-password"
                  data-ocid="settings.wa_password.input"
                  type="password"
                  placeholder="••••••••"
                  value={form.whatsapp.password}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      whatsapp: { ...f.whatsapp, password: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wa-waba-number">WABA Number</Label>
                <p className="text-xs text-muted-foreground">
                  WhatsApp Business number with country code
                </p>
                <Input
                  id="wa-waba-number"
                  data-ocid="settings.wa_waba_number.input"
                  placeholder="+1234567890"
                  value={form.whatsapp.wabaNumber}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      whatsapp: { ...f.whatsapp, wabaNumber: e.target.value },
                    }))
                  }
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Shopify */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <SiShopify
              className="w-5 h-5"
              style={{ color: "oklch(0.60 0.15 145)" }}
            />
            Shopify Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="h-9 w-full rounded bg-muted animate-pulse" />
          ) : !showInputs ? (
            <>
              <MaskedInput
                value={form.shopify.storeUrl}
                label="Store URL"
                id="store-url"
                ocid="settings.store_url.input"
              />
              <MaskedInput
                value={form.shopify.webhookSecret}
                label="Webhook Secret"
                id="webhook-secret"
                ocid="settings.webhook_secret.input"
              />
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="store-url">Store URL</Label>
                <Input
                  id="store-url"
                  data-ocid="settings.store_url.input"
                  placeholder="mystore.myshopify.com"
                  value={form.shopify.storeUrl}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      shopify: { ...f.shopify, storeUrl: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="webhook-secret">Webhook Secret</Label>
                <Input
                  id="webhook-secret"
                  data-ocid="settings.webhook_secret.input"
                  type="password"
                  placeholder="whsec_xxxxx"
                  value={form.shopify.webhookSecret}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      shopify: { ...f.shopify, webhookSecret: e.target.value },
                    }))
                  }
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Separator />

      <div className="flex justify-end gap-3">
        {editing && (
          <Button
            data-ocid="settings.cancel.secondary_button"
            variant="outline"
            onClick={() => {
              if (settings)
                setForm({
                  ...settings,
                  whatsapp: {
                    ...settings.whatsapp,
                    serverUrl: FIXED_SERVER_URL,
                  },
                });
              setEditing(false);
            }}
          >
            Cancel
          </Button>
        )}
        {showInputs && (
          <Button
            data-ocid="settings.save.submit_button"
            className="gap-2 font-semibold"
            style={{ background: "oklch(0.52 0.11 183)" }}
            onClick={handleSave}
            disabled={save.isPending || saved}
          >
            {save.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving…
              </>
            ) : saved ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Settings
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
