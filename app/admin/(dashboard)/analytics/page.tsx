/**
 * /admin/analytics 페이지
 *
 * 통계를 대시보드 홈으로 합쳤으므로 기존 주소로 들어오면 홈으로 보냅니다.
 */
import { redirect } from "next/navigation";

export default function AdminAnalyticsPage() {
  redirect("/admin");
}
