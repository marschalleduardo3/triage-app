import AsyncStorage from "expo-sqlite/kv-store";
import {
  createUser,
  getUserByEmail,
  validatePassword,
  type CreateUserDTO,
  type User,
} from "../database/userRepository";

const USER_KEY = "@triage:user";

export async function register(data: CreateUserDTO): Promise<User> {
  const existing = await getUserByEmail(data.email);
  if (existing) throw new Error("E-mail já cadastrado.");

  const user = await createUser(data);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function login(email: string, password: string): Promise<User> {
  const user = await getUserByEmail(email);
  if (!user) throw new Error("E-mail não encontrado.");

  const valid = await validatePassword(password, user.password);
  if (!valid) throw new Error("Senha incorreta.");

  const { password: _, ...safeUser } = user;
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export async function logout(): Promise<void> {
  await AsyncStorage.removeItem(USER_KEY);
}

export async function getStoredUser(): Promise<User | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}
