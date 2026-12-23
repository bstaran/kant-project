import { requireUser } from "@/lib/auth";

export default async function Mypage() {
  const user = await requireUser("/mypage");

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">마이페이지</h1>
      <p className="text-gray-700">
        환영합니다, <strong>{user.email}</strong>님!
      </p>
    </main>
  );
}
