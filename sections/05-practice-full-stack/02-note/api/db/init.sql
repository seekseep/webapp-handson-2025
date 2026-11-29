DROP TABLE IF EXISTS note;
DROP TABLE IF EXISTS customer;

CREATE TABLE customer (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  tel TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT ''
);

CREATE TABLE note (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  customer_id INTEGER NOT NULL REFERENCES customer(id) ON DELETE CASCADE
);

INSERT INTO customer (name, email, tel, address) VALUES
  ('山田太郎', 'taro@yamada.example', '03-0000-0001', '東京都千代田区'),
  ('佐藤花子', 'hanako@sato.example', '06-0000-0002', '大阪府大阪市');

INSERT INTO note (body, created_at, customer_id) VALUES
  ('初回の打ち合わせ。新製品のカタログを渡した。', '2025-04-01T10:00:00.000Z', 1),
  ('見積もりの依頼があった。来週までに送る。', '2025-04-08T15:30:00.000Z', 1);
