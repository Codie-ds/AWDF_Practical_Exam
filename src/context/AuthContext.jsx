import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

function readCustomer() {
  try {
    const saved = localStorage.getItem("swiftparcel_customer");
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem("swiftparcel_customer");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(readCustomer);
  const [token, setToken] = useState(() => localStorage.getItem("swiftparcel_token") || "");
  const role = customer?.role || "";

  const login = useCallback((user, authToken) => {
    if (!user || !authToken) throw new Error("The server returned an incomplete login response.");
    setCustomer(user);
    setToken(authToken);
    localStorage.setItem("swiftparcel_customer", JSON.stringify(user));
    localStorage.setItem("swiftparcel_token", authToken);
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken("");
    localStorage.removeItem("swiftparcel_customer");
    localStorage.removeItem("swiftparcel_token");
  }, []);

  useEffect(() => {
    window.addEventListener("swiftparcel:session-expired", logout);
    return () => window.removeEventListener("swiftparcel:session-expired", logout);
  }, [logout]);

  const value = useMemo(() => ({ customer, token, role, login, logout }), [customer, token, role, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
