import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  MessageSquare,
  BookOpen,
  Users,
  Bot,
  LayoutDashboard,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap,
  Building2,
  FileText,
  BrainCircuit,
  Trophy,
  BarChart,
  Lightbulb,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/features/auth/AuthContext";
import { Avatar, Button } from "@/components/ui/index";
import { UserRole } from "@yaksha/shared";
import { TenantSwitcher } from "@/features/tenant/TenantSwitcher";

const navKeys = [
  { to: "/faqs", key: "sidebar.faqs", icon: BookOpen },
  { to: "/community", key: "sidebar.community", icon: Users },
  { to: "/documents", key: "sidebar.documents", icon: FileText },
  { to: "/quizzes", key: "sidebar.quizzes", icon: BrainCircuit },
  { to: "/agents", key: "sidebar.ai_agents", icon: Bot },
  { to: "/chat", key: "sidebar.chatbot", icon: MessageSquare },
  { to: "/leaderboard", key: "sidebar.leaderboard", icon: Trophy },
  { to: "/analytics", key: "sidebar.analytics", icon: BarChart },
  { to: "/knowledge-gaps", key: "sidebar.knowledge_gaps", icon: Lightbulb },
  { to: "/meeting/general", key: "sidebar.study_rooms", icon: Video },
];

const adminNavKeys = [
  { to: "/admin", key: "common.settings", icon: LayoutDashboard }, // mock admin translation
  { to: "/organization", key: "common.settings", icon: Building2 }, // mock
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const allNavItems = [
    ...navKeys,
    ...(user?.role === UserRole.ADMIN || user?.role === UserRole.MODERATOR
      ? adminNavKeys
      : []),
  ];

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col h-full shrink-0 overflow-hidden"
      style={{
        background: "hsl(var(--card))",
        borderRight: "1px solid hsl(var(--border) / 0.6)",
        boxShadow: "1px 0 0 0 hsl(var(--border) / 0.3)",
      }}
    >
      {/* Top gradient accent */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{
          background: "linear-gradient(90deg, hsl(265,78%,60%), hsl(220,90%,65%))",
        }}
      />

      {/* Logo */}
      <Link 
        to="/" 
        className="flex items-center gap-3 px-4 h-16 border-b border-border/50 mt-0.5 hover:bg-accent/50 transition-colors cursor-pointer"
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg shrink-0 glow-sm"
          style={{
            background: "linear-gradient(135deg, hsl(265,78%,52%), hsl(220,90%,56%))",
          }}
        >
          <Zap className="w-5 h-5 text-white drop-shadow" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col min-w-0"
            >
              <span className="font-bold text-base gradient-text whitespace-nowrap leading-tight">
                CSFAQ
              </span>
              <span className="text-[10px] text-muted-foreground/70 font-medium tracking-widest uppercase">
                Platform
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </Link>

      {/* Tenant Switcher */}
      {user && <TenantSwitcher collapsed={collapsed} />}

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto scrollbar-hide">
        {allNavItems.map(({ to, key, icon: Icon }) => {
          const label = t(key);
          const active =
            to === "/"
              ? pathname === "/"
              : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium",
                "transition-all duration-200 group relative",
                active
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/80"
              )}
              style={
                active
                  ? {
                      background:
                        "linear-gradient(135deg, hsl(265,78%,52%), hsl(250,80%,56%))",
                      boxShadow: "0 2px 14px hsl(265 78% 52% / 0.35), 0 1px 0 hsl(0 0% 100% / 0.08) inset",
                    }
                  : {}
              }
            >
              {/* Active indicator bar */}
              {active && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon
                className={cn(
                  "w-4.5 h-4.5 shrink-0 relative",
                  active ? "text-white drop-shadow-sm" : "group-hover:text-foreground"
                )}
                style={{ width: "1.125rem", height: "1.125rem" }}
              />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="whitespace-nowrap relative"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* User section & Language */}
      <div
        className="p-2.5 border-t border-border/50 space-y-2"
        style={{
          background: "hsl(var(--muted) / 0.5)",
        }}
      >
        {!collapsed && (
          <div className="flex gap-2 justify-center pb-2 border-b border-border/50">
            <button onClick={() => changeLanguage("en")} className={cn("text-xs px-2 py-1 rounded", i18n.language === "en" ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>EN</button>
            <button onClick={() => changeLanguage("es")} className={cn("text-xs px-2 py-1 rounded", i18n.language === "es" ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>ES</button>
            <button onClick={() => changeLanguage("hi")} className={cn("text-xs px-2 py-1 rounded", i18n.language === "hi" ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>HI</button>
          </div>
        )}
        {user && (
          <div
            className={cn(
              "flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-colors hover:bg-accent/60",
              collapsed && "justify-center"
            )}
          >
            <div className="shrink-0">
              <Avatar src={user.avatarUrl} name={user.name} size="sm" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-w-0"
                >
                  <p className="text-sm font-semibold truncate leading-tight">{user.name}</p>
                  <p className="text-[11px] text-muted-foreground capitalize font-medium mt-0.5">
                    {user.role}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {!collapsed && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={handleLogout}
                  title="Logout"
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 z-10"
        style={{
          background: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          boxShadow: "0 2px 8px hsl(0 0% 0% / 0.1)",
        }}
      >
        {collapsed ? (
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5 text-muted-foreground" />
        )}
      </button>
    </motion.aside>
  );
}

