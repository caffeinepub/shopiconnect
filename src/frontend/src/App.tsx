import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import ApiSettings from "./pages/ApiSettings";
import AutomationRules from "./pages/AutomationRules";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import MessageLogs from "./pages/MessageLogs";
import OrderTemplates from "./pages/OrderTemplates";
import ShopifySetup from "./pages/ShopifySetup";

export type NavPage =
  | "dashboard"
  | "logs"
  | "templates"
  | "automation"
  | "shopify"
  | "settings";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [currentPage, setCurrentPage] = useState<NavPage>("dashboard");

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">Loading ShopiConnect…</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;
      case "logs":
        return <MessageLogs />;
      case "templates":
        return <OrderTemplates />;
      case "automation":
        return <AutomationRules />;
      case "shopify":
        return <ShopifySetup />;
      case "settings":
        return <ApiSettings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">{renderPage()}</main>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
