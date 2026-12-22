#!/usr/bin/env python3
"""피클이 통화 후 기록을 Supabase dashboard_state에 바로 합쳐 넣는 스크립트.

사용법:
    python3 scripts/push_session.py record.json
    python3 scripts/push_session.py record.json --dry-run

record.json 형식:
    - 세션 객체 1개
    - 세션 객체 배열
    - { "sessions": [ ... ] }

동작:
    1) dashboard_state에서 app='english-adult', key='state' 행을 읽는다.
    2) sessions를 id 기준으로 합친다(같은 id는 updatedAt이 더 새 것만 채택).
    3) updatedAt을 채워 upsert 한다. 앱이 열려 있으면 8초 안에 자동 반영된다.
    행이 없으면 새로 만든다(앱이 기본값을 채운다).

값이 남의 서버 계정이 아닌 뉴랑 대시보드 공용 테이블(공개 publishable key)에 들어간다.
"""
import json
import sys
import time
import urllib.request

SB_URL = "https://ecwrolumnuajrkqmzeds.supabase.co"
SB_KEY = "sb_publishable_GWhczqZ14Jir3UytthydNg_9BBUNhCD"
APP = "english-adult"
ID_PREFIX = "a"


def request(path, method="GET", body=None, prefer=None):
    headers = {
        "apikey": SB_KEY,
        "Authorization": "Bearer " + SB_KEY,
        "Accept": "application/json",
    }
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
    if prefer:
        headers["Prefer"] = prefer
    req = urllib.request.Request(SB_URL + "/rest/v1/" + path, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as res:
        raw = res.read().decode("utf-8")
        return json.loads(raw) if raw.strip() else None


def load_record(path):
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    if isinstance(data, list):
        return data
    if isinstance(data, dict) and isinstance(data.get("sessions"), list):
        return data["sessions"]
    return [data]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if not args:
        print(__doc__)
        sys.exit(1)
    app = APP
    for a in sys.argv[1:]:
        if a.startswith("--app="):
            app = a.split("=", 1)[1]
    incoming = load_record(args[0])
    if not incoming:
        print("기록이 비어 있습니다.")
        sys.exit(1)

    rows = request(f"dashboard_state?app=eq.{app}&key=eq.state&select=value,updated_at")
    cur = rows[0] if rows else None
    state = (cur or {}).get("value") or {}
    if not isinstance(state, dict):
        state = {}
    sessions = state.get("sessions") if isinstance(state.get("sessions"), list) else []
    by_id = {s.get("id"): s for s in sessions if isinstance(s, dict) and s.get("id")}

    now = int(time.time() * 1000)
    added, updated = 0, 0
    for rec in incoming:
        if not isinstance(rec, dict):
            continue
        rec = dict(rec)
        rec.setdefault("example", False)
        date = rec.get("date") or time.strftime("%Y-%m-%d")
        if not rec.get("id"):
            rec["id"] = f"{ID_PREFIX}-{date.replace('-', '')}"
        if not rec.get("updatedAt"):
            rec["updatedAt"] = now
        old = by_id.get(rec["id"])
        if old is None:
            by_id[rec["id"]] = rec
            added += 1
        elif (rec.get("updatedAt") or 0) > (old.get("updatedAt") or 0):
            by_id[rec["id"]] = rec
            updated += 1

    state["v"] = state.get("v", 1)
    state["updatedAt"] = now
    state["sessions"] = list(by_id.values())

    print(f"app={app} · 기존 {len(sessions)}건 → 새 기록 {added}건, 갱신 {updated}건, 합계 {len(state['sessions'])}건")
    if dry:
        print("[dry-run] 전송하지 않았습니다.")
        return
    if added == 0 and updated == 0 and cur is not None:
        print("바뀐 기록이 없어 전송을 건너뜁니다.")
        return
    res = request(
        "dashboard_state?on_conflict=app,key",
        method="POST",
        body=[{"app": app, "key": "state", "value": state}],
        prefer="resolution=merge-duplicates,return=representation",
    )
    print("upsert 완료:", (res or [{}])[0].get("updated_at", "ok"))


if __name__ == "__main__":
    main()
