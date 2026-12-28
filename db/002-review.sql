-- 리뷰 테이블. 여러 번 실행해도 안전합니다.
-- 상품 조회가 이 테이블을 함께 읽으므로 리뷰 기능을 배포하기 전에 적용해야 합니다.
BEGIN;

CREATE TABLE IF NOT EXISTS review (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  member_id BIGINT NOT NULL REFERENCES member (id),
  product_id TEXT NOT NULL REFERENCES product (id),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  content VARCHAR(500) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (member_id, product_id)
);

CREATE INDEX IF NOT EXISTS review_product_idx ON review (product_id, created_at DESC);

-- 앱은 테이블 소유자로 직접 연결합니다. 정책 없이 RLS만 켜서 Supabase Data API 접근을 막습니다.
ALTER TABLE review ENABLE ROW LEVEL SECURITY;

COMMIT;
