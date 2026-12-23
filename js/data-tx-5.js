/* 데이터베이스 코넬 노트 데이터 (tx5) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "tx-index",
 "s": "tx",
 "area": "인덱스",
 "title": "인덱스 구조와 설계 원리",
 "kw": [
  "B+트리 높이·팬아웃",
  "클러스터드 vs 보조 인덱스",
  "밀집·희소 인덱스",
  "커버링 인덱스(INCLUDE)",
  "복합 인덱스 컬럼 순서",
  "선택도·상관관계",
  "함수 기반·부분 인덱스",
  "EXPLAIN ANALYZE"
 ],
 "cues": [
  [
   "인덱스를 만들면 얻는 것과 치르는 비용은?",
   "얻는 것: 조건 검색·정렬·조인·유일성 검사에서 읽는 페이지 수를 O(N)에서 O(log N + k)로 줄인다. 비용: ① 쓰기 증폭(INSERT마다 모든 인덱스에 삽입과 WAL, 인덱스 컬럼을 바꾸는 UPDATE는 HOT 불가) ② 디스크·버퍼 캐시 공간 ③ VACUUM·REINDEX·통계 유지 비용 ④ 옵티마이저 선택지 증가. 실측: 20만 행 INSERT의 WAL 레코드가 인덱스 0개 20만 → 3개 약 80만으로 4배가 된다."
  ],
  [
   "B+트리 인덱스의 탐색 비용을 높이·팬아웃으로 설명하면?",
   "팬아웃 F ≈ 페이지 크기 ÷ (키 + 포인터)이고, 높이 h ≈ 1 + ⌈log_F(N ÷ 리프당 키 수)⌉. 8KB 페이지에 int 키면 리프 한 장에 약 367개(fillfactor 90)라 100만 행도 높이 3(루트 레벨 2)이다. 동등 검색 비용은 h개 페이지 + 힙 1페이지, 범위 검색은 h + 결과 리프 수 + 힙 페이지 수. 루트·내부 노드는 거의 항상 버퍼에 있으므로 실질 I/O는 리프와 힙에서 생긴다."
  ],
  [
   "클러스터드 인덱스와 보조(비클러스터드) 인덱스, 밀집·희소 인덱스의 관계는?",
   "클러스터드는 데이터 파일이 인덱스 키 순으로 저장된 인덱스(테이블당 1개)라 블록마다 엔트리 하나인 희소 인덱스가 가능하다. 보조 인덱스는 데이터 순서와 무관하므로 모든 레코드마다 엔트리가 있는 밀집 인덱스여야 한다. InnoDB는 PK가 클러스터드이고 보조 인덱스가 PK 값을 담아 두 번 탐색한다. PostgreSQL은 힙 테이블이라 모든 인덱스가 보조이며 CLUSTER는 일회성 재정렬이고 물리 순서 정도는 pg_stats.correlation으로 본다."
  ],
  [
   "Index Scan, Index Only Scan, Bitmap Heap Scan, Seq Scan은 각각 언제 선택되는가?",
   "① 결과가 매우 적거나 상관관계가 높으면 Index Scan(인덱스 순서대로 힙 방문) ② 필요한 컬럼이 모두 인덱스에 있고 가시성 맵이 all-visible이면 Index Only Scan(Heap Fetches 0) ③ 중간 선택도이면서 물리 순서가 흩어져 있으면 Bitmap Heap Scan(TID를 페이지 순으로 모아 한 번씩 방문, 여러 인덱스를 AND·OR 결합 가능) ④ 대략 수~수십 % 이상을 읽으면 Seq Scan. 실험에서 상관 1인 id는 5% 범위도 Index Scan, 흩어진 cust_id는 0.5% 범위부터 Bitmap, 90%는 Seq Scan이었다."
  ],
  [
   "복합 인덱스의 컬럼 순서를 정하는 원칙은?",
   "① 동등(=) 조건 컬럼을 앞에, 범위 조건 컬럼은 그 뒤(범위 뒤의 컬럼은 탐색 범위를 좁히지 못하고 필터가 된다) ② 선두 컬럼 규칙: (a,b)는 a 또는 a,b 조건에 쓰이고 b 단독에는 효율이 낮다(PG 16은 전체 리프를 훑음, PG 18부터 skip scan) ③ ORDER BY·GROUP BY 순서를 맞추면 정렬 생략 ④ SELECT에만 필요한 컬럼은 INCLUDE로 붙여 인덱스 전용 스캔. 실험: (tenant_id, ts)는 리프 17페이지, (ts, tenant_id)는 1,369페이지를 읽었다."
  ],
  [
   "인덱스를 만들어 두었는데도 못 쓰는 대표 경우와 해법은?",
   "① 컬럼에 함수·연산 적용(lower(email), id+1) → 식 인덱스 또는 조건 재작성 ② 암묵적 형 변환(int 컬럼 = 4242.0 → id::numeric) → 상수 타입 맞추기 ③ LIKE '%abc'(앞 와일드카드) → pg_trgm GIN 또는 reverse() 식 인덱스, LIKE 'abc%'도 비C 로캘이면 text_pattern_ops 필요 ④ 서로 다른 컬럼의 OR → 둘 다 인덱스가 있으면 BitmapOr, 아니면 Seq Scan ⑤ 부정(<>)·낮은 선택도 ⑥ 통계가 오래되었을 때(ANALYZE)."
  ]
 ],
 "notes": "## 1. 목적과 비용\n- 키 → 행 위치(PG는 TID, InnoDB 보조 인덱스는 PK)의 정렬된 보조 구조. 읽기를 O(log N + k)로 줄이는 대신 ① 쓰기 증폭(인덱스마다 삽입·WAL·분할) ② 인덱스 컬럼 UPDATE의 HOT 상실 ③ 공간·캐시 ④ VACUUM·REINDEX 비용. 미사용 인덱스는 idx_scan = 0으로 찾는다.\n\n## 2. B+트리 탐색 비용(구조는 자료구조)\n- 팬아웃 F ≈ 페이지 ÷ (키 + 포인터), 높이 h ≈ 1 + ⌈log_F(N ÷ 리프 용량)⌉. 동등 = h + 힙 1, 범위 = h + 리프 수 + 힙 페이지 수. 100만 행도 높이 3이고 루트·내부는 캐시에 상주하므로 실질 I/O는 리프·힙이다.\n- 힙 페이지 수가 핵심: 물리 순서와 상관이 높으면 k행이 소수 페이지에 모이고, 흩어지면 최악 k페이지.\n\n~~~sql\nSET max_parallel_workers_per_gather = 0;\nCREATE EXTENSION pageinspect;\nCREATE TABLE orders (id int PRIMARY KEY, cust_id int, amount int, memo text);\nINSERT INTO orders SELECT g, ((g::bigint * 7919) % 100000)::int, g % 1000, repeat('x', 80)\nFROM generate_series(1, 1000000) g;          -- id는 물리 순서대로, cust_id는 흩어짐\nCREATE INDEX orders_cust_idx ON orders (cust_id);\nVACUUM ANALYZE orders;\nSELECT level FROM bt_metap('orders_pkey');               -- → 2 (높이 3)\nSELECT live_items FROM bt_page_stats('orders_pkey', 1);  -- → 367 (리프 1장의 키 수)\nSELECT attname, abs(correlation) > 0.9 AS clustered FROM pg_stats\nWHERE tablename = 'orders' AND attname IN ('id', 'cust_id') ORDER BY 1;  -- → cust_id f, id t\nEXPLAIN (COSTS OFF) SELECT * FROM orders WHERE id BETWEEN 1 AND 50000;     -- → 5%인데도 Index Scan\nEXPLAIN (COSTS OFF) SELECT * FROM orders WHERE cust_id BETWEEN 1 AND 500;  -- → Bitmap Heap Scan (0.5%)\nEXPLAIN (COSTS OFF) SELECT * FROM orders WHERE cust_id < 90000;            -- → Seq Scan (90%)\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT id FROM orders WHERE id < 1000;\n-- → Index Only Scan, Heap Fetches: 0 (가시성 맵)\nUPDATE orders SET amount = amount + 1 WHERE id < 500;\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT id FROM orders WHERE id < 1000;\n-- → 예: Heap Fetches: 1019 (비트 해제 → 힙 확인)\n~~~\n\n## 3. 클러스터드·보조, 밀집·희소\n| 구분 | 클러스터드(기본) | 보조(비클러스터드) |\n|---|---|---|\n| 데이터 순서 | 키 순서 = 저장 순서 | 무관 |\n| 밀집/희소 | 희소 가능(블록당 1엔트리) | 반드시 밀집(행마다 1엔트리) |\n| 범위 검색 | 연속 블록 | 무작위 접근 |\n| 예 | InnoDB PK, Oracle IOT(테이블당 1) | PG의 모든 인덱스, InnoDB 보조 |\n- InnoDB 보조 인덱스는 PK로 클러스터드 인덱스를 재탐색하므로 PK가 길면 모든 보조 인덱스가 커진다(공식 문서). PG의 CLUSTER는 일회성 재정렬.\n\n## 4. 복합 인덱스 순서와 커버링\n- 원칙: 동등 → 범위 → 정렬 → INCLUDE(출력 컬럼). 선택도는 동등 조건끼리의 2차 기준.\n\n~~~sql\nCREATE TABLE events (id bigint, tenant_id int, ts int, amount int, payload text);\nINSERT INTO events SELECT g, g % 100, g / 10, g % 997, repeat('p', 60)\nFROM generate_series(1, 1000000) g;\nCREATE INDEX ev_ts_tenant ON events (ts, tenant_id);  -- 범위가 앞\nVACUUM ANALYZE events;\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF)\nSELECT id FROM events WHERE tenant_id = 7 AND ts BETWEEN 10000 AND 60000;\n-- → Index Scan using ev_ts_tenant, 예: Buffers hit=5001 read=1369 (ts 범위 리프 전부)\nCREATE INDEX ev_tenant_ts ON events (tenant_id, ts);  -- 동등 먼저\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF)\nSELECT id FROM events WHERE tenant_id = 7 AND ts BETWEEN 10000 AND 60000;\n-- → Bitmap Index Scan on ev_tenant_ts, 예: 인덱스 read=17, Heap Blocks: exact=5001\nDROP INDEX ev_ts_tenant;\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF) SELECT count(*) FROM events WHERE ts = 5000;\n-- → Index Only Scan using ev_tenant_ts, 예: Buffers 약 2,736 (선두 컬럼이 없어 리프 전체)\nCREATE INDEX ev_cov ON events (tenant_id, ts) INCLUDE (amount);\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF)\nSELECT ts, amount FROM events WHERE tenant_id = 7 AND ts BETWEEN 10000 AND 60000;\n-- → Index Only Scan using ev_cov, Heap Fetches: 0, 예: Buffers 23\n~~~\n\n## 5. 인덱스를 못 쓰는 경우\n| 경우 | 계획의 신호 | 해법 |\n|---|---|---|\n| 컬럼에 함수·연산 | Filter: (lower(email) = …) | 식 인덱스 |\n| 형 변환 | Filter: ((id)::numeric = 4242.0) | 상수 타입 일치 |\n| 앞 와일드카드 | email ~~ '%…' | pg_trgm GIN, reverse() 식 인덱스 |\n| 다른 컬럼 OR | 한쪽 인덱스 없음 → Seq Scan | 양쪽 인덱스(BitmapOr), UNION |\n| 소수 행만 조회 | 큰 인덱스 낭비 | 부분 인덱스 |\n\n~~~sql\nSET max_parallel_workers_per_gather = 0;\nCREATE TABLE users (id int PRIMARY KEY, email text, status text);\nINSERT INTO users SELECT g, 'u' || g || '@ex' || (g % 50) || '.com',\n  CASE WHEN g % 200 = 0 THEN 'pending' ELSE 'active' END FROM generate_series(1, 500000) g;\nCREATE INDEX users_email ON users (email);\nVACUUM ANALYZE users;\nEXPLAIN (COSTS OFF) SELECT * FROM users WHERE lower(email) = 'u4242@ex42.com';  -- → Seq Scan\nEXPLAIN (COSTS OFF) SELECT * FROM users WHERE id = 4242.0;     -- → Seq Scan, Filter: ((id)::numeric = 4242.0)\nEXPLAIN (COSTS OFF) SELECT * FROM users WHERE email LIKE 'u4242@%';  -- → Seq Scan (C.UTF-8 로캘)\nEXPLAIN (COSTS OFF) SELECT * FROM users WHERE email = 'u4242@ex42.com' OR id = 77;  -- → BitmapOr\nCREATE INDEX users_lower ON users (lower(email));\nCREATE INDEX users_email_pat ON users (email text_pattern_ops);\nCREATE INDEX users_pending ON users (id) WHERE status = 'pending';\nANALYZE users;\nEXPLAIN (COSTS OFF) SELECT * FROM users WHERE lower(email) = 'u4242@ex42.com';  -- → Index Scan using users_lower\nEXPLAIN (COSTS OFF) SELECT * FROM users WHERE email LIKE 'u4242@%';\n-- → Index Scan using users_email_pat, Index Cond: ((email ~>=~ 'u4242@') AND (email ~<~ 'u4242A'))\nEXPLAIN (COSTS OFF) SELECT id FROM users WHERE status = 'pending' AND id < 50000;  -- → Index Only Scan using users_pending\n~~~\n\n## 6. 쓰기 비용 실측(접속: PGHOST 등 환경 변수)\n\n~~~python\nimport psycopg\n\nwith psycopg.connect(autocommit=True) as conn:\n    cur, wal, hot = conn.cursor(), {}, {}\n    for k in (0, 1, 3):                     # 인덱스 0·1·3개에 같은 20만 행 INSERT\n        cur.execute('DROP TABLE IF EXISTS t; CREATE TABLE t (a int, b int, c int)')\n        for col in 'abc'[:k]:\n            cur.execute(f'CREATE INDEX ON t ({col})')\n        cur.execute('EXPLAIN (ANALYZE, WAL, FORMAT JSON) INSERT INTO t '\n                    'SELECT g*37 % 200000, g*91 % 200000, g FROM generate_series(1, 200000) g')\n        plan = cur.fetchone()[0][0]['Plan']  # 이 문장이 만든 WAL만 집계\n        wal[k] = (plan['WAL Records'], plan['WAL Bytes'] >> 20)\n    print(wal)  # → {0: (200000, 12), 1: (400795, 27), 3: (802019, 54)} (WAL 레코드 수, 예: MB)\n    assert wal[0][0] < wal[1][0] < wal[3][0]\n    for col in ('w', 'v'):                  # 인덱스 없는 열 w, 있는 열 v를 UPDATE\n        cur.execute(f'CREATE TABLE h_{col} (id int PRIMARY KEY, v int, w int) WITH (fillfactor = 70);'\n                    f'CREATE INDEX ON h_{col} (v); INSERT INTO h_{col} SELECT g, g, g FROM generate_series(1, 10000) g')\n        with conn.transaction():\n            cur.execute(f'UPDATE h_{col} SET {col} = {col} + 1 WHERE id % 10 = 0')\n            hot[col] = cur.execute(f\"SELECT n_tup_hot_upd FROM pg_stat_xact_user_tables WHERE relname = 'h_{col}'\").fetchone()[0]\n    print(hot)  # → {'w': 1000, 'v': 0} (HOT 갱신 수)\n    assert hot == {'w': 1000, 'v': 0}\n~~~\n- 인덱스 열을 바꾸면 HOT(Heap-Only Tuple) 0건 → 모든 인덱스에 새 엔트리·블로트.\n\n## 7. 설계 절차와 실무 연결\n- ① 느린 질의 수집(pg_stat_statements) ② 접근 경로·선택도 분석 ③ 후보 설계(동등→범위→정렬→INCLUDE, 부분·식) ④ EXPLAIN (ANALYZE, BUFFERS) 검증 ⑤ 쓰기 비용·중복 점검 ⑥ idx_scan 감시·정리. 운영 중 생성은 CONCURRENTLY(실패 시 INVALID 확인).\n- 최신: PG 13 B-트리 중복 제거, PG 17 IN 목록 탐색 개선, PG 18 skip scan(선두 컬럼 조건 없이 복합 인덱스 활용)과 시간순 uuidv7()(UUIDv4 무작위 삽입의 리프 분할 완화). MySQL 8.0에도 skip scan.\n\n> 기술사 포인트: 높이 계산 → 스캔 선택 근거(선택도·상관관계·가시성 맵) → 복합 인덱스 순서 → 못 쓰는 경우 → 쓰기 비용 순으로, EXPLAIN 한 장면을 근거로 제시한다.",
 "sum": "인덱스는 B+트리 높이(팬아웃 수백, 100만 행도 높이 3)만큼의 탐색으로 읽기 I/O를 줄이지만 쓰기 증폭·HOT 상실·공간 비용을 치른다. 옵티마이저는 선택도와 물리 순서 상관관계, 가시성 맵을 보고 Index·Index Only·Bitmap·Seq Scan을 고르며, 설계는 동등→범위→정렬→INCLUDE 순 복합 인덱스와 함수·부분 인덱스로 하고 EXPLAIN (ANALYZE, BUFFERS)로 검증한다.",
 "essay": {
  "q": "온라인 주문 시스템의 응답 지연 문제를 인덱스 관점에서 해결하고자 한다. 가. B+트리 인덱스의 탐색 비용을 높이·팬아웃으로 설명하고 클러스터드·보조, 밀집·희소 인덱스를 비교하시오. 나. 복합 인덱스 컬럼 순서 결정 원칙과 커버링 인덱스를 실행 계획 예로 설명하시오. 다. 인덱스를 사용하지 못하는 경우와 해결 방안, 인덱스 설계 절차를 제시하시오.",
  "intro": "인덱스는 읽기 I/O를 로그 수준으로 줄이는 대신 쓰기·공간 비용을 치르는 트레이드오프 구조이며, 효과는 선택도·물리 순서·질의 형태에 따라 달라진다.",
  "body": [
   "B+트리 비용: 팬아웃 F, 높이 h≈1+⌈log_F(N/리프용량)⌉, 동등 h+1, 범위 h+리프+힙 페이지; 클러스터드(희소 가능, 1개)·보조(밀집, InnoDB는 PK 경유), PostgreSQL 힙과 correlation",
   "스캔 선택: Index Scan·Index Only Scan(가시성 맵)·Bitmap Heap Scan(중간 선택도, AND/OR)·Seq Scan; 선택도·상관관계가 기준",
   "복합 인덱스: 동등→범위→정렬→INCLUDE, 선두 컬럼 규칙과 PG 18 skip scan, (tenant_id, ts) vs (ts, tenant_id) 버퍼 비교",
   "못 쓰는 경우: 함수·형 변환·앞 와일드카드·OR·부정·통계 노후 → 식 인덱스·조건 재작성·pg_trgm·부분 인덱스",
   "설계 절차: 슬로 쿼리 수집→접근 경로 분석→후보 설계→EXPLAIN (ANALYZE, BUFFERS) 검증→쓰기 비용·미사용 인덱스 정리, CONCURRENTLY 운영"
  ],
  "concl": "인덱스는 \"많을수록 좋은 것\"이 아니라 질의 패턴별 접근 경로 설계이며, 실행 계획과 쓰기 비용 지표로 지속적으로 검증·정리하는 운영 대상이어야 한다.",
  "kw": [
   "팬아웃",
   "높이",
   "클러스터드",
   "밀집",
   "커버링 인덱스",
   "선두 컬럼",
   "선택도",
   "함수 기반 인덱스",
   "EXPLAIN"
  ]
 },
 "rel": [
  "tx-index-special",
  "tx-optimizer",
  "tx-tuning"
 ]
},
{
 "id": "tx-index-special",
 "s": "tx",
 "area": "인덱스",
 "title": "특수 인덱스: 해시·비트맵·GIN·GiST·BRIN",
 "kw": [
  "해시 인덱스",
  "비트맵 인덱스",
  "비트맵 힙 스캔",
  "역색인·GIN",
  "GiST·SP-GiST",
  "BRIN",
  "R-트리",
  "인덱스 유형 선택"
 ],
 "cues": [
  [
   "해시 인덱스의 장단점과 PostgreSQL에서의 주의점은?",
   "키의 해시값으로 버킷을 찾아 동등(=) 검색이 평균 O(1)이고 키 대신 4바이트 해시 코드를 저장해 긴 키에서 B-트리보다 작다(실험: 64자 토큰 30만 건에 hash 12MB, btree 27MB). 단점: 범위·정렬·LIKE 접두사·유일성 제약·다중 컬럼을 지원하지 않는다. PostgreSQL 10부터 WAL 기록으로 장애 안전·복제 가능해졌으므로 그 이전 버전에서는 쓰지 말아야 했다. MySQL은 MEMORY 엔진에서 B-트리·해시를 고를 수 있고 InnoDB는 적응형 해시 인덱스를 내부에서 자동 생성한다."
  ],
  [
   "비트맵 인덱스의 원리와 DW에서 쓰고 OLTP에서 피하는 이유는?",
   "컬럼의 서로 다른 값마다 행 수만큼의 비트 벡터를 두고 그 값을 가진 행의 비트를 1로 둔다. 다중 조건은 비트 AND·OR·NOT과 비트 카운트로 계산되어 저카디널리티 컬럼의 애드혹 질의·COUNT에 강하고 압축으로 크기가 작다. 그러나 키 엔트리 하나가 많은 행을 가리켜 한 행의 갱신이 그 키 엔트리 전체를 잠그므로 동시 DML이 많은 OLTP에는 부적합하다(Oracle 공식 문서). PostgreSQL은 영구 비트맵 인덱스가 없고 실행 중 메모리 비트맵(Bitmap Heap Scan)을 만든다."
  ],
  [
   "PostgreSQL의 Bitmap Heap Scan은 어떻게 동작하며 lossy는 무엇인가?",
   "① Bitmap Index Scan이 조건에 맞는 TID를 모아 페이지 번호 순 비트맵을 만들고 ② 여러 인덱스의 비트맵을 BitmapAnd·BitmapOr로 결합한 뒤 ③ 힙 페이지를 물리 순서로 한 번씩 읽는다. 비트맵이 work_mem을 넘으면 행 단위가 아닌 페이지 단위(lossy)로 바뀌어 해당 페이지의 모든 행을 다시 검사(Recheck)한다. 실험 예: work_mem 64kB에서 Heap Blocks: exact=906 lossy=3094, Rows Removed by Index Recheck 209,206."
  ],
  [
   "GIN(역색인)은 무엇이며 어떤 질의에 쓰는가?",
   "한 행이 여러 키(배열 원소, jsonb 키·값, tsvector 어휘소, 트라이그램)를 가질 때 키 → 행 목록(posting list/tree)을 저장하는 역색인이다. 배열 @>·&&, jsonb @>·?, 전문 검색 @@, pg_trgm의 LIKE '%x%'·유사도에 쓴다. 읽기는 빠르지만 한 행 삽입이 여러 키 갱신을 낳아 쓰기가 무겁고 fastupdate 대기 목록으로 완화한다. jsonb_path_ops는 @>만 지원하지만(? 연산자 불가) 더 작다. ->> 비교는 GIN이 아니라 B-트리 식 인덱스가 필요하다."
  ],
  [
   "GiST·SP-GiST는 어떤 구조이며 무엇에 쓰는가?",
   "GiST는 키를 감싸는 경계(예: 최소 경계 사각형, 범위의 합집합)를 노드에 두는 균형 트리 틀로 R-트리를 일반화했다. 겹침(&&), 포함(@>·<@), 최근접 KNN(ORDER BY p <-> 점)과 배제 제약(EXCLUDE, 예약 겹침 금지)에 쓴다. SP-GiST는 공간을 겹치지 않게 나누는 비균형 분할 트리(쿼드트리·k-d 트리·기수 트리) 틀로 점·IP·접두사 검색에 알맞다. 실험에서 SP-GiST 점 인덱스가 Order By: (p <-> point) 계획으로 KNN을 정렬 노드 없이 처리했다."
  ],
  [
   "BRIN은 어떤 원리이고 언제 효과적인가?",
   "연속된 블록 범위(기본 pages_per_range=128)마다 최솟값·최댓값 같은 요약만 저장하는 극단적 희소 인덱스다. 값이 물리 순서와 상관관계가 높을 때(시계열 append, 자동 증가 키) 수십 KB로 범위 질의의 블록을 크게 줄인다(실험: 100만 행에 BRIN 24kB vs B-트리 21MB, 1시간 질의가 128블록만 읽음). 상관관계가 없으면 거의 모든 범위가 후보가 되어 쓸모없고, 결과는 lossy라 Recheck가 필수다. PG 14에 다중 min/max와 블룸 opclass가 추가되었다."
  ],
  [
   "데이터·질의 유형에 따라 인덱스 유형을 고르는 기준은?",
   "① 동등·범위·정렬·유일성 → B-트리(기본) ② 긴 키의 순수 동등 → 해시 ③ 다중 값(배열·jsonb·전문·부분 문자열) 포함 검색 → GIN ④ 공간·범위 겹침·KNN·배제 제약 → GiST, 겹치지 않는 분할에 알맞은 점·접두사 → SP-GiST ⑤ 물리 순서와 상관된 초대형 시계열 → BRIN ⑥ DW 저카디널리티 다중 조건 → 비트맵(Oracle 등) 또는 PG의 BitmapAnd. 벡터 유사도는 HNSW·IVF 같은 ANN 인덱스(벡터 DB 주제)."
  ]
 ],
 "notes": "## 1. 왜 B-트리 말고 다른 인덱스인가\n- B-트리는 전순서 단일 값의 =·범위·정렬에 최적이다. 다중 값 포함, 다차원 겹침·근접, 초대형 append 데이터는 다른 구조가 낫다. PostgreSQL은 접근 방법(AM)별로 연산자 클래스가 인덱스로 처리할 연산자를 정한다.\n\n| 유형 | 구조 | 강한 연산 | 약점 | 용도 |\n|---|---|---|---|---|\n| 해시 | 버킷 + 해시 코드 | = | 범위·정렬·유일성 불가 | 긴 토큰 동등 |\n| 비트맵 | 값마다 비트 벡터 | AND·OR·COUNT | 동시 DML 잠금 | DW 저카디널리티 |\n| GIN | 키 → posting list | @>, ?, @@, LIKE '%x%' | 쓰기 비용 | jsonb·배열·전문 |\n| GiST | 경계(MBR) 균형 트리 | &&, @>, <->, EXCLUDE | 겹침 시 다경로 | 공간·범위형 |\n| SP-GiST | 비겹침 분할 트리 | 점 포함·KNN, 접두사 | 비균형 | 점·IP·접두사 |\n| BRIN | 블록 범위 min/max | 범위 | 상관 없으면 무용 | 시계열·로그 |\n\n## 2. 해시·비트맵\n- 해시: 4바이트 해시 코드만 저장해 긴 키에서 작다. PG 10부터 WAL 기록(장애 안전·복제). MySQL은 MEMORY 엔진에서 HASH 선택(InnoDB는 내부 적응형 해시).\n- 비트맵: 값 v마다 비트 벡터, 조건 결합은 비트 연산, 개수는 비트 카운트, 압축 저장. Oracle 문서는 DW의 비고유 컬럼에 권하지만 갱신 시 키 엔트리를 잠가 많은 행이 묶이므로 OLTP엔 부적합하다고 한다. 비트맵 조인 인덱스는 조인 자체를 없앤다.\n- PostgreSQL은 영구 비트맵 인덱스 대신 실행 중 TID 비트맵을 만들어 인덱스를 AND·OR 결합하고 힙을 페이지 순으로 읽는다. work_mem을 넘으면 페이지 단위(lossy)로 바뀌어 Recheck가 는다.\n\n~~~sql\nSET max_parallel_workers_per_gather = 0;\nCREATE TABLE sessions (id int, token text, region int, device int);\nINSERT INTO sessions SELECT g, md5(g::text) || md5((g * 3)::text), (g * 31) % 100, (g * 17) % 53\nFROM generate_series(1, 300000) g;\nCREATE INDEX s_tok_hash ON sessions USING hash (token);\nCREATE INDEX s_tok_btree ON sessions (token);\nCREATE INDEX s_region ON sessions (region);\nCREATE INDEX s_device ON sessions (device);\nVACUUM ANALYZE sessions;\nSELECT pg_size_pretty(pg_relation_size('s_tok_hash')) h, pg_size_pretty(pg_relation_size('s_tok_btree')) b;  -- → 12 MB | 27 MB\nDROP INDEX s_tok_btree;\nEXPLAIN (COSTS OFF) SELECT id FROM sessions WHERE token = md5('42') || md5('126');  -- → Index Scan using s_tok_hash (> 조건이면 Seq Scan)\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT count(*) FROM sessions WHERE region = 3 AND device = 2;\n-- → Bitmap Heap Scan ← BitmapAnd ← s_region(3000) + s_device(5660), 결과 56행\nSET work_mem = '64kB';\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT count(token) FROM sessions WHERE region BETWEEN 3 AND 12;\n-- → 예: Heap Blocks: exact=906 lossy=3094, Rows Removed by Index Recheck: 209206\n-- DW 비트맵 인덱스 흉내: 12행의 region=1, device=0 비트 벡터와 비트 연산\nWITH b AS (SELECT string_agg((g % 3 = 1)::int::text, '' ORDER BY g)::varbit r1,\n                  string_agg((g % 2 = 0)::int::text, '' ORDER BY g)::varbit d0 FROM generate_series(0, 11) g)\nSELECT r1, d0, r1 & d0 AS r_and_d, bit_count(r1 & d0) AS cnt, r1 | d0 AS r_or_d FROM b;\n-- → 010010010010 | 101010101010 | 000010000010 | 2 | 111010111010\n~~~\n\n## 3. GIN — 역색인\n- 키(원소·jsonb 경로·어휘소·트라이그램)의 B-트리 + 키별 TID posting list. 한 행이 여러 키를 낳아 삽입이 무겁고, fastupdate 대기 목록에 모았다가 VACUUM 등에서 병합한다.\n\n~~~sql\nSET max_parallel_workers_per_gather = 0;\nCREATE EXTENSION pg_trgm;\nCREATE TABLE docs (id int, attrs jsonb, body text);\nINSERT INTO docs SELECT g,\n  jsonb_build_object('color', (ARRAY['red','blue'])[1 + g % 2], 'vip', g % 1000 = 0)\n    || CASE WHEN g % 1000 = 0 THEN '{\"coupon\": \"X\"}'::jsonb ELSE '{}' END,\n  'order ' || g || ' shipped' || CASE WHEN g % 500 = 0 THEN ' delayed by storm' ELSE ' on time' END\nFROM generate_series(1, 200000) g;\nCREATE INDEX docs_attrs ON docs USING gin (attrs);                    -- jsonb_ops: @>, ?, ?|, ?&\nCREATE INDEX docs_attrs_path ON docs USING gin (attrs jsonb_path_ops); -- @>만, 더 작음\nCREATE INDEX docs_fts ON docs USING gin (to_tsvector('english', body));\nCREATE INDEX docs_trgm ON docs USING gin (body gin_trgm_ops);\nVACUUM ANALYZE docs;\nEXPLAIN (COSTS OFF) SELECT count(*) FROM docs WHERE attrs @> '{\"vip\": true}';  -- → Bitmap Index Scan on docs_attrs_path\nEXPLAIN (COSTS OFF) SELECT count(*) FROM docs WHERE attrs ? 'coupon';          -- → Bitmap Index Scan on docs_attrs\nEXPLAIN (COSTS OFF) SELECT count(*) FROM docs WHERE attrs ->> 'color' = 'red';  -- → Seq Scan (B-트리 식 인덱스 필요)\nSELECT count(*) FROM docs WHERE to_tsvector('english', body) @@ to_tsquery('english', 'delays & storms');  -- → 400 (어간 추출로 delayed·storm과 일치)\nEXPLAIN (COSTS OFF) SELECT count(*) FROM docs WHERE body LIKE '%12345 ship%';   -- → Bitmap Index Scan on docs_trgm\n~~~\n\n## 4. GiST·SP-GiST — 공간·범위·근접\n- GiST(R-트리 일반화): 엔트리 = (경계, 자식). 삽입은 경계 확장(penalty)이 최소인 자식으로, 검색은 질의와 겹치는 모든 자식으로 간다. KNN은 경계까지 거리로 우선순위 큐를 돌려 정렬 없이 낸다.\n- SP-GiST: 겹치지 않게 나누는 쿼드트리·k-d 트리·기수 트리. 비균형이지만 분할이 명확한 데이터에 작고 빠르다.\n\n~~~sql\nCREATE EXTENSION btree_gist;   -- int = 를 GiST로\nCREATE TABLE booking (room int, hours int4range, EXCLUDE USING gist (room WITH =, hours WITH &&));\nINSERT INTO booking VALUES (101, '[9,10)'), (101, '[10,11)');  -- 반열림: 맞닿음 허용\nINSERT INTO booking VALUES (101, '[9,11)');  -- ERROR: conflicting key value violates exclusion constraint\nINSERT INTO booking VALUES (102, '[9,11)');  -- 다른 방은 허용\nSELECT count(*) FROM booking;                -- → 3\nCREATE TABLE place (id int, p point);\nINSERT INTO place SELECT g, point((g::bigint * 7919 % 100003) / 1000.0, (g::bigint * 104729 % 100019) / 1000.0)\nFROM generate_series(1, 200000) g;   -- 100×100 평면 20만 점\nCREATE INDEX place_spgist ON place USING spgist (p);   -- 기본: 쿼드트리\nVACUUM ANALYZE place;\nEXPLAIN (COSTS OFF) SELECT id FROM place ORDER BY p <-> point '(50,50)' LIMIT 3;\n-- → Limit → Index Scan using place_spgist, Order By: (p <-> '(50,50)'::point) (Sort 노드 없음)\nSELECT id, p FROM place ORDER BY p <-> point '(50,50)' LIMIT 3;  -- → 97269 (50.105,49.97) / 110074 (49.858,50.063) / 184568 (50.147,50.151)\n~~~\n\n## 5. BRIN — 블록 범위 요약\n- 블록 128개(기본)마다 min/max만 저장한다. 질의와 겹치는 범위만 비트맵(항상 lossy)에 넣고 Recheck한다. B-트리의 수백분의 1 크기지만 효과는 pg_stats.correlation에 달렸다. PG 14에 다중 min/max·블룸 opclass, PG 17에 병렬 생성이 추가되었다.\n\n~~~sql\nSET max_parallel_workers_per_gather = 0;\nSET timezone = 'UTC';\nCREATE TABLE metrics (ts timestamptz, val float8);\nINSERT INTO metrics SELECT timestamptz '2026-01-01 00:00+00' + g * interval '1 second', g % 1000\nFROM generate_series(1, 1000000) g;          -- 시간 순 append\nCREATE TABLE shuffled AS SELECT * FROM metrics ORDER BY md5(ts::text);\nCREATE INDEX m_brin ON metrics USING brin (ts);\nCREATE INDEX m_btree ON metrics (ts);\nCREATE INDEX s_brin ON shuffled USING brin (ts);\nVACUUM ANALYZE metrics; VACUUM ANALYZE shuffled;\nSELECT pg_size_pretty(pg_relation_size('m_brin')) brin, pg_size_pretty(pg_relation_size('m_btree')) btree;  -- → 24 kB | 21 MB\nDROP INDEX m_btree;\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT count(*) FROM metrics WHERE ts >= '2026-01-05' AND ts < '2026-01-05 01:00';\n-- → Bitmap Index Scan on m_brin → Bitmap Heap Scan, Heap Blocks: lossy=128, 결과 3600행\nSET enable_seqscan = off;   -- 상관 없는 표에 BRIN 강제\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT count(*) FROM shuffled WHERE ts >= '2026-01-05' AND ts < '2026-01-05 01:00';\n-- → Heap Blocks: lossy=전체 블록, Rows Removed by Index Recheck: 996400 (기본값이면 Seq Scan)\n~~~\n\n## 6. 실무 연결·최신 동향\n- 시계열은 파티셔닝 + BRIN, jsonb는 @>면 jsonb_path_ops·특정 키 비교면 B-트리 식 인덱스, 예약·IP 대역은 GiST 배제 제약으로 경쟁 조건 없이 겹침 금지.\n- PG 18: GIN 병렬 생성, 범위형 GiST 정렬 빌드. 벡터(HNSW·IVFFlat)는 벡터 DB 주제.\n\n> 기술사 포인트: 선택표(구조·연산·약점·용도)를 먼저 그리고, 각 유형을 데이터 특성(카디널리티·다중 값·차원·물리 순서) → 구조 → 실행 계획 신호(BitmapAnd, lossy, Order By <->, Recheck)로 연결한다.",
 "sum": "B-트리가 못 하는 영역을 특수 인덱스가 맡는다: 긴 키의 동등은 해시, DW 저카디널리티 다중 조건은 비트맵(PG는 실행 중 BitmapAnd/Or), 다중 값 포함·전문·부분 문자열은 GIN 역색인, 공간·범위 겹침·KNN·배제 제약은 GiST/SP-GiST, 물리 순서와 상관된 초대형 시계열은 BRIN. 선택은 데이터 특성과 연산자 지원으로 하고 EXPLAIN의 Recheck·lossy·Order By 신호로 검증한다.",
 "essay": {
  "q": "PostgreSQL 기반 서비스에서 B-트리 외 인덱스 도입을 검토하고 있다. 가. 해시 인덱스와 비트맵 인덱스의 원리와 장단점을 비교하고 PostgreSQL의 Bitmap Heap Scan을 설명하시오. 나. GIN, GiST·SP-GiST, BRIN의 구조와 적용 대상을 실행 계획 예와 함께 설명하시오. 다. 데이터·질의 유형별 인덱스 선택 기준을 표로 제시하시오.",
  "intro": "인덱스 유형은 데이터의 성질(카디널리티, 다중 값 여부, 차원, 물리 순서 상관관계)과 질의 연산자가 결정하며, B-트리는 전순서 단일 값에만 최적이다.",
  "body": [
   "해시: 동등 O(1)·작은 크기, 범위·정렬·유일성 불가, PG 10 WAL 지원; 비트맵: 값별 비트 벡터·AND/OR/COUNT·압축, 키 엔트리 잠금으로 OLTP 부적합, 비트맵 조인 인덱스",
   "PG Bitmap Heap Scan: TID 비트맵을 페이지 순으로 방문, BitmapAnd/Or 결합, work_mem 초과 시 lossy와 Recheck",
   "GIN: 역색인(키→posting list), jsonb @>·?, 배열, tsvector @@, pg_trgm LIKE, 쓰기 비용과 fastupdate, jsonb_path_ops",
   "GiST(R-트리 일반화, 경계·겹침·KNN <->·EXCLUDE 배제 제약)·SP-GiST(쿼드트리·기수 트리); BRIN(블록 범위 min/max, 상관관계 의존, lossy)",
   "선택표: B-트리·해시·GIN·GiST·SP-GiST·BRIN·비트맵 별 구조·연산·약점·용도, 벡터는 ANN 인덱스"
  ],
  "concl": "특수 인덱스는 \"더 빠른 B-트리\"가 아니라 연산자별 전용 구조이므로, 데이터 특성 진단과 실행 계획 검증을 거쳐 읽기 이득과 쓰기·유지 비용을 함께 판단해 도입해야 한다.",
  "kw": [
   "해시 인덱스",
   "비트맵 인덱스",
   "Bitmap Heap Scan",
   "GIN",
   "역색인",
   "GiST",
   "KNN",
   "BRIN",
   "상관관계"
  ]
 },
 "rel": [
  "tx-index",
  "ad-dw",
  "ad-vector-db"
 ]
}
);
