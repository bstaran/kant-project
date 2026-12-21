import type { Member } from "./member";

export type LoginRequest = {
  email: string;
  password: string;
};

export type SignupRequest = LoginRequest & {
  name: string;
  passwordConfirm: string;
  phone?: string;
  address?: string;
};

export type SessionMember = Pick<Member, "id" | "email" | "name" | "role">;

export type AuthMeResult = SessionMember | null;
