// BIGSERIAL은 JavaScript 정수 정밀도를 잃지 않도록 문자열로 전달한다.
export type MemberId = string;
export type MemberRole = "USER" | "ADMIN";
export type MemberStatus = "ACTIVE" | "WITHDRAWN";

export type Member = {
  id: MemberId;
  email: string;
  name: string;
  phone: string | null;
  address: string | null;
  role: MemberRole;
  status: MemberStatus;
  targetBudget: number | null;
  createdAt: string;
};

export type UpdateMemberRequest = Partial<Pick<Member, "name" | "phone" | "address">>;
