import sqlite3
import json

conn = sqlite3.connect('backend/placementos.local.db')
cur = conn.cursor()

tables = [r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").fetchall()]
print(f"Total tables: {len(tables)}")
for t in tables:
    count = cur.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
    print(f"  {t:25}: {count} rows")

print("\n--- SAMPLE USERS ---")
for u in cur.execute("SELECT id, name, email, created_at FROM users LIMIT 5").fetchall():
    print("  User:", u)

print("\n--- SAMPLE PROBLEMS ---")
for p in cur.execute("SELECT id, title, difficulty, topics FROM problems LIMIT 5").fetchall():
    print("  Problem:", p)

print("\n--- SAMPLE TESTS ---")
for test in cur.execute("SELECT id, company_id, title, duration FROM tests LIMIT 5").fetchall():
    print("  Test:", test)

print("\n--- SAMPLE HISTORICAL REPORTS ---")
for h in cur.execute("SELECT company_id, role_id, round_name, topic FROM historical_reports LIMIT 5").fetchall():
    print("  Historical:", h)

conn.close()
