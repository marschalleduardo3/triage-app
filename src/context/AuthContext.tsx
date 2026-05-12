import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  getStoredUser,
  login as loginService,
  register as registerService,
  logout as logoutService,
} from "../services/authService";

import type { CreateUserDTO, User } from "../database/userRepository";

type AuthContextData = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: CreateUserDTO) => Promise<void>;
  signOut: () => Promise<void>;
};

type AuthProviderProps = {
  children: ReactNode;
};

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadStoredUser() {
    try {
      const storedUser = await getStoredUser();
      setUser(storedUser);
    } catch (error) {
      console.log("Erro ao carregar usuário salvo:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStoredUser();
  }, []);

  async function signIn(email: string, password: string) {
    const loggedUser = await loginService(email, password);
    setUser(loggedUser);
  }

  async function signUp(data: CreateUserDTO) {
    const createdUser = await registerService(data);
    setUser(createdUser);
  }

  async function signOut() {
    await logoutService();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
