/* 데이터베이스 코넬 노트 데이터 (tx1) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "tx-transaction",
 "s": "tx",
 "area": "트랜잭션",
 "title": "트랜잭션과 ACID",
 "kw": [
  "트랜잭션",
  "ACID",
  "원자성",
  "지속성",
  "상태 전이도",
  "SAVEPOINT",
  "자동 커밋",
  "긴 트랜잭션"
 ],
 "cues": [
  [
   "트랜잭션의 정의와 ACID 각 속성을 보장하는 DBMS 구성요소는?",
   "트랜잭션은 데이터베이스 상태를 일관된 상태에서 다른 일관된 상태로 바꾸는 논리적 작업 단위(LUW)로, 전부 반영되거나 전혀 반영되지 않아야 한다. ① 원자성(Atomicity) — 회복 관리자의 UNDO(로그·언두) ② 일관성(Consistency) — 무결성 제약조건과 응용 논리(DBMS는 제약만 보장) ③ 고립성(Isolation) — 동시성 제어기(잠금, MVCC) ④ 지속성(Durability) — 회복 관리자의 WAL·REDO와 커밋 시 로그 강제 기록."
  ],
  [
   "트랜잭션 상태 전이도의 5가지 상태와 전이 조건은?",
   "활동(Active) → 마지막 연산 실행 후 부분 완료(Partially Committed) → 커밋 로그가 안정 저장소에 기록되면 완료(Committed). 활동 또는 부분 완료 중 오류·제약 위반·교착 희생자 선정 시 실패(Failed) → UNDO로 이전 상태 복원 후 철회(Aborted). 철회된 트랜잭션은 재시작(일시 오류) 또는 종료(논리 오류)한다. 부분 완료는 \"실행은 끝났지만 아직 지속성이 확정되지 않은\" 상태다."
  ],
  [
   "PostgreSQL과 Oracle에서 트랜잭션 중 한 문장이 오류를 내면 어떻게 다른가?",
   "Oracle은 문장 수준 원자성(statement-level atomicity)이라 실패한 문장의 효과만 롤백되고 앞선 작업은 유지된 채 트랜잭션이 계속된다. PostgreSQL은 트랜잭션 전체가 실패(aborted) 상태가 되어 이후 문장이 \"current transaction is aborted\"로 거부되고, COMMIT도 ROLLBACK으로 처리된다. PostgreSQL에서 부분 복구가 필요하면 SAVEPOINT와 ROLLBACK TO SAVEPOINT를 써야 한다(psql의 ON_ERROR_ROLLBACK, pgJDBC의 autosave 옵션이 내부적으로 세이브포인트를 사용)."
  ],
  [
   "자동 커밋(autocommit)이란? DBMS·드라이버별 차이와 DDL 처리는?",
   "각 문장이 독립 트랜잭션으로 즉시 커밋되는 모드. MySQL은 기본 활성, PostgreSQL 서버도 BEGIN 없이는 문장 단위 커밋이다. 드라이버 기본값도 다르다: JDBC는 기본 자동 커밋, psycopg 같은 Python DB-API 드라이버는 기본 autocommit=False라 첫 문장에서 암묵적 BEGIN을 연다. DDL은 Oracle이 앞뒤로 암묵적 COMMIT, MySQL도 대부분 DDL이 암묵적 커밋을 일으키지만 PostgreSQL은 트랜잭션 DDL을 지원해 CREATE·ALTER도 롤백된다."
  ],
  [
   "긴 트랜잭션(long-running transaction)의 문제는?",
   "① MVCC에서 오래된 스냅샷이 xmin 지평을 붙잡아 VACUUM이 죽은 튜플을 회수 못 함 → 테이블·인덱스 팽창, xid 랩어라운드 위험 ② 잠금 장기 보유로 대기·교착 증가, DDL이 잠금 대기열을 막아 연쇄 장애 ③ 언두·WAL 보존량 증가(Oracle은 snapshot too old) ④ 장애 시 UNDO 시간 증가. 대책: 배치 분할 커밋, idle_in_transaction_session_timeout·statement_timeout, pg_stat_activity의 xact_start·backend_xmin 감시."
  ],
  [
   "분산 환경에서 ACID와 BASE는 어떻게 대비되는가?",
   "ACID는 강한 일관성과 직렬 가능성을 우선해 분산 시 2PC 같은 원자적 커밋 프로토콜이 필요하고 가용성·지연을 희생한다. BASE(Basically Available, Soft state, Eventually consistent)는 가용성과 분할 내성을 우선해 일시적 불일치를 허용하고 결국 수렴시키며, 업무 불변식은 사가(Saga)의 보상 트랜잭션·멱등성으로 지킨다. 최근 분산 SQL은 합의 기반 복제로 ACID를 분산 환경에서 제공한다."
  ]
 ],
 "notes": "## 1. 정의\n- 트랜잭션(Transaction): DB를 일관된 상태 S에서 일관된 상태 S′로 옮기는 **논리적 작업 단위**. \"계좌 이체 = 출금 + 입금\"처럼 둘 중 하나만 반영되면 안 되는 연산 묶음.\n- DBMS 관점에서는 읽기(R)·쓰기(W) 연산열 + 종료 연산(COMMIT/ABORT). 이 연산열이 섞이는 방식이 스케줄(→ 스케줄과 직렬 가능성)이다.\n\n## 2. ACID와 보장 구성요소\n| 속성 | 의미 | 위협 | 보장 구성요소 | PostgreSQL 구현 예 |\n|---|---|---|---|---|\n| 원자성 | 전부 또는 전무 | 중간 장애·오류 | 회복 관리자(UNDO) | 튜플 xmin/xmax + 커밋 로그(pg_xact): 철회된 xid의 버전은 보이지 않음 |\n| 일관성 | 제약·불변식 유지 | 잘못된 갱신 | 무결성 검사 + 응용 논리 | CHECK·FK·UNIQUE, DEFERRABLE 제약 |\n| 고립성 | 동시 실행이 직렬 실행처럼 | 갱신 손실·오손 읽기 | 동시성 제어기 | MVCC 스냅샷, 행 잠금, SSI |\n| 지속성 | 커밋 결과는 영구 | 정전·크래시 | 로그 관리자(WAL, REDO) | 커밋 시 WAL fsync(synchronous_commit) |\n\n- 일관성만은 DBMS 혼자 보장하지 못한다: DBMS는 선언된 제약을 지키고, 나머지 업무 규칙은 응용이 올바른 트랜잭션을 짜야 한다. 나머지 A·I·D가 일관성을 지키는 수단이라는 해석이 일반적이다.\n\n## 3. 상태 전이도\n~~~text\n            마지막 연산 실행           커밋 로그 안정 저장\n [활동] ───────────────→ [부분 완료] ───────────────→ [완료]\n   │                         │\n   │ 오류·제약 위반·교착 희생  │ 로그 기록 실패 등\n   └──────→ [실패] ←──────────┘\n              │ UNDO\n              ↓\n            [철회] ──→ 재시작(일시 오류) 또는 종료(논리 오류)\n~~~\n\n## 4. 실행 예시 ① 원자성과 SAVEPOINT\n- PostgreSQL은 트랜잭션 안에서 한 문장만 실패해도 **트랜잭션 전체가 실패 상태**가 된다(Oracle은 실패한 문장만 롤백하는 문장 수준 원자성).\n\n~~~sql\nCREATE TABLE account (id int PRIMARY KEY, bal int CHECK (bal >= 0));\nINSERT INTO account VALUES (1, 100), (2, 0);\n\nBEGIN;\nUPDATE account SET bal = bal + 150 WHERE id = 2;   -- 입금 먼저 성공\nUPDATE account SET bal = bal - 150 WHERE id = 1;   -- ERROR: new row for relation \"account\" violates check constraint \"account_bal_check\"\nSELECT * FROM account;                             -- ERROR: current transaction is aborted, commands ignored until end of transaction block\nCOMMIT;                                            -- 출력: ROLLBACK (실패 상태의 COMMIT은 철회)\nSELECT * FROM account ORDER BY id;                 -- → (1,100) (2,0)  입금도 취소됨\n\nBEGIN;\nUPDATE account SET bal = bal - 30 WHERE id = 1;\nSAVEPOINT before_fee;\nUPDATE account SET bal = bal - 999 WHERE id = 1;   -- ERROR: new row for relation \"account\" violates check constraint \"account_bal_check\"\nROLLBACK TO SAVEPOINT before_fee;                  -- 세이브포인트 이후만 취소, 트랜잭션은 계속\nUPDATE account SET bal = bal + 30 WHERE id = 2;\nCOMMIT;\nSELECT * FROM account ORDER BY id;                 -- → (1,70) (2,30)\n~~~\n\n## 5. 실행 예시 ② 상태와 지속성 관찰\n~~~sql\nCREATE TABLE t (id int);\nBEGIN;\nINSERT INTO t VALUES (1);\nSELECT pg_current_xact_id() AS x1 \\gset\nSELECT pg_xact_status(:'x1'::xid8);       -- → in progress\nCOMMIT;\nSELECT pg_xact_status(:'x1'::xid8);       -- → committed\n\nBEGIN;\nINSERT INTO t VALUES (2);\nSELECT pg_current_xact_id() AS x2 \\gset\nROLLBACK;\nSELECT pg_xact_status(:'x2'::xid8);       -- → aborted\n\nBEGIN;                                    -- 읽기만 하면 xid를 배정하지 않는다\nSELECT pg_current_xact_id_if_assigned();  -- → NULL\nINSERT INTO t VALUES (3);\nSELECT pg_current_xact_id_if_assigned() IS NOT NULL AS assigned;  -- → t\nCOMMIT;\n\nSHOW synchronous_commit;                  -- → on (커밋 시 WAL flush를 기다림)\nSELECT pg_current_wal_lsn() AS l1 \\gset\nINSERT INTO t SELECT generate_series(1, 1000);\nSELECT pg_wal_lsn_diff(pg_current_wal_lsn(), :'l1') > 0 AS wal_written;  -- → t\n~~~\n- synchronous_commit=off는 커밋 응답을 WAL flush 전에 돌려준다: 크래시 시 최근 커밋 일부가 사라질 수 있지만 DB 일관성은 깨지지 않는다(지속성만 완화). 트랜잭션 단위 SET LOCAL로 로그성 데이터에만 적용하는 것이 정석.\n\n## 6. 실행 예시 ③ 긴 트랜잭션이 VACUUM을 막는다\n- 접속 정보는 환경 변수(PGHOST 등)로. psycopg는 기본 autocommit=False라 첫 문장에서 암묵적 BEGIN이 열린다 — 커밋을 잊으면 idle in transaction으로 남는다.\n\n~~~python\nimport psycopg, re\n\nadmin = psycopg.connect(autocommit=True)\nadmin.execute('CREATE TABLE ev (id int) WITH (autovacuum_enabled = off)')\nadmin.execute('INSERT INTO ev SELECT generate_series(1, 10000)')\nmsgs = []\nadmin.add_notice_handler(lambda d: msgs.append(d.message_primary))\n\ndef vacuum():\n    msgs.clear()\n    admin.execute('VACUUM (VERBOSE) ev')\n    m = re.search(r'tuples: (\\d+) removed, (\\d+) remain, (\\d+) are dead but not yet removable', '\\n'.join(msgs))\n    return tuple(map(int, m.groups()))\n\nlongtx = psycopg.connect()                                   # autocommit=False\nlongtx.execute('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')\nlongtx.execute('SELECT count(*) FROM ev').fetchone()         # 스냅샷 확보 후 방치\nst = admin.execute('SELECT state FROM pg_stat_activity WHERE pid = %s',\n                   (longtx.info.backend_pid,)).fetchone()\nprint(st)                     # → ('idle in transaction',)\n\nadmin.execute('DELETE FROM ev WHERE id <= 5000')\nr1 = vacuum(); print(r1)      # → (0, 10000, 5000)  스냅샷이 붙잡아 회수 불가\nlongtx.commit()\nr2 = vacuum(); print(r2)      # → (5000, 5000, 0)   종료 후에야 회수\nassert r1[0] == 0 and r2[0] == 5000\n~~~\n\n## 7. 실무 연결·최신 동향\n- 운영 가드레일: idle_in_transaction_session_timeout, statement_timeout, lock_timeout을 역할별로 설정하고, pg_stat_activity에서 xact_start가 오래된 세션·backend_xmin을 경보로 건다. 논리 복제 슬롯·대기 서버의 hot_standby_feedback도 xmin을 붙잡는 숨은 \"긴 트랜잭션\"이다.\n- 커넥션 풀러(PgBouncer)의 transaction 풀링 모드에서는 세션 상태(SET, 임시 테이블 등)가 트랜잭션 경계 밖으로 이어지지 않으므로 트랜잭션을 짧고 자기완결적으로 짠다.\n- MySQL은 기본 autocommit 활성이고 대부분 DDL이 암묵적 커밋을 일으키며, Oracle은 DDL 앞뒤로 암묵적 COMMIT을 한다. PostgreSQL은 트랜잭션 DDL을 지원해 마이그레이션 전체를 하나의 트랜잭션으로 롤백할 수 있다(CREATE INDEX CONCURRENTLY 등 예외).\n- 분산 환경: 여러 노드에 걸친 원자성은 2PC, 업무 수준은 사가·아웃박스 패턴(→ 분산 트랜잭션). BASE는 가용성을 위해 일관성을 늦추는 설계 철학이다.\n\n> 기술사 포인트: ACID를 \"속성 → 위협 → 보장 메커니즘(회복·동시성 제어·무결성) → 구현 예\"의 표로 묶고, 상태 전이도에서 부분 완료와 완료를 가르는 기준이 커밋 로그의 안정 저장임을 쓰면 회복 주제와 자연스럽게 연결된다.",
 "sum": "트랜잭션은 일관된 상태 간 전이를 보장하는 논리적 작업 단위이며, 원자성·지속성은 회복 관리자(UNDO·REDO, WAL)가, 고립성은 동시성 제어기가, 일관성은 무결성 제약과 응용 논리가 보장한다. 상태는 활동→부분 완료→완료 또는 실패→철회로 전이하고, 부분 완료와 완료의 경계는 커밋 로그의 안정 저장이다. 실무에서는 긴 트랜잭션이 MVCC 회수·잠금·복제에 주는 부작용을 타임아웃과 모니터링으로 관리해야 한다.",
 "essay": {
  "q": "트랜잭션에 대하여 가. ACID 속성과 각 속성을 보장하는 DBMS 구성요소 나. 트랜잭션 상태 전이도 다. 긴 트랜잭션의 문제점과 운영 대책을 설명하시오.",
  "intro": "트랜잭션은 동시 사용자와 장애 속에서도 데이터의 정확성을 지키는 DBMS의 기본 계약이며, ACID는 그 계약의 네 가지 조항이다.",
  "body": [
   "ACID 표: 원자성-회복 관리자 UNDO, 일관성-무결성 제약+응용 논리, 고립성-동시성 제어(2PL·MVCC), 지속성-WAL과 커밋 시 로그 강제 기록·REDO",
   "상태 전이도: 활동→부분 완료→완료, 활동/부분 완료→실패→철회→재시작·종료, 부분 완료와 완료의 경계는 커밋 로그 안정 저장",
   "문장 수준 vs 트랜잭션 수준 실패 처리 비교(Oracle vs PostgreSQL), SAVEPOINT로 부분 철회, 자동 커밋과 DDL 암묵 커밋 차이",
   "긴 트랜잭션: MVCC 회수 지연·팽창·xid 랩어라운드, 잠금 대기 연쇄, 언두/WAL 증가 → 배치 분할, idle_in_transaction_session_timeout, backend_xmin 모니터링"
  ],
  "concl": "ACID는 공짜가 아니므로 업무 불변식이 요구하는 만큼만 강하게 적용하되(지속성 완화, 사가), 트랜잭션은 짧고 자기완결적으로 설계하는 것이 운영 안정성의 핵심이라고 본다.",
  "kw": [
   "원자성",
   "일관성",
   "고립성",
   "지속성",
   "WAL",
   "부분 완료",
   "SAVEPOINT",
   "긴 트랜잭션",
   "VACUUM"
  ]
 },
 "rel": [
  "tx-recovery",
  "tx-isolation",
  "ad-distributed-tx"
 ]
},
{
 "id": "tx-schedule",
 "s": "tx",
 "area": "트랜잭션",
 "title": "스케줄과 직렬 가능성",
 "kw": [
  "직렬 스케줄",
  "충돌 연산",
  "충돌 직렬 가능성",
  "선행 그래프",
  "뷰 직렬 가능성",
  "블라인드 쓰기",
  "회복 가능 스케줄",
  "엄격 스케줄"
 ],
 "cues": [
  [
   "직렬 스케줄·비직렬 스케줄·직렬 가능 스케줄의 차이는?",
   "직렬 스케줄은 트랜잭션을 하나씩 끝까지 실행해 항상 정확하지만 동시성이 없다. 비직렬 스케줄은 연산을 섞어 실행해 처리량이 높지만 이상 현상이 생길 수 있다. 직렬 가능(serializable) 스케줄은 비직렬이지만 결과가 어떤 직렬 스케줄과 동등한 스케줄로, 동시성 제어의 정확성 기준이다. 동등성의 정의에 따라 충돌 직렬 가능과 뷰 직렬 가능으로 나뉜다."
  ],
  [
   "충돌 연산의 조건과 충돌 직렬 가능성 판정 절차는?",
   "두 연산이 ① 서로 다른 트랜잭션 ② 같은 데이터 항목 ③ 적어도 하나가 쓰기이면 충돌(R-W, W-R, W-W)이며 순서를 바꾸면 결과가 달라질 수 있다. 판정: 각 트랜잭션을 노드로 하고 충돌 쌍마다 먼저 실행한 쪽 → 나중 쪽으로 간선을 그린 선행 그래프(precedence graph)를 만든다. 사이클이 없으면 충돌 직렬 가능이고, 위상 정렬 순서가 동등한 직렬 순서다. 사이클 검사는 O(n+e)로 다항 시간이다."
  ],
  [
   "뷰 직렬 가능성이란? 충돌 직렬 가능성과의 관계는?",
   "두 스케줄이 ① 같은 초기값 읽기 ② 같은 읽기-출처(reads-from) 관계 ③ 같은 최종 쓰기를 가지면 뷰 동등이며, 어떤 직렬 스케줄과 뷰 동등하면 뷰 직렬 가능이다. 충돌 직렬 가능 ⊂ 뷰 직렬 가능이며, 차이는 읽지 않고 쓰는 블라인드 쓰기(blind write)에서 생긴다. 예: R1(A) W2(A) W1(A) W3(A)는 선행 그래프에 사이클이 있지만 T1→T2→T3과 뷰 동등하다. 판정은 NP-완전이라 실제 DBMS는 충돌 직렬 가능성을 기준으로 쓴다."
  ],
  [
   "회복 가능·연쇄 복귀 없는·엄격 스케줄의 정의와 포함 관계는?",
   "회복 가능(recoverable): Tj가 Ti가 쓴 값을 읽었다면 Ti가 Tj보다 먼저 커밋한다. 연쇄 복귀 없는(cascadeless, ACA): 커밋된 값만 읽는다 → 한 트랜잭션 철회가 연쇄 철회를 일으키지 않음. 엄격(strict): 미완료 트랜잭션이 쓴 항목은 커밋·철회 전까지 읽기도 쓰기도 하지 않는다 → 이전 이미지로 UNDO 가능. 포함 관계는 엄격 ⊂ 연쇄 복귀 없음 ⊂ 회복 가능이며, 엄격 2PL이 엄격 스케줄을 만든다. 직렬 가능성과는 직교하는 축이다."
  ],
  [
   "갱신 손실·오손 읽기·반복 불가 읽기를 스케줄로 표기하고 선행 그래프로 설명하면?",
   "갱신 손실: R1(A) R2(A) W1(A) W2(A) — R1A<W2A로 T1→T2, R2A<W1A로 T2→T1, 사이클. 오손 읽기: W1(A) R2(A) A1 — T2가 철회될 값을 읽음(직렬 가능성 이전에 회복 가능성 문제). 반복 불가 읽기: R1(A) W2(A) C2 R1(A) — T1→T2, T2→T1 사이클. 팬텀은 항목이 아니라 술어(조건) 단위 충돌이라 행 단위 선행 그래프로는 잡히지 않고 술어 잠금·인덱스 범위 잠금이 필요하다."
  ],
  [
   "직렬 가능성 이론이 실제 DBMS에서 어떻게 구현되는가?",
   "스케줄을 사후 검사하지 않고 직렬 가능 스케줄만 생성되도록 프로토콜로 강제한다. ① 2단계 잠금(2PL): 충돌 직렬 가능 보장, 엄격 2PL은 엄격 스케줄까지 ② 타임스탬프 순서: 타임스탬프 순서와 동등한 직렬 순서 ③ 낙관적 검증(OCC) ④ SSI: 스냅샷 격리 위에서 rw-반의존성 패턴(위험 구조)을 감지해 사이클 가능성이 있으면 철회. 대가는 대기(잠금) 또는 철회·재시도다."
  ]
 ],
 "notes": "## 1. 개념\n- 스케줄(schedule, history): 여러 트랜잭션 연산을 각 트랜잭션 내부 순서를 지키며 섞은 실행 순서. 표기 R1(A)=T1이 A 읽기, W2(B)=T2가 B 쓰기, C1=커밋, A1=철회.\n- 정확성 기준: \"어떤 직렬 실행과 같은 결과\"(직렬 가능성). 동시성 제어 프로토콜(2PL·타임스탬프·OCC·SSI)은 모두 이 기준을 만족하는 스케줄만 허용하는 장치다.\n\n## 2. 충돌 연산과 선행 그래프\n| 연산 쌍(다른 트랜잭션, 같은 항목) | 충돌? | 순서를 바꾸면 |\n|---|---|---|\n| R-R | 아니오 | 결과 동일 → 자유롭게 교환 |\n| R-W (읽기 후 쓰기) | 예 | 읽은 값이 달라짐 |\n| W-R (쓰기 후 읽기) | 예 | 읽은 값이 달라짐 |\n| W-W | 예 | 최종 값이 달라짐 |\n\n- 충돌 동등: 비충돌 인접 연산의 교환만으로 서로 변환 가능. 선행 그래프 G에서 충돌 쌍 (oi, oj), oi가 먼저면 Ti → Tj.\n- 정리: 스케줄이 충돌 직렬 가능 ⇔ G가 비순환. 위상 정렬 결과가 동등한 직렬 순서.\n\n## 3. 실행 예시 ① 선행 그래프 판정\n~~~python\nimport re\nfrom graphlib import TopologicalSorter, CycleError\n\ndef parse(s):\n    return [(m[1], int(m[2]), m[3] or None)\n            for m in re.finditer(r'([RWCA])(\\d)(?:\\((\\w)\\))?', s)]\n\ndef precedence(ops):\n    edges = set()\n    for i, (o1, t1, x1) in enumerate(ops):\n        for o2, t2, x2 in ops[i + 1:]:\n            if t1 != t2 and x1 and x1 == x2 and 'W' in (o1, o2):\n                edges.add((t1, t2))          # 먼저 실행한 쪽 → 나중 쪽\n    return edges\n\ndef serial_order(ops):\n    ts = TopologicalSorter({t: set() for _, t, _ in ops})\n    for a, b in precedence(ops):\n        ts.add(b, a)                         # b는 a 다음\n    try:\n        return list(ts.static_order())\n    except CycleError:\n        return 'cycle'\n\ncases = [\n    ('갱신 손실', 'R1(A) R2(A) W1(A) W2(A) C1 C2'),\n    ('반복 불가 읽기', 'R1(A) W2(A) C2 R1(A) C1'),\n    ('교차 실행', 'R1(A) W1(A) R2(A) W2(A) R1(B) W1(B) R2(B) W2(B) C1 C2'),\n    ('블라인드 쓰기', 'R1(A) W2(A) W1(A) W3(A) C1 C2 C3'),\n]\nfor name, s in cases:\n    ops = parse(s)\n    print(name, sorted(precedence(ops)), serial_order(ops))\n# → 갱신 손실 [(1, 2), (2, 1)] cycle\n# → 반복 불가 읽기 [(1, 2), (2, 1)] cycle\n# → 교차 실행 [(1, 2)] [1, 2]\n# → 블라인드 쓰기 [(1, 2), (1, 3), (2, 1), (2, 3)] cycle\n~~~\n- 교차 실행 스케줄은 섞여 있지만 T1→T2와 충돌 동등하므로 허용해도 안전하다. 마지막 스케줄은 충돌 직렬 불가지만 아래에서 보듯 뷰 직렬 가능하다.\n\n## 4. 뷰 직렬 가능성\n- 뷰 동등 3조건: ① 각 항목의 초기값을 읽는 트랜잭션이 같다 ② 읽기-출처(Ti가 Tj가 쓴 값을 읽음)가 같다 ③ 각 항목의 최종 쓰기가 같다.\n- 충돌 직렬 가능 ⊂ 뷰 직렬 가능 ⊂ 직렬 가능(결과 동등). 뷰 직렬 가능이면서 충돌 직렬 불가인 스케줄에는 반드시 블라인드 쓰기가 있다. 판정은 NP-완전(Papadimitriou, 1979)이라 실무 기준은 충돌 직렬 가능성.\n\n## 5. 회복 가능성 계층\n| 스케줄 | 조건 | 막는 문제 | 예 |\n|---|---|---|---|\n| 회복 가능 | 읽은 값의 작성자가 먼저 커밋 | 커밋된 트랜잭션을 되돌려야 하는 상황 | W1(A) R2(A) C1 C2 |\n| 연쇄 복귀 없음(ACA) | 커밋된 값만 읽기 | 연쇄 철회 | W1(A) W2(A) C1 C2 |\n| 엄격 | 미완료 쓰기 항목은 읽기·쓰기 모두 금지 | 이전 이미지 UNDO 불가 | W1(A) C1 R2(A) W2(A) C2 |\n\n~~~python\nimport re\nfrom itertools import permutations\n\ndef parse(s):\n    return [(m[1], int(m[2]), m[3] or None)\n            for m in re.finditer(r'([RWCA])(\\d)(?:\\((\\w)\\))?', s)]\n\ndef classify(ops):\n    end = {t: i for i, (o, t, _) in enumerate(ops) if o in 'CA'}\n    fin = lambda t: end.get(t, len(ops))\n    rc = aca = st = True\n    last_w = {}\n    for i, (o, t, x) in enumerate(ops):\n        if o not in 'RW':\n            continue\n        w = last_w.get(x)\n        if w is not None and w != t and fin(w) > i:   # 미완료 트랜잭션이 쓴 항목\n            st = False\n            if o == 'R':\n                aca = False\n                if fin(w) > fin(t):                    # 쓴 쪽이 나중에 커밋\n                    rc = False\n        if o == 'W':\n            last_w[x] = t\n    return rc, aca, st\n\ndef view_info(ops):\n    last, rf, cnt = {}, set(), {}\n    for o, t, x in ops:\n        if o == 'R':\n            n = cnt.get((t, x), 0); cnt[(t, x)] = n + 1\n            rf.add(((t, x, n), last.get(x)))          # None = 초기값\n        elif o == 'W':\n            last[x] = t\n    return rf, last                                    # 읽기-출처, 최종 쓰기\n\ndef view_serial(ops):\n    target = view_info(ops)\n    for p in permutations(sorted({t for _, t, _ in ops})):   # n! 탐색\n        if view_info([op for t in p for op in ops if op[1] == t]) == target:\n            return p\n    return None\n\nfor s in ('W1(A) R2(A) C2 C1', 'W1(A) R2(A) C1 C2',\n          'W1(A) W2(A) C1 C2', 'W1(A) C1 R2(A) W2(A) C2'):\n    print(s, classify(parse(s)))\n# → W1(A) R2(A) C2 C1 (False, False, False)   회복 불가\n# → W1(A) R2(A) C1 C2 (True, False, False)    회복 가능, 연쇄 철회 위험\n# → W1(A) W2(A) C1 C2 (True, True, False)     ACA지만 엄격 아님\n# → W1(A) C1 R2(A) W2(A) C2 (True, True, True) 엄격\nprint(view_serial(parse('R1(A) W2(A) W1(A) W3(A) C1 C2 C3')))   # → (1, 2, 3)\nprint(view_serial(parse('R1(A) R2(A) W1(A) W2(A) C1 C2')))      # → None\n~~~\n- 포함 관계: 엄격 ⊂ ACA ⊂ 회복 가능. 직렬 가능성과는 다른 축이므로 \"직렬 가능 + 엄격\"을 함께 요구하는 것이 실무 기준이고, 엄격 2PL이 이를 만족한다.\n\n## 6. 이상 현상과 스케줄\n- 갱신 손실 R1(A) R2(A) W1(A) W2(A), 반복 불가 읽기 R1(A) W2(A) C2 R1(A)는 선행 그래프 사이클로 잡힌다.\n- 오손 읽기 W1(A) R2(A) … A1은 회복 가능성 문제다. 팬텀은 \"WHERE dept=10\"처럼 **술어**에 대한 충돌이라 행 단위 그래프로는 보이지 않고, 술어 잠금·다음 키(next-key) 잠금이나 SSI의 술어 추적이 필요하다(→ 고립성 수준).\n\n## 7. 실무 연결·최신 동향\n- 실제 DBMS는 스케줄을 사후 검사하지 않고 프로토콜로 직렬 가능한 스케줄만 만든다: 2PL(대기), 타임스탬프·OCC·SSI(철회·재시도).\n- PostgreSQL SERIALIZABLE은 선행 그래프 대신 rw-반의존성 두 개가 연속된 \"위험 구조\"를 감지해 보수적으로 철회한다(거짓 양성 있음, 재시도 필요).\n- Jepsen 계열 검증 도구(예: Elle)는 실제 실행 이력에서 의존성 그래프 사이클을 찾아 DB가 광고하는 고립성을 지키는지 검사한다 — 선행 그래프 이론의 현대적 활용.\n\n> 기술사 포인트: \"스케줄 S의 직렬 가능성을 판정하라\"는 ① 충돌 쌍 나열 ② 선행 그래프 그림 ③ 사이클 여부 ④ 동등 직렬 순서(위상 정렬) ⑤ 회복 가능·ACA·엄격 여부까지 단계로 쓰면 만점 구조가 된다.",
 "sum": "직렬 가능 스케줄은 비직렬로 섞여 실행되어도 어떤 직렬 실행과 동등한 스케줄이며, 충돌 직렬 가능성은 선행 그래프의 비순환성으로 다항 시간에 판정한다. 뷰 직렬 가능성은 블라인드 쓰기 때문에 더 넓지만 판정이 NP-완전이라 실무 기준은 충돌 직렬 가능성이다. 회복 가능·연쇄 복귀 없음·엄격은 직렬 가능성과 별개의 축으로, 실제 DBMS는 엄격 2PL·SSI 같은 프로토콜로 두 성질을 함께 보장한다.",
 "essay": {
  "q": "트랜잭션 스케줄에 대하여 가. 충돌 직렬 가능성과 뷰 직렬 가능성 비교 나. 스케줄 S = R1(A) R2(A) W1(A) W2(A) R1(B) W1(B) C1 C2의 직렬 가능성 판정(선행 그래프) 다. 회복 가능성 관점의 스케줄 분류와 포함 관계를 설명하시오.",
  "intro": "동시성 제어의 정확성 기준은 직렬 가능성이며, 회복 관점에서는 철회가 다른 트랜잭션에 전파되지 않는 스케줄이어야 한다.",
  "body": [
   "충돌 연산(R-W, W-R, W-W) 정의, 충돌 동등과 뷰 동등(초기 읽기·읽기-출처·최종 쓰기) 비교표, 포함 관계와 블라인드 쓰기, 판정 복잡도(다항 vs NP-완전)",
   "S의 충돌 쌍: R1(A)<W2(A)로 T1→T2, R2(A)<W1(A)로 T2→T1, W1(A)<W2(A)로 T1→T2 → 사이클 → 충돌 직렬 불가, 블라인드 쓰기 없음 → 뷰 직렬도 불가, 갱신 손실 패턴",
   "회복 가능·연쇄 복귀 없음·엄격 정의와 예, 엄격 ⊂ ACA ⊂ 회복 가능, 직렬 가능성과 직교",
   "구현: 엄격 2PL, 타임스탬프, OCC, SSI(위험 구조 감지)와 철회·재시도 비용"
  ],
  "concl": "이론적 판정은 사후 검증 도구(이력 검사)로 살아 있고, 운영 DBMS는 대기와 철회의 비용을 저울질해 프로토콜을 고르므로 응용은 재시도 가능한 트랜잭션으로 설계해야 한다고 본다.",
  "kw": [
   "충돌 연산",
   "선행 그래프",
   "사이클",
   "위상 정렬",
   "뷰 직렬 가능",
   "블라인드 쓰기",
   "NP-완전",
   "연쇄 복귀",
   "엄격 스케줄"
  ]
 },
 "rel": [
  "tx-locking",
  "tx-isolation",
  "tx-timestamp-occ"
 ]
},
{
 "id": "tx-isolation",
 "s": "tx",
 "area": "트랜잭션",
 "title": "고립성 수준과 이상 현상",
 "kw": [
  "READ COMMITTED",
  "REPEATABLE READ",
  "SERIALIZABLE",
  "팬텀",
  "갱신 손실",
  "쓰기 치우침",
  "스냅샷 격리",
  "SSI"
 ],
 "cues": [
  [
   "ANSI SQL-92의 4가지 고립성 수준과 허용 이상 현상은?",
   "SQL-92는 세 현상으로 수준을 정의한다. READ UNCOMMITTED: 오손 읽기·반복 불가 읽기·팬텀 모두 허용. READ COMMITTED: 오손 읽기 금지. REPEATABLE READ: 오손·반복 불가 읽기 금지, 팬텀 허용. SERIALIZABLE: 세 현상 모두 금지이며 직렬 실행과 같은 결과를 요구한다. 낮은 수준일수록 동시성은 높고 응용이 이상 현상을 감당해야 한다."
  ],
  [
   "Berenson 외(1995)는 ANSI 정의의 어떤 점을 비판했나?",
   "① 현상 정의가 모호해 넓은 해석(broad, P)과 좁은 해석(strict, A)이 갈리고 ② 오손 쓰기(P0)가 빠져 있으며 ③ 갱신 손실(P4), 읽기 치우침(A5A), 쓰기 치우침(A5B) 같은 현상을 다루지 못한다. 그래서 세 현상 금지만으로는 직렬 가능성이 보장되지 않는다. 또 MVCC 기반 스냅샷 격리(SI)를 정의하고, SI는 팬텀(좁은 해석)은 막지만 쓰기 치우침을 허용해 ANSI REPEATABLE READ와 서로 비교 불가능한 수준임을 보였다."
  ],
  [
   "스냅샷 격리의 동작과 쓰기 치우침(write skew)은?",
   "SI는 트랜잭션 시작 시점(PostgreSQL은 첫 문장)의 커밋된 스냅샷만 읽고, 같은 행을 동시에 갱신하면 먼저 커밋한 쪽이 이긴다(first-committer/updater-wins). 쓰기 치우침은 두 트랜잭션이 같은 조건을 읽고 서로 다른 행을 써서 각각은 불변식을 지키지만 합치면 깨지는 현상이다. 예: 당직 의사 2명이 동시에 \"당직자 ≥ 2명이면 나는 빠진다\"를 실행 → 둘 다 빠져 0명. 쓰는 행이 겹치지 않아 SI의 쓰기 충돌 검사에 걸리지 않는다."
  ],
  [
   "PostgreSQL·MySQL InnoDB·Oracle의 고립성 구현 차이는?",
   "PostgreSQL: 기본 READ COMMITTED, READ UNCOMMITTED는 RC로 동작, REPEATABLE READ=스냅샷 격리(팬텀 없음, 동시 갱신 시 40001), SERIALIZABLE=SSI. MySQL InnoDB: 기본 REPEATABLE READ, 일반 SELECT는 첫 읽기 스냅샷, 잠금 읽기·UPDATE는 최신 버전에 넥스트키·갭 락, SERIALIZABLE은 autocommit 해제 시 일반 SELECT를 FOR SHARE로 바꿈. Oracle: READ COMMITTED(기본)·SERIALIZABLE·READ ONLY만 제공, SERIALIZABLE은 트랜잭션 시작 시점 일관성 + ORA-08177이며 문헌상 스냅샷 격리 구현이다."
  ],
  [
   "직렬화 실패(SQLSTATE 40001)의 원인과 응용의 재시도 패턴은?",
   "RR·SERIALIZABLE에서 동시 갱신 충돌(could not serialize access due to concurrent update)이나 SSI의 위험 구조 감지(read/write dependencies)로 발생한다. 응용은 ① 트랜잭션 전체를 처음부터 다시 실행(읽기 결과에 의존하므로 실패 문장만 재실행 금지) ② 지수 백오프+지터와 최대 횟수 ③ 외부 부수효과(메일·메시지 발행)는 커밋 후 또는 아웃박스로 분리 ④ 멱등 키로 중복 반영 방지. 교착 상태(40P01)도 같은 방식으로 처리한다."
  ],
  [
   "갱신 손실과 쓰기 치우침을 READ COMMITTED에서 막는 방법은?",
   "갱신 손실: ① 원자적 UPDATE(SET stock = stock - 1) — PostgreSQL RC는 잠금 대기 후 최신 행으로 조건을 재평가 ② SELECT … FOR UPDATE로 비관적 잠금 ③ 버전 칼럼 낙관적 잠금(WHERE version = ?). 쓰기 치우침: ① 읽은 행들에 FOR UPDATE(조건을 만족하는 행 집합 잠금) ② 충돌을 물리화(materialize)한 행·제약 추가(예: 당직 카운터 행, 배타 제약) ③ SERIALIZABLE 사용. 삽입이 끼는 경우는 행 잠금으로 막을 수 없어 제약이나 SERIALIZABLE이 필요하다."
  ]
 ],
 "notes": "## 1. ANSI SQL-92 고립성 수준\n| 수준 | 오손 읽기(P1) | 반복 불가 읽기(P2) | 팬텀(P3) | PostgreSQL 16 실제 |\n|---|---|---|---|---|\n| READ UNCOMMITTED | 허용 | 허용 | 허용 | RC로 동작(오손 읽기 없음) |\n| READ COMMITTED | 금지 | 허용 | 허용 | 기본값, 문장마다 새 스냅샷 |\n| REPEATABLE READ | 금지 | 금지 | 허용 | 스냅샷 격리, 팬텀도 없음 |\n| SERIALIZABLE | 금지 | 금지 | 금지 | SSI(직렬화 이상까지 금지) |\n\n- 오손 읽기=미커밋 값 읽기, 반복 불가 읽기=같은 행 재읽기 시 값 변경, 팬텀=같은 조건 재조회 시 행 집합 변경.\n\n## 2. Berenson 외(1995) 비판과 스냅샷 격리\n- \"A Critique of ANSI SQL Isolation Levels\"(SIGMOD 1995): 현상 정의의 모호성, P0 누락을 지적하고 P4·A5A·A5B와 스냅샷 격리(SI)를 정의.\n\n| 수준 | P0 오손 쓰기 | P1 | P4 갱신 손실 | P2 | P3 | A5A 읽기 치우침 | A5B 쓰기 치우침 |\n|---|---|---|---|---|---|---|---|\n| READ COMMITTED(잠금) | 금지 | 금지 | 허용 | 허용 | 허용 | 허용 | 허용 |\n| REPEATABLE READ(잠금) | 금지 | 금지 | 금지 | 금지 | 허용 | 금지 | 금지 |\n| 스냅샷 격리 | 금지 | 금지 | 금지 | 금지 | 경우에 따라 | 금지 | **허용** |\n| SERIALIZABLE | 금지 | 금지 | 금지 | 금지 | 금지 | 금지 | 금지 |\n\n- SI와 잠금 RR은 비교 불가(RR은 팬텀, SI는 쓰기 치우침 허용). Fekete 외(2005, ACM TODS): Oracle·SQL Server가 구현한 SI는 직렬 가능성을 보장하지 않는다. 읽기 전용 트랜잭션이 끼어 생기는 **읽기 전용 이상**(Fekete 외, 2004)도 있다(PostgreSQL 16에서 RR 허용·SERIALIZABLE 철회 확인).\n\n## 3. 재현 ① 반복 불가 읽기·팬텀·오손 읽기 (psycopg 두 세션)\n- 접속 정보는 환경 변수(PGHOST 등)로, 두 연결을 번갈아 사용.\n\n~~~python\nimport psycopg\n\ndef setup():\n    with psycopg.connect(autocommit=True) as c:\n        c.execute('DROP TABLE IF EXISTS acct')\n        c.execute('CREATE TABLE acct (id int PRIMARY KEY, branch text, bal int)')\n        c.execute(\"INSERT INTO acct VALUES (1,'A',100),(2,'A',200)\")\n\ndef reads(level):\n    setup()\n    t1, t2 = psycopg.connect(), psycopg.connect(autocommit=True)\n    t1.execute(f'SET TRANSACTION ISOLATION LEVEL {level}')\n    q = \"SELECT sum(bal), count(*) FROM acct WHERE branch='A'\"\n    first = t1.execute(q).fetchone()\n    t2.execute('UPDATE acct SET bal = bal + 50 WHERE id = 1')   # 커밋된 수정\n    t2.execute(\"INSERT INTO acct VALUES (3,'A',300)\")           # 커밋된 삽입\n    second = t1.execute(q).fetchone()\n    t1.commit(); t1.close(); t2.close()\n    return first, second\n\nrc = reads('READ COMMITTED');  print('RC', rc)   # → RC ((300, 2), (650, 3))\nrr = reads('REPEATABLE READ'); print('RR', rr)   # → RR ((300, 2), (300, 2))\nassert rc[0] != rc[1] and rr[0] == rr[1]\n\nt1, t2 = psycopg.connect(), psycopg.connect()   # 오손 읽기 시도\nt2.execute('UPDATE acct SET bal = 0 WHERE id = 1')                  # 미커밋\nt1.execute('SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED')\nprint(t1.execute('SELECT bal FROM acct WHERE id = 1').fetchone())   # → (150,) RC처럼 동작\n~~~\n\n## 4. 재현 ② 갱신 손실\n~~~python\nimport psycopg, threading, time\nfrom psycopg import errors\n\ndef setup():\n    with psycopg.connect(autocommit=True) as c:\n        c.execute('DROP TABLE IF EXISTS item')\n        c.execute('CREATE TABLE item (id int PRIMARY KEY, stock int)')\n        c.execute('INSERT INTO item VALUES (1, 10)')\n\ndef lost_update(level):              # 읽기 → 앱에서 -1 계산 → 쓰기\n    setup()\n    t1, t2 = psycopg.connect(), psycopg.connect()\n    for t in (t1, t2):\n        t.execute(f'SET TRANSACTION ISOLATION LEVEL {level}')\n    s1 = t1.execute('SELECT stock FROM item').fetchone()[0]\n    s2 = t2.execute('SELECT stock FROM item').fetchone()[0]\n    t1.execute('UPDATE item SET stock = %s', (s1 - 1,)); t1.commit()\n    try:\n        t2.execute('UPDATE item SET stock = %s', (s2 - 1,)); t2.commit(); res = 'T2 커밋'\n    except errors.SerializationFailure as e:\n        t2.rollback(); res = f'T2 실패 {e.sqlstate}'\n    return res, t1.execute('SELECT stock FROM item').fetchone()[0]\n\nprint(lost_update('READ COMMITTED'))    # → ('T2 커밋', 9)  2개 팔고 1만 감소\nprint(lost_update('REPEATABLE READ'))   # → ('T2 실패 40001', 9)\n\nsetup()                       # RC + 원자적 UPDATE: 대기 후 최신 행으로 재평가\nt1, t2 = psycopg.connect(), psycopg.connect()\nt2.execute(\"SET lock_timeout = '5s'\")\nt1.execute('UPDATE item SET stock = stock - 1')  # 행 잠금 보유\nth = threading.Thread(target=lambda: (t2.execute('UPDATE item SET stock = stock - 1'), t2.commit()))\nth.start(); time.sleep(0.5); t1.commit(); th.join()  # T2는 잠금 대기 후 진행\nstock = t1.execute('SELECT stock FROM item').fetchone()[0]\nassert stock == 8; print(stock)          # → 8\n~~~\n\n## 5. 재현 ③ 쓰기 치우침과 SSI, 재시도 패턴\n~~~python\nimport psycopg\nfrom psycopg import errors\n\ndef setup():\n    with psycopg.connect(autocommit=True) as c:\n        c.execute('DROP TABLE IF EXISTS doctor')\n        c.execute('CREATE TABLE doctor (name text PRIMARY KEY, on_call bool)')\n        c.execute(\"INSERT INTO doctor VALUES ('kim', true), ('lee', true)\")\n\ndef go_off(conn, me):                    # 불변식: 당직자 최소 1명\n    n = conn.execute('SELECT count(*) FROM doctor WHERE on_call').fetchone()[0]\n    if n >= 2:\n        conn.execute('UPDATE doctor SET on_call = false WHERE name = %s', (me,))\n\ndef write_skew(level):\n    setup()\n    t1, t2 = psycopg.connect(), psycopg.connect()\n    for t in (t1, t2):\n        t.execute(f'SET TRANSACTION ISOLATION LEVEL {level}')\n    go_off(t1, 'kim'); go_off(t2, 'lee')  # 둘 다 count=2, 서로 다른 행을 씀\n    out = []\n    for t in (t1, t2):\n        try: t.commit(); out.append('커밋')\n        except errors.SerializationFailure as e: out.append(e.sqlstate)\n    with psycopg.connect() as c:\n        return out, c.execute('SELECT count(*) FROM doctor WHERE on_call').fetchone()[0]\n\nprint(write_skew('REPEATABLE READ'))   # → (['커밋', '커밋'], 0)  불변식 위반\nprint(write_skew('SERIALIZABLE'))      # → (['커밋', '40001'], 1)  T2 철회\n\ndef run_tx(conn, fn, retries=5):       # 실패 시 트랜잭션 전체를 처음부터 재실행\n    for attempt in range(1, retries + 1):\n        try:\n            with conn.transaction():\n                conn.execute('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE')\n                fn(conn)\n            return attempt\n        except errors.SerializationFailure:\n            continue                   # 실무: 지수 백오프 + 지터\n    raise RuntimeError('재시도 초과')\n\nwith psycopg.connect(autocommit=True) as c:   # 실패한 T2(lee)를 다시 실행\n    print(run_tx(c, lambda x: go_off(x, 'lee')),\n          c.execute('SELECT count(*) FROM doctor WHERE on_call').fetchone()[0])  # → 1 1\n~~~\n- 재실행된 T2는 count=1을 보고 빠지지 않는다. 읽기에 따라 쓰기가 달라지므로 실패한 문장만 재전송하면 안 된다.\n\n## 6. DBMS별 구현 차이\n| 항목 | PostgreSQL 16 | MySQL 8.4 InnoDB | Oracle |\n|---|---|---|---|\n| 기본 수준 | READ COMMITTED | REPEATABLE READ | READ COMMITTED |\n| RR 의미 | 첫 문장 시점 스냅샷(SI), 동시 갱신 시 40001 | 일반 SELECT=첫 읽기 스냅샷, 잠금 읽기·UPDATE=최신 커밋 버전+넥스트키·갭 락 | 없음(READ ONLY 제공) |\n| SERIALIZABLE | SSI(술어 잠금 SIReadLock, 비차단) | autocommit 해제 시 일반 SELECT를 FOR SHARE로 변환(잠금 기반) | 트랜잭션 시작 시점 일관성, ORA-08177 |\n| 쓰기 치우침 | RR 허용, SERIALIZABLE 금지 | RR에서 일반 SELECT 기반이면 허용 | SERIALIZABLE도 허용(SI) |\n\n- MySQL RR의 UPDATE는 스냅샷에 안 보이던 최신 커밋 행에도 적용된다(공식 문서 예). 읽기-수정-쓰기 갱신 손실은 FOR UPDATE나 원자적 UPDATE로 막고, 잠금 문장과 일반 SELECT를 한 트랜잭션에 섞지 않는다(문서 권고).\n\n## 7. 실무 연결·최신 동향\n- 기본 RC에서 \"읽고 판단해서 쓰기\"는 모두 경쟁 조건 후보: 원자적 UPDATE, FOR UPDATE, 유일·배타 제약, 또는 그 트랜잭션만 SERIALIZABLE.\n- SERIALIZABLE 도입 시: 재시도 래퍼 필수, 트랜잭션은 짧게, 리포트는 READ ONLY DEFERRABLE(안전한 스냅샷까지 대기 후 실패 없이 실행), 40001 비율 관측.\n\n> 기술사 포인트: ANSI 표에 Berenson 비판(P0·P4·A5A·A5B), 쓰기 치우침 시간 순서, 제품별 실제 의미(PostgreSQL RR=SI·SERIALIZABLE=SSI, MySQL RR+갭 락, Oracle SERIALIZABLE=SI), 해결책(FOR UPDATE·충돌 물리화·SSI+재시도)을 더해야 완성 답이다.",
 "sum": "ANSI SQL-92는 오손 읽기·반복 불가 읽기·팬텀 세 현상으로 네 고립성 수준을 정의하지만, Berenson 외(1995)는 오손 쓰기·갱신 손실·쓰기 치우침을 누락한 모호한 정의라 비판하고 스냅샷 격리를 정의했다. PostgreSQL은 RR을 스냅샷 격리, SERIALIZABLE을 SSI로 구현하고, MySQL InnoDB는 RR에서 갭 락을, Oracle은 SI 기반 SERIALIZABLE을 쓰는 등 같은 이름도 의미가 다르다. 실무에서는 원자적 갱신·FOR UPDATE·제약으로 경쟁 조건을 막거나 SERIALIZABLE과 트랜잭션 전체 재시도를 함께 쓴다.",
 "essay": {
  "q": "트랜잭션 고립성 수준에 대하여 가. ANSI SQL-92 고립성 수준별 허용 이상 현상 나. ANSI 정의의 한계와 스냅샷 격리 다. 스냅샷 격리의 쓰기 치우침 사례와 해결 방안(PostgreSQL SSI 포함)을 설명하시오.",
  "intro": "고립성 수준은 동시성(처리량)과 정확성 사이의 계약이며, 같은 이름이라도 DBMS 구현에 따라 허용하는 이상 현상이 다르다.",
  "body": [
   "ANSI 4단계와 P1·P2·P3 허용 표, 각 현상의 두 세션 시간 순서 예",
   "Berenson 외(1995): 모호한 현상 정의(넓은·좁은 해석), P0·P4·A5A·A5B 추가, SI 정의, SI와 잠금 RR의 비교 불가성",
   "쓰기 치우침: 당직 의사 사례 시간 순서표, SI의 first-committer-wins가 못 잡는 이유(서로 다른 행 쓰기), 읽기 전용 이상",
   "해결: FOR UPDATE, 충돌 물리화·제약, SERIALIZABLE(SSI 위험 구조 감지, 40001)과 전체 재시도·백오프, 제품별 차이(PostgreSQL·MySQL·Oracle)"
  ],
  "concl": "기본 RC에 머물며 경쟁 조건을 개별 처리할지, SERIALIZABLE+재시도로 정확성을 DBMS에 맡길지는 불변식의 중요도와 충돌률로 정해야 하며, 금융·재고처럼 불변식이 핵심인 경로는 SSI를 기본으로 하는 것이 바람직하다고 본다.",
  "kw": [
   "오손 읽기",
   "반복 불가 읽기",
   "팬텀",
   "갱신 손실",
   "스냅샷 격리",
   "쓰기 치우침",
   "SSI",
   "40001",
   "재시도"
  ]
 },
 "rel": [
  "tx-mvcc",
  "tx-schedule",
  "tx-locking"
 ]
}
);
