import LoginForm from "@/components/auth/login-form";
import Brand from "@/components/common/brand";

export default function AdminLoginPage() {
  return (
    <main className="auth-card my-auto">
      <div className="mb-7 flex justify-center">
        <Brand />
      </div>
      <h1 className="text-center">관리자 로그인</h1>
      <p className="mt-2 mb-6 text-center text-sm text-gray-600">
        관리자 계정으로 로그인해 주세요.
      </p>
      <LoginForm admin next="/admin" />
    </main>
  );
}
