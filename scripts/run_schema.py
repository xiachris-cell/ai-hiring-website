import sys, json, requests, re

with open('/Users/chris/WorkBuddy/2026-06-13-21-23-52/ai-hiring-website/sql/schema.sql', 'r') as f:
    sql = f.read()

# Remove comments
sql = re.sub(r'--.*$', '', sql, flags=re.MULTILINE)
sql = re.sub(r'/\*.*?\*/', '', sql, flags=re.DOTALL)

# Split into statements
statements = [s.strip() for s in sql.split(';') if s.strip()]

TOKEN = "YOUR_SUPABASE_ACCESS_TOKEN"
REF = "YOUR_PROJECT_REF"
URL = f"https://api.supabase.com/v1/projects/{REF}/database/query"

for i, stmt in enumerate(statements):
    resp = requests.post(URL, 
        headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"},
        json={"query": stmt + ";"},
        timeout=30
    )
    status = resp.status_code
    try:
        body = resp.json()
    except:
        body = resp.text[:200]
    
    if status >= 400:
        print(f"[{i+1}/{len(statements)}] FAIL ({status}): {stmt[:80]}...")
        if isinstance(body, dict) and 'message' in body:
            print(f"  Error: {body['message']}")
        elif isinstance(body, str):
            print(f"  Error: {body}")
    else:
        print(f"[{i+1}/{len(statements)}] OK: {stmt[:80]}...")
