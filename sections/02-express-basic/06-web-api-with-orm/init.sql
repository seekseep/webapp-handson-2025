CREATE TABLE company (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT NOT NULL
);

CREATE TABLE team (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  company_id INTEGER NOT NULL
);

CREATE TABLE employee (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  seniority INTEGER NOT NULL,
  team_id INTEGER NOT NULL
);

INSERT INTO company (name, address) VALUES
  ('大阪商事','大阪府大阪市'),
  ('東京貿易','東京都港区'),
  ('福岡カンパニー','福岡県福岡市');

INSERT INTO team (name, company_id) VALUES
  ('営業', (SELECT id FROM company WHERE name = '東京貿易')),
  ('開発', (SELECT id FROM company WHERE name = '東京貿易')),
  ('人事', (SELECT id FROM company WHERE name = '東京貿易')),
  ('営業', (SELECT id FROM company WHERE name = '大阪商事')),
  ('開発', (SELECT id FROM company WHERE name = '大阪商事')),
  ('人事', (SELECT id FROM company WHERE name = '大阪商事')),
  ('営業', (SELECT id FROM company WHERE name = '福岡カンパニー')),
  ('開発', (SELECT id FROM company WHERE name = '福岡カンパニー')),
  ('人事', (SELECT id FROM company WHERE name = '福岡カンパニー'));

INSERT INTO employee (name, email, seniority, team_id) VALUES
  ('田中太郎', 'taro@tanaka.jp', 5, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '営業' LIMIT 1)),
  ('山田花子', 'hanako@yamada.jp', 11, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '営業' LIMIT 1)),
  ('鈴木慶一', 'keichi@suzuki.jp', 15, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '開発' LIMIT 1)),
  ('中村恵', 'megumi@nakamura.jp', 2, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '開発' LIMIT 1)),
  ('木下祐介', 'yusuke@kinoshita.jp', 1, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '人事' LIMIT 1)),
  ('ジョーンフガート', 'doe@fugate.com', 1, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '人事' LIMIT 1)),
  ('左雨泽', 'yuze@zuo.ch', 11, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '営業' LIMIT 1)),
  ('佐藤健', 'sato@tokyo.co.jp', 3, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '開発' LIMIT 1)),
  ('高橋愛', 'ai@tokyo.co.jp', 7, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '営業' LIMIT 1)),
  ('伊藤和也', 'kazuya@tokyo.co.jp', 10, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '人事' LIMIT 1)),
  ('藤井誠', 'fujii@osaka.co.jp', 6, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '営業' LIMIT 1)),
  ('三浦亮', 'miura@osaka.co.jp', 9, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '開発' LIMIT 1)),
  ('大塚佳奈', 'kana@osaka.co.jp', 4, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '人事' LIMIT 1)),
  ('村上翔', 'murakami@fukuoka.co.jp', 2, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '営業' LIMIT 1)),
  ('橋本悠', 'hashimoto@fukuoka.co.jp', 8, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '開発' LIMIT 1)),
  ('松井玲奈', 'rena@fukuoka.co.jp', 5, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '人事' LIMIT 1)),
  ('加藤直樹', 'kato@tokyo.co.jp', 12, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '営業' LIMIT 1)),
  ('石田健一', 'ishida@osaka.co.jp', 14, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '開発' LIMIT 1)),
  ('小林優', 'kobayashi@fukuoka.co.jp', 3, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '営業' LIMIT 1)),
  ('清水健', 'shimizu@fukuoka.co.jp', 7, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '開発' LIMIT 1));
