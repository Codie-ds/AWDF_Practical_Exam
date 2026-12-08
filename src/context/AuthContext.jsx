import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem("swiftparcel_customer");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("swiftparcel_token") || "");
  const [role, setRole] = useState(() => localStorage.getItem("swiftparcel_role") || "");

  function login(user, authToken, userRole) {
    setCustomer(user);
    setToken(authToken);
    setRole(userRole);
    localStorage.setItem("swiftparcel_customer", JSON.stringify(user));
    localStorage.setItem("swiftparcel_token", authToken);
    localStorage.setItem("swiftparcel_role", userRole);
  }

  function logout() {
    setCustomer(null);
    setToken("");
    setRole("");
    localStorage.removeItem("swiftparcel_customer");
    localStorage.removeItem("swiftparcel_token");
    localStorage.removeItem("swiftparcel_role");
  }

  const value = useMemo(
    () => ({ customer, token, role, login, logout }),
    [customer, token, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
