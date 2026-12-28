import type { MemberStatus } from "@/types/member";

/**
 * 공개 화면에 실명이 드러나지 않도록 가립니다. 김철수 → 김*수, 김철 → 김*
 */
export function maskAuthorName(name: string, status: MemberStatus): string {
  if (status === "WITHDRAWN") {
    return "탈퇴한 회원";
  }

  const letters = [...name.trim()];

  if (letters.length <= 2) {
    return `${letters.length === 2 ? letters[0] : ""}*`;
  }

  return `${letters[0]}${"*".repeat(letters.length - 2)}${letters[letters.length - 1]}`;
}
