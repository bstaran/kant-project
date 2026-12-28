"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  clearSessionCookie,
  requireUser,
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

export type ProfileFormState = {
  error: string | null;
  success: boolean;
};

// 회원정보 수정 (이름, 연락처, 주소)
export async function updateProfileAction(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await requireUser("/mypage");

  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const address = String(formData.get("address") ?? "").trim() || null;

  if (!name) {
    return { error: "이름을 입력해 주세요.", success: false };
  }

  if (phone) {
    if (phone.includes("-")) {
      return {
        error: "전화번호는 '-' 없이 숫자만 입력해 주세요.",
        success: false,
      };
    }
    if (!/^\d+$/.test(phone)) {
      return { error: "전화번호는 숫자만 입력해 주세요.", success: false };
    }
  }

  await pool.query(
    `UPDATE member
        SET name = $1, phone = $2, address = $3
      WHERE id = $4`,
    [name, phone, address, user.id],
  );

  // 상단 헤더의 "OO님" 표시도 바뀐 이름으로 즉시 갱신
  await setSessionCookie({
    id: String(user.id),
    email: user.email,
    name,
    role: user.role,
  });

  revalidatePath("/", "layout");
  revalidatePath("/mypage");

  return { error: null, success: true };
}

export type VerifyPasswordState = {
  error: string | null;
  verified: boolean;
};

// 회원정보 수정 전 비밀번호 일치 여부 확인
export async function verifyPasswordAction(
  _prevState: VerifyPasswordState,
  formData: FormData,
): Promise<VerifyPasswordState> {
  const user = await requireUser("/mypage");
  const password = String(formData.get("password") ?? "");

  if (!password) {
    return { error: "비밀번호를 입력해 주세요.", verified: false };
  }

  const result = await pool.query<{ password: string }>(
    `SELECT password FROM member WHERE id = $1`,
    [user.id],
  );

  const member = result.rows[0];
  if (!member || member.password !== password) {
    return { error: "비밀번호가 일치하지 않습니다.", verified: false };
  }

  return { error: null, verified: true };
}

// 회원 탈퇴 (status를 WITHDRAWN으로 변경 후 로그아웃)
export async function withdrawAction(): Promise<void> {
  const user = await requireUser("/mypage");

  await pool.query(
    `UPDATE member
        SET status = 'WITHDRAWN'
      WHERE id = $1`,
    [user.id],
  );

  await clearSessionCookie();
  revalidatePath("/", "layout");
  redirect("/");
}

export type ChangePasswordState = {
  error: string | null;
  success: boolean;
};

// 현재 비밀번호 확인 후 비밀번호 변경
export async function changePasswordAction(
  _prevState: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const user = await requireUser("/mypage");

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "모든 비밀번호 항목을 입력해 주세요.", success: false };
  }

  if (newPassword.length < 4) {
    return {
      error: "새 비밀번호는 4자 이상 입력해 주세요.",
      success: false,
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      error: "새 비밀번호와 확인 비밀번호가 일치하지 않습니다.",
      success: false,
    };
  }

  if (currentPassword === newPassword) {
    return {
      error: "현재 비밀번호와 다른 새 비밀번호를 입력해 주세요.",
      success: false,
    };
  }

  const result = await pool.query<{ password: string }>(
    `SELECT password FROM member WHERE id = $1`,
    [user.id],
  );

  const member = result.rows[0];
  if (!member || member.password !== currentPassword) {
    return { error: "현재 비밀번호가 일치하지 않습니다.", success: false };
  }

  await pool.query(
    `UPDATE member
        SET password = $1
      WHERE id = $2`,
    [newPassword, user.id],
  );

  revalidatePath("/mypage");
  return { error: null, success: true };
}