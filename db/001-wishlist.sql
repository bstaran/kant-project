-- 찜 테이블. 여러 번 실행해도 안전합니다.
-- 팀 공용 DB에는 같은 이름의 테이블이 있는지 확인한 뒤 적용합니다.
BEGIN;

CREATE TABLE IF NOT EXISTS wishlist (
  member_id BIGINT NOT NULL REFERENCES member (id),
  product_id TEXT NOT NULL REFERENCES product (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (member_id, product_id)
);

-- 앱은 테이블 소유자로 직접 연결합니다. 정책 없이 RLS만 켜서 Supabase Data API 접근을 막습니다.
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;

COMMIT;
