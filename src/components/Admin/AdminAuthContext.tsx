"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface AdminUser {
  id: string;
  username: string;
  role: string;
  userAccess: {
    admin: boolean;
  };
  branchId: string | null;
  name: string;
  profilePicture: string | null;
  json: any;
}

interface AdminAuthContextType {
  isAuthenticated: boolean;
  user: AdminUser | null;
  token: string | null;
  login: (token: string, userData: AdminUser) => void;
  logout: () => void;
  loading: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
};

interface AdminAuthProviderProps {
  children: ReactNode;
}

export const AdminAuthProvider: React.FC<AdminAuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing token on mount
    const storedToken = localStorage.getItem("admin_token");
    if (storedToken) {
      // Verify token validity (you can add token validation here)
      setToken(storedToken);
      setIsAuthenticated(true);
      
      // Try to get user data from localStorage or verify with API
      const storedUser = localStorage.getItem("docPocAdmin_user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error("Error parsing stored user data:", error);
        }
      }
    }
    setLoading(false);
  }, []);

  const login = (newToken: string, userData: AdminUser) => {
          localStorage.setItem("admin_token", newToken);
    localStorage.setItem("docPocAdmin_user", JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
          localStorage.removeItem("admin_token");
    localStorage.removeItem("docPocAdmin_user");
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const value: AdminAuthContextType = {
    isAuthenticated,
    user,
    token,
    login,
    logout,
    loading,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};
