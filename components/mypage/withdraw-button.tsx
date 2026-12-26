"use client";

import { useState } from "react";
import { withdrawAction } from "@/app/actions/auth-actions";

export default function WithdrawButton() {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        회원 탈퇴
      </button>
    );
  }

  return (
    <div className="rounded-md border border-red-200 bg-red-50 p-4">
      <p className="text-sm font-semibold text-red-900">
        정말 탈퇴하시겠어요?
      </p>
      <p className="mt-1 text-sm text-red-700">
        탈퇴하면 계정이 비활성화되어 다시 로그인할 수 없으며, 자동으로
        로그아웃됩니다.
      </p>

      <div className="mt-4 flex gap-2">
        <form action={withdrawAction}>
          <button
            type="submit"
            className="rounded bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            탈퇴하기
          </button>
        </form>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          취소
        </button>
      </div>
    </div>
  );
}