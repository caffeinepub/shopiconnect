import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Bell, ChevronDown, HelpCircle, LogOut, Search } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function TopBar() {
  const { identity, clear } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}…${principal.slice(-4)}`
    : "Admin";

  return (
    <header className="h-16 bg-card border-b border-border flex items-center px-6 gap-4 flex-shrink-0 shadow-xs">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-ocid="topbar.search_input"
          placeholder="Search logs, orders…"
          className="pl-9 h-9 bg-background border-border text-sm"
        />
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <Button
          variant="ghost"
          size="icon"
          className="relative w-9 h-9"
          data-ocid="topbar.notifications.button"
        >
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ background: "oklch(0.52 0.11 183)" }}
          />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground text-sm gap-1.5"
          data-ocid="topbar.support.link"
        >
          <HelpCircle className="w-4 h-4" />
          Support Help
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2 h-9 px-2"
              data-ocid="topbar.account.dropdown_menu"
            >
              <Avatar className="w-7 h-7">
                <AvatarFallback
                  className="text-white text-xs font-bold"
                  style={{ background: "oklch(0.52 0.11 183)" }}
                >
                  {shortPrincipal.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="text-left">
                <div className="text-xs font-semibold text-foreground leading-tight">
                  {shortPrincipal}
                </div>
                <div className="text-xs text-muted-foreground leading-tight">
                  Admin
                </div>
              </div>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={() => clear()}
              data-ocid="topbar.logout.button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
