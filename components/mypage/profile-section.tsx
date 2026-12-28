"use client";

import { useActionState, useState } from "react";
import {
  updateProfileAction,
  verifyPasswordAction,
  type ProfileFormState,
  type VerifyPasswordState,
} from "@/app/actions/auth-actions";

const INITIAL_VERIFY_STATE: VerifyPasswordState = {
  error: null,
  verified: false,
};

const INITIAL_PROFILE_STATE: ProfileFormState = {
  error: null,
  success: false,
};

type ProfileSectionProps = {
  email: string;
  initialName: string;
  initialPhone: string | null;
  initialAddress: string | null;
};

type Step = "view" | "verify" | "edit";

export default function ProfileSection({
  email,
  initialName,
  initialPhone,
  initialAddress,
}: ProfileSectionProps) {
  const [step, setStep] = useState<Step>("view");

  const [verifyState, verifyAction, isVerifying] = useActionState(
    async (prev: VerifyPasswordState, formData: FormData) => {
      const result = await verifyPasswordAction(prev, formData);
      if (result.verified) {
        setStep("edit");
      }
      return result;
    },
    INITIAL_VERIFY_STATE,
  );

  const [profileState, profileAction, isSaving] = useActionState(
    async (prev: ProfileFormState, formData: FormData) => {
      const result = await updateProfileAction(prev, formData);
      if (result.success) {
        setStep("view");
      }
      return result;
    },
    INITIAL_PROFILE_STATE,
  );

  // 1단계: 기본 조회 화면 (DB에서 불러온 정보 표시)
  if (step === "view") {
    return (
      <div className="flex flex-col gap-4">
        <dl className="grid gap-2 text-sm text-gray-700">
          <div>
            <dt className="inline font-medium text-gray-500">이메일: </dt>
            <dd className="inline">{email}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-gray-500">이름: </dt>
            <dd className="inline">{initialName}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-gray-500">연락처: </dt>
            <dd className="inline">{initialPhone ?? "미등록"}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-gray-500">주소: </dt>
            <dd className="inline">{initialAddress ?? "미등록"}</dd>
          </div>
        </dl>

        {profileState.success && (
          <p className="text-sm text-green-600">회원정보가 수정되었습니다.</p>
        )}

        <button
          type="button"
          onClick={() => setStep("verify")}
          className="self-start rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          회원 정보 수정
        </button>
      </div>
    );
  }

  // 2단계: 비밀번호 일치 여부 확인
  if (step === "verify") {
    return (
      <form action={verifyAction} className="flex flex-col gap-3">
        <p className="text-sm text-gray-600">
          회원 정보를 수정하려면 현재 비밀번호를 입력해 주세요.
        </p>
        <input
          type="password"
          name="password"
          placeholder="비밀번호 입력"
          required
          autoFocus
          className="max-w-xs rounded border border-gray-300 px-3 py-2 text-sm"
        />
        {verifyState.error && (
          <p className="text-sm text-red-600">{verifyState.error}</p>
        )}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isVerifying}
            className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:bg-gray-400"
          >
            {isVerifying ? "확인 중..." : "확인"}
          </button>
          <button
            type="button"
            onClick={() => setStep("view")}
            className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            취소
          </button>
        </div>
      </form>
    );
  }

  // 3단계: 비밀번호 확인 완료 후 수정 폼
  return (
    <form action={profileAction} className="flex flex-col gap-4">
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

      {profileState.error && (
        <p className="text-sm text-red-600">{profileState.error}</p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
        >
          {isSaving ? "저장 중..." : "수정 완료"}
        </button>
        <button
          type="button"
          onClick={() => setStep("view")}
          className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          취소
        </button>
      </div>
    </form>
  );
}