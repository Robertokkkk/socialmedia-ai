"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, isValidPassword, tokenForPassword } from "@/lib/auth";

export type LoginState = { error?: string };

export async function login(
  _prevState: LoginState | undefined,
  formData: FormData
): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  const from = String(formData.get("from") ?? "/");

  if (!process.env.APP_PASSWORD) {
    return { error: "APP_PASSWORD isn't set on the server yet — add it to .env.local." };
  }

  if (!isValidPassword(password)) {
    return { error: "That password didn't work. Try again." };
  }

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, tokenForPassword(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect(from && from.startsWith("/") ? from : "/");
}
