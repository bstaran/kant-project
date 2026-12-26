"use client";

import { useActionState, useState } from "react";
import {
  changePasswordAction,
  type ChangePasswordState,
} from "@/app/actions/auth-actions";

const INITIAL_STATE: ChangePasswordState = {
  error: null,
  success: false,
};

export default function PasswordChangeForm() {
  const [isOpen, setIsOpen] = useState(false);

  const [state, formAction, isPending] = useActionState(
    async (prev: ChangePasswordState, formData: FormData) => {
      const result = await changePasswordAction(prev, formData);
      if (result.success) {
        setIsOpen(false);
      }
      return result;
    },
    INITIAL_STATE,
  );

  if (!isOpen) {
    return (
      <div className="flex flex-col gap-2">
        {state.success && (
          <p className="text-sm text-green-600">비밀번호가 변경되었습니다.</p>
        )}
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="self-start rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          비밀번호 변경
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex max-w-sm flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        현재 비밀번호
        <input
          type="password"
          name="currentPassword"
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        새 비밀번호
        <input
          type="password"
          name="newPassword"
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        새 비밀번호 확인
        <input
          type="password"
          name="confirmPassword"
          required
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </label>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:bg-gray-400"
        >
          {isPending ? "변경 중..." : "변경 완료"}
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          취소
        </button>
      </div>
    </form>
  );
}