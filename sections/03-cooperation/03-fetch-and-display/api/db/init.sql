DROP TABLE IF EXISTS task;

CREATE TABLE task (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  done INTEGER NOT NULL DEFAULT 0
);

INSERT INTO task (title, description, done) VALUES
  ('牛乳を買う', '帰りにスーパーで 1 本買う', 0),
  ('部屋を掃除する', '', 1),
  ('レポートを書く', '金曜日までに提出する', 0);
