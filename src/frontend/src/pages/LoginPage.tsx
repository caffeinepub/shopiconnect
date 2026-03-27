import { Button } from "@/components/ui/button";
import {
  BarChart2,
  Loader2,
  MessageSquare,
  Settings2,
  Zap,
} from "lucide-react";
import { SiShopify, SiWhatsapp } from "react-icons/si";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 p-10 text-white"
        style={{
          background:
            "linear-gradient(160deg, oklch(0.38 0.07 200), oklch(0.28 0.06 200))",
        }}
      >
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              ShopiConnect
            </span>
          </div>
          <h1 className="text-3xl font-bold leading-tight mb-4">
            WhatsApp Business
            <br />
            for Shopify Stores
          </h1>
          <p className="text-white/70 text-base leading-relaxed">
            Automate order notifications, abandoned cart recovery, and customer
            support via WhatsApp — directly connected to your Shopify store.
          </p>
        </div>
        <div className="space-y-4">
          {[
            { icon: Zap, label: "Automated order notifications" },
            { icon: BarChart2, label: "Real-time delivery analytics" },
            { icon: Settings2, label: "No-code template builder" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                <Icon className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/80 text-sm">{label}</span>
            </div>
          ))}
          <div className="flex items-center gap-4 pt-4 mt-4 border-t border-white/20">
            <SiShopify className="w-6 h-6 text-white/60" />
            <span className="text-white/50 text-xs">+</span>
            <SiWhatsapp className="w-6 h-6 text-white/60" />
            <span className="text-white/50 text-xs ml-1">
              Powered by WhatsApp Business API
            </span>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center bg-background p-8">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "oklch(0.52 0.11 183)" }}
            >
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              ShopiConnect
            </span>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Welcome back
          </h2>
          <p className="text-muted-foreground text-sm mb-8">
            Sign in to your ShopiConnect dashboard
          </p>
          <Button
            data-ocid="login.primary_button"
            className="w-full h-11 text-sm font-semibold"
            style={{ background: "oklch(0.52 0.11 183)" }}
            onClick={() => login()}
            disabled={isLoggingIn}
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting…
              </>
            ) : (
              "Sign in with Internet Identity"
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-6">
            Secure, passwordless authentication powered by the Internet Computer
          </p>
        </div>
      </div>
    </div>
  );
}
