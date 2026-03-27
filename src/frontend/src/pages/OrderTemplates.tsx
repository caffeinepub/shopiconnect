import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronDown,
  Loader2,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { MessageCategory, type MessageTemplate } from "../backend";
import {
  useDeleteTemplate,
  useTemplates,
  useUpsertTemplate,
} from "../hooks/useQueries";

const PLACEHOLDERS = [
  "{{customer_name}}",
  "{{order_number}}",
  "{{tracking_number}}",
  "{{store_name}}",
];

const CATEGORY_LABELS: Record<MessageCategory, string> = {
  [MessageCategory.orderConfirmed]: "Order Confirmed",
  [MessageCategory.abandonedCart]: "Abandoned Cart",
  [MessageCategory.orderShipped]: "Order Shipped",
  [MessageCategory.orderDelivered]: "Order Delivered",
};

const SAMPLE_TEMPLATES: MessageTemplate[] = [
  {
    name: "Order Confirmed",
    category: MessageCategory.orderConfirmed,
    body: "Hi {{customer_name}}! Your order {{order_number}} has been confirmed. We'll notify you when it ships. Thank you for shopping with {{store_name}}! 🎉",
    usageCount: BigInt(12450),
    isActive: true,
    createdAt: BigInt(Date.now() - 86400000 * 30),
  },
  {
    name: "Shipping Update",
    category: MessageCategory.orderShipped,
    body: "Great news, {{customer_name}}! Your order {{order_number}} is on its way. Track your package with: {{tracking_number}}",
    usageCount: BigInt(9820),
    isActive: true,
    createdAt: BigInt(Date.now() - 86400000 * 20),
  },
  {
    name: "Abandoned Cart Recovery",
    category: MessageCategory.abandonedCart,
    body: "Hey {{customer_name}}, you left something behind! Complete your order at {{store_name}} and get 10% off with code COMEBACK10. 🛒",
    usageCount: BigInt(4210),
    isActive: true,
    createdAt: BigInt(Date.now() - 86400000 * 10),
  },
  {
    name: "Order Delivered",
    category: MessageCategory.orderDelivered,
    body: "Your order {{order_number}} has been delivered! We hope you love it. Leave a review and help {{store_name}} grow. ⭐",
    usageCount: BigInt(6730),
    isActive: false,
    createdAt: BigInt(Date.now() - 86400000 * 5),
  },
];

type FormData = {
  name: string;
  category: MessageCategory;
  body: string;
  isActive: boolean;
};
const emptyForm = (): FormData => ({
  name: "",
  category: MessageCategory.orderConfirmed,
  body: "",
  isActive: true,
});

export default function OrderTemplates() {
  const { data: templates, isLoading } = useTemplates();
  const upsert = useUpsertTemplate();
  const del = useDeleteTemplate();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MessageTemplate | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm());

  const displayTemplates =
    templates && templates.length > 0 ? templates : SAMPLE_TEMPLATES;

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEdit(t: MessageTemplate) {
    setEditing(t);
    setForm({
      name: t.name,
      category: t.category,
      body: t.body,
      isActive: t.isActive,
    });
    setModalOpen(true);
  }

  function insertPlaceholder(ph: string) {
    setForm((f) => ({ ...f, body: f.body + ph }));
  }

  async function handleSave() {
    const template: MessageTemplate = {
      name: form.name,
      category: form.category,
      body: form.body,
      isActive: form.isActive,
      usageCount: editing?.usageCount ?? BigInt(0),
      createdAt: editing?.createdAt ?? BigInt(Date.now()),
    };
    try {
      await upsert.mutateAsync(template);
      toast.success(editing ? "Template updated" : "Template created");
      setModalOpen(false);
    } catch {
      toast.error("Failed to save template");
    }
  }

  async function handleDelete(name: string) {
    try {
      await del.mutateAsync(name);
      toast.success("Template deleted");
    } catch {
      toast.error("Failed to delete template");
    }
  }

  return (
    <div data-ocid="templates.page" className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Order Templates
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage your WhatsApp message templates
          </p>
        </div>
        <Button
          data-ocid="templates.create.primary_button"
          className="gap-2 text-sm font-semibold"
          style={{ background: "oklch(0.52 0.11 183)" }}
          onClick={openCreate}
        >
          <Plus className="w-4 h-4" />
          New Template
        </Button>
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          data-ocid="templates.loading_state"
        >
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : displayTemplates.length === 0 ? (
        <div
          className="text-center py-20 text-muted-foreground"
          data-ocid="templates.empty_state"
        >
          No templates yet. Create your first one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayTemplates.map((t, i) => (
            <Card
              key={t.name}
              data-ocid={`templates.item.${i + 1}`}
              className="shadow-card border-border"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-semibold text-foreground">
                      {t.name}
                    </div>
                    <Badge
                      variant="secondary"
                      className="mt-1 text-xs"
                      style={{
                        background: "oklch(0.92 0.020 183)",
                        color: "oklch(0.40 0.10 183)",
                      }}
                    >
                      {CATEGORY_LABELS[t.category]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      data-ocid={`templates.toggle.${i + 1}`}
                      checked={t.isActive}
                      onCheckedChange={async (checked) => {
                        try {
                          await upsert.mutateAsync({ ...t, isActive: checked });
                        } catch {
                          toast.error("Failed to update");
                        }
                      }}
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          data-ocid={`templates.actions.${i + 1}.dropdown_menu`}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => openEdit(t)}
                          data-ocid={`templates.edit_button.${i + 1}`}
                        >
                          <Pencil className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(t.name)}
                          data-ocid={`templates.delete_button.${i + 1}`}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {t.body}
                </p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {Number(t.usageCount).toLocaleString()}
                  </span>{" "}
                  uses
                  <span className="mx-2 text-border">·</span>
                  <span
                    className={
                      t.isActive ? "text-green-600" : "text-muted-foreground"
                    }
                  >
                    {t.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg" data-ocid="templates.modal">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Template" : "Create Template"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="tpl-name">Template Name</Label>
              <Input
                id="tpl-name"
                data-ocid="templates.name.input"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. Order Confirmed"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tpl-cat">Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, category: v as MessageCategory }))
                }
              >
                <SelectTrigger
                  id="tpl-cat"
                  data-ocid="templates.category.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                    <SelectItem key={val} value={val}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="tpl-body">Message Body</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs gap-1"
                      data-ocid="templates.insert_placeholder.button"
                    >
                      Insert Placeholder <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {PLACEHOLDERS.map((ph) => (
                      <DropdownMenuItem
                        key={ph}
                        onClick={() => insertPlaceholder(ph)}
                        className="text-xs font-mono"
                      >
                        {ph}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <Textarea
                id="tpl-body"
                data-ocid="templates.body.textarea"
                rows={4}
                value={form.body}
                onChange={(e) =>
                  setForm((f) => ({ ...f, body: e.target.value }))
                }
                placeholder="Hi {{customer_name}}, your order {{order_number}}…"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="templates.cancel_button"
            >
              Cancel
            </Button>
            <Button
              data-ocid="templates.save.submit_button"
              style={{ background: "oklch(0.52 0.11 183)" }}
              onClick={handleSave}
              disabled={upsert.isPending || !form.name || !form.body}
            >
              {upsert.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving…
                </>
              ) : (
                "Save Template"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
