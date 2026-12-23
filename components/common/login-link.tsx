"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function LoginLink() {
  const pathname = usePathname();
  const href =
    pathname &&
    !pathname.startsWith("/login") &&
    !pathname.startsWith("/signup")
      ? `/login?next=${encodeURIComponent(pathname)}`
      : "/login";

  return (
    <Link href={href} className="text-gray-700 hover:text-gray-900">
      로그인
    </Link>
  );
}
