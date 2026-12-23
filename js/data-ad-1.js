/* 데이터베이스 코넬 노트 데이터 (ad1) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "ad-distributed-db",
 "s": "ad",
 "area": "분산 DB",
 "title": "분산 데이터베이스와 투명성",
 "kw": [
  "단편화",
  "정확성 규칙",
  "할당·복제",
  "분산 투명성",
  "세미 조인",
  "분산 카탈로그",
  "연합 DB",
  "postgres_fdw"
 ],
 "cues": [
  [
   "분산 데이터베이스의 정의와 동질형·이질형의 차이는?",
   "네트워크로 연결된 여러 사이트에 물리적으로 흩어진 데이터를 논리적으로 하나의 DB처럼 관리·질의하는 시스템(분산 DBMS가 투명성 제공). 동질형은 모든 사이트가 같은 DBMS·스키마를 쓰고, 이질형은 DBMS·데이터 모델이 달라 게이트웨이·스키마 변환(전역 개념 스키마)이 필요하다. 이질형이면서 각 사이트가 자율성을 유지하면 연합(Federated) DB라 한다."
  ],
  [
   "단편화의 정확성 규칙 3가지는?",
   "① 완전성: 원본의 모든 튜플(수평)·속성(수직)이 적어도 한 단편에 속한다 ② 재구성: 수평은 합집합(∪), 수직은 키 조인(⋈)으로 원본을 손실 없이 복원 ③ 분리성: 수평 단편끼리 튜플이 겹치지 않고, 수직 단편은 기본키만 중복. 수평 술어에 NULL이 끼면 branch <> 'SEOUL' 같은 조건이 NULL 행을 빠뜨려 완전성이 깨진다."
  ],
  [
   "수평·수직·혼합 단편화를 관계 연산으로 표현하면?",
   "수평 단편 Rᵢ = σ조건ᵢ(R), 재구성 R = ∪Rᵢ. 수직 단편 Rⱼ = π키,속성집합ⱼ(R), 재구성 R = R₁ ⋈키 R₂. 혼합은 σ 후 π(또는 π 후 σ)로, 재구성은 조인과 합집합을 역순으로 적용한다. 술어는 단순 술어를 조합한 최소항(minterm) 술어로 정해야 완전성·분리성이 보장된다."
  ],
  [
   "분산 투명성 6가지는?",
   "① 위치 투명성: 데이터가 어느 사이트에 있는지 몰라도 됨 ② 분할(단편화) 투명성: 단편으로 나뉜 사실을 몰라도 됨 ③ 지역 사상 투명성: 지역 DBMS·물리 이름과 무관하게 전역 이름으로 접근 ④ 중복(복제) 투명성: 사본 수·일관성 유지를 몰라도 됨 ⑤ 장애 투명성: 사이트·통신 장애에도 트랜잭션 원자성 보장(2PC) ⑥ 병행 투명성: 여러 사이트의 동시 트랜잭션도 직렬 가능하게 수행."
  ],
  [
   "세미 조인이 유리한 조건을 비용식으로 쓰면?",
   "R(사이트 A) ⋈ S(사이트 B), 결과는 B에서 필요할 때 세미 조인은 ① π조인속성(S)를 A로 보내고 ② A에서 R ⋉ S를 구해 B로 보낸다. 비용 = |π조인속성(S)| + |R ⋉ S|. 이것이 R(필요한 열만 투영한 것)을 통째로 보내는 비용보다 작을 때, 즉 조인 선택도가 낮아 R이 크게 줄 때 유리하다. 대부분의 R 튜플이 짝이 있으면 오히려 왕복 비용만 늘어난다."
  ],
  [
   "연합 DB를 PostgreSQL에서 구현하는 방법과 주의점은?",
   "SQL/MED 표준 기반 FDW를 쓴다. postgres_fdw는 CREATE SERVER(원격 주소)·USER MAPPING(인증)·FOREIGN TABLE(또는 IMPORT FOREIGN SCHEMA)로 원격 테이블을 로컬처럼 질의하며 WHERE·집계·조인을 원격으로 밀어 넣는다(EXPLAIN VERBOSE의 Remote SQL로 확인). 주의: 밀어 넣지 못하는 함수·조인은 행을 모두 끌어오고, use_remote_estimate 없으면 원격 통계를 모르며, 원격 쓰기는 원자적 커밋(2PC)이 기본 제공되지 않는다."
  ]
 ],
 "notes": "## 1. 정의와 장단점\n- 분산 DB: 여러 사이트에 흩어진 데이터를 **하나의 논리 DB**로 보이게 하는 시스템. 분산 DBMS가 전역 카탈로그·분산 질의 처리·분산 트랜잭션·복제 관리를 맡는다.\n- 장점: 지역 자율성, 가용성(사본), 지역 데이터의 빠른 접근, 점진적 확장. 단점: 설계(단편화·할당) 복잡, 통신 비용, 분산 교착·원자적 커밋 문제, 보안·운영 복잡도.\n- 동질형(같은 DBMS) vs 이질형(다른 DBMS·모델). 이질형 + 사이트 자율성 = **연합(Federated) DB**: 전역 스키마는 일부만 통합하고 각 DB는 독립 운영.\n\n## 2. 단편화와 정확성 규칙\n| 유형 | 정의 | 재구성 | 분리성 |\n|---|---|---|---|\n| 수평 | Rᵢ = σpᵢ(R) | R = R₁ ∪ R₂ ∪ … | 튜플이 겹치지 않음 |\n| 수직 | Rⱼ = π키,Aⱼ(R) | R = R₁ ⋈키 R₂ | 키만 중복 |\n| 혼합 | σ 후 π (또는 반대) | 역순으로 ⋈·∪ | 둘 다 적용 |\n\n- 수평 술어는 단순 술어의 **최소항(minterm)** 으로 만들어야 완전성·분리성이 동시에 보장된다. 아래는 NULL 하나가 완전성을 깨는 예.\n\n~~~sql\nCREATE TABLE emp (eno int PRIMARY KEY, name text, branch text, salary int);\nINSERT INTO emp VALUES (1,'김','SEOUL',4200),(2,'이','BUSAN',3800),(3,'박','SEOUL',3600),\n                       (4,'최','DAEGU',4500),(5,'정',NULL,3900);\n-- 잘못된 수평 단편: <> 는 NULL 행을 어느 쪽에도 넣지 않는다\nCREATE TABLE h1 AS SELECT * FROM emp WHERE branch = 'SEOUL';\nCREATE TABLE h2 AS SELECT * FROM emp WHERE branch <> 'SEOUL';\nSELECT eno FROM emp EXCEPT (SELECT eno FROM h1 UNION ALL SELECT eno FROM h2);\n-- → 1행: 5  (완전성 위반)\n-- 고친 단편: IS DISTINCT FROM 으로 보집합을 정확히\nCREATE TABLE h2_ok AS SELECT * FROM emp WHERE branch IS DISTINCT FROM 'SEOUL';\nSELECT (SELECT count(*) FROM (SELECT * FROM emp EXCEPT (SELECT * FROM h1 UNION ALL SELECT * FROM h2_ok)) x) AS missing,\n       (SELECT count(*) FROM (SELECT eno FROM h1 INTERSECT SELECT eno FROM h2_ok) y) AS overlap;\n-- → missing 0, overlap 0  (완전성·분리성 만족)\n-- 수직 단편: 키를 양쪽에 두고 조인으로 재구성\nCREATE TABLE v1 AS SELECT eno, name, branch FROM emp;\nCREATE TABLE v2 AS SELECT eno, salary FROM emp;\nSELECT count(*) AS diff FROM (\n  (SELECT * FROM emp EXCEPT SELECT eno, name, branch, salary FROM v1 JOIN v2 USING (eno))\n  UNION ALL\n  (SELECT eno, name, branch, salary FROM v1 JOIN v2 USING (eno) EXCEPT SELECT * FROM emp)) d;\n-- → diff 0  (무손실 재구성)\n~~~\n\n## 3. 할당·복제와 투명성\n- 할당: 단편을 어느 사이트에 둘지. 비중복(단편당 1곳) / 부분 중복 / 완전 중복. 읽기가 많으면 복제 이득, 갱신이 많으면 사본 동기화 비용이 커진다.\n\n| 투명성 | 사용자가 몰라도 되는 것 | 구현 수단 |\n|---|---|---|\n| 위치 | 데이터가 있는 사이트 | 전역 카탈로그·이름 해석 |\n| 분할 | 단편으로 나뉜 사실 | 뷰(∪·⋈)·질의 재작성 |\n| 지역 사상 | 지역 DBMS·지역 이름 | 사상 스키마·게이트웨이 |\n| 중복 | 사본 수와 동기화 | 복제 관리자(ROWA·쿼럼) |\n| 장애 | 사이트·링크 장애 | 2PC·회복 프로토콜 |\n| 병행 | 다른 사이트의 동시 실행 | 분산 2PL·타임스탬프 |\n\n- 분산 카탈로그: 중앙 집중(단일 장애점) / 완전 복제(갱신 비용) / 분할(각 사이트가 자기 것만) / 혼합(R*의 출생지 사이트 방식: 객체를 만든 사이트가 위치 정보를 영구 보관).\n\n## 4. 분산 질의 처리와 세미 조인\n- 단계: 질의 분해 → 데이터 지역화(전역 릴레이션을 단편식으로 치환·불필요 단편 제거) → 전역 최적화(통신 비용 중심) → 지역 최적화.\n- 비용 = 통신 비용(바이트·메시지 수)이 지배적이라 가정하는 것이 고전 모형. 아래는 결과를 사이트 B에서 받는 조인의 전략별 전송량.\n\n~~~python\nimport random\nrandom.seed(7)\n# 사이트 A: EMP(eno, name, dno, 기타) 10,000행 × 100B / 조인·결과에 필요한 열(eno, name, dno) = 28B\n# 사이트 B: DEPT(dno, dname, loc) 100행 × 40B / 결과 행 = eno 4 + name 20 + dname 20 = 44B\nEMP = [(e, f'emp{e}', random.randrange(100)) for e in range(10_000)]\nDEPT = [(d, f'dept{d}', '부산' if d < 5 else '서울') for d in range(100)]\n\ndef strategies(pred):\n    dept = [d for d in DEPT if pred(d)]\n    dmap = {d[0]: d[1] for d in dept}\n    result = sorted((e[0], e[1], dmap[e[2]]) for e in EMP if e[2] in dmap)\n    reduced = [e for e in EMP if e[2] in dmap]            # EMP ⋉ σDEPT (사이트 A에서 계산)\n    cost = {\n        '① EMP 전체 전송': len(EMP) * 100,\n        '② EMP 필요 열만 전송': len(EMP) * 28,\n        '③ σDEPT를 A로, 결과를 B로': len(dept) * 40 + len(result) * 44,\n        '④ 세미 조인': len(dept) * 4 + len(reduced) * 28,\n    }\n    return len(result), cost\n\nfor label, pred in [('loc=부산(5%)', lambda d: d[2] == '부산'), ('전체 부서', lambda d: True)]:\n    n, cost = strategies(pred)\n    best = min(cost, key=cost.get)\n    print(label, '결과', n, '행 → 최적:', best)\n    for k, v in cost.items():\n        print(f'   {k:18s} {v:>9,} B')\n# → loc=부산(5%) 결과 498 행 → 최적: ④ 세미 조인\n# →    ① 1,000,000 B / ② 280,000 B / ③ 22,112 B / ④ 13,964 B\n# → 전체 부서 결과 10000 행 → 최적: ② EMP 필요 열만 전송\n# →    ① 1,000,000 B / ② 280,000 B / ③ 444,000 B / ④ 280,400 B\n# →    (세미 조인으로 줄지 않으니 π(DEPT) 400B만 더 든다)\n~~~\n\n## 5. 연합 DB와 postgres_fdw\n- SQL/MED(ISO/IEC 9075-9)의 외부 데이터 래퍼(FDW). postgres_fdw는 조건·집계·조인을 원격으로 밀어 넣는다(pushdown). 접속 정보는 환경 변수(PGHOST 등)·서버 옵션으로.\n\n~~~sql\n-- 같은 서버 안에 '부산 지점' DB를 하나 더 만들어 원격 사이트처럼 쓴다\nSELECT current_database() AS hq, current_database() || '_busan' AS busan,\n       current_setting('unix_socket_directories') AS sock \\gset\nCREATE DATABASE :\"busan\";\n\\c :busan\nCREATE TABLE emp_busan (eno int PRIMARY KEY, name text, branch text, salary int);\nINSERT INTO emp_busan SELECT g, '부산'||g, 'BUSAN', 3000 + g % 7 * 100 FROM generate_series(1, 1000) g;\n\\c :hq\nCREATE TABLE emp_seoul (eno int PRIMARY KEY, name text, branch text, salary int);\nINSERT INTO emp_seoul SELECT g, '서울'||g, 'SEOUL', 3500 + g % 5 * 100 FROM generate_series(1001, 3000) g;\nCREATE EXTENSION postgres_fdw;\nCREATE SERVER busan_srv FOREIGN DATA WRAPPER postgres_fdw\n  OPTIONS (host :'sock', dbname :'busan', use_remote_estimate 'true');  -- 실무: 원격 host·port\nCREATE USER MAPPING FOR CURRENT_USER SERVER busan_srv;\nCREATE FOREIGN TABLE emp_busan (eno int, name text, branch text, salary int)\n  SERVER busan_srv OPTIONS (table_name 'emp_busan');\n-- 수평 단편을 UNION ALL 뷰로 묶으면 위치·분할 투명성\nCREATE VIEW emp AS SELECT * FROM emp_seoul UNION ALL SELECT * FROM emp_busan;\nSELECT branch, count(*), avg(salary)::int FROM emp GROUP BY branch ORDER BY branch;\n-- → BUSAN 1000 3300 / SEOUL 2000 3700\nEXPLAIN (VERBOSE, COSTS OFF) SELECT branch, count(*) FROM emp_busan GROUP BY branch;\n-- → Foreign Scan / Relations: Aggregate on (public.emp_busan)\n--   Remote SQL: SELECT branch, count(*) FROM public.emp_busan GROUP BY 1   (집계까지 원격 수행)\nSELECT postgres_fdw_disconnect_all();\nDROP DATABASE :\"busan\" WITH (FORCE);\n~~~\n\n## 6. 실무 연결·최신 동향\n- 오늘날 \"분산 DB\"는 ① 샤딩 미들웨어(Citus, Vitess) ② 분산 SQL(Spanner, CockroachDB, YugabyteDB, TiDB) ③ 연합 질의 엔진(Trino 등)·FDW로 나뉜다. 고전 이론의 단편화·지역화·통신 비용 최적화는 샤드 키 설계·파티션 제거·pushdown으로 그대로 이어진다.\n- 쿠버네티스 운영 관점: 사이트 = 존/리전. 교차 리전 조인은 지연이 지배하므로 \"같이 조회되는 데이터는 같은 샤드에\"(공동 배치)가 설계 원칙이다.\n\n> 기술사 포인트: 단편화는 \"정의(σ·π) → 정확성 3규칙 → 재구성식\" 순으로, 질의 처리는 세미 조인 비용식을 숫자로 계산해 \"언제 유리하고 언제 불리한가\"까지 쓰면 변별된다.",
 "sum": "분산 DB는 흩어진 데이터를 단편화·할당·복제로 배치하고, 6가지 투명성으로 하나의 논리 DB처럼 보이게 한다. 단편화는 완전성·재구성·분리성을 지켜야 하며(NULL 주의), 분산 질의 처리는 통신 비용이 지배적이라 세미 조인 같은 축소 전략을 선택도에 따라 고른다. PostgreSQL에서는 postgres_fdw로 연합 DB를 만들고 pushdown 여부를 EXPLAIN VERBOSE로 확인한다.",
 "essay": {
  "q": "분산 데이터베이스에 대하여 가. 단편화 유형과 정확성 규칙 나. 분산 투명성의 종류 다. 세미 조인 기반 분산 질의 최적화와 적용 조건을 설명하시오.",
  "intro": "클라우드·멀티 리전 환경에서 데이터는 물리적으로 분산되지만 애플리케이션은 단일 DB처럼 쓰기를 원한다. 분산 DBMS는 단편화·할당과 투명성으로 이 간극을 메운다.",
  "body": [
   "단편화: 수평 σ·수직 π·혼합, 최소항 술어, 정확성 규칙(완전성·재구성·분리성)과 재구성식",
   "할당·복제: 비중복·부분·완전 중복, 읽기/갱신 비율에 따른 선택, 분산 카탈로그 방식",
   "투명성 6가지(위치·분할·지역 사상·중복·장애·병행)와 각 구현 수단(카탈로그·뷰·2PC·분산 2PL)",
   "분산 질의 처리: 분해→지역화→전역 최적화, 세미 조인 비용식 |π(S)|+|R⋉S| < |R|과 수치 예, 불리한 경우"
  ],
  "concl": "분산의 본질은 통신 비용과 일관성의 맞교환이며, 실무에서는 접근 패턴에 맞춘 샤드 키·공동 배치와 pushdown 확인이 고전 이론의 현대적 적용이다.",
  "kw": [
   "수평 단편화",
   "수직 단편화",
   "완전성",
   "재구성",
   "분리성",
   "위치 투명성",
   "세미 조인",
   "통신 비용",
   "postgres_fdw"
  ]
 },
 "rel": [
  "ad-sharding",
  "ad-distributed-tx",
  "tx-partitioning"
 ]
},
{
 "id": "ad-distributed-tx",
 "s": "ad",
 "area": "분산 DB",
 "title": "분산 트랜잭션: 2PC·3PC·사가",
 "kw": [
  "원자적 커밋",
  "2단계 커밋",
  "블로킹",
  "PREPARE TRANSACTION",
  "3PC",
  "XA",
  "사가 패턴",
  "트랜잭셔널 아웃박스"
 ],
 "cues": [
  [
   "2단계 커밋(2PC)의 절차와 로그 기록 시점은?",
   "1단계(준비·투표): 조정자가 <begin>을 기록하고 PREPARE를 보내면, 각 참여자는 REDO·UNDO 로그와 <ready>를 디스크에 강제 기록한 뒤 YES(또는 <abort> 후 NO)로 응답한다. 2단계(결정): 전원 YES면 조정자가 <commit>을 강제 기록(커밋 지점)하고 COMMIT을, 하나라도 NO·시간 초과면 ABORT를 보낸다. 참여자는 결정을 기록·반영하고 ACK, 조정자는 ACK를 다 받으면 <end>를 기록한다."
  ],
  [
   "2PC가 블로킹 프로토콜인 이유와 완화책은?",
   "READY(YES 투표) 상태 참여자는 일방적으로 커밋도 철회도 할 수 없다. 이때 조정자가 결정을 보내기 전에 죽으면 결정을 알 때까지 잠금을 쥔 채 기다린다(in-doubt). 완화: ① 협력적 종료 프로토콜(동료 중 결정을 안 쪽이나 아직 투표 안 한 쪽이 있으면 해소, 전원 READY면 여전히 블로킹) ② 조정자 로그 복제·빠른 복구 ③ 조정자 자체를 Paxos/Raft 그룹으로 복제(Spanner) ④ 수동 해소(PostgreSQL pg_prepared_xacts 확인 후 COMMIT/ROLLBACK PREPARED)."
  ],
  [
   "PostgreSQL에서 2PC 참여자 역할은 어떻게 하는가? 운영상 주의점은?",
   "BEGIN → 작업 → PREPARE TRANSACTION 'gid'로 준비(세션과 분리되어 디스크에 보존, 재시작에도 유지) → 조정자가 COMMIT PREPARED 또는 ROLLBACK PREPARED 'gid'. max_prepared_transactions가 0(기본)이면 쓸 수 없다. 방치된 준비 트랜잭션은 잠금을 계속 쥐고 VACUUM이 오래된 튜플을 못 지워 테이블 팽창·XID 랩어라운드 위험을 만들므로 pg_prepared_xacts의 prepared 시각을 감시해야 한다."
  ],
  [
   "3단계 커밋(3PC)은 무엇을 해결하고 왜 실무에서 드문가?",
   "CanCommit → PreCommit → DoCommit으로 \"모두가 커밋에 동의했음을 아는\" 사전 커밋 단계를 넣어, 조정자 장애 시에도 참여자끼리 시간 초과로 결론을 낼 수 있게 한 비블로킹 프로토콜이다. 그러나 메시지 지연 상한이 있는 동기 네트워크·분할 없음을 가정해, 네트워크 분할 시 양쪽이 서로 다른 결정을 내릴 수 있고 왕복이 하나 늘어 지연이 커진다. 그래서 실무는 2PC + 합의 기반 복제를 택한다."
  ],
  [
   "사가 패턴의 코레오그래피와 오케스트레이션 차이, 보상 트랜잭션 설계 원칙은?",
   "사가는 긴 비즈니스 트랜잭션을 지역 트랜잭션의 연쇄로 나누고 실패 시 완료 단계를 역순 보상한다(원자성은 의미적, 고립성은 없음). 코레오그래피는 각 서비스가 이벤트를 구독해 다음 단계를 진행(결합 낮음, 흐름 파악·순환 위험), 오케스트레이션은 중앙 조정자가 상태 기계로 명령(흐름 명확, 조정자 집중). 보상은 ① 멱등 ② 재시도 가능 ③ 의미적 취소(환불·취소 이벤트)로 설계하고, 되돌릴 수 없는 단계는 마지막(피벗 이후)에 둔다."
  ],
  [
   "트랜잭셔널 아웃박스가 해결하는 문제와 멱등성이 필요한 이유는?",
   "DB 갱신과 메시지 발행을 각각 하면 둘 중 하나만 성공하는 이중 쓰기(dual write) 문제가 생긴다. 아웃박스는 비즈니스 테이블과 outbox 테이블을 같은 지역 트랜잭션으로 쓰고, 릴레이(폴링 또는 Debezium 같은 CDC로 WAL 읽기)가 나중에 발행한다. 발행은 최소 한 번(at-least-once)이라 중복이 생기므로 소비자는 메시지 ID·멱등 키로 중복을 걸러야 한다."
  ]
 ],
 "notes": "## 1. 원자적 커밋 문제\n- 여러 사이트(샤드·서비스)에 걸친 트랜잭션이 **전부 커밋 또는 전부 철회**되어야 한다. 각 사이트는 자기 결정만 알고 독립적으로 실패한다.\n- 해법 계열: ① 원자적 커밋 프로토콜(2PC·3PC, XA) ② 합의 + 2PC(Spanner식) ③ 원자성을 완화한 사가·TCC + 아웃박스(마이크로서비스).\n\n## 2. 2단계 커밋과 상태 전이\n| 주체 | 상태 전이 | 강제 기록 로그 | 장애 후 복구 규칙 |\n|---|---|---|---|\n| 조정자 | INIT → WAIT → COMMIT/ABORT → END | <commit>/<abort> | 결정 기록 있으면 재전송, 없으면 ABORT |\n| 참여자 | INIT → READY → COMMITTED/ABORTED | <ready>, 결정 | READY면 조정자·동료에게 질의 |\n| 참여자(NO) | INIT → ABORTED | <abort> | 일방 철회 가능 |\n\n- 비용: 메시지 4n개, 참여자 강제 기록 2회 + 조정자 1회. 최적화: 추정 철회(결정 기록 없으면 ABORT로 간주), 읽기 전용 참여자는 1단계에서 빠짐.\n\n~~~python\n# 2PC 상태 전이: 조정자 C, 참여자 P1~P3 (<ready>·<commit> 등은 강제 기록이라 가정)\nclass P:\n    def __init__(s, name, yes=True): s.name, s.yes, s.state = name, yes, 'INIT'\n    def prepare(s):                          # 1단계 투표: <ready> 또는 <abort> 기록 후 응답\n        s.state = 'READY' if s.yes else 'ABORTED'\n        return s.yes\n\ndef two_pc(ps, crash=None, deliver=None):\n    clog = ['begin']\n    votes = [p.prepare() for p in ps]\n    if crash == 'before_decision':\n        return clog\n    d = 'commit' if all(votes) else 'abort'\n    clog.append(d)                           # 커밋 지점\n    for p in ps:\n        if p.state == 'READY' and (deliver is None or p.name in deliver):\n            p.state = 'COMMITTED' if d == 'commit' else 'ABORTED'\n    return clog + (['end'] if crash is None else [])\n\ndef terminate(p, ps):                        # 협력적 종료: READY 참여자가 동료에게 질의\n    peers = {q.state for q in ps if q is not p}\n    if 'COMMITTED' in peers: return 'COMMIT'\n    if peers & {'ABORTED', 'INIT'}: return 'ABORT'\n    return 'BLOCKED'                         # 전원 READY → 조정자 복구까지 잠금 유지\n\ndef recover(clog):                           # 조정자 재시작: 결정 기록 없으면 추정 철회\n    return '없음' if 'end' in clog else ('COMMIT 재전송' if 'commit' in clog else 'ABORT 전송')\n\ndef run(title, ps, **kw):\n    clog = two_pc(ps, **kw)\n    print(title, clog, ' '.join(f'{p.name}={p.state}' for p in ps))\n    return clog\n\nrun('① 전원 YES', [P('P1'), P('P2'), P('P3')])\nrun('② P2가 NO', [P('P1'), P('P2', False), P('P3')])\nps = [P('P1'), P('P2'), P('P3')]\nc = run('③ 결정 전 C 다운', ps, crash='before_decision')\nprint('   P1 종료 프로토콜:', terminate(ps[0], ps), '/ C 복구:', recover(c))\nps = [P('P1'), P('P2'), P('P3')]\nc = run('④ P1에만 COMMIT 후 C 다운', ps, crash='mid', deliver={'P1'})\nprint('   P2 종료 프로토콜:', terminate(ps[1], ps), '/ C 복구:', recover(c))\nassert terminate(ps[1], ps) == 'COMMIT'\n# → ① 전원 YES ['begin', 'commit', 'end'] P1=COMMITTED P2=COMMITTED P3=COMMITTED\n# → ② P2가 NO ['begin', 'abort', 'end'] P1=ABORTED P2=ABORTED P3=ABORTED\n# → ③ 결정 전 C 다운 ['begin'] P1=READY P2=READY P3=READY\n# →    P1 종료 프로토콜: BLOCKED / C 복구: ABORT 전송\n# → ④ P1에만 COMMIT 후 C 다운 ['begin', 'commit'] P1=COMMITTED P2=READY P3=READY\n# →    P2 종료 프로토콜: COMMIT / C 복구: COMMIT 재전송\n~~~\n\n## 3. PostgreSQL PREPARE TRANSACTION 실행\n- PostgreSQL은 참여자 기능만 제공하고 조정자는 트랜잭션 관리자(JTA, Citus 등)가 맡는다. max_prepared_transactions > 0 필요.\n\n~~~sql\nCREATE TABLE account (id int PRIMARY KEY, balance int CHECK (balance >= 0));\nINSERT INTO account VALUES (1, 1000), (2, 500);\n-- ① 1단계: 작업 후 준비(YES 투표). 이후 세션은 트랜잭션과 분리된다\nBEGIN;\nUPDATE account SET balance = balance - 300 WHERE id = 1;\nPREPARE TRANSACTION 'xfer-42@shard-a';\nSELECT balance FROM account WHERE id = 1;            -- → 1000 (아직 커밋 전)\n-- ② 접속을 끊었다 다시 붙어도(조정자 재시작 흉내) 준비 상태는 남는다\n\\c\nSELECT gid FROM pg_prepared_xacts WHERE database = current_database();   -- → xfer-42@shard-a\n-- ③ in-doubt 동안 잠금 유지: 같은 행 갱신은 기다리다 시간 초과\nSET lock_timeout = '300ms';\nUPDATE account SET balance = balance + 1 WHERE id = 1;   -- ERROR: canceling statement due to lock timeout\nRESET lock_timeout;\nSELECT relation::regclass, mode FROM pg_locks\nWHERE pid IS NULL AND database = (SELECT oid FROM pg_database WHERE datname = current_database())\nORDER BY 1;\n-- → account RowExclusiveLock / account_pkey RowExclusiveLock (pid 없는 = 준비된 트랜잭션 소유)\n-- ④ 2단계: 조정자의 결정 전달\nCOMMIT PREPARED 'xfer-42@shard-a';\nSELECT id, balance FROM account ORDER BY id;          -- → (1, 700), (2, 500)\n-- ⑤ 철회 결정이면\nBEGIN;\nUPDATE account SET balance = balance + 300 WHERE id = 2;\nPREPARE TRANSACTION 'xfer-43@shard-b';\nROLLBACK PREPARED 'xfer-43@shard-b';\nSELECT balance FROM account WHERE id = 2;             -- → 500\nSELECT count(*) FROM pg_prepared_xacts WHERE database = current_database();   -- → 0\n~~~\n\n## 4. 3PC·XA·사가·TCC 비교\n| 방식 | 원자성 | 고립성 | 블로킹 | 적합한 곳 |\n|---|---|---|---|---|\n| 2PC | 엄격 | 잠금으로 보장 | 조정자 장애 시 | 같은 조직의 DB·샤드 간 |\n| 3PC | 엄격 | 보장 | 분할 없을 때 비블로킹 | 이론·제한된 환경 |\n| 2PC + Paxos (Spanner) | 엄격 | 외부 일관성 | 그룹 과반 살아 있으면 없음 | 분산 SQL |\n| 사가 | 의미적(보상) | 없음(중간 상태 노출) | 없음 | 마이크로서비스 장기 흐름 |\n| TCC | 의미적(예약 후 확정) | 예약으로 부분 보장 | 예약 만료로 해소 | 재고·좌석 예약 |\n\n- XA: X/Open의 트랜잭션 관리자(TM)↔자원 관리자(RM) 인터페이스(xa_prepare·xa_commit·xa_recover 등). Java는 JTA. 이기종 자원을 묶지만 TM이 병목·단일 장애점이 되기 쉽다.\n- 사가의 고립성 부재 대응: 의미적 잠금(PENDING 상태), 교환 가능한 갱신, 재읽기 검증.\n\n~~~python\n# 오케스트레이션 사가 + 멱등 키: 실패하면 완료된 단계를 역순으로 보상\nstock, wallet, shipped, seen = {'book': 1}, {'ck': 30_000}, [], set()\n\ndef once(name, key, fn):                     # (단계, 주문ID)를 한 번만 반영 — 실무: UNIQUE 제약 테이블\n    if (name, key) in seen:\n        return 'dup'\n    fn(); seen.add((name, key)); return 'ok'\n\ndef reserve(o):   stock['book'] -= 1\ndef unreserve(o): stock['book'] += 1\ndef charge(o):\n    if wallet['ck'] < o['price']:\n        raise RuntimeError('잔액 부족')\n    wallet['ck'] -= o['price']\ndef refund(o):    wallet['ck'] += o['price']\ndef ship(o):      shipped.append(o['id'])\nSTEPS = [(reserve, unreserve), (charge, refund), (ship, None)]\n\ndef saga(o):\n    done, trace = [], []\n    for act, comp in STEPS:\n        try:\n            trace.append(act.__name__ + ':' + once(act.__name__, o['id'], lambda: act(o)))\n            done.append(comp)\n        except RuntimeError as e:\n            trace.append(f'{act.__name__}:FAIL({e})')\n            for c in reversed(done):         # 보상도 멱등·재시도 가능해야 한다\n                trace.append(c.__name__ + ':' + once(c.__name__, o['id'], lambda: c(o)))\n            return 'COMPENSATED', trace\n    return 'DONE', trace\n\nprint(saga({'id': 'o1', 'price': 50_000}), stock, wallet)\nprint(saga({'id': 'o2', 'price': 20_000}))\nprint('같은 메시지 재전달:', once('charge', 'o2', lambda: charge({'price': 20_000})), stock, wallet, shipped)\nassert stock['book'] == 0 and wallet['ck'] == 10_000 and shipped == ['o2']\n# → ('COMPENSATED', ['reserve:ok', 'charge:FAIL(잔액 부족)', 'unreserve:ok']) {'book': 1} {'ck': 30000}\n# → ('DONE', ['reserve:ok', 'charge:ok', 'ship:ok'])\n# → 같은 메시지 재전달: dup {'book': 0} {'ck': 10000} ['o2']\n~~~\n\n## 5. 실무 연결·최신 동향\n- 아웃박스 + CDC: 주문 행과 outbox 행을 한 트랜잭션에 쓰고 Debezium 등이 WAL(논리 복제 슬롯)을 읽어 Kafka로 발행 → 이중 쓰기 제거, 소비자는 멱등 처리.\n- 분산 SQL(Spanner, CockroachDB 등)은 참여자를 합의 그룹으로 복제해 블로킹을 없애는 대신 교차 리전 쓰기 지연을 치른다.\n- 운영: 오래된 pg_prepared_xacts 알림, postgres_fdw는 원격 쓰기를 2PC로 묶지 않음.\n\n> 기술사 포인트: 2PC는 \"단계별 메시지·로그·상태 전이표 + 조정자 장애 시나리오(블로킹)\"를, 사가는 \"보상·멱등·아웃박스\"를 함께 써야 하며, 결론에서 '같은 DB 경계 안은 2PC/분산 SQL, 서비스 경계를 넘으면 사가'로 선택 기준을 밝힌다.",
 "sum": "분산 트랜잭션의 원자적 커밋은 2PC가 표준 해법이며, 준비 단계에서 <ready>를 강제 기록한 참여자는 조정자 결정 없이는 움직일 수 없어 조정자 장애 시 블로킹된다. 3PC는 분할 없는 네트워크를 가정해 실무에서 드물고, 분산 SQL은 2PC를 합의 그룹 위에 올려 블로킹을 없앤다. 마이크로서비스에서는 보상 기반 사가·TCC와 트랜잭셔널 아웃박스·멱등 소비로 최종 일관성을 확보한다.",
 "essay": {
  "q": "분산 트랜잭션에 대하여 가. 2단계 커밋(2PC)의 동작 절차와 상태 전이 나. 조정자 장애 시 블로킹 문제와 해결 방안 다. 마이크로서비스 환경의 사가 패턴과 2PC 비교를 설명하시오.",
  "intro": "데이터가 여러 DB·서비스로 나뉘면 하나의 비즈니스 작업이 여러 지역 트랜잭션에 걸치며, 전부 또는 전무를 보장하는 원자적 커밋 프로토콜이 필요하다.",
  "body": [
   "2PC 절차: 준비(투표)·결정 단계, 강제 기록 로그(<ready>, <commit>), 조정자·참여자 상태 전이표, 추정 철회 최적화",
   "블로킹: READY 참여자의 불확실 구간, 협력적 종료 프로토콜의 한계, 3PC와 네트워크 분할 문제, 합의 그룹 기반 2PC(Spanner)",
   "PostgreSQL 적용: PREPARE TRANSACTION·COMMIT PREPARED, pg_prepared_xacts 감시, 방치 시 잠금·VACUUM 영향",
   "사가: 코레오그래피·오케스트레이션, 보상 트랜잭션·멱등성, 트랜잭셔널 아웃박스·CDC, TCC와의 비교표"
  ],
  "concl": "강한 원자성이 필요한 DB 경계 안에서는 2PC(가능하면 합의 기반 분산 SQL)를, 자율적인 서비스 경계를 넘는 흐름은 사가 + 아웃박스 + 멱등성으로 설계하는 것이 가용성과 일관성의 현실적 균형이다.",
  "kw": [
   "2단계 커밋",
   "준비 단계",
   "커밋 지점",
   "블로킹",
   "협력적 종료",
   "3PC",
   "사가",
   "보상 트랜잭션",
   "아웃박스"
  ]
 },
 "rel": [
  "ad-distributed-db",
  "tx-transaction",
  "ad-newsql"
 ]
},
{
 "id": "ad-replication",
 "s": "ad",
 "area": "분산 DB",
 "title": "복제 구조와 복제 지연",
 "kw": [
  "동기·비동기 복제",
  "단일 리더",
  "리더리스",
  "WAL 스트리밍",
  "논리 복제",
  "복제 지연",
  "쿼럼",
  "스플릿 브레인"
 ],
 "cues": [
  [
   "동기·비동기·반동기 복제의 차이와 맞바꾸는 것은?",
   "동기: 사본이 기록(또는 적용)을 확인한 뒤 커밋 응답 → 장애 조치 시 데이터 손실(RPO) 0이지만 지연이 늘고 사본 장애가 쓰기를 멈춘다. 비동기: 로컬 커밋 즉시 응답 → 빠르지만 승격 시 마지막 몇 트랜잭션이 사라질 수 있다. 반동기: 하나 이상의 사본 수신만 기다리고 시간 초과 시 비동기로 후퇴(MySQL은 기본 10초 후 비동기 전환, AFTER_SYNC가 기본). PostgreSQL은 synchronous_commit(remote_write·on·remote_apply)과 synchronous_standby_names의 FIRST k / ANY k로 수준을 고른다."
  ],
  [
   "단일 리더·다중 리더·리더리스 복제를 비교하면?",
   "단일 리더: 모든 쓰기가 리더로, 순서가 하나라 충돌 없음, 리더 장애 시 장애 조치 필요(PostgreSQL 스트리밍, MySQL). 다중 리더: 여러 리전에서 쓰기 가능해 지연·가용성 유리하지만 동시 쓰기 충돌 해결(LWW·CRDT·애플리케이션 병합)이 필수. 리더리스(Dynamo 계열): 클라이언트가 N개 중 W개에 쓰고 R개에서 읽으며 읽기 복구·안티엔트로피로 수렴, 장애 조치가 없지만 일관성은 쿼럼·버전 관리에 의존(Cassandra, Riak)."
  ],
  [
   "물리(WAL 스트리밍) 복제와 논리 복제의 차이는?",
   "물리 복제는 WAL 바이트를 그대로 재생해 클러스터 전체를 블록 단위로 동일하게 만든다(같은 메이저 버전·아키텍처, 대기 서버는 읽기 전용, 일부 테이블만 선택 불가). 논리 복제는 WAL을 논리 디코딩해 행 변경(INSERT/UPDATE/DELETE)을 publication→subscription으로 보낸다(테이블 단위 선택, 메이저 버전 간 가능 → 무중단 업그레이드·CDC, 구독자 쓰기 가능). 단 논리 복제는 DDL·시퀀스를 복제하지 않고 wal_level=logical이 필요하다."
  ],
  [
   "복제 지연이 만드는 이상 3가지와 해결책은?",
   "① 자기 쓰기 읽기(read-your-writes) 위반: 방금 쓴 값이 팔로워에서 안 보임 → 쓴 사용자는 일정 시간 리더에서 읽거나, 커밋 LSN 토큰 이상 적용된 복제본으로 라우팅 ② 단조 읽기 위반: 다른 복제본을 오가며 시간이 거꾸로 감 → 사용자별 고정 복제본(sticky) 또는 본 LSN 이상인 곳에서만 읽기 ③ 일관된 접두사 위반: 인과적으로 앞선 쓰기보다 뒤 쓰기가 먼저 보임(샤드 간) → 인과 관련 쓰기를 같은 파티션에, 또는 인과 메타데이터(버전 벡터)."
  ],
  [
   "쿼럼 R+W>N의 의미와 한계는?",
   "N개 사본 중 W개에 쓰고 R개에서 읽을 때 R+W>N이면 읽기 집합과 쓰기 집합이 반드시 한 노드 이상 겹쳐 최신 버전을 하나는 읽는다(비둘기집 원리). 예: N=3, W=2, R=2. 한계: ① 느슨한 쿼럼(sloppy quorum)·힌트 핸드오프 중에는 겹침 보장이 깨짐 ② 동시 쓰기는 여전히 충돌 해결 필요 ③ 쓰기 실패 시 일부 노드에 남은 값이 롤백되지 않음 ④ 선형화 가능성까지는 보장하지 않음(읽기 복구 동기화 등 추가 필요)."
  ],
  [
   "스플릿 브레인이란? 장애 조치에서 어떻게 막는가?",
   "네트워크 분할 등으로 두 노드가 동시에 자신을 리더로 여기고 쓰기를 받아 데이터가 갈라지는 상황이다. 방지: ① 과반 합의 기반 리더 선출·임대(lease)(Patroni는 etcd·Consul·쿠버네티스 API의 리더 키, 키를 갱신 못 하면 스스로 강등) ② 펜싱(STONITH, 스토리지 접근 차단, 이전 리더 강제 종료) ③ 세대 번호(term/epoch)로 이전 리더의 쓰기 거부 ④ 2노드보다 3노드 이상 또는 증인(witness) 배치."
  ]
 ],
 "notes": "## 1. 복제 목적과 동기화 수준\n- 목적: ① 가용성(장애 조치) ② 읽기 확장 ③ 지리적 근접(지연 감소) ④ 재해 복구(RPO·RTO) ⑤ 분석·CDC 분리.\n\n| 방식 | 커밋 응답 시점 | 손실(RPO) | 지연 | PostgreSQL 설정 예 |\n|---|---|---|---|---|\n| 비동기 | 로컬 WAL 플러시 후 | 지연분 손실 가능 | 최소 | synchronous_standby_names 비움 |\n| 반동기 | 사본 수신 확인 후, 시간 초과 시 비동기로 후퇴(MySQL) | 후퇴 중·사본 OS 장애 시 손실 가능 | 중간 | 가장 가까운 것: synchronous_commit = remote_write(자동 후퇴 없음) |\n| 동기 | 사본 플러시 확인 후 | 0 | 왕복 1회 추가 | synchronous_commit = on |\n| 동기+적용 | 사본 재생까지 확인 | 0, 사본 읽기도 최신 | 최대 | synchronous_commit = remote_apply |\n\n- 쿼럼 커밋: synchronous_standby_names = 'ANY 2 (s1, s2, s3)'(3대 중 아무 2대), 'FIRST 1 (s1, s2)'(우선순위).\n\n## 2. 복제 구조 비교\n| 구분 | 단일 리더 | 다중 리더 | 리더리스(Dynamo) |\n|---|---|---|---|\n| 쓰기 위치 | 리더 1곳 | 리더 여러 곳 | 아무 노드(W개) |\n| 쓰기 충돌 | 없음 | 있음(해결 필수) | 있음(버전·LWW) |\n| 장애 조치 | 필요(승격) | 리더별 독립 | 불필요(쿼럼) |\n| 일관성 | 리더 읽기는 강함 | 최종 일관성 | R+W>N으로 조절 |\n| 예 | PostgreSQL·MySQL·MongoDB 복제 세트 | 양방향 논리 복제, 오프라인 앱 | Cassandra·Riak·ScyllaDB |\n\n- 물리 vs 논리: 물리는 WAL 바이트 재생(전체 클러스터, 같은 메이저 버전, 대기 서버 읽기 전용), 논리는 행 변경 단위(테이블 선택, 버전 간 가능, PostgreSQL 16 기준 DDL·시퀀스 미복제, wal_level=logical 필요).\n\n~~~sql\nCREATE TABLE orders (id bigint PRIMARY KEY, item text, qty int);\nSELECT pg_current_wal_lsn() AS lsn0 \\gset\nINSERT INTO orders SELECT g, 'item' || g, g % 5 FROM generate_series(1, 10000) g;\nSELECT pg_current_wal_lsn() AS lsn1 \\gset\n-- 복제 지연을 바이트로 재는 함수: 실무에서는 pg_wal_lsn_diff(sent_lsn, replay_lsn)\nSELECT pg_size_pretty(pg_wal_lsn_diff(:'lsn1', :'lsn0')) AS wal_generated;   -- → 예: 1451 kB (전체 페이지 기록 여부에 따라 달라짐)\n-- 논리 복제: 발행자 쪽 publication (검사 환경은 wal_level=replica라 경고만 나온다)\nCREATE PUBLICATION pub_orders FOR TABLE orders WITH (publish = 'insert, update, delete');\nSELECT pubname, tablename FROM pg_publication_tables;        -- → pub_orders | orders\n-- 구독자 쪽 정의(접속 없이 생성만): origin=none은 양방향 시 되돌이 방지, streaming=parallel은 큰 트랜잭션 병렬 적용(16+)\nCREATE SUBSCRIPTION sub_orders CONNECTION 'dbname=upstream' PUBLICATION pub_orders\n  WITH (connect = false, origin = none, streaming = parallel);\nSELECT subname, subenabled, suborigin, substream FROM pg_subscription;   -- → sub_orders | f | none | p\nALTER SUBSCRIPTION sub_orders SET (slot_name = NONE);\nDROP SUBSCRIPTION sub_orders;\nSELECT count(*) FROM pg_stat_replication;   -- → 0 (대기 서버가 붙으면 write_lag·flush_lag·replay_lag 표시)\n~~~\n\n## 3. 복제 지연이 만드는 이상\n| 이상 | 증상 | 해결 |\n|---|---|---|\n| 자기 쓰기 읽기 위반 | 방금 쓴 글이 안 보임 | 커밋 LSN 토큰 이상 적용된 복제본/리더로 라우팅 |\n| 단조 읽기 위반 | 새로고침하니 과거로 | 사용자 고정 복제본, 본 LSN 기억 |\n| 일관된 접두사 위반 | 답이 질문보다 먼저 | 인과 관련 쓰기를 같은 파티션에, 버전 벡터 |\n\n~~~python\n# 단일 리더 + 비동기 팔로워: 항목 (lsn, 시각, 키, 값), 팔로워는 '지금 − 지연' 이전 항목까지 적용\nlog = []\ndef write(t, k, v):\n    log.append((len(log) + 1, t, k, v)); return len(log)          # 반환: 커밋 LSN\ndef applied(lag, now):\n    return max([lsn for lsn, t, *_ in log if t <= now - lag], default=0)\ndef read(lag, k, now, min_lsn=0):\n    upto = applied(lag, now)\n    if upto < min_lsn:\n        return None                                                # 이 복제본은 아직 못 따라옴\n    vals = [v for lsn, t, key, v in log if key == k and lsn <= upto]\n    return vals[-1] if vals else None\n\nLAG = {'leader': 0, 'f1': 1, 'f2': 5}\nwrite(0, 'nick', 'old')\ntok = write(10, 'nick', 'new')                                     # 사용자가 닉네임 변경\nprint('① 자기 쓰기 읽기: t=11 f2 →', read(LAG['f2'], 'nick', 11))      # 방금 쓴 값이 안 보임\nroute = next(n for n in ('f2', 'f1', 'leader') if read(LAG[n], 'nick', 11, tok) is not None)\nprint('   해결(LSN 토큰 라우팅) →', route, read(LAG[route], 'nick', 11, tok))\nprint('② 단조 읽기: t=12 f1 →', read(LAG['f1'], 'nick', 12), ', t=13 f2 →', read(LAG['f2'], 'nick', 13))\nseen = applied(LAG['f1'], 12)                                      # 해결: 본 LSN을 기억해 그 이상만 허용\nprint('   해결(본 LSN 이상 복제본만) → t=13 f2:', read(LAG['f2'], 'nick', 13, seen), '→ 다른 복제본/리더로')\nwrite(20, 'q', '몇 시에 만나?')                                    # 파티션 A\nwrite(21, 'a', '3시')                                              # 파티션 B (인과적으로 q 뒤)\nprint('③ 일관된 접두사: t=23 A복제본(지연4) q =', read(4, 'q', 23), '/ B복제본(지연1) a =', read(1, 'a', 23))\nassert read(LAG['f2'], 'nick', 11) == 'old' and route == 'f1'\n# → ① 자기 쓰기 읽기: t=11 f2 → old\n# →    해결(LSN 토큰 라우팅) → f1 new\n# → ② 단조 읽기: t=12 f1 → new , t=13 f2 → old\n# →    해결(본 LSN 이상 복제본만) → t=13 f2: None → 다른 복제본/리더로\n# → ③ 일관된 접두사: t=23 A복제본(지연4) q = None / B복제본(지연1) a = 3시\n~~~\n\n## 4. 쿼럼과 충돌 해결\n- R+W>N이면 읽기·쓰기 집합이 반드시 겹친다. 충돌 해결: LWW(마지막 쓰기 승리 — 간단하지만 동시 갱신·시계 어긋남에서 조용히 유실), CRDT(교환·결합·멱등한 병합으로 수렴 보장: G-Counter, OR-Set), 애플리케이션 병합.\n\n~~~python\nimport random\nfrom itertools import combinations\nrandom.seed(42)\nN = 3\ndef overlap(R, W):                       # 모든 읽기 집합이 모든 쓰기 집합과 겹치는가\n    return all(set(r) & set(w) for r in combinations(range(N), R) for w in combinations(range(N), W))\n\ndef stale_rate(R, W, trials=2000):\n    stale = 0\n    for i in range(1, trials + 1):\n        nodes = [0] * N                  # 노드별 보유 버전\n        for n in random.sample(range(N), W):\n            nodes[n] = i                 # 버전 i를 W개 노드에만 기록(나머지는 지연·장애)\n        got = max(nodes[n] for n in random.sample(range(N), R))\n        stale += got != i                # 읽기 R개 중 최신 버전이 없으면 낡은 읽기\n    return stale / trials\n\nfor W, R in [(1, 1), (2, 1), (1, 2), (2, 2), (3, 1), (1, 3)]:\n    print(f'N={N} W={W} R={R} R+W>N={R + W > N!s:5} 항상겹침={overlap(R, W)!s:5} 낡은읽기={stale_rate(R, W):.1%}')\n    assert (R + W > N) == overlap(R, W)\n\n# 충돌 해결: 두 리더가 동시에 '좋아요 10'을 +1\nlww = max([(100, 'A', 11), (100, 'B', 11)])          # (타임스탬프, 노드, 값) → 하나만 살아남음\ngA, gB = {'A': 1}, {'B': 1}                           # G-Counter: 노드별 증가분\nmerged = {k: max(gA.get(k, 0), gB.get(k, 0)) for k in gA.keys() | gB.keys()}\nprint('LWW:', lww[2], '/ G-Counter:', 10 + sum(merged.values()))\n# 시계 차이: B 시계가 5 느리면, 실제로 나중(t=102)인 B 쓰기가 t=100의 A 쓰기에 진다\nprint('시계 어긋남 LWW 승자:', max([(100, 'A', 'a'), (102 - 5, 'B', 'b')])[2])\n# → N=3 W=1 R=1 R+W>N=False 항상겹침=False 낡은읽기=66.8%\n# → N=3 W=2 R=1 R+W>N=False 항상겹침=False 낡은읽기=32.5%\n# → N=3 W=1 R=2 R+W>N=False 항상겹침=False 낡은읽기=34.2%\n# → N=3 W=2 R=2 R+W>N=True  항상겹침=True  낡은읽기=0.0%\n# → N=3 W=3 R=1 R+W>N=True  항상겹침=True  낡은읽기=0.0%\n# → N=3 W=1 R=3 R+W>N=True  항상겹침=True  낡은읽기=0.0%\n# → LWW: 11 / G-Counter: 12\n# → 시계 어긋남 LWW 승자: a\n~~~\n\n## 5. 장애 조치·스플릿 브레인과 실무 연결\n- 장애 조치 절차: 장애 감지(하트비트·임대 만료) → 가장 앞선 사본 선택(LSN 비교) → 승격 → 클라이언트 재연결(VIP·DNS·프록시) → 옛 리더 펜싱 후 pg_rewind로 재합류.\n- 스플릿 브레인 방지: 과반 합의 저장소의 리더 임대(Patroni + etcd·쿠버네티스 API, CloudNativePG 오퍼레이터), 펜싱, term/epoch.\n- Aurora는 3개 AZ에 6사본, 쓰기 쿼럼 4·읽기 쿼럼 3으로 저장 계층에서 쿼럼을 쓴다. PostgreSQL 16은 대기 서버에서의 논리 복제·큰 트랜잭션 병렬 적용, 17은 장애 조치 가능한 논리 슬롯(sync_replication_slots)과 pg_createsubscriber를 추가했다.\n\n> 기술사 포인트: 복제는 \"동기화 수준(RPO·지연) × 구조(단일·다중·리더리스) × 지연 이상(3종)과 해결\"의 세 축으로 표를 그리고, 쿼럼 R+W>N 증명과 스플릿 브레인 방지(임대·펜싱·term)를 붙이면 25점 답안이 된다.",
 "sum": "복제는 가용성·읽기 확장·재해 복구를 위해 같은 데이터를 여러 노드에 두며, 동기화 수준(동기·반동기·비동기)이 RPO와 지연을 맞바꾼다. 단일 리더는 충돌이 없고, 다중 리더·리더리스는 LWW·CRDT 같은 충돌 해결과 R+W>N 쿼럼에 의존한다. 비동기 복제 지연은 자기 쓰기 읽기·단조 읽기·일관된 접두사 위반을 만들므로 LSN 토큰 라우팅·고정 복제본으로 막고, 장애 조치에서는 임대·펜싱으로 스플릿 브레인을 막는다.",
 "essay": {
  "q": "데이터베이스 복제에 대하여 가. 동기·비동기·반동기 복제와 복제 구조(단일 리더·다중 리더·리더리스) 비교 나. 복제 지연으로 인한 일관성 이상과 해결 방안 다. 쿼럼 기반 복제와 장애 조치 시 스플릿 브레인 방지 방안을 설명하시오.",
  "intro": "복제는 고가용성과 확장성의 기본 수단이지만, 사본 사이의 시간 차가 일관성 이상과 데이터 손실·분기 위험을 만든다.",
  "body": [
   "동기화 수준: 동기·반동기·비동기의 커밋 시점·RPO·지연 비교, PostgreSQL synchronous_commit·ANY/FIRST 쿼럼 커밋",
   "복제 구조: 단일 리더·다중 리더·리더리스 비교표, 물리(WAL) vs 논리(publication/subscription) 복제",
   "복제 지연 이상: 자기 쓰기 읽기·단조 읽기·일관된 접두사 위반과 LSN 토큰·고정 복제본·인과 메타데이터",
   "쿼럼 R+W>N과 충돌 해결(LWW·CRDT), 장애 조치 절차와 스플릿 브레인 방지(임대·펜싱·term)"
  ],
  "concl": "RPO·지연·가용성 목표를 먼저 수치로 정하고 그에 맞는 동기화 수준과 구조를 고르며, 애플리케이션이 필요로 하는 일관성 보장을 라우팅 계층에서 명시적으로 구현하는 것이 실무 해법이다.",
  "kw": [
   "동기 복제",
   "비동기 복제",
   "단일 리더",
   "리더리스",
   "논리 복제",
   "자기 쓰기 읽기",
   "단조 읽기",
   "쿼럼",
   "스플릿 브레인"
  ]
 },
 "rel": [
  "ad-cap-pacelc",
  "ad-dba-ops",
  "tx-recovery"
 ]
}
);
