"use client";

import { useActionState } from "react";
import {
  updateProfileAction,
  type ProfileFormState,
} from "@/app/actions/auth-actions";

const INITIAL_STATE: ProfileFormState = {
  error: null,
  success: false,
};

type ProfileEditFormProps = {
  email: string;
  initialName: string;
  initialPhone: string | null;
  initialAddress: string | null;
};

export default function ProfileEditForm({
  email,
  initialName,
  initialPhone,
  initialAddress,
}: ProfileEditFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        이메일 (수정 불가)
        <input
          type="email"
          value={email}
          disabled
          className="rounded border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-500"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        이름
        <input
          type="text"
          name="name"
          defaultValue={initialName}
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        연락처 (&apos;-&apos; 없이 숫자만 입력)
        <input
          type="tel"
          name="phone"
          defaultValue={initialPhone ?? ""}
          placeholder="01012345678"
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        주소
        <input
          type="text"
          name="address"
          defaultValue={initialAddress ?? ""}
          placeholder="서울시 구로구 ..."
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-green-600">회원정보가 수정되었습니다.</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="self-start rounded bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
      >
        {isPending ? "저장 중..." : "정보 수정"}
      </button>
    </form>
  );
}