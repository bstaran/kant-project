"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  clearSessionCookie,
  setSessionCookie,
  validateSignupForm,
} from "@/lib/auth";
import { pool } from "@/lib/db";
import type { SessionMember } from "@/types/auth";

export type AuthFormState = {
  error: string | null;
};

// 회원가입
export async function signupAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const validationError = validateSignupForm(formData);
  if (validationError) {
    return { error: validationError };
  }

  const email = String(formData.get("email") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const address = String(formData.get("address") ?? "").trim() || null;

  if (phone) {
    if (phone.includes("-")) {
      return { error: "전화번호는 '-' 없이 숫자만 입력해 주세요." };
    }
    if (!/^\d+$/.test(phone)) {
      return { error: "전화번호는 숫자만 입력해 주세요." };
    }
  }

  // 1. 이메일 중복 검사
  const existingResult = await pool.query<{ id: string }>(
    "SELECT id FROM member WHERE email = $1",
    [email],
  );

  if (existingResult.rows.length > 0) {
    return { error: "이미 사용 중인 이메일입니다." };
  }

  // 2. 회원 저장 (role은 DEFAULT 'USER', status는 DEFAULT 'ACTIVE')
  await pool.query(
    `INSERT INTO member (email, password, name, phone, address)
     VALUES ($1, $2, $3, $4, $5)`,
    [email, password, name, phone, address],
  );

  redirect("/login");
}

// 로그인
export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  // ✅ 여기(loginAction 안)로 이동!
  const rawNext = String(formData.get("next") ?? "").trim();
  const safeNext =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  if (!email || !password) {
    return { error: "이메일과 비밀번호를 모두 입력해 주세요." };
  }

  const result = await pool.query<
    SessionMember & { password: string; status: string }
  >(
    `SELECT id, email, name, role, status, password
     FROM member
     WHERE email = $1`,
    [email],
  );

  const member = result.rows[0];
  if (!member || member.password !== password) {
    return { error: "이메일 또는 비밀번호가 올바르지 않습니다." };
  }

  if (member.status === "WITHDRAWN") {
    return { error: "탈퇴하거나 비활성화된 계정입니다." };
  }

  await setSessionCookie({
    id: String(member.id),
    email: member.email,
    name: member.name,
    role: member.role,
  });

  revalidatePath("/", "layout");
  redirect(safeNext);
}

// 로그아웃
export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  revalidatePath("/", "layout");
  redirect("/");
}
