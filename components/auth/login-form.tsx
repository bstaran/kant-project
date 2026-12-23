"use client";

import { useActionState } from "react";
import Link from "next/link";

import { loginAction, type AuthFormState } from "@/app/actions/auth-actions";

const INITIAL_STATE: AuthFormState = {
  error: null,
};

type LoginFormProps = {
  nextPath?: string;
};

export default function LoginForm({ nextPath }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={nextPath ?? ""} />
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
        비밀번호
        <input
          type="password"
          name="password"
          placeholder="비밀번호를 입력하세요"
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 rounded bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
      >
        {isPending ? "로그인 중..." : "로그인"}
      </button>

      <p className="text-center text-sm text-gray-600">
        아직 계정이 없으신가요?{" "}
        <Link href="/signup" className="font-semibold text-gray-900 underline">
          회원가입
        </Link>
      </p>
    </form>
  );
}
