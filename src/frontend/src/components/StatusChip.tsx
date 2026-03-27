import { MessageStatus } from "../backend";

const statusConfig: Record<
  string,
  { label: string; bg: string; text: string }
> = {
  [MessageStatus.delivered]: {
    label: "Delivered",
    bg: "oklch(0.93 0.05 152)",
    text: "oklch(0.50 0.14 152)",
  },
  [MessageStatus.sent]: {
    label: "Sent",
    bg: "oklch(0.93 0.04 183)",
    text: "oklch(0.40 0.10 183)",
  },
  [MessageStatus.read]: {
    label: "Read",
    bg: "oklch(0.92 0.04 240)",
    text: "oklch(0.40 0.12 240)",
  },
  [MessageStatus.failed]: {
    label: "Failed",
    bg: "oklch(0.93 0.04 27)",
    text: "oklch(0.52 0.18 27)",
  },
  pending: {
    label: "Pending",
    bg: "oklch(0.93 0 0)",
    text: "oklch(0.50 0 0)",
  },
};

export default function StatusChip({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? statusConfig.pending;
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
      style={{ background: cfg.bg, color: cfg.text }}
    >
      {cfg.label}
    </span>
  );
}
