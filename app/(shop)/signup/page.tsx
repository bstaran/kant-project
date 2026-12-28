import SignupForm from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <main className="auth-card">
      <span className="puppy basket" aria-hidden="true" />
      <h1 className="mb-6 text-center text-2xl font-bold text-gray-900">회원가입</h1>
      <SignupForm />
    </main>
  );
}
