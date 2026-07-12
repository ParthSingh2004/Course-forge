import sqlite3
import json

conn = sqlite3.connect('courseforge.db')
row = conn.execute("SELECT authoring_state FROM courses WHERE title LIKE '%Workplace Fire Safety%'").fetchone()
if row and row[0]:
    print(row[0][:1000]) # Print first 1000 chars of raw JSON
else:
    print("No authoring state found")
