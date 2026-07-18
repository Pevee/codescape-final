import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { useAuth } from "../../contexts/AuthContext";
import { Redirect } from "wouter";

export function AppLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-t-2 border-primary border-solid rounded-full animate-spin"></div>
          <div className="text-primary font-mono text-sm tracking-widest uppercase animate-pulse">Initializing System...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/" />;
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30">
      {/* Subtle particle background effect placeholder */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background z-0"></div>
      
      <div className="relative z-10 flex h-full w-full">
        <Sidebar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
          {children}
        </main>
      </div>
    </div>
  );
}
