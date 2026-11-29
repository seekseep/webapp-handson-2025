DROP TABLE IF EXISTS note;
DROP TABLE IF EXISTS customer;
DROP TABLE IF EXISTS team;
DROP TABLE IF EXISTS user;

CREATE TABLE user (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'member'))
);

CREATE TABLE team (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
);

CREATE TABLE customer (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  tel TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  team_id INTEGER REFERENCES team(id) ON DELETE SET NULL
);

CREATE TABLE note (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  customer_id INTEGER NOT NULL REFERENCES customer(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES user(id)
);

INSERT INTO user (name, role) VALUES
  ('管理者の田中', 'admin'),
  ('営業の高橋', 'member'),
  ('営業の伊藤', 'member');

INSERT INTO team (name) VALUES
  ('東京商事'),
  ('大阪工業');

INSERT INTO customer (name, email, tel, address, team_id) VALUES
  ('山田太郎', 'taro@yamada.example', '03-0000-0001', '東京都千代田区', 1),
  ('佐藤花子', 'hanako@sato.example', '06-0000-0002', '大阪府大阪市', 2),
  ('鈴木一郎', 'ichiro@suzuki.example', '092-000-0003', '福岡県福岡市', NULL);

INSERT INTO note (body, created_at, customer_id, user_id) VALUES
  ('初回の打ち合わせ。新製品のカタログを渡した。', '2025-04-01T10:00:00.000Z', 1, 2),
  ('見積もりの依頼があった。来週までに送る。', '2025-04-08T15:30:00.000Z', 1, 3);
