import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  Info,
  Key,
  Link2,
  PlayCircle,
  Settings,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const STEPS = [
  {
    num: 1,
    icon: Key,
    title: "Configure Credentials",
    description:
      "Enter your HS Value Services User ID, Password, and WABA Number in API Settings.",
  },
  {
    num: 2,
    icon: Settings,
    title: "Create Templates",
    description:
      "Set up WhatsApp message templates in Order Templates that match your Shopify events.",
  },
  {
    num: 3,
    icon: Zap,
    title: "Set Automation Rules",
    description: "Map each Shopify event to a template in Automation Rules.",
  },
  {
    num: 4,
    icon: Link2,
    title: "Add Shopify Webhooks",
    description:
      "In your Shopify admin, go to Settings → Notifications → Webhooks. Add the webhook URL above for each event you want to automate.",
  },
  {
    num: 5,
    icon: PlayCircle,
    title: "Test & Go Live",
    description:
      "Use the 'Send Test' button on any automation rule to verify a message is sent, then you're live!",
  },
];

const WEBHOOK_EVENTS = [
  { topic: "orders/create", event: "Order Created" },
  { topic: "orders/fulfilled", event: "Order Fulfilled" },
  { topic: "orders/cancelled", event: "Order Cancelled" },
  { topic: "orders/paid", event: "Payment Received" },
  { topic: "orders/pending", event: "Payment Pending" },
  { topic: "orders/failed", event: "Payment Failed" },
  { topic: "refunds/create", event: "Refund Issued" },
  { topic: "checkouts/delete", event: "Checkout Abandoned" },
];

export default function ShopifySetup() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/env.json")
      .then((r) => r.json())
      .then((env) => {
        const canisterId = env.backend_canister_id;
        if (canisterId) {
          setWebhookUrl(`https://${canisterId}.raw.icp0.io/shopify-webhook`);
        }
      })
      .catch(() => {
        setWebhookUrl("(canister ID unavailable — check deployment)");
      });
  }, []);

  async function handleCopy() {
    if (!webhookUrl) return;
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      toast.success("Webhook URL copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy URL");
    }
  }

  return (
    <div data-ocid="shopify_setup.page" className="space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Shopify Setup Guide
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Follow these steps to connect your Shopify store and go live with
          WhatsApp automation.
        </p>
      </div>

      {/* Section A: Webhook URL */}
      <section>
        <h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
          <Link2
            className="w-4 h-4"
            style={{ color: "oklch(0.52 0.11 183)" }}
          />
          Your Webhook URL
        </h2>
        <Card className="border-border shadow-card">
          <CardContent className="p-5 space-y-3">
            <p className="text-sm text-muted-foreground">
              Shopify needs this URL to notify ShopiConnect whenever an order
              event occurs. Add it to each Shopify webhook event listed below.
            </p>
            <div className="flex gap-2 items-center">
              <Input
                data-ocid="shopify_setup.webhook.input"
                readOnly
                value={webhookUrl || "Loading…"}
                className="font-mono text-sm flex-1 bg-muted"
              />
              <Button
                data-ocid="shopify_setup.webhook.button"
                variant="outline"
                size="sm"
                className="gap-1.5 shrink-0"
                onClick={handleCopy}
                disabled={!webhookUrl}
              >
                {copied ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                ) : (
                  <ClipboardCopy className="w-4 h-4" />
                )}
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              Add this URL to each Shopify webhook event below.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Section B: Steps */}
      <section>
        <h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
          <CheckCircle2
            className="w-4 h-4"
            style={{ color: "oklch(0.52 0.11 183)" }}
          />
          Step-by-Step Setup
        </h2>
        <div className="space-y-3">
          {STEPS.map(({ num, icon: Icon, title, description }) => (
            <Card
              key={num}
              data-ocid={`shopify_setup.step.item.${num}`}
              className="border-border shadow-card"
            >
              <CardContent className="p-4 flex items-start gap-4">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                  style={{ background: "oklch(0.52 0.11 183)" }}
                >
                  {num}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <Icon
                      className="w-4 h-4 shrink-0"
                      style={{ color: "oklch(0.52 0.11 183)" }}
                    />
                    <span className="text-sm font-semibold text-foreground">
                      {title}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Section C: Webhook Events Reference */}
      <section>
        <h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4" style={{ color: "oklch(0.52 0.11 183)" }} />
          Shopify Webhook Events Reference
        </h2>
        <Card className="border-border shadow-card">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Shopify Topic</TableHead>
                  <TableHead>ShopiConnect Event</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {WEBHOOK_EVENTS.map(({ topic, event }) => (
                  <TableRow
                    key={topic}
                    data-ocid="shopify_setup.webhooks.table"
                  >
                    <TableCell className="pl-5">
                      <Badge
                        variant="outline"
                        className="font-mono text-xs"
                        style={{
                          color: "oklch(0.40 0.10 183)",
                          borderColor: "oklch(0.80 0.05 183)",
                        }}
                      >
                        {topic}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-foreground font-medium">
                      {event}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      {/* Section D: Permissions Tip */}
      <section>
        <Card
          className="border-amber-200 dark:border-amber-800"
          style={{ background: "oklch(0.98 0.025 90)" }}
        >
          <CardContent className="p-4 flex gap-3">
            <AlertTriangle
              className="w-5 h-5 shrink-0 mt-0.5"
              style={{ color: "oklch(0.65 0.16 70)" }}
            />
            <div>
              <p
                className="text-sm font-semibold"
                style={{ color: "oklch(0.45 0.12 70)" }}
              >
                Shopify App Permissions
              </p>
              <p
                className="text-sm mt-0.5"
                style={{ color: "oklch(0.50 0.10 70)" }}
              >
                Make sure your Shopify app has{" "}
                <code className="font-mono font-semibold">read_orders</code> and{" "}
                <code className="font-mono font-semibold">read_checkouts</code>{" "}
                permissions to receive all event types.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
