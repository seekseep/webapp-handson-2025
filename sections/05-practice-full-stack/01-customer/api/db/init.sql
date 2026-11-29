DROP TABLE IF EXISTS customer;

CREATE TABLE customer (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  tel TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT ''
);

INSERT INTO customer (name, email, tel, address) VALUES
  ('山田太郎', 'taro@yamada.example', '03-0000-0001', '東京都千代田区'),
  ('佐藤花子', 'hanako@sato.example', '06-0000-0002', '大阪府大阪市');
