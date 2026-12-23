/* 데이터베이스 코넬 노트 데이터 (tx2) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "tx-locking",
 "s": "tx",
 "area": "동시성 제어",
 "title": "잠금 기반 동시성 제어와 2단계 잠금",
 "kw": [
  "공유·배타 잠금",
  "2단계 잠금(2PL)",
  "엄격 2PL",
  "다중 단위 잠금",
  "의도 잠금(IS·IX·SIX)",
  "넥스트키 잠금",
  "SKIP LOCKED",
  "권고 잠금"
 ],
 "cues": [
  [
   "2단계 잠금(2PL)의 정의와 직렬 가능성을 보장하는 이유는?",
   "모든 트랜잭션이 잠금을 얻기만 하는 확장 단계 뒤에 풀기만 하는 축소 단계를 거치게 하는 규약이다. 마지막 잠금을 얻는 순간(잠금 지점, lock point)의 순서로 트랜잭션을 늘어놓으면, 선행 그래프의 간선 Ti→Tj는 항상 Ti의 잠금 지점이 Tj보다 앞선 경우에만 생긴다. 그래서 사이클이 생길 수 없고 충돌 직렬 가능하다. 단 2PL은 충분조건일 뿐이고(직렬 가능한 스케줄을 모두 허용하지는 않음) 교착 상태는 막지 못한다."
  ],
  [
   "기본·엄격(strict)·강엄격(rigorous) 2PL의 차이는?",
   "① 기본 2PL: 축소 단계가 커밋 전에 시작될 수 있어, 다른 트랜잭션이 커밋 안 된 값을 읽으면 연쇄 복귀(cascading rollback)가 생긴다. ② 엄격 2PL: X 잠금을 커밋·철회까지 유지 → 엄격(strict) 스케줄이 되어 회복 가능하고 연쇄 복귀가 없다. ③ 강엄격 2PL: S·X 모두 커밋까지 유지 → 커밋 순서가 곧 직렬화 순서. 상용 DBMS의 잠금 방식은 대부분 엄격 계열이다."
  ],
  [
   "다중 단위 잠금에서 의도 잠금(IS·IX·SIX)이 필요한 이유와 호환 규칙은?",
   "표 전체에 S·X를 걸 때 그 아래 모든 행 잠금을 뒤지지 않으려고, 하위 노드를 잠그기 전에 상위 노드에 의도를 먼저 표시한다(위→아래로 획득, 아래→위로 해제). IS는 X 외 모두와, IX는 IS·IX와, S는 IS·S와, SIX(S+IX: 전체를 읽으며 일부만 갱신)는 IS와만 호환되고 X는 아무것과도 호환되지 않는다. InnoDB는 SELECT … FOR SHARE에 IS, FOR UPDATE에 IX를 표에 건다."
  ],
  [
   "잠금 상승(lock escalation)이란? 제품별 차이는?",
   "세밀한 잠금이 너무 많아지면 상위 단위 잠금 하나로 바꿔 잠금 메모리와 관리 비용을 줄이는 기법이다. 대가는 동시성 저하와 교착 위험 증가. SQL Server는 한 표·인덱스에서 잠금이 5,000개를 넘거나 잠금 메모리 임계치에 닿으면 상승한다. Oracle은 행 잠금을 데이터 블록에 기록하며 공식 문서상 잠금을 상승시키지 않는다. PostgreSQL 일반 행 잠금도 튜플 헤더에 기록해 개수 제한·상승이 없지만, SSI의 술어 잠금(SIReadLock)은 튜플→페이지→릴레이션으로 상승한다."
  ],
  [
   "팬텀(phantom)은 왜 행 잠금으로 막을 수 없고, 어떻게 해결하는가?",
   "팬텀은 조건을 만족하는 새 행이 삽입되어 같은 조건 재조회 결과가 달라지는 현상이다. 아직 없는 행은 잠글 수 없으므로 행 잠금만으로는 부족하다. ① 술어 잠금: 조건 자체를 잠금(충돌 판정 비용이 큼) ② 인덱스 범위 잠금: InnoDB REPEATABLE READ의 넥스트키 잠금(레코드 + 그 앞 간격), 간격(gap) 잠금은 삽입만 막고 서로 충돌하지 않음 ③ PostgreSQL SERIALIZABLE: 읽은 인덱스 페이지에 SIReadLock을 남겨 차단 대신 충돌을 감지하고 한쪽을 40001로 철회."
  ],
  [
   "PostgreSQL 행 잠금 모드와 NOWAIT·SKIP LOCKED·권고 잠금의 쓰임은?",
   "행 잠금은 FOR UPDATE > FOR NO KEY UPDATE > FOR SHARE > FOR KEY SHARE 4단계다. 키 컬럼을 바꾸지 않는 UPDATE는 FOR NO KEY UPDATE만 잡으므로 외래 키 검사(FOR KEY SHARE)와 충돌하지 않는다. NOWAIT는 즉시 55P03 오류, SKIP LOCKED는 잠긴 행을 건너뛰어 작업 큐 소비자들이 서로 기다리지 않고 일을 나눠 가진다. 권고 잠금(pg_advisory_lock)은 DB가 의미를 강제하지 않는 애플리케이션 정의 잠금으로 배치 중복 실행 방지 등에 쓴다."
  ]
 ],
 "notes": "## 1. 개념 — 충돌하면 기다리게 한다\n- 잠금 기반 동시성 제어는 데이터 항목마다 잠금을 걸고, **호환되지 않는 요청은 대기**시켜 충돌 연산의 순서를 강제한다. 잠금 관리자는 보통 항목 → (보유자 목록, 대기 큐) 해시 테이블로 구현한다.\n- 기본 모드: 공유(S, 읽기)·배타(X, 쓰기). S–S만 호환.\n- 잠금만으로는 직렬 가능성이 보장되지 않는다. 쓰자마자 풀면 다른 트랜잭션이 중간 상태를 읽는다 → **언제 풀지**를 정한 것이 2단계 잠금(2PL).\n\n## 2. 2단계 잠금 — 확장 단계, 잠금 지점, 축소 단계\n- 확장(growing): 얻기만 함 → 잠금 지점 → 축소(shrinking): 풀기만 함. 잠금 지점 순서가 곧 동치 직렬 순서(증명 개요: Ti→Tj 충돌 간선이면 Tj는 Ti가 푼 뒤에야 잠금 → Ti의 잠금 지점이 먼저 → 사이클 불가).\n\n| 변형 | 해제 시점 | 연쇄 복귀 | 비고 |\n|---|---|---|---|\n| 기본 2PL | 축소 단계 아무 때 | 가능 | 회복 불가 스케줄도 나옴 |\n| 엄격 2PL | X는 커밋·철회 때 | 없음 | 상용 DBMS 표준 |\n| 강엄격 2PL | S·X 모두 커밋 때 | 없음 | 커밋 순서 = 직렬화 순서 |\n| 보수적 2PL | 시작 전에 모두 획득 | — | 교착 없음, 필요한 집합을 미리 알아야 함 |\n\n- 단계 추적 — T1: A→B 50 이체, T2: A+B 조회(A=B=100, 정답 200)\n\n| 시각 | 2PL 위반(쓰고 바로 해제) | 엄격 2PL |\n|---|---|---|\n| t1 | T1 X(A), A=50, 해제 | T1 X(A), A=50 |\n| t2 | T2 S(A) 읽음 50 | T2 S(A) 요청 → 대기 |\n| t3 | T2 S(B) 읽음 100, 출력 150 ✗ | T1 X(B), B=150, 커밋·전부 해제 |\n| t4 | T1 X(B), B=150 | T2 읽음 50+150 = 200 ✓ |\n\n## 3. 다중 단위 잠금과 잠금 상승\n- 계층 DB → 표 → 페이지 → 행. 하위를 잠그려면 상위에 의도 잠금을 먼저 건다.\n\n| 보유＼요청 | IS | IX | S | SIX | X |\n|---|---|---|---|---|---|\n| IS | ✓ | ✓ | ✓ | ✓ | ✗ |\n| IX | ✓ | ✓ | ✗ | ✗ | ✗ |\n| S | ✓ | ✗ | ✓ | ✗ | ✗ |\n| SIX | ✓ | ✗ | ✗ | ✗ | ✗ |\n| X | ✗ | ✗ | ✗ | ✗ | ✗ |\n\n- 잠금 상승: 행 잠금 수천 개 → 표 잠금 하나. 메모리↓, 동시성↓·교착↑. SQL Server(5,000개/잠금 메모리 기준)는 상승하고, Oracle과 PostgreSQL 행 잠금은 블록·튜플 헤더에 기록해 상승하지 않는다.\n\n## 4. 팬텀과 범위 잠금\n- 없는 행은 잠글 수 없다 → 조건(술어)이나 **인덱스 범위**를 잠근다.\n- InnoDB(공식 문서): 기본 REPEATABLE READ에서 검색·인덱스 스캔에 넥스트키 잠금(레코드 + 앞 간격)을 걸어 팬텀을 막는다. 간격 잠금은 삽입만 막고 서로 충돌하지 않으며, READ COMMITTED에서는 검색용 간격 잠금이 꺼진다. 잠금은 스캔한 인덱스 레코드마다 걸리므로 인덱스가 없으면 사실상 표 전체가 잠긴다.\n- PostgreSQL은 막지 않고 감지한다: SERIALIZABLE에서 읽은 튜플·인덱스 페이지에 SIReadLock을 남긴다.\n\n## 5. PostgreSQL에서 관찰 — pg_locks·pgrowlocks·술어 잠금\n~~~sql\nCREATE EXTENSION pgrowlocks;\nCREATE TABLE acct (id int PRIMARY KEY, bal int);\nINSERT INTO acct SELECT g, 100 FROM generate_series(1, 1000) g;\nANALYZE acct;\n\nBEGIN;\nSELECT * FROM acct WHERE id = 1 FOR UPDATE;\nSELECT locktype, relation::regclass AS rel, mode FROM pg_locks\nWHERE pid = pg_backend_pid() AND locktype IN ('relation', 'transactionid')\n  AND relation IS DISTINCT FROM 'pg_locks'::regclass ORDER BY 1, 2;\n-- → relation      | acct      | RowShareLock    ← 표 수준(의도 잠금 역할)\n-- → relation      | acct_pkey | RowShareLock\n-- → transactionid |           | ExclusiveLock   ← 내 xid: 대기자는 이것을 ShareLock으로 기다림\nSELECT locked_row, modes FROM pgrowlocks('acct');   -- → (0,1) | {\"For Update\"}  ← 행 잠금은 튜플 헤더에\nCOMMIT;\n\n-- SERIALIZABLE 술어 잠금(SIReadLock): 읽은 튜플 + 인덱스 페이지(범위 잠금 역할)\nBEGIN ISOLATION LEVEL SERIALIZABLE;\nSELECT sum(bal) FROM acct WHERE id BETWEEN 10 AND 11;   -- → 200 (Index Scan)\nSELECT locktype, relation::regclass AS rel, page, tuple FROM pg_locks\nWHERE pid = pg_backend_pid() AND mode = 'SIReadLock' ORDER BY 1, 2, 3, 4;\n-- → page  | acct_pkey | 1 |      ← 이 키 범위에 INSERT가 오면 충돌 감지(팬텀)\n-- → tuple | acct      | 0 | 10\n-- → tuple | acct      | 0 | 11\nSELECT sum(bal) FROM acct WHERE id = 12;                -- → 100 (같은 페이지 세 번째 튜플)\nSELECT locktype, relation::regclass AS rel, page, tuple FROM pg_locks\nWHERE pid = pg_backend_pid() AND mode = 'SIReadLock' ORDER BY 1, 2, 3, 4;\n-- → page | acct      | 0 |   ← 튜플 잠금 3개 > max_pred_locks_per_page(2) → 페이지로 상승\n-- → page | acct_pkey | 1 |\nCOMMIT;\n~~~\n\n- 두 세션 재현(접속 정보는 환경 변수 PGHOST 등): 대기 관찰 → NOWAIT → SKIP LOCKED\n\n~~~python\n# 두 세션: 행 잠금 대기 관찰 → NOWAIT → SKIP LOCKED 작업 큐 (접속 정보는 환경 변수)\nimport threading, time\nimport psycopg\nfrom psycopg import errors\n\nadm = psycopg.connect(autocommit=True)\nadm.execute(\"CREATE TABLE job AS SELECT g AS id, 'ready' AS state FROM generate_series(1, 5) g\")\nadm.execute('ALTER TABLE job ADD PRIMARY KEY (id)')\ns1, s2 = psycopg.connect(), psycopg.connect()\npid2 = s2.execute('SELECT pg_backend_pid()').fetchone()[0]\ns2.execute(\"SET lock_timeout = '5s'\"); s2.commit()            # 무한 대기 방지\n\ns1.execute('SELECT * FROM job WHERE id = 1 FOR UPDATE')       # S1이 행 1 잠금\nth = threading.Thread(target=lambda: (s2.execute(\"UPDATE job SET state = 'done' WHERE id = 1\"), s2.commit()))\nth.start(); time.sleep(0.5)                                   # S2는 블록됨\nprint(adm.execute('SELECT wait_event_type, wait_event, cardinality(pg_blocking_pids(pid)) '\n                  'FROM pg_stat_activity WHERE pid = %s', (pid2,)).fetchone())\n# → ('Lock', 'transactionid', 1)   : S1의 트랜잭션 ID를 기다림\ns1.commit(); th.join()                                        # S1 커밋 → S2 진행\nprint(adm.execute('SELECT state FROM job WHERE id = 1').fetchone())   # → ('done',)\n\ns1.execute('SELECT * FROM job WHERE id = 2 FOR UPDATE')\ntry:\n    s2.execute('SELECT * FROM job WHERE id = 2 FOR UPDATE NOWAIT')\nexcept errors.LockNotAvailable as e:\n    print(e.sqlstate); s2.rollback()                          # → 55P03 (기다리지 않고 즉시 실패)\n\nq = \"SELECT id FROM job WHERE state = 'ready' ORDER BY id LIMIT 2 FOR UPDATE SKIP LOCKED\"\nw1 = [r[0] for r in s1.execute(q)]; w2 = [r[0] for r in s2.execute(q)]\nprint(w1, w2)        # → [2, 3] [4, 5]  (S1은 자기가 잠근 2를 다시 가져가고, S2는 잠긴 행을 건너뜀)\nassert not set(w1) & set(w2)\ns1.commit(); s2.commit()\n~~~\n\n## 6. 실무 연결·최신 동향\n- 대기 진단: pg_stat_activity의 wait_event_type = Lock과 pg_blocking_pids(pid)로 차단 체인을 찾는다. log_lock_waits = on이면 deadlock_timeout보다 오래 기다린 대기를 로그에 남긴다.\n- **DDL 잠금 큐 함정**: ALTER TABLE의 ACCESS EXCLUSIVE 요청이 긴 SELECT 뒤에서 기다리면, 그 뒤에 오는 평범한 SELECT까지 큐에 막혀 서비스가 멈춘 것처럼 보인다. 마이그레이션 앞에 SET lock_timeout = '3s' 같은 짧은 제한과 재시도를 둔다.\n- 작업 큐: FOR UPDATE SKIP LOCKED가 별도 메시지 브로커 없이 다중 워커 분배를 해 준다. 배치·크론 잡 중복 실행 방지는 pg_try_advisory_lock(키) — 세션 수준 권고 잠금은 롤백해도 풀리지 않으니 트랜잭션 수준(pg_try_advisory_xact_lock)이 더 안전하다.\n- 쿠버네티스에서 같은 잡이 여러 파드로 뜨는 경우에도 권고 잠금은 DB 하나로 리더 선출을 흉내 내는 가장 싼 방법이다.\n\n> 기술사 포인트: \"2PL → 직렬 가능성(잠금 지점) → 엄격 2PL(회복 가능성) → 다중 단위 잠금(의도 잠금 호환표) → 팬텀(넥스트키·술어 잠금)\" 순서로 쓰고, 2PL의 대가인 교착 상태와 MVCC와의 비교로 결론을 낸다. 호환표 5×5는 외워서 그릴 수 있어야 한다.",
 "sum": "잠금 기반 동시성 제어는 비호환 요청을 대기시켜 충돌 순서를 강제하고, 2단계 잠금은 잠금 지점 순서로 충돌 직렬 가능성을 보장한다. 실무 표준인 엄격 2PL은 X 잠금을 커밋까지 쥐어 연쇄 복귀를 막고, 다중 단위 잠금은 의도 잠금(IS·IX·SIX)으로 계층 충돌 검사를 싸게 만든다. 팬텀은 술어·인덱스 범위(넥스트키) 잠금이나 PostgreSQL SSI의 술어 잠금 감지로 다룬다.",
 "essay": {
  "q": "잠금 기반 동시성 제어에 대하여 가. 2단계 잠금(2PL)의 동작과 직렬 가능성 보장 원리 나. 기본·엄격·강엄격 2PL 비교 다. 다중 단위 잠금(의도 잠금 호환표)과 잠금 상승 라. 팬텀 현상과 넥스트키 잠금을 설명하시오.",
  "intro": "동시 실행의 정확성 기준은 직렬 가능성이며, 잠금 기반 기법은 충돌 연산을 대기시켜 이를 강제하는 가장 보편적인 비관적 방식이다.",
  "body": [
   "2PL: 확장·축소 단계, 잠금 지점 순서 = 직렬화 순서, 선행 그래프 사이클 불가 증명 개요, 교착 상태는 미해결",
   "변형 비교표: 해제 시점·연쇄 복귀·회복 가능성, 엄격 2PL이 상용 표준인 이유, 시간 순서표로 위반 사례 추적",
   "다중 단위 잠금: 계층, IS·IX·S·SIX·X 호환표, 획득·해제 규칙, 잠금 상승(SQL Server 5,000개 기준 vs Oracle·PostgreSQL 미상승)",
   "팬텀: 행 잠금의 한계, 술어 잠금, InnoDB 넥스트키·간격 잠금(REPEATABLE READ), PostgreSQL SIReadLock 감지, SKIP LOCKED·권고 잠금 실무"
  ],
  "concl": "잠금은 단순하고 확실하지만 대기·교착이 비용이므로, 읽기 위주 부하는 MVCC로 읽기 잠금을 없애고 쓰기 충돌에만 잠금을 쓰는 혼합 방식이 현대 DBMS의 정답이라고 본다.",
  "kw": [
   "2단계 잠금",
   "잠금 지점",
   "엄격 2PL",
   "연쇄 복귀",
   "의도 잠금",
   "SIX",
   "잠금 상승",
   "넥스트키 잠금",
   "팬텀"
  ]
 },
 "rel": [
  "tx-deadlock",
  "tx-schedule",
  "tx-mvcc"
 ]
},
{
 "id": "tx-deadlock",
 "s": "tx",
 "area": "동시성 제어",
 "title": "교착 상태와 기아",
 "kw": [
  "교착 상태 4조건",
  "대기 그래프",
  "희생자 선택",
  "wait-die",
  "wound-wait",
  "deadlock_timeout",
  "기아·노화",
  "분산 교착 상태"
 ],
 "cues": [
  [
   "교착 상태의 4가지 필요조건과 DB에서 각각을 깨는 방법은?",
   "① 상호 배제: X 잠금은 본질적으로 배타라 깰 수 없음 ② 점유와 대기: 보수적 2PL(시작 시 필요한 잠금을 모두 획득) ③ 비선점: wound-wait처럼 보유자를 롤백시켜 빼앗음 ④ 환형 대기: 자원(행·표)에 전역 순서를 정해 그 순서로만 잠금. 네 조건이 모두 성립해야 교착이므로 하나만 깨도 예방된다."
  ],
  [
   "대기 그래프(wait-for graph) 기반 탐지와 PostgreSQL의 탐지 시점은?",
   "정점은 트랜잭션, 간선 Ti→Tj는 \"Ti가 Tj의 잠금을 기다림\"이며 사이클이 곧 교착이다. 탐지는 DFS로 O(V+E). PostgreSQL은 매 대기마다 검사하지 않고, 잠금을 deadlock_timeout(기본 1초)만큼 기다린 백엔드만 검사한다. 대부분의 대기는 곧 풀린다는 낙관적 가정으로 검사 비용을 줄이는 것이다. 사이클이면 하나를 40P01(deadlock detected)로 철회하는데, 어느 쪽인지는 예측할 수 없다고 공식 문서가 밝힌다."
  ],
  [
   "wait-die와 wound-wait 기법을 비교하면?",
   "둘 다 트랜잭션 시작 타임스탬프(작을수록 오래됨)로 예방한다. wait-die(비선점): 오래된 쪽은 기다리고 젊은 쪽은 스스로 죽는다. wound-wait(선점): 오래된 쪽은 보유자(젊은 쪽)를 롤백시키고 젊은 쪽은 기다린다. 대기 간선이 타임스탬프 한 방향으로만 생겨 사이클이 불가능하다. 재시작 시 원래 타임스탬프를 유지하므로 결국 가장 오래된 트랜잭션이 되어 기아도 없다. 롤백 횟수는 보통 wound-wait가 적다."
  ],
  [
   "희생자 선택 기준과 기아(starvation) 방지 방법은?",
   "롤백 비용이 작은 트랜잭션을 고른다: 지금까지 한 작업량(로그 양·갱신 행 수), 보유 잠금 수, 남은 작업, 연쇄 롤백 범위. InnoDB는 삽입·갱신·삭제한 행 수가 적은 작은 트랜잭션을 고른다. 같은 트랜잭션이 계속 희생되면 기아가 생기므로 롤백 횟수를 비용에 더하는 노화(aging)나 원래 타임스탬프 유지로 막는다. 잠금 대기 큐에서 S 요청이 계속 끼어들어 X가 영원히 못 얻는 것도 기아이며, FIFO 대기 큐로 막는다."
  ],
  [
   "타임아웃 기반 처리와 탐지 기반 처리는 언제 각각 유리한가?",
   "타임아웃은 일정 시간 넘게 기다리면 교착으로 간주해 철회한다. 구현이 단순하고 분산 환경에서도 쓰기 쉽지만, 단순히 오래 기다리는 정상 트랜잭션도 끊고(오탐) 진짜 교착은 늦게 푼다. 탐지는 정확하지만 그래프 유지·검사 비용이 든다. InnoDB 공식 문서도 동시성이 매우 높으면 innodb_deadlock_detect를 끄고 innodb_lock_wait_timeout에 맡기는 편이 효율적일 수 있다고 안내한다. PostgreSQL은 탐지 + 문장 단위 lock_timeout을 함께 쓴다."
  ],
  [
   "애플리케이션에서 교착 상태를 줄이고 대응하는 방법은?",
   "① 잠금 순서 고정: 여러 행은 SELECT … ORDER BY id FOR UPDATE로 같은 순서로 잠금 ② 트랜잭션을 짧게, 사용자 입력 대기 중에 잠금 보유 금지 ③ 처음부터 필요한 가장 강한 모드로 잠금(S→X 승격 교착 방지) ④ 인덱스로 스캔·잠금 범위 축소(InnoDB는 스캔한 인덱스 레코드를 잠금) ⑤ 40P01·40001은 지수 백오프로 트랜잭션 전체 재시도(멱등성 확보)."
  ]
 ],
 "notes": "## 1. 정의와 4조건\n- 교착 상태(deadlock): 둘 이상의 트랜잭션이 서로가 가진 잠금을 기다리며 영원히 진행하지 못하는 상태. 2PL은 직렬 가능성을 주지만 교착은 막지 못한다.\n\n| 조건 | 의미 | 깨는 방법(DB) |\n|---|---|---|\n| 상호 배제 | 자원을 한 번에 하나만 | X 잠금은 불가피 → 깰 수 없음 |\n| 점유와 대기 | 잡은 채 더 요청 | 보수적 2PL(미리 전부 획득) |\n| 비선점 | 빼앗을 수 없음 | wound-wait, 희생자 롤백 |\n| 환형 대기 | 대기의 사이클 | 잠금 순서 고정(자원 순위) |\n\n## 2. 처리 전략 비교\n\n| 전략 | 방법 | 장점 | 단점 |\n|---|---|---|---|\n| 예방 | wait-die·wound-wait·순서 고정 | 교착이 생기지 않음 | 불필요한 롤백, 사전 지식 필요 |\n| 회피 | 안전 상태 검사(은행원) | 이론적 최적 | 최대 요구량을 알아야 해 DBMS엔 비현실적 |\n| 탐지·복구 | 대기 그래프 사이클 → 희생자 | 정확, 충돌 적을 때 저비용 | 그래프 유지·검사 비용 |\n| 타임아웃 | 오래 기다리면 철회 | 단순, 분산에 유리 | 오탐·늦은 해소 |\n\n## 3. 탐지 — 대기 그래프와 희생자 선택\n- 상용 DBMS 대부분이 탐지·복구를 쓴다. 충돌이 드물면 사후 처리가 가장 싸기 때문.\n\n~~~python\n# 대기 그래프(wait-for graph) 사이클 탐지와 희생자 선택\ndef find_cycle(g):\n    color, stack = {v: 0 for v in g}, []           # 0 미방문, 1 스택 위, 2 완료\n    def dfs(u):\n        color[u] = 1; stack.append(u)\n        for v in g[u]:\n            if color[v] == 1:\n                return stack[stack.index(v):]      # 역방향 간선 → 사이클\n            if color[v] == 0 and (c := dfs(v)):\n                return c\n        color[u] = 2; stack.pop()\n    for v in sorted(g):\n        if color[v] == 0 and (c := dfs(v)):\n            return c\n\ng = {'T1': ['T2'], 'T2': ['T3'], 'T3': ['T1', 'T4'], 'T4': [], 'T5': ['T3']}   # Ti → Tj: Ti가 Tj를 기다림\ncost = {'T1': (10, 120), 'T2': (14, 5), 'T3': (12, 40), 'T4': (11, 0), 'T5': (15, 1)}  # (시작 TS, 작업량)\ncyc = find_cycle(g)\nprint(' → '.join(cyc + cyc[:1]))                   # → T1 → T2 → T3 → T1  (T4·T5는 사이클 밖)\nvictim = min(cyc, key=lambda t: (cost[t][1], -cost[t][0]))   # 롤백 비용 최소, 동률이면 가장 젊은 것\nprint('희생자:', victim)                            # → 희생자: T2\ng = {u: [v for v in vs if v != victim] for u, vs in g.items() if u != victim}\nprint(find_cycle(g))                               # → None\n~~~\n\n- 기아: 같은 트랜잭션이 반복 희생되거나, S 요청이 줄줄이 끼어들어 X 요청이 영원히 대기. 롤백 횟수를 비용에 더하는 노화(aging), 원래 타임스탬프 유지, FIFO 대기 큐로 막는다.\n\n## 4. 예방 — 타임스탬프 기법\n~~~python\n# wait-die(비선점) vs wound-wait(선점): TS가 작을수록 오래된 트랜잭션\nimport itertools, random\n\ndef waits(scheme, req, holder, ts):\n    older = ts[req] < ts[holder]\n    return older if scheme == 'wait-die' else not older\n\ndef decide(scheme, req, holder, ts):\n    if waits(scheme, req, holder, ts):\n        return f'{req} 대기'\n    return f'{req} 소멸(die)' if scheme == 'wait-die' else f'{holder} 부상(wound→롤백)'\n\nts = {'Told': 5, 'Tyoung': 9}\nfor s in ('wait-die', 'wound-wait'):\n    print(f\"{s}: 오래된 쪽 요청 → {decide(s, 'Told', 'Tyoung', ts)} / 젊은 쪽 요청 → {decide(s, 'Tyoung', 'Told', ts)}\")\n# → wait-die: 오래된 쪽 요청 → Told 대기 / 젊은 쪽 요청 → Tyoung 소멸(die)\n# → wound-wait: 오래된 쪽 요청 → Tyoung 부상(wound→롤백) / 젊은 쪽 요청 → Tyoung 대기\n\nrandom.seed(7)                                     # 대기 간선은 TS 한 방향 → 사이클 불가 확인\nfor s in ('wait-die', 'wound-wait'):\n    for _ in range(1000):\n        t = random.sample(range(100), 5)\n        assert all((t[i] < t[j]) == (s == 'wait-die')\n                   for i, j in itertools.permutations(range(5), 2) if waits(s, i, j, t))\nprint('OK')                                        # → OK\n~~~\n\n## 5. PostgreSQL에서 실제 교착 재현\n- PostgreSQL은 잠금을 deadlock_timeout(기본 1s)만큼 기다린 뒤에야 대기 그래프를 검사한다. 아래는 세션 안에서만 200ms로 낮춰 재현한다(접속 정보는 환경 변수 PGHOST 등).\n\n~~~python\n# PostgreSQL 교착 상태 재현: 두 세션이 반대 순서로 같은 두 행을 갱신 (접속 정보는 환경 변수)\nimport threading\nimport psycopg\nfrom psycopg import errors\n\nwith psycopg.connect(autocommit=True) as c:\n    c.execute('CREATE TABLE acct (id int PRIMARY KEY, bal int)')\n    c.execute('INSERT INTO acct VALUES (1, 100), (2, 100)')\n\ndef transfer(name, first, second, bar, out):\n    with psycopg.connect() as conn:\n        conn.execute(\"SET deadlock_timeout = '200ms'\")     # 이만큼 기다린 뒤 대기 그래프 검사\n        conn.execute(\"SET lock_timeout = '10s'\")           # 안전장치\n        try:\n            conn.execute('UPDATE acct SET bal = bal - 10 WHERE id = %s', (first,))\n            if bar: bar.wait(timeout=5)                    # 둘 다 첫 행을 잡은 뒤 진행\n            conn.execute('UPDATE acct SET bal = bal + 10 WHERE id = %s', (second,))\n            conn.commit(); out[name] = 'commit'\n        except errors.DeadlockDetected as e:\n            conn.rollback(); out[name] = e.sqlstate        # 희생자: 트랜잭션 전체 롤백\n            out['why'] = e.diag.message_detail.split(';')[0]\n\ndef run(a, b, sync):\n    out, bar = {}, threading.Barrier(2) if sync else None\n    ts = [threading.Thread(target=transfer, args=(n, *o, bar, out)) for n, o in (('A', a), ('B', b))]\n    for t in ts: t.start()\n    for t in ts: t.join()\n    return out\n\nr = run((1, 2), (2, 1), sync=True)                 # A: 1→2, B: 2→1\nprint(sorted([r['A'], r['B']]))                    # → ['40P01', 'commit']  정확히 한쪽만 희생\nprint(r['why'].split(' waits for ')[1])            # → ShareLock on transaction NNNN (xid는 매번 다름)\nassert sorted([r['A'], r['B']]) == ['40P01', 'commit']\n\nr = run((1, 2), (1, 2), sync=False)                # 해결: 둘 다 id 오름차순으로 잠금\nprint(r['A'], r['B'])                              # → commit commit  (한쪽이 잠깐 기다릴 뿐)\nassert r['A'] == r['B'] == 'commit'\nwith psycopg.connect() as c:\n    print(c.execute('SELECT sum(bal) FROM acct').fetchone()[0])   # → 200  (총액 보존)\n~~~\n\n- 서버 로그에는 \"deadlock detected\"와 함께 \"Process A waits for ShareLock on transaction X; blocked by process B\"가 양쪽 모두 남는다. 행 잠금 대기가 transactionid 대기로 보이는 이유는 행 잠금이 튜플의 xmax에 기록되고, 대기자는 그 트랜잭션의 종료를 기다리기 때문이다.\n\n## 6. 제품 비교(공식 문서 기준)\n\n| 항목 | PostgreSQL | MySQL InnoDB | Oracle |\n|---|---|---|---|\n| 탐지 시점 | deadlock_timeout 경과 후 | 기본 즉시(innodb_deadlock_detect) | 자동 탐지 |\n| 희생 범위 | 트랜잭션 하나(어느 쪽인지 예측 불가) | 작은 트랜잭션(변경 행 수 기준) | 탐지한 쪽의 문장 하나만 롤백 |\n| 보조 수단 | lock_timeout | innodb_lock_wait_timeout | — |\n\n- InnoDB는 대기 목록이 트랜잭션 200개를 넘거나 검사할 잠금이 100만 개를 넘으면 교착으로 간주하고 검사하던 트랜잭션을 롤백한다. Oracle은 문장만 롤백하므로 애플리케이션이 트랜잭션 전체를 명시적으로 롤백할지 결정해야 한다.\n\n## 7. 분산 교착 상태와 실무\n- 사이트마다 지역 대기 그래프에는 사이클이 없는데 합치면 사이클이 있는 경우. 중앙 탐지기(전역 그래프 수집), 경로 밀기(path pushing) 같은 분산 탐지, 또는 타임아웃을 쓴다. 메시지 지연으로 이미 풀린 사이클을 보고하는 **유령 교착(phantom deadlock)** 이 생길 수 있다.\n- 운영: log_lock_waits = on, 교착 로그의 두 문장을 보고 잠금 순서를 맞춘다. ORM 일괄 갱신은 키 정렬 후 실행, 재시도 미들웨어는 40P01·40001에만 지수 백오프로 적용한다.\n\n> 기술사 포인트: 4조건 표 → 예방·회피·탐지·타임아웃 비교표 → wait-die·wound-wait 판정표 → 희생자 기준과 기아 대책 순서로 쓰고, PostgreSQL deadlock_timeout처럼 \"탐지를 늦게 하는 이유(대부분의 대기는 곧 풀림)\"를 짚으면 실무 감각을 보여 줄 수 있다.",
 "sum": "교착 상태는 상호 배제·점유와 대기·비선점·환형 대기 네 조건이 모두 성립할 때 생기며, 2PL만으로는 막을 수 없다. 처리는 예방(wait-die·wound-wait·잠금 순서), 회피, 대기 그래프 탐지와 희생자 롤백, 타임아웃으로 나뉘고 상용 DBMS는 주로 탐지를 쓴다. 기아는 원래 타임스탬프 유지와 노화로 막고, 애플리케이션은 잠금 순서 고정과 40P01 재시도로 대응한다.",
 "essay": {
  "q": "데이터베이스 교착 상태(Deadlock)에 대하여 가. 발생 조건 나. 예방 기법(wait-die, wound-wait) 비교 다. 대기 그래프 기반 탐지와 희생자 선택 및 기아 대책 라. PostgreSQL·InnoDB의 교착 처리와 애플리케이션 대응 방안을 설명하시오.",
  "intro": "잠금 기반 동시성 제어에서 교착 상태는 피할 수 없는 부작용이며, 예방·회피·탐지 중 무엇을 고를지는 충돌 빈도와 롤백 비용의 맞바꿈이다.",
  "body": [
   "발생 4조건 표와 조건별 해소 방법(보수적 2PL, 선점, 자원 순서)",
   "wait-die(비선점) vs wound-wait(선점): 타임스탬프 판정표, 한 방향 대기로 사이클 불가, 원래 TS 유지로 기아 방지",
   "탐지: 대기 그래프 사이클(DFS), 탐지 주기(PostgreSQL deadlock_timeout), 희생자 기준(작업량·잠금 수·롤백 횟수), 노화",
   "제품·실무: PostgreSQL 40P01, InnoDB 작은 트랜잭션 희생·innodb_deadlock_detect, Oracle 문장 롤백, 잠금 순서 고정·재시도·분산 교착"
  ],
  "concl": "충돌이 드문 OLTP에서는 늦은 탐지 + 재시도가 가장 경제적이며, 근본 대책은 애플리케이션 전반의 잠금 순서 규약과 짧은 트랜잭션이라고 본다.",
  "kw": [
   "상호 배제",
   "환형 대기",
   "대기 그래프",
   "wait-die",
   "wound-wait",
   "희생자",
   "기아",
   "deadlock_timeout",
   "잠금 순서"
  ]
 },
 "rel": [
  "tx-locking",
  "tx-timestamp-occ",
  "ad-distributed-tx"
 ]
},
{
 "id": "tx-timestamp-occ",
 "s": "tx",
 "area": "동시성 제어",
 "title": "타임스탬프 순서와 낙관적 동시성 제어",
 "kw": [
  "타임스탬프 순서(TO)",
  "read_TS·write_TS",
  "토마스 쓰기 규칙",
  "엄격 TO",
  "낙관적 동시성 제어(OCC)",
  "검증 단계",
  "버전 컬럼",
  "조건부 UPDATE"
 ],
 "cues": [
  [
   "기본 타임스탬프 순서(TO) 규칙은?",
   "각 항목 X에 read_TS(X)·write_TS(X)를 둔다. 읽기: TS(T) < write_TS(X)이면 더 젊은 트랜잭션이 이미 쓴 값이라 T를 철회, 아니면 read_TS를 max로 갱신. 쓰기: TS(T) < read_TS(X) 또는 TS(T) < write_TS(X)이면 철회, 아니면 write_TS(X) = TS(T). 직렬화 순서가 시작 타임스탬프 순서로 고정되고, 대기가 없어 교착이 없다. 철회된 트랜잭션은 새 타임스탬프로 재시작한다."
  ],
  [
   "토마스 쓰기 규칙(Thomas write rule)은 무엇이고 왜 안전한가?",
   "TS(T) < write_TS(X)이지만 read_TS 검사는 통과한 쓰기를 철회하지 않고 무시한다. 타임스탬프 순서상 T 뒤의 더 젊은 트랜잭션이 X를 덮어썼고, read_TS 검사를 통과했으니 T의 값을 읽어야 할 트랜잭션도 없다. 그래서 직렬 순서에서 어차피 사라질 낡은 쓰기다. 충돌 직렬 가능하지 않은 일부 뷰 직렬 가능 스케줄까지 허용해 철회를 줄인다."
  ],
  [
   "기본 TO의 회복 가능성 문제와 엄격 TO는?",
   "기본 TO는 커밋 안 된 값을 읽게 허용하므로 쓴 쪽이 철회되면 연쇄 복귀가 생기고 회복 불가 스케줄도 나온다. 엄격 TO는 write_TS(X)를 기록한 트랜잭션이 커밋·철회할 때까지 X에 대한 읽기·쓰기를 지연한다. 기다리는 쪽은 항상 더 젊은 트랜잭션(TS가 큼)이라 대기 간선이 한 방향이므로 교착이 생기지 않는다."
  ],
  [
   "낙관적 동시성 제어(OCC)의 3단계와 검증 조건은?",
   "① 읽기: 개인 작업 공간에 읽고 쓰며 읽기 집합 RS·쓰기 집합 WS를 기록 ② 검증: 먼저 검증된 Ti 각각에 대해 (a) Ti가 Tj 시작 전에 끝남, (b) Ti가 Tj 검증 전에 쓰기를 끝냈고 WS(Ti) ∩ RS(Tj) = ∅, (c) Ti가 Tj보다 먼저 읽기 단계를 마쳤고 WS(Ti) ∩ (RS(Tj) ∪ WS(Tj)) = ∅ 중 하나를 만족해야 함(Kung·Robinson 1981) ③ 쓰기: 통과하면 반영, 실패하면 재시작. 검증 순서가 직렬화 순서다."
  ],
  [
   "잠금·TO·OCC를 충돌률과 부하에 따라 어떻게 고르는가?",
   "충돌이 드물고 읽기 위주이면 OCC가 유리하다(잠금 비용·대기 없음, 실패해도 드묾). 충돌이 잦으면 잠금이 유리하다(재시작으로 버리는 작업보다 잠깐 기다리는 편이 쌈). TO는 교착이 없지만 읽을 때마다 read_TS를 갱신하는 쓰기 비용과 잦은 철회가 단점이다. 긴 트랜잭션은 OCC·TO에서 반복 철회로 기아에 빠지기 쉽다."
  ],
  [
   "애플리케이션 수준 낙관적 잠금은 어떻게 구현하는가?",
   "행에 version 컬럼을 두고 읽은 버전을 조건에 넣어 UPDATE … SET version = version + 1 WHERE id = ? AND version = ?를 실행한다. 영향 행이 0이면 그사이 누가 바꾼 것이므로 다시 읽고 재시도하거나 사용자에게 충돌을 알린다. HTTP에서는 ETag와 If-Match로 같은 일을 하고 실패 시 412 Precondition Failed를 돌려준다. JPA @Version도 같은 방식이다. 사용자 생각 시간이 긴 웹 요청에 DB 잠금을 쥐는 문제를 없애 준다."
  ]
 ],
 "notes": "## 1. 개념 — 순서를 먼저 정할 것인가, 끝에서 검사할 것인가\n- 잠금: 충돌하면 **기다린다**(비관적). 타임스탬프 순서(TO): 시작 시각으로 직렬화 순서를 **미리 정하고**, 그 순서를 어기는 연산이 오면 **철회**한다. 낙관적 동시성 제어(OCC): 일단 자유롭게 실행하고 **커밋 직전에 검증**한다.\n- TO와 OCC는 대기가 없어 교착이 없지만, 대가로 철회·재시작이 생긴다.\n\n## 2. 기본 TO 규칙과 토마스 쓰기 규칙\n\n| 연산 | 철회 조건 | 통과 시 갱신 | TWR |\n|---|---|---|---|\n| read(X) | TS(T) < write_TS(X) (늦은 읽기) | read_TS = max(read_TS, TS(T)) | 같음 |\n| write(X) | TS(T) < read_TS(X) | write_TS = TS(T) | 같음 |\n| write(X) | TS(T) < write_TS(X) (늦은 쓰기) | — | 철회 대신 **무시** |\n\n~~~python\n# 기본 타임스탬프 순서(TO)와 토마스 쓰기 규칙(TWR)\ndef run(schedule, ts, thomas=False):\n    rts, wts, out = {}, {}, []\n    for t, op, x in schedule:\n        if op == 'R':\n            if ts[t] < wts.get(x, 0):                   # 더 젊은 쓰기가 이미 있음 → 늦은 읽기\n                out.append(f'{t}:R({x}) 철회'); continue\n            rts[x] = max(rts.get(x, 0), ts[t]); out.append(f'{t}:R({x})')\n        else:\n            if ts[t] < rts.get(x, 0):                   # 더 젊은 읽기가 이미 있음 → 철회\n                out.append(f'{t}:W({x}) 철회'); continue\n            if ts[t] < wts.get(x, 0):                   # 더 젊은 쓰기가 이미 있음\n                out.append(f'{t}:W({x}) ' + ('무시' if thomas else '철회')); continue\n            wts[x] = ts[t]; out.append(f'{t}:W({x})')\n    return ' '.join(out)\n\nts = {'T1': 1, 'T2': 2, 'T3': 3}                        # 시작 순서 = 직렬화 순서\ncases = {'W-W': [('T1', 'R', 'A'), ('T2', 'W', 'A'), ('T1', 'W', 'A')],\n         'R-W': [('T2', 'R', 'B'), ('T1', 'W', 'B')],\n         'W-R': [('T3', 'W', 'C'), ('T2', 'R', 'C')]}\nfor k, s in cases.items():\n    print(f'{k} | 기본: {run(s, ts)} | TWR: {run(s, ts, True)}')\n# → W-W | 기본: T1:R(A) T2:W(A) T1:W(A) 철회 | TWR: T1:R(A) T2:W(A) T1:W(A) 무시\n# → R-W | 기본: T2:R(B) T1:W(B) 철회 | TWR: T2:R(B) T1:W(B) 철회\n# → W-R | 기본: T3:W(C) T2:R(C) 철회 | TWR: T3:W(C) T2:R(C) 철회\n~~~\n\n- TWR이 완화하는 것은 W-W 충돌뿐이다. R-W, W-R 충돌은 직렬 순서를 실제로 깨므로 여전히 철회한다.\n\n## 3. 엄격 TO와 다중 버전 TO\n- 기본 TO는 커밋 전 값을 읽게 허용해 연쇄 복귀·회복 불가가 생긴다. 엄격 TO는 쓴 트랜잭션이 끝날 때까지 접근을 지연한다(젊은 쪽만 기다리므로 교착 없음).\n- 다중 버전 TO(MVTO): 쓰기마다 새 버전을 만들고, 읽기는 TS(T) 이하 중 가장 최근 버전을 읽어 **읽기는 절대 철회되지 않는다**. 이 생각이 MVCC로 이어진다.\n\n## 4. 낙관적 동시성 제어(OCC)\n- 읽기 단계(개인 작업 공간, RS·WS 기록) → 검증 단계 → 쓰기 단계. 검증 순서 = 직렬화 순서.\n- 후방(backward) 검증은 이미 커밋한 트랜잭션과, 전방(forward) 검증은 아직 실행 중인 트랜잭션과 비교한다.\n\n~~~python\n# OCC 후방 검증(Kung·Robinson 1981): 먼저 커밋한 Ti마다 셋 중 하나를 만족해야 Tj 통과\n#  ① Ti 종료 < Tj 시작  ② Ti 종료 < Tj 검증 이고 WS(Ti) ∩ RS(Tj) = ∅\n#  ③ Ti 검증 < Tj 검증 이고 WS(Ti) ∩ (RS(Tj) ∪ WS(Tj)) = ∅  (쓰기 단계 겹침 허용, 단순화)\nfrom collections import namedtuple\nTx = namedtuple('Tx', 'name start val fin rs ws')\n\ndef validate(tj, done):\n    for ti in done:\n        if ti.fin < tj.start: continue\n        if ti.fin < tj.val and not ti.ws & tj.rs: continue\n        if ti.val < tj.val and not ti.ws & (tj.rs | tj.ws): continue\n        return f'실패(vs {ti.name}, 충돌 {sorted(ti.ws & (tj.rs | tj.ws))}) → 재시작'\n    done.append(tj); return '통과'\n\ndone = []\nfor t in [Tx('T1', 1, 4, 5, {'x', 'y'}, {'x'}),\n          Tx('T2', 2, 6, 7, {'y'}, {'y'}),          # T1이 쓴 x를 안 읽음\n          Tx('T3', 3, 8, 9, {'x', 'z'}, {'z'}),     # T1 진행 중(시작 3 < T1 종료 5)에 x를 읽음\n          Tx('T4', 6, 10, 11, {'x'}, {'x'})]:       # T1 종료 후 시작\n    print(t.name, validate(t, done))\n# → T1 통과\n# → T2 통과\n# → T3 실패(vs T1, 충돌 ['x']) → 재시작\n# → T4 통과\n~~~\n\n## 5. 잠금 vs TO vs OCC\n\n| 기준 | 2PL(잠금) | TO | OCC |\n|---|---|---|---|\n| 충돌 처리 | 대기 | 즉시 철회 | 커밋 시 검증 실패 → 재시작 |\n| 직렬화 순서 | 잠금 지점 | 시작 타임스탬프 | 검증 순서 |\n| 교착 상태 | 있음 | 없음 | 없음 |\n| 오버헤드 | 잠금 관리자 | 모든 읽기에 read_TS 쓰기 | RS·WS 기록과 검증 |\n| 적합한 부하 | 충돌 많음, 짧은 트랜잭션 | 충돌 적음 | 충돌 적음, 읽기 위주 |\n| 약점 | 대기·교착 | 잦은 철회, 긴 트랜잭션 기아 | 충돌 많으면 버리는 작업 급증 |\n\n## 6. 애플리케이션 수준 낙관적 잠금\n- 웹 요청 사이(사용자 생각 시간)에 DB 잠금을 쥘 수는 없다. 그래서 버전 컬럼으로 **비교 후 교체(compare-and-set)** 를 한다. 아래는 PostgreSQL 두 세션 재현(접속 정보는 환경 변수 PGHOST 등).\n\n~~~python\n# 애플리케이션 낙관적 잠금: 갱신 분실 재현 → 버전 컬럼 조건부 UPDATE로 차단\nimport threading, time\nimport psycopg\n\na, b = psycopg.connect(autocommit=True), psycopg.connect(autocommit=True)   # 웹 요청 두 개\na.execute('CREATE TABLE item (id int PRIMARY KEY, stock int, version int NOT NULL)')\na.execute('INSERT INTO item VALUES (1, 10, 1)')\n\nsa = a.execute('SELECT stock FROM item').fetchone()[0]      # A: 10 읽음\nsb = b.execute('SELECT stock FROM item').fetchone()[0]      # B: 10 읽음\na.execute('UPDATE item SET stock = %s', (sa - 3,))          # A: 7\nb.execute('UPDATE item SET stock = %s', (sb - 2,))          # B: 8 ← A의 차감 분실\nprint(a.execute('SELECT stock FROM item').fetchone()[0])    # → 8 (정답 5)\n\na.execute('UPDATE item SET stock = 10, version = 1')\nlog = []\ndef buy(conn, qty, think):\n    for attempt in (1, 2, 3):\n        stock, ver = conn.execute('SELECT stock, version FROM item').fetchone()\n        time.sleep(think)\n        n = conn.execute('UPDATE item SET stock = %s, version = version + 1 '\n                         'WHERE id = 1 AND version = %s', (stock - qty, ver)).rowcount\n        log.append((qty, attempt, n))\n        if n: return\nta = threading.Thread(target=buy, args=(a, 3, 0.3)); tb = threading.Thread(target=buy, args=(b, 2, 0))\nta.start(); time.sleep(0.1); tb.start(); ta.join(); tb.join()\nprint(log)   # → [(2, 1, 1), (3, 1, 0), (3, 2, 1)]  (수량, 시도, 반영 행) A는 1회 실패 후 재시도\nprint(a.execute('SELECT stock, version FROM item').fetchone())   # → (5, 3)\nassert a.execute('SELECT stock FROM item').fetchone()[0] == 5\n~~~\n\n- HTTP: GET 응답의 ETag를 PUT의 If-Match로 보내고 불일치하면 412 Precondition Failed. 조건 없는 갱신을 막으려면 428 Precondition Required를 쓴다.\n- PostgreSQL의 시스템 컬럼 xmin도 버전처럼 쓸 수 있지만, 덤프·복원이나 논리 복제본에서는 값이 달라지므로 명시적 version 컬럼이 안전하다.\n\n## 7. 실무 연결·최신 동향\n- PostgreSQL SERIALIZABLE(SSI)은 사실상 낙관적이다: 막지 않고 실행하다 위험한 의존 구조가 보이면 40001로 철회하므로 재시도 루프가 필수다.\n- READ COMMITTED에서 UPDATE … WHERE version = ?가 다른 세션의 커밋을 기다렸다가 조건을 **새 버전으로 다시 평가**하기 때문에 위 예시의 조건부 UPDATE가 원자적으로 동작한다.\n- 인메모리 OLTP 연구 엔진(Silo 등)과 SQL Server In-Memory OLTP(Hekaton)가 낙관적·다중 버전 방식을 택한 것은 잠금 관리자 자체가 병목이 되는 멀티코어 환경 때문이다.\n\n> 기술사 포인트: TO 규칙표(읽기·쓰기 철회 조건)와 토마스 쓰기 규칙의 근거, OCC 3단계와 검증 조건 ①②③, \"충돌률이 낮으면 낙관적, 높으면 비관적\"이라는 선택 기준을 표로 정리하고 버전 컬럼 조건부 UPDATE로 실무를 연결한다.",
 "sum": "타임스탬프 순서는 시작 시각으로 직렬화 순서를 미리 정하고 늦은 읽기·쓰기를 철회해 교착 없이 직렬 가능성을 보장하며, 토마스 쓰기 규칙은 낡은 쓰기를 무시해 철회를 줄인다. 낙관적 동시성 제어는 읽기·검증·쓰기 3단계로 커밋 직전에 읽기·쓰기 집합 교집합을 검사한다. 충돌이 적으면 낙관적, 많으면 잠금이 유리하고, 애플리케이션에서는 버전 컬럼 조건부 UPDATE와 ETag로 구현한다.",
 "essay": {
  "q": "비잠금 동시성 제어 기법에 대하여 가. 타임스탬프 순서(TO) 기법의 규칙과 토마스 쓰기 규칙 나. 낙관적 동시성 제어(OCC)의 단계와 검증 조건 다. 2PL·TO·OCC 비교와 선택 기준 라. 애플리케이션 수준 낙관적 잠금 구현 방안을 설명하시오.",
  "intro": "잠금은 충돌을 대기로 해결하지만 대기·교착이 비용이 되므로, 순서를 미리 정하거나(TO) 끝에서 검증하는(OCC) 비잠금 기법이 대안이 된다.",
  "body": [
   "TO: read_TS·write_TS, 읽기·쓰기 철회 조건 표, 토마스 쓰기 규칙(뷰 직렬 가능성), 엄격 TO와 회복 가능성, MVTO",
   "OCC: 읽기·검증·쓰기, 읽기·쓰기 집합, 후방·전방 검증, 검증 조건 3가지(Kung·Robinson)",
   "비교표: 충돌 처리·직렬화 순서·교착·오버헤드·적합 부하·기아, 충돌률에 따른 선택",
   "실무: 버전 컬럼 + 조건부 UPDATE(영향 행 0 → 재시도), ETag/If-Match·412, JPA @Version, PostgreSQL SSI 재시도"
  ],
  "concl": "충돌 확률과 재시작 비용을 측정해 고르는 것이 원칙이며, 웹 서비스처럼 사용자 생각 시간이 낀 갱신은 DB 잠금 대신 애플리케이션 낙관적 잠금이 표준이라고 본다.",
  "kw": [
   "타임스탬프 순서",
   "read_TS",
   "write_TS",
   "토마스 쓰기 규칙",
   "낙관적 동시성 제어",
   "검증 단계",
   "읽기 집합",
   "버전 컬럼",
   "ETag"
  ]
 },
 "rel": [
  "tx-locking",
  "tx-mvcc",
  "tx-schedule"
 ]
},
{
 "id": "tx-mvcc",
 "s": "tx",
 "area": "동시성 제어",
 "title": "다중 버전 동시성 제어(MVCC)와 직렬화 스냅샷 격리",
 "kw": [
  "다중 버전 동시성 제어(MVCC)",
  "xmin·xmax",
  "스냅샷",
  "VACUUM",
  "HOT 갱신",
  "XID 순환(wraparound)",
  "쓰기 치우침",
  "직렬화 스냅샷 격리(SSI)"
 ],
 "cues": [
  [
   "MVCC의 원리와 얻는 것·치르는 것은?",
   "갱신할 때 기존 행을 덮지 않고 새 버전을 만들며, 각 트랜잭션은 자기 스냅샷 시점에 맞는 버전을 읽는다. 그래서 읽기는 쓰기를, 쓰기는 읽기를 막지 않는다. 같은 행에 대한 쓰기-쓰기 충돌은 여전히 행 잠금으로 직렬화한다. 대가는 ① 옛 버전 저장 공간 ② 정리(VACUUM·purge) 비용 ③ 버전마다 가시성 판정 비용 ④ 스냅샷 격리 고유의 이상(쓰기 치우침)이다."
  ],
  [
   "PostgreSQL·InnoDB·Oracle의 버전 저장 방식 차이는?",
   "PostgreSQL은 새 버전을 힙에 새 튜플로 추가하고 옛 튜플은 제자리에 두어(xmin·xmax로 수명 표시) VACUUM이 회수한다. InnoDB는 행을 제자리 갱신하고 옛 내용은 롤백 세그먼트의 언두 로그에 남겨, 행의 DB_TRX_ID(6바이트)와 DB_ROLL_PTR(7바이트)로 옛 버전을 재구성하며 purge가 정리한다. Oracle도 언두 세그먼트로 SCN 시점의 블록을 재구성하고, 필요한 언두가 덮이면 ORA-01555(snapshot too old)가 난다."
  ],
  [
   "PostgreSQL 튜플의 가시성은 어떻게 판정하는가?",
   "스냅샷은 (xmin, xmax, 진행 중 xid 목록)이다. 튜플이 보이려면 ① t_xmin이 커밋됐고 스냅샷 기준으로 이미 끝난 트랜잭션이며(또는 자기 자신) ② t_xmax가 비었거나, 철회됐거나, 스냅샷 기준으로 아직 진행 중이어야 한다. READ COMMITTED는 문장마다, REPEATABLE READ 이상은 첫 문장에서 스냅샷을 잡는다. 커밋 여부는 pg_xact를 보며, 결과를 튜플 힌트 비트에 캐시해 반복 조회를 줄인다."
  ],
  [
   "VACUUM이 하는 일과 트랜잭션 ID 순환(wraparound) 방지 원리는?",
   "VACUUM은 ① 어떤 스냅샷에도 안 보이는 죽은 튜플을 회수해 FSM에 등록 ② 가시성 맵을 갱신해 인덱스 온리 스캔을 돕고 ③ 오래된 튜플을 동결(freeze)한다. XID는 32비트이고 모듈러 비교라 각 XID 기준 약 20억은 과거, 20억은 미래다. 동결하지 않은 아주 오래된 튜플은 미래로 보여 사라진다. 그래서 테이블 나이가 autovacuum_freeze_max_age(기본 2억)를 넘으면 autovacuum이 꺼져 있어도 강제 실행된다. 남은 XID가 4천만이면 경고, 3백만 미만이면 새 XID 할당을 거부한다."
  ],
  [
   "HOT(Heap-Only Tuple) 갱신의 조건과 효과는?",
   "조건은 ① 인덱스가 걸린 컬럼을 바꾸지 않고 ② 새 버전이 같은 페이지에 들어갈 공간이 있을 것. 새 버전을 같은 페이지에 두고 t_ctid로 체인을 이으며 인덱스 항목을 추가하지 않는다. 인덱스 팽창과 쓰기 증폭이 줄고, 페이지 가지치기(pruning)로 VACUUM 없이도 체인을 정리한다. fillfactor를 낮춰 여유 공간을 두면 HOT 비율이 오르며, pg_stat_user_tables.n_tup_hot_upd로 확인한다."
  ],
  [
   "스냅샷 격리의 쓰기 치우침과 SSI의 해결 원리는?",
   "스냅샷 격리(SI)는 서로 다른 행을 갱신하는 두 트랜잭션이 각자 낡은 스냅샷을 근거로 판단해 둘 다 커밋할 수 있다. 예: 당직 의사 2명이 동시에 빠지는 쓰기 치우침(write skew). Cahill·Röhm·Fekete(SIGMOD 2008)는 SI의 비직렬 실행에는 반드시 연속된 rw-반의존성 간선 두 개(위험 구조)가 있음을 이용했다. SIREAD 잠금으로 읽기를 추적하다 위험 구조가 보이면 한쪽을 철회한다. PostgreSQL 9.1부터 SERIALIZABLE이 SSI이며, 거짓 양성이 있어 40001 재시도가 필수다."
  ]
 ],
 "notes": "## 1. 원리 — 읽기와 쓰기를 서로 막지 않게\n- 갱신은 새 버전을 만들고, 읽기는 스냅샷에 맞는 버전을 고른다. 스냅샷은 \"그 순간 이미 커밋된 것만 보인다\"는 규칙이다.\n\n| 연산 쌍 | 2PL | MVCC(스냅샷) |\n|---|---|---|\n| 읽기–읽기 | 호환 | 호환 |\n| 읽기–쓰기 | 대기 | **대기 없음**(옛 버전 읽음) |\n| 쓰기–쓰기(같은 행) | 대기 | 대기(행 잠금) → RR 이상은 먼저 갱신한 쪽 승리 |\n\n## 2. 버전 저장 방식 비교(InnoDB·Oracle은 공식 문서 기준)\n\n| 항목 | PostgreSQL | MySQL InnoDB | Oracle |\n|---|---|---|---|\n| 새 버전 | 힙에 새 튜플 추가 | 제자리 갱신 | 제자리 갱신 |\n| 옛 버전 | 힙에 그대로(xmin·xmax) | 언두 로그(롤백 세그먼트) | 언두 세그먼트 |\n| 정리 | VACUUM·autovacuum | purge | 언두 보존 기간 경과 후 재사용 |\n| 약점 | 테이블·인덱스 팽창 | 긴 언두 체인, 언두 증가 | ORA-01555 snapshot too old |\n\n## 3. PostgreSQL 튜플 헤더 직접 보기 — xmin·xmax·ctid·HOT\n~~~sql\nCREATE EXTENSION pageinspect;\nCREATE TABLE t (id int PRIMARY KEY, v text) WITH (fillfactor = 70);  -- 페이지 여유 → HOT 가능\nINSERT INTO t VALUES (1, 'a');                  -- 각 문장 = 자동 커밋되는 별도 트랜잭션\nUPDATE t SET v = 'b' WHERE id = 1;              -- 인덱스 컬럼 불변 → HOT 갱신\nUPDATE t SET v = 'c' WHERE id = 1;\nBEGIN; DELETE FROM t WHERE id = 1; ROLLBACK;    -- 철회된 삭제: xmax만 찍히고 행은 살아 있음\n\nSELECT ctid, pg_xact_status(xmin::text::xid8) AS xmin_st,\n       pg_xact_status(xmax::text::xid8) AS xmax_st, v FROM t;\n-- → (0,3) | committed | aborted | c     ← 보이는 버전은 하나(xmax 트랜잭션이 철회됨)\n\nSELECT lp, t_xmax = lead(t_xmin) OVER (ORDER BY lp) AS xmax_is_next_xmin, t_ctid,\n       (t_infomask2 & 16384) > 0 AS hot_updated, (t_infomask2 & 32768) > 0 AS heap_only\nFROM heap_page_items(get_raw_page('t', 0)) ORDER BY lp;\n-- → 1 | t      | (0,2) | t | f   ← 'a' (인덱스가 가리키는 체인 머리)\n-- → 2 | t      | (0,3) | t | t   ← 'b'\n-- → 3 | (NULL) | (0,3) | f | t   ← 'c' 현재 버전(t_ctid = 자기 자신)\nSELECT ctid FROM bt_page_items('t_pkey', 1);    -- → (0,1)  인덱스 항목 1개: 갱신해도 인덱스 불변\n\nVACUUM t;                                       -- 죽은 버전 정리, lp 1은 lp 3으로 리다이렉트\nSELECT lp, lp_flags FROM heap_page_items(get_raw_page('t', 0)) ORDER BY lp;\n-- → 1 | 2 (LP_REDIRECT) / 2 | 0 (LP_UNUSED, 재사용) / 3 | 1 (LP_NORMAL)\n~~~\n\n## 4. 두 세션 가시성과 \"긴 트랜잭션 = 팽창\"\n- 접속 정보는 환경 변수(PGHOST 등). 같은 행에 쓰기 세션 w, 읽기 세션 r.\n\n~~~python\n# MVCC 두 세션: 읽기는 쓰기를 막지 않음 · 스냅샷 가시성 · 스냅샷이 VACUUM을 막음\nimport psycopg\nfrom psycopg import errors\n\nadm = psycopg.connect(autocommit=True)\nadm.execute('CREATE EXTENSION pgstattuple')\nadm.execute('CREATE TABLE acct (id int PRIMARY KEY, bal int)')\nadm.execute('INSERT INTO acct VALUES (1, 100)')\nw, r = psycopg.connect(), psycopg.connect()          # 쓰기 세션, 읽기 세션\n\nwx = w.execute('UPDATE acct SET bal = 150 RETURNING pg_current_xact_id()::text').fetchone()[0]\nbal, xmax = r.execute('SELECT bal, xmax::text FROM acct').fetchone()   # 잠금 대기 없음\nprint(bal, xmax == wx)           # → 100 True   (옛 버전, 그 xmax = 진행 중인 쓰기 xid)\nprint(r.execute('SELECT pg_visible_in_snapshot(%s::xid8, pg_current_snapshot())', (wx,)).fetchone())\n# → (False,)  쓰기 트랜잭션은 읽기 스냅샷에서 '진행 중' → 그 변경은 안 보임\nr.commit()\n\nr.execute('BEGIN ISOLATION LEVEL REPEATABLE READ')\nr.execute('SELECT 1')                                 # 첫 질의 시점에 스냅샷 고정\nw.commit()                                            # 쓰기 커밋\nprint(r.execute('SELECT bal FROM acct').fetchone())   # → (100,)  RR: 끝까지 같은 스냅샷\nadm.execute('VACUUM acct')\nprint(adm.execute(\"SELECT dead_tuple_count FROM pgstattuple('acct')\").fetchone())\n# → (1,)  옛 버전을 r이 볼 수 있으므로 제거 불가 = 긴 트랜잭션이 팽창을 부르는 원리\ntry:\n    r.execute('UPDATE acct SET bal = bal + 1')        # 스냅샷 이후 바뀐 행 갱신\nexcept errors.SerializationFailure as e:\n    print(e.sqlstate)            # → 40001  'could not serialize access due to concurrent update'\nr.rollback()\n\nadm.execute('VACUUM acct')\nprint(adm.execute(\"SELECT dead_tuple_count FROM pgstattuple('acct')\").fetchone())   # → (0,)\nbal, xmin = r.execute('SELECT bal, xmin::text FROM acct').fetchone()\nprint(bal, xmin == wx)           # → 150 True   (READ COMMITTED 새 문장 → 새 버전, xmin = 쓰기 xid)\nr.commit()\n~~~\n\n- 확대하면: 10,000행 테이블(예: 173페이지)을 스냅샷을 쥔 세션이 있는 동안 전량 갱신하면 죽은 튜플 10,000개가 남아 345페이지가 된다. 세션이 끝난 뒤 VACUUM은 공간을 재사용 가능하게 할 뿐 파일을 줄이지 않고, VACUUM FULL(ACCESS EXCLUSIVE 잠금)이나 pg_repack 같은 도구로만 줄어든다(이 환경 실측).\n\n## 5. VACUUM·동결·XID 순환\n- XID 32비트, 모듈러 비교 → 과거 20억/미래 20억. 동결은 \"모든 스냅샷에 보임\" 표시라 순환 문제를 없앤다.\n- autovacuum_freeze_max_age 기본 2억 → 강제 반순환 VACUUM, vacuum_failsafe_age 기본 16억 → 비용 지연을 무시하는 비상 모드, 남은 XID 3백만 미만 → 새 XID 할당 거부(PostgreSQL 16 문서).\n- 정리를 막는 4대 원인: ① 오래된 트랜잭션·idle in transaction ② 복제 슬롯의 xmin ③ 준비된(PREPARE) 2PC 트랜잭션 ④ hot_standby_feedback을 켠 복제본의 긴 질의.\n\n## 6. 스냅샷 격리의 이상과 SSI\n- SI가 막는 것: 더티 리드, 반복 불가 읽기, (읽기) 팬텀. 못 막는 것: **쓰기 치우침**, 읽기 전용 트랜잭션 이상.\n- SSI: rw-반의존성(T1이 읽은 것을 T2가 덮어씀)을 SIREAD 잠금으로 추적하고, 한 트랜잭션에 들어오고 나가는 rw 간선이 연속되는 위험 구조가 보이면 철회한다. 차단이 없어 SI 성능을 거의 유지한다.\n\n~~~python\n# 쓰기 치우침(write skew): RR(스냅샷 격리)은 허용, SERIALIZABLE(SSI)은 차단\nimport psycopg\nfrom psycopg import errors\n\ndef oncall(level):\n    with psycopg.connect(autocommit=True) as c:\n        c.execute('DROP TABLE IF EXISTS doctor')\n        c.execute(\"CREATE TABLE doctor AS SELECT * FROM (VALUES ('alice', true), ('bob', true)) v(name, on_call)\")\n    a, b = psycopg.connect(), psycopg.connect()\n    for conn, me in ((a, 'alice'), (b, 'bob')):      # 규칙: 당직은 최소 1명\n        conn.execute(f'BEGIN ISOLATION LEVEL {level}')\n        assert conn.execute('SELECT count(*) FROM doctor WHERE on_call').fetchone()[0] == 2\n        conn.execute('UPDATE doctor SET on_call = false WHERE name = %s', (me,))   # \"2명이니 나는 빠져도 됨\"\n    res = []\n    for conn in (a, b):\n        try:\n            conn.commit(); res.append('commit')\n        except errors.SerializationFailure as e:\n            res.append(e.sqlstate)\n    with psycopg.connect() as c:\n        res.append(c.execute('SELECT count(*) FROM doctor WHERE on_call').fetchone()[0])\n    return res\n\nprint(oncall('REPEATABLE READ'))   # → ['commit', 'commit', 0]   두 스냅샷 모두 '2명'을 봄 → 규칙 위반\nprint(oncall('SERIALIZABLE'))      # → ['commit', '40001', 1]    rw-의존성 순환 감지 → 한쪽 실패\nassert oncall('SERIALIZABLE')[-1] == 1\n~~~\n\n## 7. 실무 연결·최신 동향\n- 모니터링: pg_stat_activity의 age(backend_xmin)·state = 'idle in transaction', pg_replication_slots의 xmin, pg_prepared_xacts를 경보 대상으로 둔다. idle_in_transaction_session_timeout으로 방치 세션을 끊는다.\n- 테이블별 autovacuum 튜닝(autovacuum_vacuum_scale_factor 축소)과 갱신이 잦은 테이블의 fillfactor 조정으로 HOT 비율을 높인다.\n- PostgreSQL 17은 VACUUM 내부 메모리 구조를 바꿔 메모리 사용을 최대 20배 줄였다(공식 발표). 관리형 PostgreSQL(RDS·Cloud SQL 등)에서도 XID 나이 경보는 사용자 책임 영역이다.\n\n> 기술사 포인트: \"MVCC 원리 → 저장 방식 3사 비교표 → 가시성 판정(xmin·xmax·스냅샷) → 정리(VACUUM·동결·순환) → SI 이상과 SSI(rw-반의존성 위험 구조)\" 흐름으로 쓰고, 긴 트랜잭션이 팽창을 부르는 메커니즘을 운영 관점 견해로 연결한다.",
 "sum": "MVCC는 갱신 시 새 버전을 만들고 각 트랜잭션이 스냅샷에 맞는 버전을 읽게 해 읽기와 쓰기가 서로 막지 않게 한다. PostgreSQL은 힙에 버전을 쌓고 xmin·xmax로 가시성을 판정하며 VACUUM으로 죽은 튜플 회수와 XID 동결을 하고, InnoDB·Oracle은 언두로 옛 버전을 재구성한다. 스냅샷 격리는 쓰기 치우침을 허용하며, SSI는 rw-반의존성 위험 구조를 감지해 직렬 가능성을 보장한다.",
 "essay": {
  "q": "다중 버전 동시성 제어(MVCC)에 대하여 가. 원리와 버전 저장 방식(PostgreSQL·InnoDB·Oracle) 비교 나. PostgreSQL의 가시성 판정과 VACUUM·트랜잭션 ID 순환 방지 다. 스냅샷 격리의 쓰기 치우침과 직렬화 스냅샷 격리(SSI) 라. 긴 트랜잭션이 운영에 미치는 영향과 대책을 설명하시오.",
  "intro": "읽기 위주 OLTP에서 읽기 잠금은 가장 큰 동시성 병목이며, MVCC는 버전을 여러 개 두어 읽기와 쓰기의 상호 차단을 없애는 현대 DBMS의 기본 기법이다.",
  "body": [
   "원리: 새 버전 생성·스냅샷 읽기, 2PL과의 연산 쌍 충돌 비교, 저장 방식 3사 비교표(append vs 언두, VACUUM vs purge, 팽창 vs ORA-01555)",
   "PostgreSQL: xmin·xmax·ctid, 스냅샷(xmin·xmax·xip), 가시성 판정, HOT 갱신, VACUUM·가시성 맵·동결, autovacuum_freeze_max_age·경고·할당 거부",
   "SI 이상: 쓰기 치우침 예시, SSI 원리(rw-반의존성, 위험 구조, SIREAD 잠금, Cahill 2008), PostgreSQL SERIALIZABLE과 40001 재시도",
   "운영: 긴 트랜잭션·복제 슬롯·준비된 트랜잭션이 정리를 막아 팽창, 모니터링 지표, idle_in_transaction_session_timeout, VACUUM FULL·pg_repack"
  ],
  "concl": "MVCC는 읽기 성능을 공짜로 주는 것이 아니라 정리 비용을 뒤로 미루는 것이므로, 트랜잭션 수명 관리와 VACUUM 관측이 DBA·SRE의 핵심 책임이라고 본다.",
  "kw": [
   "다중 버전",
   "스냅샷",
   "xmin",
   "xmax",
   "VACUUM",
   "동결",
   "HOT",
   "쓰기 치우침",
   "SSI"
  ]
 },
 "rel": [
  "tx-isolation",
  "tx-timestamp-occ",
  "tx-locking"
 ]
}
);
