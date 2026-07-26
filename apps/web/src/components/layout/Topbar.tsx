import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Search, Bell, Sun, Moon, Plus, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/features/auth/AuthContext";
import { Avatar, Button } from "@/components/ui/index";

interface TopbarProps {
  onSearch?: (q: string) => void;
  searchPlaceholder?: string;
}

export function Topbar({ onSearch, searchPlaceholder }: TopbarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(
    () => document.documentElement.classList.contains("dark")
  );
  const [searchValue, setSearchValue] = useState("");

  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDark((d) => !d);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchValue);
  };

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center px-6 gap-4 shrink-0 sticky top-0 z-30">
      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder={searchPlaceholder ?? "Search FAQs, questions…"}
            className={cn(
              "w-full h-9 pl-9 pr-4 rounded-xl text-sm",
              "bg-accent border-transparent border",
              "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-background",
              "transition-all duration-200 placeholder:text-muted-foreground"
            )}
          />
        </div>
      </form>

      <div className="flex items-center gap-2 ml-auto">
        {/* Create button */}
        <Button
          size="sm"
          onClick={() => navigate("/community/ask")}
          className="hidden sm:flex"
        >
          <Plus className="w-4 h-4" />
          Ask Question
        </Button>

        {/* Dark mode toggle */}
        <button
          onClick={toggleDark}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications placeholder */}
        <button className="relative w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
        </button>

        {/* Avatar menu */}
        {user ? (
          <div className="flex items-center gap-2">
            <Avatar src={user.avatarUrl} name={user.name} size="sm" />
          </div>
        ) : (
          <Link to="/login">
            <Button size="sm" variant="outline">
              Sign in
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
