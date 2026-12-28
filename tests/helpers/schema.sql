-- 테스트 전용 스키마 (ERD: AX3기_1차_ERD_C팀 기준). 실제 DB 마이그레이션이 아닙니다.
DROP TABLE IF EXISTS review, wishlist, order_item, orders, package, product, member CASCADE;

CREATE TABLE member (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(50) NOT NULL,
  phone VARCHAR(20),
  address VARCHAR(255),
  target_budget INT,
  role VARCHAR(10) NOT NULL DEFAULT 'USER',
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE product (
  id TEXT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  brand VARCHAR(20) NOT NULL,
  product_code VARCHAR(40) NOT NULL,
  category VARCHAR(30) NOT NULL,
  price INT NOT NULL,
  width_cm NUMERIC(6, 1),
  depth_cm NUMERIC(6, 1),
  height_cm NUMERIC(6, 1),
  rating NUMERIC(2, 1),
  tags TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  source_url TEXT,
  description TEXT,
  stock INT NOT NULL DEFAULT 0,
  sale_status VARCHAR(10) NOT NULL DEFAULT 'ON_SALE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE package (
  member_id BIGINT NOT NULL REFERENCES member (id),
  product_id TEXT NOT NULL REFERENCES product (id),
  quantity INT NOT NULL DEFAULT 1,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (member_id, product_id)
);

CREATE TABLE wishlist (
  member_id BIGINT NOT NULL REFERENCES member (id),
  product_id TEXT NOT NULL REFERENCES product (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (member_id, product_id)
);

CREATE TABLE orders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  member_id BIGINT NOT NULL REFERENCES member (id),
  target_budget INT,
  total_amount INT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PAID',
  receiver_name VARCHAR(50) NOT NULL,
  receiver_phone VARCHAR(20) NOT NULL,
  shipping_address VARCHAR(255) NOT NULL,
  ordered_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_item (
  order_id BIGINT NOT NULL REFERENCES orders (id),
  product_id TEXT NOT NULL REFERENCES product (id),
  price INT NOT NULL,
  quantity INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);

CREATE TABLE review (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  member_id BIGINT NOT NULL REFERENCES member (id),
  product_id TEXT NOT NULL REFERENCES product (id),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  content VARCHAR(500) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (member_id, product_id)
);
