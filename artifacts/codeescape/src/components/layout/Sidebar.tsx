import { Link, useLocation } from "wouter";
import { useAuth } from "../../contexts/AuthContext";
import { LogOut, Home, Globe, Trophy, User, Award } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/worlds", label: "Worlds", icon: Globe },
  { href: "/ranking", label: "Ranking", icon: Trophy },
  { href: "/achievements", label: "Achievements", icon: Award },
  { href: "/profile", label: "Profile", icon: User },
];

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border h-screen flex flex-col hidden md:flex">
      <div className="p-6">
        <h1 className="text-xl font-bold text-primary tracking-wider font-mono uppercase text-shadow-glow">CodeEscape AI</h1>
        <div className="text-xs text-muted-foreground mt-1 tracking-widest uppercase">System Terminal v2.4</div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 text-sm font-medium",
                isActive
                  ? "bg-primary/10 text-primary border-l-2 border-primary shadow-[inset_0_0_10px_rgba(0,212,255,0.1)]"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className={cn("w-4 h-4", isActive && "drop-shadow-[0_0_5px_rgba(0,212,255,0.8)]")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center border border-secondary/50 text-secondary">
            {user?.username?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="text-sm font-medium truncate">{user?.username}</div>
            <div className="text-xs text-muted-foreground truncate">Level {user?.level || 1}</div>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Disconnect
        </Button>
      </div>
    </div>
  );
}
