"""Registration and number capacity use the real issuance statement."""
import sqlite3
from game_rewards_sql import issue, person, required, root, solve

db=sqlite3.connect(':memory:')
for f in sorted((root/'drizzle').glob('*.sql')):
    db.executescript(f.read_text())
person(db,'closed')
issue(db,'closed','registration')
assert db.execute('SELECT COUNT(*) FROM tickets').fetchone()[0] == 0
db.execute('INSERT INTO lottery_settings VALUES(1,1,11,0)')
for n in range(4009):
    user=str(n)
    person(db,user)
    issue(db,user,'registration')
    for game, questions in required.items():
        for question in questions:
            solve(db, user, game, question)
    issue(db,user)
person(db,'overflow')
issue(db,'overflow','registration')
assert db.execute('SELECT COUNT(*), MAX(id) FROM tickets').fetchone() == (8018,10999)
assert db.execute("SELECT COUNT(*) FROM tickets WHERE kind='registration'").fetchone()[0] == 4009
assert db.execute("SELECT COUNT(*) FROM tickets WHERE printf('%03d',(id-1)%1000) LIKE '%0%'").fetchone()[0] == 0
assert db.execute('SELECT MIN(id) FROM tickets').fetchone()[0] == 112
db.execute('UPDATE lottery_settings SET groups=12')
issue(db,'overflow','registration')
assert db.execute("SELECT id FROM tickets WHERE user='overflow'").fetchone()[0] == 11000
assert db.execute('SELECT MAX(n) FROM (SELECT COUNT(*) n FROM tickets GROUP BY user)').fetchone()[0] == 2
print('PASS: registration closed, 4009 participants, 8018 unique ticket numbers, capacity.')
