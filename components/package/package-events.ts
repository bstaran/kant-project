/**
 * 패키지 변경 알림 이벤트
 *
 * 헤더 배지(PackageCountBadge)와 패키지 화면은 서로 다른 컴포넌트라 상태를 공유하지 않습니다.
 * 그래서 담기/삭제/주문 후에 notifyPackageChanged() 로 브라우저 이벤트를 쏘면,
 * 배지가 그 이벤트를 듣고 개수를 다시 불러옵니다. (전역 상태 라이브러리 없이 간단히 연결)
 */
// 패키지가 바뀌면 헤더 배지가 다시 불러오도록 알리는 브라우저 이벤트
export const PACKAGE_CHANGED_EVENT = "package:changed";

export function notifyPackageChanged(): void {
  window.dispatchEvent(new Event(PACKAGE_CHANGED_EVENT));
}
