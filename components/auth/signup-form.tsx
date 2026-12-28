"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signupAction, type AuthFormState } from "@/app/actions/auth-actions";

import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";

const INITIAL_STATE: AuthFormState = {
  error: null,
};

export default function SignupForm() {
  const [state, formAction, isPending] = useActionState(signupAction, INITIAL_STATE);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <TextField
        label="이름"
        name="name"
        placeholder="홍길동"
        autoComplete="name"
        required
      />
      <TextField
        label="이메일"
        name="email"
        type="email"
        placeholder="example@email.com"
        autoComplete="email"
        required
      />
      <TextField
        label="비밀번호"
        type="password"
        name="password"
        placeholder="8자 이상 입력하세요"
        autoComplete="new-password"
        hint="8자 이상 입력해 주세요."
        required
      />
      <TextField
        label="비밀번호 확인"
        name="passwordConfirm"
        type="password"
        autoComplete="new-password"
        placeholder="비밀번호를 한 번 더 입력하세요"
        required
      />
      <TextField
        label="전화번호 (선택)"
        name="phone"
        type="tel"
        placeholder="숫자만 입력하세요"
        autoComplete="tel"
        inputMode="numeric"
      />
      <TextField
        label="주소 (선택)"
        name="address"
        placeholder="주소를 입력하세요"
        autoComplete="street-address"
      />
      {state.error && (
        <p role="alert" className="form-error">
          {state.error}
        </p>
      )}
      <Button type="submit" busy={isPending} className="mt-2">
        {isPending ? "가입 처리 중..." : "회원가입"}
      </Button>
      <p className="text-center text-sm text-gray-600">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="font-semibold text-gray-900 underline">
          로그인
        </Link>
      </p>
    </form>
  );
}
