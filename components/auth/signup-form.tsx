"use client";

import { useActionState } from "react";
import Link from "next/link";

import { signupAction, type AuthFormState } from "@/app/actions/auth-actions";

const INITIAL_STATE: AuthFormState = {
  error: null,
};

export default function SignupForm() {
  const [state, formAction, isPending] = useActionState(
    signupAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        이름
        <input
          type="text"
          name="name"
          placeholder="홍길동"
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        이메일
        <input
          type="email"
          name="email"
          placeholder="example@email.com"
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        비밀번호 (8자 이상)
        <input
          type="password"
          name="password"
          placeholder="비밀번호를 입력하세요"
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        비밀번호 확인
        <input
          type="password"
          name="passwordConfirm"
          placeholder="비밀번호를 한 번 더 입력하세요"
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      {/* 추가: 전화번호 (필수 입력으로 받으려면 required 추가) */}
      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        전화번호
        <input
          type="tel"
          name="phone"
          placeholder="01012345678 (- 없이 숫자만 입력)"
          inputMode="numeric"
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      {/* 추가: 주소 */}
      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        주소
        <input
          type="text"
          name="address"
          placeholder="서울특별시 강남구 ..."
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 rounded bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-500"
      >
        {isPending ? "가입 처리 중..." : "회원가입"}
      </button>

      <p className="text-center text-sm text-gray-600">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="font-semibold text-gray-900 underline">
          로그인
        </Link>
      </p>
    </form>
  );
}
