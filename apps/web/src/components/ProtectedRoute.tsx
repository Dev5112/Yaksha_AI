import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import type { UserRole } from "@yaksha/shared";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-6 animate-pulse">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <div className="flex flex-col items-center gap-2">
            <p className="text-2xl font-bold text-foreground tracking-tight">Yaksha AI</p>
            <p className="text-base text-muted-foreground font-medium">Loading your workspace…</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    // Check if user has sufficient role (admin > moderator > user)
    const roleHierarchy: Record<string, number> = {
      user: 1,
      moderator: 2,
      admin: 3,
    };
    const userLevel = roleHierarchy[user?.role ?? "user"] ?? 0;
    const requiredLevel = roleHierarchy[requiredRole] ?? 999;

    if (userLevel < requiredLevel) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
}
