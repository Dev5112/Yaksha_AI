import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import type { UserDTO } from "@yaksha/shared";
import api from "@/lib/axios";

interface AuthState {
  user: UserDTO | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setTokenAndUser: (token: string, user: UserDTO) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setState((s) => ({ ...s, isLoading: false }));
      return;
    }

    api
      .get("/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setState({
          user: res.data.user,
          accessToken: token,
          isLoading: false,
          isAuthenticated: true,
        });
      })
      .catch(() => {
        localStorage.removeItem("accessToken");
        setState((s) => ({ ...s, isLoading: false }));
      });
  }, []);

  const setTokenAndUser = useCallback((token: string, user: UserDTO) => {
    localStorage.setItem("accessToken", token);
    setState({
      user,
      accessToken: token,
      isLoading: false,
      isAuthenticated: true,
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    setTokenAndUser(res.data.accessToken, res.data.user);
  }, [setTokenAndUser]);

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.post("/auth/signup", { name, email, password });
      setTokenAndUser(res.data.accessToken, res.data.user);
    },
    [setTokenAndUser]
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      localStorage.removeItem("accessToken");
      setState({
        user: null,
        accessToken: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ ...state, login, signup, logout, setTokenAndUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
