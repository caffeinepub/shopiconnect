import {
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Link2,
  MessageSquare,
  Settings,
  Wifi,
  Zap,
} from "lucide-react";
import type { NavPage } from "../App";

const navItems: { id: NavPage; icon: React.ElementType; label: string }[] = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { id: "logs", icon: MessageSquare, label: "Message Logs" },
  { id: "templates", icon: FileText, label: "Order Templates" },
  { id: "automation", icon: Zap, label: "Automation Rules" },
  { id: "shopify", icon: Link2, label: "Shopify Setup" },
  { id: "settings", icon: Settings, label: "API Settings" },
];

interface SidebarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
}

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside
      className="flex flex-col w-[240px] flex-shrink-0 h-full"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.38 0.07 200) 0%, oklch(0.30 0.06 200) 100%)",
      }}
    >
      {/* Brand */}
      <div
        className="px-4 py-5 border-b"
        style={{ borderColor: "oklch(0.30 0.04 200)" }}
      >
        <img
          src="/assets/uploads/new_logo_hs_1-019d20f3-0b07-71aa-a1e8-f4a190ac66ac-1.png"
          alt="HS Value Services"
          className="w-full h-auto object-contain"
          style={{ maxHeight: "56px" }}
        />
        <p className="text-white/70 text-xs text-center mt-2 font-medium tracking-wide">
          HS Value Services
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ id, icon: Icon, label }) => {
          const isActive = currentPage === id;
          return (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.link`}
              onClick={() => onNavigate(id)}
              className={[
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? "text-white"
                  : "text-white/60 hover:text-white/90 hover:bg-white/8",
              ].join(" ")}
              style={isActive ? { background: "oklch(0.52 0.11 183)" } : {}}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Quick API Status */}
      <div
        className="mx-3 mb-4 rounded-xl p-4"
        style={{ background: "oklch(0.28 0.05 200)" }}
      >
        <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-3">
          Quick API Status
        </p>
        <div className="space-y-2">
          {[
            { label: "WhatsApp Business API", ok: true },
            { label: "Shopify Webhook", ok: true },
            { label: "Message Queue", ok: true },
          ].map(({ label, ok }) => (
            <div key={label} className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{
                  background: ok
                    ? "oklch(0.72 0.18 152)"
                    : "oklch(0.60 0.20 27)",
                }}
              />
              <span className="text-white/70 text-xs truncate">{label}</span>
              {ok && (
                <CheckCircle2 className="w-3 h-3 text-green-400 ml-auto flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
        <div
          className="mt-3 pt-3 border-t flex items-center gap-2"
          style={{ borderColor: "oklch(0.35 0.05 200)" }}
        >
          <Wifi className="w-3 h-3" style={{ color: "oklch(0.72 0.18 152)" }} />
          <span className="text-xs" style={{ color: "oklch(0.72 0.18 152)" }}>
            All systems connected
          </span>
        </div>
      </div>
    </aside>
  );
}
