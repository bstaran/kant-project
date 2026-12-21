import SignupForm from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">회원가입</h1>
      <SignupForm />
    </main>
  );
}