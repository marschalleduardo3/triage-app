import db from "./database";
import * as Crypto from "expo-crypto";

export interface User {
  id: number;
  name: string;
  email: string;
  coren: string;
  role: string;
  avatar: string | null;
  createdAt: string;
}

export interface CreateUserDTO {
  name: string;
  email: string;
  coren: string;
  role: string;
  password: string;
}

async function hashPassword(password: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `triage-app:${password}`,
  );
}

export async function createUser(data: CreateUserDTO): Promise<User> {
  if (!data.password || typeof data.password !== "string") {
    throw new Error("Senha inválida.");
  }

  const hashedPassword = await hashPassword(data.password);

  const result = await db.runAsync(
    `INSERT INTO users (name, email, coren, role, password)
     VALUES (?, ?, ?, ?, ?)`,
    [
      data.name.trim(),
      data.email.trim().toLowerCase(),
      data.coren.trim(),
      data.role,
      hashedPassword,
    ],
  );

  return getUserById(result.lastInsertRowId);
}

export async function getUserByEmail(
  email: string,
): Promise<(User & { password: string }) | null> {
  const user = await db.getFirstAsync<User & { password: string }>(
    `SELECT id, name, email, coren, role, avatar, createdAt, password
     FROM users
     WHERE email = ?`,
    [email.trim().toLowerCase()],
  );

  return user ?? null;
}

export async function getUserById(id: number): Promise<User> {
  const user = await db.getFirstAsync<User>(
    `SELECT id, name, email, coren, role, avatar, createdAt
     FROM users
     WHERE id = ?`,
    [id],
  );

  if (!user) {
    throw new Error("Usuário não encontrado.");
  }

  return user;
}

export async function validatePassword(
  plain: string,
  hashed: string,
): Promise<boolean> {
  if (!plain || !hashed) {
    return false;
  }

  const plainHashed = await hashPassword(plain);

  return plainHashed === hashed;
}
