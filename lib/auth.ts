import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type { SessionMember } from "@/types/auth";

const SESSION_COOKIE_NAME = "kant_session";

// 회원가입 입력값 유효성 검사
export function validateSignupForm(formData: FormData): string | null {
  const email = String(formData.get("email") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  if (!email || !name || !password || !passwordConfirm) {
    return "모든 필수 항목을 입력해 주세요.";
  }

  if (!email.includes("@")) {
    return "올바른 이메일 형식을 입력해 주세요.";
  }

  if (password.length < 8) {
    return "비밀번호는 8자 이상으로 입력해 주세요.";
  }

  if (password !== passwordConfirm) {
    return "비밀번호가 일치하지 않습니다.";
  }

  return null;
}

// 세션 쿠키 저장
export async function setSessionCookie(user: SessionMember): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, JSON.stringify(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

// 현재 로그인한 세션 사용자 조회
export async function getSessionUser(): Promise<SessionMember | null> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!rawCookie) {
    return null;
  }

  try {
    return JSON.parse(rawCookie) as SessionMember;
  } catch {
    return null;
  }
}

// 세션 쿠키 삭제 (로그아웃)
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

// 일반 회원 전용 보호 페이지 가드
export async function requireUser(nextPath?: string): Promise<SessionMember> {
  const user = await getSessionUser();

  if (!user) {
    const loginUrl = nextPath
      ? `/login?next=${encodeURIComponent(nextPath)}`
      : "/login";
    redirect(loginUrl);
  }

  return user;
}

// 관리자 전용 보호 페이지 가드
export async function requireAdmin(): Promise<SessionMember> {
  const user = await getSessionUser();

  if (!user) {
    redirect("/admin/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/");
  }

  return user;
}
