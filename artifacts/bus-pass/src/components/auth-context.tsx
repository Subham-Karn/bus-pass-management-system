import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useGetMe, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { useLocation } from "wouter";

interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
  phone?: string | null;
  address?: string | null;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("bus_pass_token"));
  const [, setLocation] = useLocation();

  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem("bus_pass_token"));
  }, []);

  const { data: user, isLoading: isUserLoading, error, refetch } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
      queryKey: getGetMeQueryKey(),
    }
  });

  const logoutMutation = useLogout();

  useEffect(() => {
    if (error) {
      localStorage.removeItem("bus_pass_token");
      setToken(null);
      setLocation("/login");
    }
  }, [error, setLocation]);

  const login = (newToken: string) => {
    localStorage.setItem("bus_pass_token", newToken);
    setToken(newToken);
    refetch();
  };

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        localStorage.removeItem("bus_pass_token");
        setToken(null);
        setLocation("/login");
      }
    });
  };

  const isLoading = isUserLoading && !!token;

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, login, logout: handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
