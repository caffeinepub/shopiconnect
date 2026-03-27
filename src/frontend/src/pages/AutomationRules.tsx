import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  ArrowRight,
  Loader2,
  Pencil,
  Play,
  Plus,
  Trash2,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ShopifyEvent, type TriggerRule } from "../backend";
import { useActor } from "../hooks/useActor";
import {
  useDeleteTriggerRule,
  useSettings,
  useTemplates,
  useTriggerRules,
  useUpsertTriggerRule,
} from "../hooks/useQueries";
import { WABA_SEND_URL, buildTemplatePayload } from "../utils/wabaApi";

const EVENT_LABELS: Record<ShopifyEvent, string> = {
  [ShopifyEvent.orderCreated]: "Order Created",
  [ShopifyEvent.orderFulfilled]: "Order Fulfilled",
  [ShopifyEvent.checkoutAbandoned]: "Checkout Abandoned",
  [ShopifyEvent.orderCancelled]: "Order Cancelled",
  [ShopifyEvent.orderPaid]: "Payment Received",
  [ShopifyEvent.paymentPending]: "Payment Pending",
  [ShopifyEvent.paymentFailed]: "Payment Failed",
  [ShopifyEvent.refundIssued]: "Refund Issued",
};

const SAMPLE_RULES: TriggerRule[] = [
  {
    shopifyEvent: ShopifyEvent.orderCreated,
    templateName: "Order Confirmed",
    isEnabled: true,
    createdAt: BigInt(Date.now() - 86400000 * 30),
  },
  {
    shopifyEvent: ShopifyEvent.orderFulfilled,
    templateName: "Shipping Update",
    isEnabled: true,
    createdAt: BigInt(Date.now() - 86400000 * 20),
  },
  {
    shopifyEvent: ShopifyEvent.checkoutAbandoned,
    templateName: "Abandoned Cart Recovery",
    isEnabled: true,
    createdAt: BigInt(Date.now() - 86400000 * 10),
  },
  {
    shopifyEvent: ShopifyEvent.orderCancelled,
    templateName: "Order Cancelled Notice",
    isEnabled: false,
    createdAt: BigInt(Date.now() - 86400000 * 5),
  },
  {
    shopifyEvent: ShopifyEvent.orderPaid,
    templateName: "Payment Confirmed",
    isEnabled: true,
    createdAt: BigInt(Date.now() - 86400000 * 2),
  },
  {
    shopifyEvent: ShopifyEvent.paymentPending,
    templateName: "Payment Pending Reminder",
    isEnabled: true,
    createdAt: BigInt(Date.now() - 86400000 * 1),
  },
  {
    shopifyEvent: ShopifyEvent.paymentFailed,
    templateName: "Payment Failed Alert",
    isEnabled: true,
    createdAt: BigInt(Date.now() - 86400000 * 1),
  },
  {
    shopifyEvent: ShopifyEvent.refundIssued,
    templateName: "Refund Processed",
    isEnabled: true,
    createdAt: BigInt(Date.now() - 86400000 * 1),
  },
];

type FormData = {
  shopifyEvent: ShopifyEvent;
  templateName: string;
  isEnabled: boolean;
};
const emptyForm = (): FormData => ({
  shopifyEvent: ShopifyEvent.orderCreated,
  templateName: "",
  isEnabled: true,
});

function TestSendDialog({
  rule,
  open,
  onOpenChange,
}: {
  rule: TriggerRule;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { data: settings } = useSettings();
  const { actor } = useActor();
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSend() {
    if (!settings?.whatsapp) {
      toast.error("Please configure API credentials in Settings first.");
      return;
    }
    if (!phone.trim()) {
      toast.error("Please enter a phone number.");
      return;
    }
    if (!actor) {
      toast.error("Actor not ready. Please try again.");
      return;
    }
    setSending(true);
    try {
      const payload = buildTemplatePayload(
        settings.whatsapp,
        phone.trim(),
        rule.templateName,
      );
      await actor.sendWhatsAppMessageDynamic(payload, WABA_SEND_URL);
      toast.success("Test message sent!");
      onOpenChange(false);
      setPhone("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send test message",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm" data-ocid="automation.test.dialog">
        <DialogHeader>
          <DialogTitle>Send Test Message</DialogTitle>
          <DialogDescription>
            Send a test WhatsApp message using this rule&apos;s template.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="test-phone">Customer Phone Number</Label>
            <Input
              id="test-phone"
              data-ocid="automation.test.input"
              placeholder="+1234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Template:{" "}
            <span className="font-semibold text-foreground">
              {rule.templateName}
            </span>
          </p>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-ocid="automation.test.cancel_button"
          >
            Cancel
          </Button>
          <Button
            data-ocid="automation.test.submit_button"
            style={{ background: "oklch(0.52 0.11 183)" }}
            onClick={handleSend}
            disabled={sending || !phone.trim()}
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending…
              </>
            ) : (
              "Send"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AutomationRules() {
  const { data: rules, isLoading: rulesLoading } = useTriggerRules();
  const { data: templates } = useTemplates();
  const upsert = useUpsertTriggerRule();
  const del = useDeleteTriggerRule();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TriggerRule | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm());
  const [testRule, setTestRule] = useState<TriggerRule | null>(null);

  const displayRules = rules && rules.length > 0 ? rules : SAMPLE_RULES;

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEdit(r: TriggerRule) {
    setEditing(r);
    setForm({
      shopifyEvent: r.shopifyEvent,
      templateName: r.templateName,
      isEnabled: r.isEnabled,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    const rule: TriggerRule = {
      shopifyEvent: form.shopifyEvent,
      templateName: form.templateName,
      isEnabled: form.isEnabled,
      createdAt: editing?.createdAt ?? BigInt(Date.now()),
    };
    try {
      await upsert.mutateAsync(rule);
      toast.success(editing ? "Rule updated" : "Rule created");
      setModalOpen(false);
    } catch {
      toast.error("Failed to save rule");
    }
  }

  async function handleDelete(templateName: string) {
    try {
      await del.mutateAsync(templateName);
      toast.success("Rule deleted");
    } catch {
      toast.error("Failed to delete rule");
    }
  }

  return (
    <div data-ocid="automation.page" className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Automation Rules
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Map Shopify events to WhatsApp templates
          </p>
        </div>
        <Button
          data-ocid="automation.create.primary_button"
          className="gap-2 text-sm font-semibold"
          style={{ background: "oklch(0.52 0.11 183)" }}
          onClick={openCreate}
        >
          <Plus className="w-4 h-4" />
          Add Rule
        </Button>
      </div>

      {rulesLoading ? (
        <div className="space-y-3" data-ocid="automation.loading_state">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : displayRules.length === 0 ? (
        <div
          className="text-center py-20 text-muted-foreground"
          data-ocid="automation.empty_state"
        >
          No automation rules yet.
        </div>
      ) : (
        <div className="space-y-3">
          {displayRules.map((rule, i) => (
            <Card
              key={`${rule.shopifyEvent}-${rule.templateName}`}
              data-ocid={`automation.item.${i + 1}`}
              className="shadow-card border-border"
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "oklch(0.92 0.020 183)" }}
                >
                  <Zap
                    className="w-4 h-4"
                    style={{ color: "oklch(0.52 0.11 183)" }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-foreground">
                      {EVENT_LABELS[rule.shopifyEvent]}
                    </span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span
                      className="text-sm font-semibold px-2 py-0.5 rounded-md"
                      style={{
                        background: "oklch(0.92 0.020 183)",
                        color: "oklch(0.40 0.10 183)",
                      }}
                    >
                      {rule.templateName}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {rule.isEnabled ? "Active" : "Disabled"}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-xs h-8"
                  onClick={() => setTestRule(rule)}
                  data-ocid={`automation.test.button.${i + 1}`}
                >
                  <Play
                    className="w-3.5 h-3.5"
                    style={{ color: "oklch(0.52 0.11 183)" }}
                  />
                  <span style={{ color: "oklch(0.52 0.11 183)" }}>Test</span>
                </Button>
                <Switch
                  data-ocid={`automation.toggle.${i + 1}`}
                  checked={rule.isEnabled}
                  onCheckedChange={async (checked) => {
                    try {
                      await upsert.mutateAsync({ ...rule, isEnabled: checked });
                    } catch {
                      toast.error("Failed to update");
                    }
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => openEdit(rule)}
                  data-ocid={`automation.edit_button.${i + 1}`}
                >
                  <Pencil className="w-4 h-4 text-muted-foreground" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleDelete(rule.templateName)}
                  data-ocid={`automation.delete_button.${i + 1}`}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit / Create Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md" data-ocid="automation.modal">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Automation Rule" : "New Automation Rule"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Shopify Event</Label>
              <Select
                value={form.shopifyEvent}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, shopifyEvent: v as ShopifyEvent }))
                }
              >
                <SelectTrigger data-ocid="automation.event.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(EVENT_LABELS).map(([val, label]) => (
                    <SelectItem key={val} value={val}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Template</Label>
              <Select
                value={form.templateName}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, templateName: v }))
                }
              >
                <SelectTrigger data-ocid="automation.template.select">
                  <SelectValue placeholder="Select a template" />
                </SelectTrigger>
                <SelectContent>
                  {(templates && templates.length > 0
                    ? templates
                    : SAMPLE_RULES.map((r) => ({ name: r.templateName }))
                  ).map((t) => (
                    <SelectItem key={t.name} value={t.name}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="automation.cancel_button"
            >
              Cancel
            </Button>
            <Button
              data-ocid="automation.save.submit_button"
              style={{ background: "oklch(0.52 0.11 183)" }}
              onClick={handleSave}
              disabled={upsert.isPending || !form.templateName}
            >
              {upsert.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving…
                </>
              ) : (
                "Save Rule"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Test Send Dialog */}
      {testRule && (
        <TestSendDialog
          rule={testRule}
          open={!!testRule}
          onOpenChange={(v) => !v && setTestRule(null)}
        />
      )}
    </div>
  );
}
