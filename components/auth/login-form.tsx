"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction, type AuthFormState } from "@/app/actions/auth-actions";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";

const INITIAL_STATE: AuthFormState = { error: null };

type LoginFormProps = { next?: string; admin?: boolean };

export default function LoginForm({ next = "/", admin = false }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_STATE);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <TextField
        label="이메일"
        type="email"
        name="email"
        autoComplete="username"
        placeholder="example@email.com"
        required
      />
      <TextField
        label="비밀번호"
        type="password"
        name="password"
        autoComplete="current-password"
        placeholder="비밀번호를 입력하세요"
        required
      />
      {state.error && (
        <p role="alert" className="form-error">
          {state.error}
        </p>
      )}
      <Button type="submit" busy={isPending} className="mt-2">
        {isPending ? "로그인 중..." : "로그인"}
      </Button>
      {!admin && (
        <p className="text-center text-sm text-gray-600">
          아직 계정이 없으신가요?{" "}
          <Link href="/signup" className="font-semibold underline">
            회원가입
          </Link>
        </p>
      )}
    </form>
  );
}
