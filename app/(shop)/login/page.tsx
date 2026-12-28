import { Suspense } from "react";
import LoginForm from "@/components/auth/login-form";

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

async function LoginFormSection({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") ? next : "/";

  return <LoginForm next={safeNext} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="auth-card">
      <span className="puppy basket" aria-hidden="true" />
      <h1 className="mb-6 text-center text-2xl font-bold text-gray-900">로그인</h1>
      <Suspense fallback={<p className="text-sm text-gray-500">불러오는 중...</p>}>
        <LoginFormSection searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
