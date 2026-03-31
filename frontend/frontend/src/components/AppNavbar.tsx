import { Brain, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AppNavbarProps {
  onMenuToggle?: () => void;
}

export function AppNavbar({ onMenuToggle }: AppNavbarProps) {
  return (
    <header className="flex h-14 items-center border-b border-border bg-card px-4 lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden mr-2" onClick={onMenuToggle}>
        <Menu className="h-5 w-5" />
      </Button>
      <div className="flex items-center gap-2 lg:hidden">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-hero">
          <Brain className="h-3.5 w-3.5 text-primary-foreground" />
        </div>
        <span className="text-sm font-semibold text-foreground">AI Meeting Analyzer</span>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <ThemeToggle />
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
          U
        </div>
      </div>
    </header>
  );
}
