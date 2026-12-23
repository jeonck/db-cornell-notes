/* 데이터베이스 코넬 노트 데이터 (md1) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-dbms-concept",
 "s": "md",
 "area": "데이터베이스 기초",
 "title": "데이터베이스와 DBMS의 구조",
 "kw": [
  "데이터 독립성",
  "ANSI/SPARC 3단계 스키마",
  "외부·개념·내부 스키마",
  "사상(mapping)",
  "질의 처리기",
  "저장 관리자",
  "시스템 카탈로그",
  "공유 스토리지 클라우드 DB"
 ],
 "cues": [
  [
   "파일 시스템 대비 DBMS의 장점과 단점은?",
   "장점: ① 중복 최소화와 일관성 ② 데이터 독립성(응용과 저장 구조 분리) ③ 동시성 제어·회복으로 트랜잭션 보장 ④ 무결성 제약을 한곳에서 강제 ⑤ 보안·권한 통합 관리 ⑥ 선언적 질의(SQL). 단점: 도입·운영 비용과 전문 인력 필요, 범용 계층으로 인한 오버헤드, 단일 장애점·복잡한 백업/복구, 극단적 단일 목적 워크로드(로그 append 등)에는 과할 수 있음."
  ],
  [
   "ANSI/SPARC 3단계 스키마와 두 가지 사상은?",
   "외부 스키마(사용자·응용별 뷰), 개념 스키마(조직 전체의 논리 구조: 개체·관계·제약), 내부 스키마(저장 구조: 파일·인덱스·페이지·접근 경로). 외부/개념 사상이 논리적 독립성을, 개념/내부 사상이 물리적 독립성을 만든다. 변경은 사상만 고치고 위 계층은 그대로 두는 것이 핵심."
  ],
  [
   "논리적 독립성과 물리적 독립성의 차이와 어느 쪽이 더 어려운가?",
   "물리적 독립성: 인덱스 추가, 테이블 재작성(VACUUM FULL), 테이블스페이스 이동 같은 내부 스키마 변경이 개념·외부 스키마와 응용에 영향을 주지 않는 성질. 논리적 독립성: 열 추가·테이블 분할 같은 개념 스키마 변경이 외부 스키마(뷰)와 응용에 영향을 주지 않는 성질. 응용이 의미 구조에 직접 의존하므로 논리적 독립성이 더 어렵고, 뷰·저장 프로시저·API 계층으로 보완한다."
  ],
  [
   "DBMS의 주요 구성요소와 질의 하나가 처리되는 흐름은?",
   "① 질의 처리기: 파서(구문·의미 분석, 카탈로그 조회) → 재작성기(뷰 전개) → 옵티마이저(비용 기반 계획) → 실행기 ② 저장 관리자: 버퍼 관리자(페이지 캐시·교체), 파일/접근 방법 관리자(힙·인덱스), 권한·무결성 관리자 ③ 트랜잭션 관리자: 잠금/MVCC 동시성 제어 + 로그(WAL) 기반 회복 ④ 시스템 카탈로그. PostgreSQL은 Parser → Rewriter → Planner → Executor 순서다."
  ],
  [
   "시스템 카탈로그(데이터 사전)란 무엇이고 PostgreSQL에서는 어떻게 조회하는가?",
   "스키마 자체(테이블·열·제약·인덱스·뷰 정의·권한·통계)를 저장한 메타데이터 테이블 집합으로, DBMS가 스스로 관리하고 사용자는 주로 조회만 한다. 표준 뷰 information_schema(이식성, SQL 표준)와 PostgreSQL 고유 pg_catalog(pg_class, pg_attribute, pg_constraint, pg_index, pg_stats 등; relkind·relpages 같은 내부 정보까지)를 함께 쓴다. 옵티마이저도 카탈로그 통계를 읽는다."
  ],
  [
   "DBMS 아키텍처는 어떻게 변해 왔고 클라우드 DB의 핵심 변화는?",
   "단일(메인프레임·중앙집중) → 클라이언트-서버(2계층·3계층, 커넥션 풀) → 분산 DB(데이터를 여러 사이트에, 투명성 제공) → 클라우드 DB. 클라우드의 핵심은 컴퓨트와 스토리지 분리: 예로 Amazon Aurora는 클러스터 볼륨을 3개 AZ에 복제하는 공유 스토리지에 두고(6개 사본, 쓰기 4/6·읽기 3/6 쿼럼), 인스턴스는 그 볼륨에 붙기만 하므로 읽기 복제본 추가·장애 조치가 빠르다."
  ]
 ],
 "notes": "## 1. 개념 — 파일 시스템에서 DBMS로\n- 데이터베이스: 여러 사용자·응용이 **공유**하기 위해 **통합·저장**되고 **운영**에 쓰이는 데이터 집합(통합·저장·운영·공용 데이터). DBMS는 이를 정의·조작·제어하는 소프트웨어.\n- 파일 시스템 방식의 문제: 응용마다 자기 파일 형식 → 중복과 불일치, 파일 구조가 바뀌면 프로그램을 고쳐야 함(데이터 종속), 동시 갱신·장애 회복을 응용이 직접 구현.\n\n| 구분 | 파일 시스템 | DBMS |\n|---|---|---|\n| 데이터 정의 | 프로그램 안(레코드 구조체) | 카탈로그에 스키마로 |\n| 접근 | 절차적(어떻게 읽을지) | 선언적 SQL(무엇을 원하는지) |\n| 중복·일관성 | 응용별 중복, 불일치 | 통합·제약으로 강제 |\n| 동시성·회복 | 응용이 구현 | 트랜잭션 관리자(ACID) |\n| 구조 변경 영향 | 프로그램 수정 | 사상만 변경(데이터 독립성) |\n| 비용 | 낮음 | 라이선스·운영·튜닝 인력 |\n\n## 2. ANSI/SPARC 3단계 스키마와 데이터 독립성\n~~~text\n 응용A  응용B        ← 외부 스키마(뷰): 사용자별 부분 구조\n   \\    /\n [외부/개념 사상]    → 논리적 데이터 독립성\n     개념 스키마      ← 전체 논리 구조(테이블·관계·제약·권한)\n [개념/내부 사상]    → 물리적 데이터 독립성\n     내부 스키마      ← 페이지·힙 파일·인덱스·테이블스페이스\n~~~\n- 아래 실험은 응용이 쓰는 질의 하나를 고정하고 내부·개념 스키마를 차례로 바꾼다. 접속 정보는 환경 변수(PGHOST 등)로 준다.\n\n~~~python\n# 데이터 독립성 실험: 응용 질의(외부 스키마)는 그대로, 아래 계층만 바꾼다\nimport psycopg\n\nAPP_SQL = \"SELECT name, dept FROM emp_view WHERE emp_id = 4242\"   # 응용이 쓰는 질의\n\nwith psycopg.connect(autocommit=True) as conn:\n    cur = conn.cursor()\n    cur.execute(\"CREATE TABLE emp (emp_id int, name text, dept text)\")\n    cur.execute('''INSERT INTO emp SELECT g, 'e' || g, (ARRAY['DB','SRE','APP'])[g % 3 + 1]\n                   FROM generate_series(1, 20000) g''')\n    cur.execute(\"CREATE VIEW emp_view AS SELECT emp_id, name, dept FROM emp\")\n    cur.execute(\"ANALYZE emp\")\n\n    def snapshot(tag):\n        rows = cur.execute(APP_SQL).fetchall()\n        plan = cur.execute(\"EXPLAIN (COSTS OFF) \" + APP_SQL).fetchall()[0][0].strip()\n        node = cur.execute(\"SELECT pg_relation_filenode('emp')\").fetchone()[0]\n        print(tag, '| 결과', rows, '| 계획', plan)\n        return rows, plan, node\n\n    r0, p0, f0 = snapshot(\"처음\")\n    # 물리적 독립성: 접근 경로(인덱스)와 저장 파일을 바꾼다\n    cur.execute(\"CREATE INDEX emp_id_idx ON emp (emp_id)\")\n    cur.execute(\"VACUUM FULL emp\")            # 테이블을 새 파일로 다시 씀\n    cur.execute(\"ANALYZE emp\")\n    r1, p1, f1 = snapshot(\"물리 변경\")\n    # 논리적 독립성: 개념 스키마에 열 추가, 뷰가 외부 스키마를 고정\n    cur.execute(\"ALTER TABLE emp ADD COLUMN salary int DEFAULT 5000\")\n    r2, p2, f2 = snapshot(\"논리 변경\")\n\n    assert r0 == r1 == r2 and p0 != p1        # 결과는 같고 계획만 바뀜\n    print(\"저장 파일 바뀜:\", f0 != f1)\n# → 처음 | 결과 [('e4242', 'DB')] | 계획 Seq Scan on emp\n# → 물리 변경 | 결과 [('e4242', 'DB')] | 계획 Index Scan using emp_id_idx on emp\n# → 논리 변경 | 결과 [('e4242', 'DB')] | 계획 Index Scan using emp_id_idx on emp\n# → 저장 파일 바뀜: True\n~~~\n- 한계: 뷰에 없는 열을 삭제·이름 변경하거나 테이블을 쪼개면 뷰 재정의가 필요하다. 논리적 독립성은 \"완벽\"하지 않고 뷰·API 계층의 설계 품질에 달려 있다.\n\n## 3. DBMS 구성요소\n| 구성요소 | 역할 | PostgreSQL 예 |\n|---|---|---|\n| 질의 처리기 | 구문 분석 → 재작성 → 최적화 → 실행 | Parser, Rewriter(뷰 전개), Planner, Executor |\n| 저장 관리자 | 페이지·파일·접근 방법 | 힙, B-트리 등 인덱스 AM, FSM·VM |\n| 버퍼 관리자 | 디스크 페이지 캐시, 교체 정책 | shared_buffers, clock-sweep |\n| 트랜잭션 관리자 | 동시성 제어 + 회복 | MVCC·잠금 관리자, WAL·체크포인트 |\n| 카탈로그 관리자 | 메타데이터 저장·조회 | pg_catalog, information_schema |\n\n- 사용자 유형: DBA(스키마·권한·백업·튜닝), 응용 개발자(내장 SQL·ORM), 최종 사용자(대화형 질의·BI), 그리고 오늘날의 플랫폼/SRE(오퍼레이터·IaC로 DB를 서비스화).\n\n## 4. 시스템 카탈로그 직접 조회\n~~~sql\nCREATE SCHEMA hr;\nCREATE TABLE hr.emp (emp_id int PRIMARY KEY, name text NOT NULL, dept text,\n                     salary numeric(10,0) CHECK (salary > 0));\nINSERT INTO hr.emp VALUES (1,'김','DB',5000),(2,'이','SRE',6000),(3,'박','DB',5500);\nCREATE VIEW hr.emp_public AS SELECT emp_id, name, dept FROM hr.emp;  -- 외부 스키마\nANALYZE hr.emp;\n-- ① 표준 데이터 사전: DBMS가 달라도 같은 질의\nSELECT table_name, table_type FROM information_schema.tables\nWHERE table_schema = 'hr' ORDER BY 1;\n-- → emp | BASE TABLE,  emp_public | VIEW\n-- ② 고유 카탈로그: 내부 스키마 정보(relkind r=테이블 i=인덱스 v=뷰, 페이지·행 추정)\nSELECT c.relname, c.relkind, c.relpages, c.reltuples\nFROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace\nWHERE n.nspname = 'hr' ORDER BY 1;\n-- → emp r 1 3 / emp_pkey i 2 3 / emp_public v 0 -1\nSELECT conname, contype, pg_get_constraintdef(oid) FROM pg_constraint\nWHERE conrelid = 'hr.emp'::regclass ORDER BY 1;\n-- → emp_pkey p PRIMARY KEY (emp_id) / emp_salary_check c CHECK ((salary > (0)::numeric))\nSELECT pg_get_viewdef('hr.emp_public'::regclass, true);  -- 외부/개념 사상도 카탈로그에\n-- → SELECT emp_id, name, dept FROM hr.emp;\n~~~\n- PostgreSQL 16에서 NOT NULL은 pg_attribute.attnotnull에만 있고 pg_constraint에는 없다. PostgreSQL 18부터 NOT NULL도 pg_constraint에 이름 있는 제약으로 저장된다.\n\n## 5. 아키텍처 변화와 실무 연결\n- 단일·중앙집중 → 클라이언트-서버(커넥션마다 백엔드 프로세스인 PostgreSQL은 PgBouncer 같은 풀러가 사실상 필수) → 분산 DB(위치·복제·분할 투명성) → 클라우드 DB(컴퓨트·스토리지 분리, 서버리스).\n- Amazon Aurora: 클러스터 볼륨을 3개 AZ에 걸친 공유 스토리지에 6개 사본으로 두고 쓰기 4/6·읽기 3/6 쿼럼을 쓴다. 인스턴스를 지워도 데이터는 볼륨에 남는다 — 3단계 스키마의 \"내부 계층\"이 네트워크 너머 서비스가 된 셈.\n- 쿠버네티스에서 DB를 운영할 때 모니터링(예: postgres_exporter)은 카탈로그·통계 뷰(pg_stat_* 등)를 질의해 지표를 만든다 — 카탈로그는 운영 자동화의 API다. 스키마 변경은 마이그레이션 도구 + 뷰로 외부 스키마를 고정해 무중단 배포(expand-contract)를 한다.\n\n> 기술사 포인트: 3단계 스키마 그림 + 두 사상 + 독립성 두 종류를 한 세트로 쓰고, \"논리적 독립성이 더 어렵다\"는 이유와 뷰·API로 보완하는 방안, 그리고 클라우드의 컴퓨트·스토리지 분리를 최신 동향으로 연결하면 깊이가 드러난다.",
 "sum": "DBMS는 중복·불일치·데이터 종속이라는 파일 시스템의 문제를 통합 스키마와 트랜잭션 관리로 해결하며, ANSI/SPARC 3단계 스키마(외부·개념·내부)와 두 사상이 논리적·물리적 데이터 독립성을 만든다. 질의 처리기·저장/버퍼 관리자·트랜잭션 관리자·카탈로그로 구성되고, 아키텍처는 클라이언트-서버에서 컴퓨트·스토리지를 분리한 클라우드 DB로 진화했다.",
 "essay": {
  "q": "데이터베이스 관리 시스템(DBMS)에 대하여 가. 파일 시스템 대비 장단점 나. ANSI/SPARC 3단계 스키마 구조와 데이터 독립성 다. DBMS 구성요소와 질의 처리 흐름 라. 클라우드 환경에서의 DBMS 아키텍처 변화를 설명하시오.",
  "intro": "DBMS는 데이터를 응용으로부터 분리해 공유·일관성·회복을 보장하는 계층이며, 데이터 독립성은 장기 운영 시스템의 변경 비용을 결정한다.",
  "body": [
   "파일 시스템의 중복·불일치·데이터 종속 문제와 DBMS의 장점(독립성, 무결성, 동시성·회복, 보안), 단점(비용, 오버헤드)",
   "외부·개념·내부 스키마와 외부/개념·개념/내부 사상, 논리적·물리적 독립성 정의와 예(인덱스 추가·재작성 vs 열 추가·뷰)",
   "질의 처리기(파서·재작성·옵티마이저·실행기), 저장·버퍼 관리자, 트랜잭션 관리자(동시성 제어·WAL 회복), 시스템 카탈로그(information_schema·pg_catalog)",
   "단일→클라이언트-서버→분산→클라우드, 컴퓨트·스토리지 분리(공유 스토리지·쿼럼 복제), 쿠버네티스 오퍼레이터 운영"
  ],
  "concl": "데이터 독립성은 스키마 계층과 뷰·API 경계를 설계해야 얻어지며, 클라우드 시대에는 내부 계층이 스토리지 서비스로 분리되므로 사상 계층의 설계와 카탈로그 기반 자동 운영이 더 중요해진다.",
  "kw": [
   "데이터 독립성",
   "외부 스키마",
   "개념 스키마",
   "내부 스키마",
   "사상",
   "질의 처리기",
   "버퍼 관리자",
   "시스템 카탈로그",
   "컴퓨트·스토리지 분리"
  ]
 },
 "rel": [
  "md-data-model",
  "tx-storage",
  "md-sql-basics"
 ]
},
{
 "id": "md-data-model",
 "s": "md",
 "area": "데이터베이스 기초",
 "title": "데이터 모델의 발전과 비교",
 "kw": [
  "데이터 모델 구성요소",
  "계층·망 모델",
  "관계 모델",
  "객체관계(ORDBMS)",
  "반정형(JSON)",
  "임피던스 불일치",
  "jsonb",
  "멀티모델"
 ],
 "cues": [
  [
   "데이터 모델의 세 구성요소는? 관계 모델로 예를 들면?",
   "① 구조(structure): 데이터를 담는 틀 — 릴레이션(테이블), 속성, 도메인 ② 연산(operation): 구조를 조작하는 방법 — 관계 대수·SQL ③ 제약(constraint): 허용되는 상태의 규칙 — 키, 참조 무결성, CHECK. 개념적(ER)·논리적(관계·계층·망)·물리적 모델로 추상화 수준을 나누기도 한다."
  ],
  [
   "계층 모델과 망(CODASYL) 모델의 구조와 한계는?",
   "계층 모델(IBM IMS)은 부모-자식 트리(1:N)라 N:M을 표현하려면 중복이나 가상 레코드가 필요하다. 망 모델(CODASYL DBTG)은 레코드 타입과 오너-멤버 세트로 그래프를 표현해 N:M이 가능하다. 둘 다 포인터를 따라가는 항해식(navigational) 접근이라 질의가 저장 경로에 종속되고(데이터 독립성 낮음), 구조 변경 시 프로그램을 고쳐야 한다."
  ],
  [
   "관계 모델이 주류가 된 이유는?",
   "① 수학적 기반(집합·1차 논리)으로 의미가 명확 ② 선언적 질의 — 무엇을 원하는지만 쓰고 접근 경로는 옵티마이저가 결정(데이터 독립성) ③ 정규화 이론으로 설계 품질 검증 ④ SQL 표준과 이식성 ⑤ 비용 기반 옵티마이저와 하드웨어 발전으로 성능 문제 극복. Codd(1970)의 논문 이후 System R·Ingres가 실현 가능성을 보였다."
  ],
  [
   "임피던스 불일치란 무엇이고 ORM은 어떤 문제를 남기는가?",
   "객체 지향 언어(객체 그래프, 상속, 포인터 참조, 한 번에 하나씩)와 관계형(평평한 집합, 키 참조, 집합 단위 연산) 사이의 구조·연산 방식 차이. ORM이 매핑을 자동화하지만 ① N+1 질의(지연 로딩) ② 과다 조회 ③ 상속 매핑 전략(단일 테이블·조인·테이블별) 선택 ④ 트랜잭션 경계 불명확 문제를 남긴다. 해법: 즉시 로딩(JOIN·IN 일괄 조회), 질의 수 모니터링, 핵심 경로는 SQL 직접 작성."
  ],
  [
   "객체관계(ORDBMS) 모델과 반정형(JSON) 모델은 관계형과 어떻게 섞였나?",
   "ORDBMS는 관계 모델에 사용자 정의 타입, 복합·배열 타입, 상속, 사용자 정의 함수·연산자, 확장 인덱스를 더한 것으로 PostgreSQL이 대표적이다(SQL:1999 객체 기능). 이후 문서 DB의 유연성을 흡수해 JSON 타입(PostgreSQL jsonb + GIN, SQL:2016 SQL/JSON, SQL:2023 JSON 데이터 타입)이 들어왔고, Oracle의 JSON-관계 이중성 뷰처럼 관계형 저장을 문서로 읽고 쓰는 방식도 등장했다."
  ],
  [
   "json과 jsonb, 그리고 문서 모델을 언제 고르는가?",
   "PostgreSQL json은 입력 텍스트를 그대로 저장(공백·키 순서·중복 키 보존, 매번 파싱), jsonb는 파싱된 이진 형식(키 정렬, 중복 키는 마지막 값만, GIN 인덱스·@> 포함 연산 지원)이라 보통 jsonb를 쓴다. 문서 모델은 함께 읽는 데이터가 하나의 집합체(aggregate)로 묶이고 스키마가 자주 바뀔 때 유리하고, 여러 집합체를 가로지르는 조인·제약·갱신이 많으면 관계형이 유리하다. 혼합형: 핵심 속성은 열, 가변 속성은 jsonb."
  ]
 ],
 "notes": "## 1. 개념 — 데이터 모델이란\n- 현실 세계를 DB로 옮기는 추상화 틀: **구조 + 연산 + 제약**. 추상화 수준으로 개념적(ER) → 논리적(관계·계층·망·문서) → 물리적(저장·인덱스) 모델로 나눈다.\n- 발전 흐름: 파일 → 계층(1960년대, IMS) → 망(CODASYL DBTG) → 관계(Codd 1970) → 객체지향·객체관계(1990년대) → 반정형 XML·JSON, NoSQL(2000년대 후반, 키-값·문서·와이드 컬럼·그래프) → NewSQL·멀티모델.\n\n## 2. 모델 비교\n| 모델 | 구조 | 연산(접근) | N:M 표현 | 장점 | 한계 |\n|---|---|---|---|---|---|\n| 계층 | 트리(부모-자식) | 포인터 항해 | 중복·가상 레코드 | 1:N 빠름 | 경로 종속, 유연성 낮음 |\n| 망(CODASYL) | 레코드+오너-멤버 세트 | 포인터 항해 | 가능(연결 레코드) | 복잡한 관계 | 프로그램 복잡, 독립성 낮음 |\n| 관계 | 릴레이션(집합) | 선언적 SQL | 교차 테이블 | 독립성·이론·표준 | 객체 매핑, 깊은 순회는 조인 반복 |\n| 객체지향 | 객체·클래스·OID | 메서드·경로식 | 참조 집합 | 언어와 일치 | 표준·질의 최적화 약함 |\n| 객체관계 | 릴레이션+UDT·배열·상속 | SQL 확장 | 교차 테이블·배열 | 관계형 위에 확장 | 기능 복잡도 |\n| 문서(JSON) | 중첩 문서(집합체) | 키·경로 질의 | 참조 또는 내장 | 스키마 유연, 집합체 단위 읽기 | 집합체 간 조인·제약 약함 |\n| 그래프 | 노드·간선·속성 | 패턴 매칭(Cypher·GQL) | 간선 자체 | 다단계 관계 순회 | 대량 집계·분할 어려움 |\n\n- 그래프 질의 표준: SQL/PGQ(ISO/IEC 9075-16:2023, SQL 안에서 속성 그래프 질의)와 GQL(ISO/IEC 39075:2024). 그래프 DB 자체는 ad-graph-db에서 다룬다.\n\n## 3. 같은 데이터, 두 모델 — 관계형 vs 문서형(jsonb)\n~~~sql\nCREATE TABLE orders (order_id int PRIMARY KEY, customer text);\nCREATE TABLE order_items (order_id int REFERENCES orders, sku text, qty int,\n                          PRIMARY KEY (order_id, sku));\nINSERT INTO orders VALUES (1,'kim'),(2,'lee');\nINSERT INTO order_items VALUES (1,'A',2),(1,'B',1),(2,'A',5);\n\nCREATE TABLE order_docs (id int PRIMARY KEY, doc jsonb NOT NULL);\nINSERT INTO order_docs VALUES\n (1, '{\"customer\":\"kim\",\"items\":[{\"sku\":\"A\",\"qty\":2},{\"sku\":\"B\",\"qty\":1}]}'),\n (2, '{\"customer\":\"lee\",\"items\":[{\"sku\":\"A\",\"qty\":5}],\"coupon\":\"WELCOME\"}');\n\n-- 품목 A 총수량: 관계형은 집계, 문서형은 배열을 펼쳐서 집계\nSELECT sum(qty) FROM order_items WHERE sku = 'A';                        -- → 7\nSELECT sum((i->>'qty')::int)\nFROM order_docs, jsonb_array_elements(doc->'items') AS i\nWHERE i->>'sku' = 'A';                                                   -- → 7\n-- 스키마 유연성: 일부 문서에만 있는 필드\nSELECT id FROM order_docs WHERE doc ? 'coupon';                          -- → 2\n-- 포함 연산자 @>와 GIN 인덱스(문서 모델의 핵심 접근 경로)\nCREATE INDEX order_docs_gin ON order_docs USING gin (doc jsonb_path_ops);\nSELECT id FROM order_docs WHERE doc @> '{\"items\":[{\"sku\":\"B\"}]}';        -- → 1\n-- json은 원문 그대로, jsonb는 파싱된 이진 형식(키 정렬·중복 키 제거)\nSELECT '{\"b\":1,\"a\":2,\"a\":3}'::json AS j, '{\"b\":1,\"a\":2,\"a\":3}'::jsonb AS jb;\n-- → j = {\"b\":1,\"a\":2,\"a\":3},  jb = {\"a\": 3, \"b\": 1}\n~~~\n- 문서형은 주문 한 건을 한 번에 읽기 좋지만, \"품목 A의 가격을 일괄 변경\"이나 품목 테이블과의 참조 무결성은 관계형이 훨씬 쉽다. **집합체 경계**가 모델 선택 기준이다.\n\n## 4. 망(그래프) 구조를 관계형으로 — 재귀 질의\n~~~sql\nCREATE TABLE follows (src text, dst text, PRIMARY KEY (src, dst));\nINSERT INTO follows VALUES ('A','B'),('B','C'),('C','A'),('C','D'),('D','E');\n-- A에서 도달 가능한 노드와 최소 홉 수(CYCLE 절: PostgreSQL 14+)\nWITH RECURSIVE reach(node, hops) AS (\n  SELECT 'A'::text, 0\n  UNION ALL\n  SELECT f.dst, r.hops + 1 FROM reach r JOIN follows f ON f.src = r.node\n) CYCLE node SET is_cycle USING path\nSELECT node, min(hops) AS hops FROM reach WHERE NOT is_cycle\nGROUP BY node ORDER BY hops, node;\n-- → A 0, B 1, C 2, D 3, E 4  (A→B→C→A 순환은 CYCLE 절이 끊음)\n~~~\n- 홉마다 조인이 한 번씩 반복된다. 깊이가 크고 패턴이 복잡하면 인접 리스트를 포인터처럼 따라가는 네이티브 그래프 저장(index-free adjacency)이 유리해진다 — 망 모델의 \"항해\"가 다른 형태로 돌아온 것.\n\n## 5. 임피던스 불일치 — N+1 질의 재현\n~~~python\nimport psycopg\nfrom dataclasses import dataclass, field\n\n@dataclass\nclass Order:\n    order_id: int\n    customer: str\n    items: list = field(default_factory=list)\n\nclass CountingCursor:\n    def __init__(self, cur):\n        self.cur, self.n = cur, 0\n    def q(self, sql, args=()):\n        self.n += 1\n        return self.cur.execute(sql, args).fetchall()\n\nwith psycopg.connect(autocommit=True) as conn:\n    raw = conn.cursor()\n    raw.execute(\"CREATE TABLE orders (order_id int PRIMARY KEY, customer text)\")\n    raw.execute(\"CREATE TABLE items (order_id int REFERENCES orders, sku text, qty int)\")\n    raw.execute(\"INSERT INTO orders SELECT g, 'c' || g FROM generate_series(1, 50) g\")\n    raw.execute(\"INSERT INTO items SELECT g % 50 + 1, 'S' || g, g % 7 + 1 FROM generate_series(1, 200) g\")\n    # ① ORM식 지연 로딩: 목록 1번 + 주문마다 1번 = 1 + N\n    c1 = CountingCursor(raw)\n    orders = [Order(*r) for r in c1.q(\"SELECT order_id, customer FROM orders ORDER BY order_id\")]\n    for o in orders:\n        o.items = c1.q(\"SELECT sku, qty FROM items WHERE order_id = %s\", (o.order_id,))\n    lazy = sum(q for o in orders for _, q in o.items)\n    # ② 조인 한 번으로 읽고 애플리케이션에서 객체 그래프로 조립\n    c2 = CountingCursor(raw)\n    by_id = {}\n    for oid, cust, sku, qty in c2.q('''SELECT o.order_id, o.customer, i.sku, i.qty\n                                        FROM orders o LEFT JOIN items i USING (order_id)'''):\n        o = by_id.setdefault(oid, Order(oid, cust))\n        if sku is not None:\n            o.items.append((sku, qty))\n    eager = sum(q for o in by_id.values() for _, q in o.items)\n    assert lazy == eager\n    print(\"지연 로딩 질의 수:\", c1.n)   # → 51\n    print(\"조인 로딩 질의 수:\", c2.n)   # → 1\n    print(\"총 수량:\", eager)            # → 798\n~~~\n- 왕복 지연이 1ms인 클라우드 환경에서 51번 왕복은 그것만으로 수십 ms다. ORM 로그의 질의 수를 SLO 지표처럼 본다.\n\n## 6. 최신 동향 — 다시 섞이는 모델\n- 관계형이 문서·그래프를 흡수: PostgreSQL jsonb·GIN, SQL:2023의 JSON 데이터 타입과 SQL/PGQ, Oracle의 JSON-관계 이중성 뷰(관계형으로 저장, 문서로 조립·분해해 읽고 씀).\n- 멀티모델 DB: 하나의 엔진이 문서·그래프·키-값을 함께 제공해 폴리글랏 퍼시스턴스의 운영 부담(백업·보안·모니터링 체계가 DB마다 따로)을 줄인다. 대신 각 모델의 최적 성능은 전용 엔진보다 낮을 수 있다.\n\n> 기술사 포인트: 비교표는 \"구조·연산·제약\" 축으로 짜고, 관계형의 승리를 데이터 독립성과 선언적 질의로 설명한 뒤, jsonb·SQL/PGQ로 모델이 다시 융합되는 흐름과 \"집합체 경계 기준 선택\"이라는 견해로 마무리한다.",
 "sum": "데이터 모델은 구조·연산·제약으로 이루어지며, 포인터 항해식의 계층·망 모델에서 선언적 질의와 데이터 독립성을 갖춘 관계 모델로 발전했다. 객체 언어와의 임피던스 불일치는 ORM으로 일부 해소되지만 N+1 같은 문제를 남기고, 현재는 jsonb·SQL/PGQ·멀티모델처럼 관계형이 문서·그래프 모델을 흡수하는 방향으로 융합되고 있다.",
 "essay": {
  "q": "데이터 모델에 대하여 가. 데이터 모델의 구성요소 나. 계층·망·관계·객체관계·문서·그래프 모델 비교 다. 임피던스 불일치와 해결 방안 라. 관계형 DBMS의 JSON·그래프 기능 확장과 멀티모델 동향을 설명하시오.",
  "intro": "데이터 모델은 현실을 데이터로 표현하는 규칙의 집합이며, 모델 선택은 질의 유연성·무결성·확장성의 맞교환을 결정한다.",
  "body": [
   "구조·연산·제약과 개념적·논리적·물리적 모델, 관계 모델 예시(릴레이션·관계 대수·키 제약)",
   "모델별 구조·접근 방식·N:M 표현·장단점 비교표, 항해식 접근 vs 선언적 질의와 데이터 독립성",
   "임피던스 불일치(객체 그래프 vs 집합), ORM의 N+1·상속 매핑 문제, 즉시 로딩·일괄 조회·질의 수 모니터링",
   "jsonb·GIN, SQL:2023 JSON 타입과 SQL/PGQ, GQL(ISO/IEC 39075), JSON-관계 이중성, 멀티모델과 폴리글랏 퍼시스턴스 비교"
  ],
  "concl": "하나의 모델이 모든 워크로드에 최적일 수는 없으므로, 집합체 경계와 무결성 요구를 기준으로 관계형 중심에 문서·그래프 기능을 결합하는 것이 운영 부담 대비 효과가 크다.",
  "kw": [
   "구조·연산·제약",
   "계층 모델",
   "망 모델",
   "관계 모델",
   "데이터 독립성",
   "임피던스 불일치",
   "N+1",
   "jsonb",
   "멀티모델"
  ]
 },
 "rel": [
  "md-dbms-concept",
  "ad-nosql",
  "ad-graph-db"
 ]
},
{
 "id": "md-keys-integrity",
 "s": "md",
 "area": "데이터베이스 기초",
 "title": "키와 무결성 제약조건",
 "kw": [
  "후보키",
  "기본키",
  "대리키",
  "외래키",
  "참조 무결성",
  "CASCADE·NO ACTION·RESTRICT",
  "DEFERRABLE",
  "EXCLUDE"
 ],
 "cues": [
  [
   "슈퍼키·후보키·기본키·대체키의 관계와 유일성·최소성은?",
   "슈퍼키는 튜플을 유일하게 식별하는 속성 집합(유일성만 만족). 후보키는 그중 어떤 속성을 빼도 유일성이 깨지는 최소 슈퍼키(유일성+최소성). 기본키는 후보키 중 하나를 골라 NULL 불가로 지정한 것, 나머지 후보키가 대체키(UNIQUE NOT NULL로 선언). 키는 현재 인스턴스가 아니라 스키마의 의미(모든 가능한 상태)로 정해진다 — 데이터로는 키가 아님을 반증만 할 수 있다."
  ],
  [
   "대리키(surrogate)와 자연키는 언제 무엇을 고르는가?",
   "자연키(주민·이메일·사번)는 업무 의미가 있어 중복 방지에 직접 쓰이지만 값이 바뀌거나 길거나 개인정보일 수 있다. 대리키(identity, UUID)는 의미 없는 불변 값이라 조인·FK가 단순하고 변경 전파가 없다. 실무 원칙: 대리키를 PK로 쓰되 자연키에는 반드시 UNIQUE를 걸어 중복을 막는다. 분산 생성이 필요하면 시간 순서가 있는 UUIDv7(PostgreSQL 18의 uuidv7())이 B-트리 지역성에 유리하다."
  ],
  [
   "네 가지 무결성 유형은?",
   "① 개체 무결성: 기본키는 NULL·중복 불가 ② 참조 무결성: 외래키 값은 참조 대상의 키 값과 같거나 NULL ③ 도메인 무결성: 속성 값은 정의된 도메인(타입·범위·형식) 안에 있어야 함 — 타입, DOMAIN, CHECK ④ 사용자 정의(업무) 무결성: 업무 규칙 — CHECK, EXCLUDE, 트리거, 어서션(표준 CREATE ASSERTION은 대부분 DBMS가 미지원)."
  ],
  [
   "참조 동작 CASCADE·SET NULL·SET DEFAULT·RESTRICT·NO ACTION의 차이는?",
   "CASCADE는 부모 삭제·변경을 자식에 전파, SET NULL/SET DEFAULT는 자식 FK 값을 NULL/기본값으로 바꾼다. RESTRICT와 NO ACTION은 둘 다 참조 중인 부모의 삭제·변경을 막지만, PostgreSQL에서 RESTRICT는 즉시 검사하고 NO ACTION(기본값)은 문장 끝에 검사하며 DEFERRABLE이면 커밋까지 미룰 수 있다. MySQL InnoDB에서는 NO ACTION이 RESTRICT와 같아 즉시 거부된다."
  ],
  [
   "지연 가능 제약(DEFERRABLE)은 언제 필요한가?",
   "검사 시점을 문장 단위나 트랜잭션 끝(커밋)으로 미룬다. ① 순환 참조(직원↔부서장) 행을 같은 트랜잭션에 넣을 때 ② UPDATE t SET pos = pos + 1처럼 중간 상태에서만 중복이 생기는 일괄 갱신 ③ 부모·자식 적재 순서를 맞출 수 없는 대량 이관. INITIALLY DEFERRED는 기본이 커밋 시 검사, INITIALLY IMMEDIATE는 SET CONSTRAINTS ... DEFERRED로 필요할 때만 미룬다. PostgreSQL은 NOT NULL·CHECK를 지연할 수 없고, DEFERRABLE 유일 제약은 FK의 참조 대상이 될 수 없다."
  ],
  [
   "NULL과 UNIQUE, 그리고 CHECK·EXCLUDE·트리거 중 무엇을 고르는가?",
   "UNIQUE는 NULL끼리 같다고 보지 않아 NULL 여러 개를 허용한다(PostgreSQL 15+ NULLS NOT DISTINCT로 변경 가능). CHECK는 조건이 UNKNOWN(NULL)이면 통과한다. 행 하나로 판단되면 CHECK, \"겹치지 않음\"처럼 행 쌍 비교는 EXCLUDE(GiST), 다른 테이블 조회나 집계가 필요할 때만 트리거를 쓴다. 선언적 제약은 옵티마이저·문서화·동시성 면에서 트리거보다 안전하다(트리거 검사는 동시 트랜잭션 사이에 경합 조건이 생길 수 있음)."
  ]
 ],
 "notes": "## 1. 키의 종류\n| 키 | 유일성 | 최소성 | NULL | 설명 |\n|---|---|---|---|---|\n| 슈퍼키 | O | X | - | 유일 식별 속성 집합(예: {사번, 이름}) |\n| 후보키 | O | O | - | 최소 슈퍼키(예: {사번}, {이메일}) |\n| 기본키 | O | O | 불가 | 후보키 중 대표, 개체 무결성 대상 |\n| 대체키 | O | O | 보통 불가 | 기본키가 아닌 후보키 → UNIQUE NOT NULL |\n| 외래키 | - | - | 허용 | 다른(또는 같은) 릴레이션의 키 참조 |\n| 대리키 | O | O | 불가 | 의미 없는 생성 값(identity, UUID) |\n\n- 후보키 찾기는 함수 종속과 속성 폐포(X⁺)로 한다(md-func-dep). 키는 의미 규칙이므로 인스턴스만 보고 정할 수 없다.\n- 복합 FK의 NULL: 기본 MATCH SIMPLE은 FK 열 중 하나라도 NULL이면 검사를 건너뛴다. MATCH FULL은 전부 NULL이거나 전부 NOT NULL이어야 한다.\n\n## 2. 무결성 유형과 PostgreSQL 위반 사례\n~~~sql\nCREATE TABLE dept (dept_id int PRIMARY KEY, name text UNIQUE NOT NULL);\nCREATE TABLE emp_cascade  (id int PRIMARY KEY, dept_id int REFERENCES dept ON DELETE CASCADE);\nCREATE TABLE emp_setnull  (id int PRIMARY KEY, dept_id int REFERENCES dept ON DELETE SET NULL);\nCREATE TABLE emp_restrict (id int PRIMARY KEY, dept_id int REFERENCES dept ON DELETE RESTRICT);\nINSERT INTO dept VALUES (10,'DB'),(20,'SRE'),(30,'APP');\nINSERT INTO emp_cascade VALUES (1,10),(2,20);\nINSERT INTO emp_setnull VALUES (1,10),(2,20);\nINSERT INTO emp_restrict VALUES (1,30);\n\nDELETE FROM dept WHERE dept_id = 10;\nSELECT 'cascade' AS t, count(*) FROM emp_cascade                              -- → 1 (자식도 삭제)\nUNION ALL SELECT 'setnull', count(*) FROM emp_setnull WHERE dept_id IS NULL;  -- → 1 (NULL로)\n\nDELETE FROM dept WHERE dept_id = 30;    -- ERROR: update or delete on table \"dept\" violates foreign key constraint\nINSERT INTO emp_cascade VALUES (3, 99); -- ERROR: insert or update on table \"emp_cascade\" violates foreign key constraint\nINSERT INTO dept VALUES (NULL, 'X');    -- ERROR: null value in column \"dept_id\" (개체 무결성)\nINSERT INTO dept VALUES (40, 'DB');     -- 성공: 10번 삭제로 'DB'가 비었음\nINSERT INTO dept VALUES (50, 'DB');     -- ERROR: duplicate key value violates unique constraint \"dept_name_key\"\nINSERT INTO emp_cascade VALUES (4, NULL);   -- FK가 NULL이면 검사 생략(MATCH SIMPLE)\nSELECT count(*) FROM emp_cascade;       -- → 2\n~~~\n\n## 3. 검사 시점 — 즉시·문장 끝·커밋\n| 설정 | 검사 시점 | 용도 |\n|---|---|---|\n| NOT DEFERRABLE (기본, UNIQUE·PK) | 행마다 즉시 | 대부분 |\n| NOT DEFERRABLE FK의 NO ACTION | 문장 끝 | 기본 참조 검사 |\n| DEFERRABLE INITIALLY IMMEDIATE | 문장 끝, SET CONSTRAINTS로 커밋까지 연기 가능 | 일괄 갱신 |\n| DEFERRABLE INITIALLY DEFERRED | 커밋 | 순환 참조, 이관 |\n| RESTRICT | 항상 즉시(지연 불가) | 엄격 차단 |\n\n~~~sql\n-- ① 유일성: 행마다 검사(기본) vs 문장 끝 검사(DEFERRABLE)\nCREATE TABLE seq_a (pos int UNIQUE);\nCREATE TABLE seq_b (pos int UNIQUE DEFERRABLE INITIALLY IMMEDIATE);\nINSERT INTO seq_a VALUES (1),(2),(3);\nINSERT INTO seq_b VALUES (1),(2),(3);\nUPDATE seq_a SET pos = pos + 1;   -- ERROR: duplicate key value violates unique constraint \"seq_a_pos_key\"\nUPDATE seq_b SET pos = pos + 1;   -- 성공: 문장 끝에는 2,3,4로 중복 없음\nSELECT array_agg(pos ORDER BY pos) FROM seq_b;   -- → {2,3,4}\n-- ② 순환 참조(직원↔부서장): INITIALLY DEFERRED면 커밋 때 검사\nCREATE TABLE dept (id int PRIMARY KEY, manager_id int);\nCREATE TABLE emp (id int PRIMARY KEY, dept_id int NOT NULL REFERENCES dept DEFERRABLE INITIALLY DEFERRED);\nALTER TABLE dept ADD FOREIGN KEY (manager_id) REFERENCES emp DEFERRABLE INITIALLY DEFERRED;\nBEGIN;\nINSERT INTO emp VALUES (100, 1);    -- 부서 1이 아직 없지만 통과(검사 연기)\nINSERT INTO dept VALUES (1, 100);\nCOMMIT;                             -- 커밋 시점 검사 통과\nBEGIN;\nINSERT INTO emp VALUES (101, 9);\nCOMMIT;                             -- ERROR: insert or update on table \"emp\" violates foreign key constraint\nSELECT count(*) FROM emp;           -- → 1 (실패한 트랜잭션 전체가 롤백)\n-- ③ NO ACTION은 지연되지만 RESTRICT는 DEFERRABLE이어도 즉시 검사\nCREATE TABLE p (id int PRIMARY KEY, v text);\nCREATE TABLE c_na (pid int REFERENCES p ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED);\nCREATE TABLE c_rs (pid int REFERENCES p ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED);\nINSERT INTO p VALUES (1,'old'),(2,'old');\nINSERT INTO c_na VALUES (1);\nINSERT INTO c_rs VALUES (2);\nBEGIN;\nDELETE FROM p WHERE id = 1;         -- 통과(커밋 전 같은 키를 되살리면 됨)\nINSERT INTO p VALUES (1, 'new');\nCOMMIT;\nBEGIN;\nDELETE FROM p WHERE id = 2;         -- ERROR: update or delete on table \"p\" violates foreign key constraint\nROLLBACK;\n~~~\n\n## 4. NULL·도메인·EXCLUDE\n~~~sql\nCREATE TABLE u1 (email text UNIQUE);\nCREATE TABLE u2 (email text UNIQUE NULLS NOT DISTINCT);   -- PostgreSQL 15+\nINSERT INTO u1 VALUES (NULL),(NULL);                        -- 성공: NULL끼리는 \"같지 않음\"\nINSERT INTO u2 VALUES (NULL);\nINSERT INTO u2 VALUES (NULL);   -- ERROR: duplicate key value violates unique constraint \"u2_email_key\"\nCREATE DOMAIN pct AS int CHECK (VALUE BETWEEN 0 AND 100);  -- 도메인 무결성\nCREATE TABLE quota (team text PRIMARY KEY, cpu_pct pct NOT NULL, lo int, hi int, CHECK (lo <= hi));\nINSERT INTO quota VALUES ('db', 120, 1, 2);     -- ERROR: value for domain pct violates check constraint \"pct_check\"\nINSERT INTO quota VALUES ('sre', 50, 5, 1);     -- ERROR: new row for relation \"quota\" violates check constraint \"quota_check\"\nINSERT INTO quota VALUES ('app', 50, NULL, 1);  -- 성공: CHECK는 UNKNOWN이면 통과\n-- EXCLUDE: \"같은 회의실 예약은 시간이 겹치면 안 됨\" — UNIQUE로는 표현 불가\nCREATE EXTENSION btree_gist;                    -- int의 = 를 GiST에서 쓰기 위함(contrib)\nCREATE TABLE booking (room int, during tstzrange, EXCLUDE USING gist (room WITH =, during WITH &&));\nINSERT INTO booking VALUES (1, '[2026-12-23 10:00+09, 2026-12-23 11:00+09)');\nINSERT INTO booking VALUES (2, '[2026-12-23 10:30+09, 2026-12-23 11:30+09)');  -- 방이 달라 성공\nINSERT INTO booking VALUES (1, '[2026-12-23 11:00+09, 2026-12-23 12:00+09)');  -- 반열린 구간이라 성공\nINSERT INTO booking VALUES (1, '[2026-12-23 10:30+09, 2026-12-23 11:30+09)');  -- ERROR: conflicting key value violates exclusion constraint \"booking_room_during_excl\"\nSELECT count(*) FROM booking;   -- → 3\n~~~\n\n## 5. 실무 연결·최신 동향\n- 위반은 SQLSTATE로 구분된다: 23505 unique, 23503 FK, 23514 CHECK, 23502 NOT NULL, 23P01 exclusion. 애플리케이션은 23505를 \"이미 있음\"으로 처리하고(멱등 재시도, ON CONFLICT), 직렬화 실패(40001)만 재시도한다.\n- 대용량 테이블에 FK·CHECK 추가는 NOT VALID로 먼저 걸고 VALIDATE CONSTRAINT로 나중에 검증하면 긴 잠금을 피한다. 참조하는 쪽 FK 열에는 인덱스가 자동으로 생기지 않으니 직접 만든다(부모 삭제 시 자식 전체 스캔 방지).\n- PostgreSQL 18: 시간 제약(PRIMARY KEY·UNIQUE ... WITHOUT OVERLAPS, FK의 PERIOD), CHECK·FK의 NOT ENFORCED(제약을 기록만 하고 강제하지 않음), NOT NULL의 pg_constraint 저장. 샤딩·분산 DB에서는 샤드를 넘는 FK를 강제하기 어려워 애플리케이션·비동기 검증으로 옮기는 경우가 많다.\n- MySQL은 8.0.16 이전에 CHECK를 파싱만 하고 무시했다 — 이관 시 \"선언은 있었지만 강제되지 않던\" 데이터를 먼저 점검해야 한다.\n\n> 기술사 포인트: 키는 유일성·최소성 표로, 무결성은 4유형 + 구현 수단(PK·FK·DOMAIN·CHECK·EXCLUDE·트리거)으로 정리하고, NO ACTION과 RESTRICT의 \"검사 시점\" 차이와 DEFERRABLE 활용 사례(순환 참조·일괄 갱신)를 쓰면 변별력이 생긴다.",
 "sum": "키는 유일성과 최소성으로 슈퍼키·후보키·기본키·대체키를 구분하며, 실무에서는 대리키를 기본키로 쓰고 자연키에 UNIQUE를 건다. 무결성은 개체·참조·도메인·사용자 정의로 나뉘고 PK·FK·DOMAIN·CHECK·EXCLUDE로 선언적으로 강제하며, 참조 동작과 DEFERRABLE은 검사 시점(즉시·문장 끝·커밋)을 결정한다.",
 "essay": {
  "q": "관계형 데이터베이스의 키와 무결성 제약조건에 대하여 가. 키의 종류와 대리키·자연키 선택 기준 나. 무결성 제약의 유형과 구현 방법 다. 참조 무결성의 참조 동작과 지연 가능 제약(DEFERRABLE)의 활용을 설명하시오.",
  "intro": "키와 무결성 제약은 데이터의 정확성을 DBMS가 선언적으로 보장하게 하는 장치로, 응용 코드에 흩어진 검증보다 일관되고 동시성에 안전하다.",
  "body": [
   "슈퍼키·후보키·기본키·대체키·외래키·대리키, 유일성·최소성, 키는 인스턴스가 아닌 스키마 의미로 결정",
   "대리키(identity·UUIDv7) vs 자연키 비교와 \"대리 PK + 자연키 UNIQUE\" 원칙",
   "개체·참조·도메인·사용자 정의 무결성과 PK·FK·DOMAIN·CHECK·EXCLUDE·트리거, NULL과 UNIQUE(NULLS NOT DISTINCT)",
   "CASCADE·SET NULL·RESTRICT·NO ACTION의 검사 시점 차이, DEFERRABLE INITIALLY DEFERRED로 순환 참조·일괄 갱신 처리, NOT VALID 단계적 적용"
  ],
  "concl": "무결성은 가능한 한 선언적 제약으로 DB에 두고, 분산·대용량 환경에서 강제가 어려운 규칙만 검증 작업이나 애플리케이션으로 옮기되 그 경계를 문서화해야 한다.",
  "kw": [
   "후보키",
   "최소성",
   "대리키",
   "참조 무결성",
   "CASCADE",
   "NO ACTION",
   "RESTRICT",
   "DEFERRABLE",
   "EXCLUDE"
  ]
 },
 "rel": [
  "md-func-dep",
  "md-normalization",
  "md-view-procedure"
 ]
},
{
 "id": "md-relational-algebra",
 "s": "md",
 "area": "관계 연산·SQL",
 "title": "관계 대수와 관계 해석",
 "kw": [
  "릴레이션 특성",
  "셀렉트·프로젝트·조인",
  "나눗셈",
  "관계적 완전성",
  "세미 조인",
  "튜플 관계 해석",
  "안전한 식",
  "코드의 12규칙"
 ],
 "cues": [
  [
   "릴레이션의 특성 네 가지와 SQL 테이블과의 차이는?",
   "① 튜플의 순서가 없다 ② 튜플이 중복되지 않는다(집합) ③ 속성의 순서가 없다(이름으로 구분) ④ 모든 속성 값은 원자값(1NF). SQL 테이블은 다중집합(bag)이라 중복 행을 허용하고(UNION ALL, DISTINCT 없는 SELECT), NULL과 3치 논리가 있으며, ORDER BY 결과는 순서가 있는 목록이라 순수 릴레이션과 다르다."
  ],
  [
   "관계 대수의 기본 연산 5개와 관계적 완전성이란?",
   "기본 연산은 σ(셀렉트), π(프로젝트), ×(카티션 곱), ∪(합집합), −(차집합)(이름 바꾸기 ρ를 포함하기도 함). 교집합·조인·나눗셈은 이들로 유도된다: R∩S = R−(R−S), R⋈S = π(σ(R×S)). 어떤 질의 언어가 관계 대수로 표현 가능한 모든 질의를 표현할 수 있으면 관계적으로 완전하다고 하며, SQL은 관계적으로 완전하고 집계·재귀까지 더해 그보다 강하다."
  ],
  [
   "조인의 종류(세타·동등·자연·외부·세미·안티)를 구분하면?",
   "세타 조인은 임의 비교 조건(<, ≥ 등), 동등 조인은 = 조건(공통 속성이 두 번 나옴), 자연 조인은 같은 이름 속성의 동등 조인 후 중복 속성 제거. 외부 조인(⟕·⟖·⟗)은 짝이 없는 튜플을 NULL로 채워 보존. 세미 조인(⋉)은 짝이 있는 왼쪽 튜플만 왼쪽 속성으로(EXISTS), 안티 조인(▷)은 짝이 없는 튜플만(NOT EXISTS). 세미 조인은 분산 질의에서 전송량 감소에도 쓰인다."
  ],
  [
   "나눗셈 R÷S의 의미, 기본 연산 표현, SQL 표현은?",
   "\"S의 모든 값과 짝을 이루는 R의 A값\" — 예: 필수 과목을 모두 들은 학생. 기본 연산식 R÷S = π_A(R) − π_A((π_A(R)×S) − R). SQL은 이중 부정 NOT EXISTS(\"듣지 않은 필수 과목이 존재하지 않는 학생\") 또는 GROUP BY ... HAVING count(*) = (SELECT count(*) FROM S). 주의: S가 비면 이중 부정은 모든 학생, 집계식은 0행을 돌려 결과가 다르다."
  ],
  [
   "튜플 관계 해석과 도메인 관계 해석, 안전한 식이란?",
   "관계 해석은 1차 술어 논리 기반의 비절차적 언어로 \"무엇을\" 원하는지만 쓴다. 튜플 관계 해석은 튜플 변수 { t | P(t) }(SQL의 토대), 도메인 관계 해석은 도메인 변수 { <x,y> | P(x,y) }(QBE의 토대). { t | ¬(t ∈ R) }처럼 결과가 무한할 수 있는 식은 불안전하며, 결과 값이 식에 나오는 릴레이션의 값(도메인)으로 제한되는 안전한 식만 허용한다. 코드의 정리: 안전한 관계 해석과 관계 대수는 표현력이 같다."
  ],
  [
   "관계 대수식이 실행 계획 트리가 되는 과정과 대수적 최적화 규칙은?",
   "SQL → 파서가 관계 대수 트리(σ·π·⋈ 노드)로 변환 → 옵티마이저가 동치 규칙으로 변형 → 물리 연산자(Seq/Index Scan, Hash/Merge/Nested Loop Join) 선택. 대표 휴리스틱: ① 선택(σ)을 가능한 한 아래로(먼저) ② 프로젝트(π)도 일찍 해서 중간 결과 축소 ③ 카티션 곱+선택은 조인으로 ④ 결과가 작은 조인부터(조인 순서). 조인은 교환·결합 법칙이 성립해 순서를 바꿀 수 있다(외부 조인은 제한적)."
  ]
 ],
 "notes": "## 1. 릴레이션과 관계 대수의 위치\n- 릴레이션 = 도메인들의 카티션 곱의 부분집합. 스키마 R(A1,…,An)과 인스턴스(튜플 집합)로 구성된다. 특성: 튜플 무순서·무중복, 속성 무순서, 원자값.\n- 관계 대수는 **절차적**(어떤 순서로 연산할지), 관계 해석은 **비절차적**(무엇을 원하는지). SQL은 해석에 가까운 문법을 대수 트리로 바꿔 실행한다.\n\n| 연산 | 기호 | 분류 | 결과 차수·카디널리티 |\n|---|---|---|---|\n| 셀렉트 | σ_조건(R) | 순수 관계(기본) | 차수 그대로, 행 수 ≤ n(R) |\n| 프로젝트 | π_속성(R) | 순수 관계(기본) | 차수 감소, 중복 제거 |\n| 카티션 곱 | R × S | 집합(기본) | 차수 합, 행 수 n(R)·n(S) |\n| 합집합·차집합 | R ∪ S, R − S | 집합(기본, 합병 가능 필요) | 같은 차수 |\n| 교집합 | R ∩ S | 집합(유도) | R − (R − S) |\n| 조인 | R ⋈ S | 순수 관계(유도) | σ(R × S) 후 π |\n| 나눗셈 | R ÷ S | 순수 관계(유도) | 차수 = R − S |\n\n- 확장 연산: 외부 조인(⟕⟖⟗), 세미 조인(⋉), 집계 γ, 이름 바꾸기 ρ.\n\n## 2. 조인 종류 — 결과 행 수로 비교\n~~~sql\nCREATE TABLE emp  (eid int PRIMARY KEY, name text, did int);\nCREATE TABLE dept (did int PRIMARY KEY, dname text);\nINSERT INTO emp  VALUES (1,'kim',10),(2,'lee',20),(3,'park',NULL);\nINSERT INTO dept VALUES (10,'DB'),(20,'SRE'),(30,'APP');\n\nSELECT 'inner (⋈)' AS j, count(*) FROM emp JOIN dept USING (did)          -- → 2\nUNION ALL SELECT 'natural', count(*) FROM emp NATURAL JOIN dept            -- → 2 (공통 열 did)\nUNION ALL SELECT 'left (⟕)', count(*) FROM emp LEFT JOIN dept USING (did)  -- → 3 (park 보존)\nUNION ALL SELECT 'full (⟗)', count(*) FROM emp FULL JOIN dept USING (did)  -- → 4 (park + APP)\nUNION ALL SELECT 'semi (⋉)', count(*) FROM dept d\n          WHERE EXISTS (SELECT 1 FROM emp e WHERE e.did = d.did)            -- → 2\nUNION ALL SELECT 'anti (▷)', count(*) FROM dept d\n          WHERE NOT EXISTS (SELECT 1 FROM emp e WHERE e.did = d.did);       -- → 1 (APP)\n-- SQL은 다중집합: 관계 대수의 집합 의미와 다르다\nSELECT count(*) FROM (SELECT did FROM emp UNION ALL SELECT did FROM dept) t;  -- → 6\nSELECT count(*) FROM (SELECT did FROM emp UNION     SELECT did FROM dept) t;  -- → 4 (10,20,30,NULL)\n-- NOT IN과 NULL: 3치 논리 때문에 안티 조인이 0행이 된다\nSELECT count(*) FROM dept WHERE did NOT IN (SELECT did FROM emp);             -- → 0 (!)\n-- π_name(σ_dname='DB'(emp ⋈ dept))의 실행 계획 트리\nSET enable_mergejoin = off; SET enable_nestloop = off;  -- 작은 표에서도 해시 조인을 보이려는 설정\nEXPLAIN (COSTS OFF)\nSELECT e.name FROM emp e JOIN dept d ON e.did = d.did WHERE d.dname = 'DB';\n-- → Hash Join (Hash Cond: e.did = d.did)\n--     -> Seq Scan on emp e\n--     -> Hash -> Seq Scan on dept d (Filter: dname = 'DB')  ← σ가 조인 아래로 내려감\n~~~\n\n## 3. 나눗셈 — 세 가지 SQL 표현과 빈 제수의 함정\n~~~sql\nCREATE TABLE enroll (sid text, cid text, PRIMARY KEY (sid, cid));\nCREATE TABLE required (cid text PRIMARY KEY);\nINSERT INTO enroll VALUES ('s1','DB'),('s1','OS'),('s1','NW'),('s2','DB'),('s2','NW'),('s3','DB'),('s3','OS');\nINSERT INTO required VALUES ('DB'),('OS');\n-- ① 이중 부정: 이 학생이 듣지 않은 필수 과목이 존재하지 않는다\nSELECT DISTINCT e.sid FROM enroll e\nWHERE NOT EXISTS (SELECT 1 FROM required r\n  WHERE NOT EXISTS (SELECT 1 FROM enroll e2 WHERE e2.sid = e.sid AND e2.cid = r.cid))\nORDER BY 1;                               -- → s1, s3\n-- ② 집계: 들은 필수 과목 수 = 필수 과목 수\nSELECT e.sid FROM enroll e JOIN required r USING (cid)\nGROUP BY e.sid HAVING count(*) = (SELECT count(*) FROM required) ORDER BY 1;   -- → s1, s3\n-- ③ 기본 연산만: π_sid(E) − π_sid((π_sid(E) × R) − E)\nSELECT sid FROM enroll\nEXCEPT\nSELECT sid FROM (SELECT s.sid, r.cid FROM (SELECT DISTINCT sid FROM enroll) s CROSS JOIN required r\n                 EXCEPT SELECT sid, cid FROM enroll) missing\nORDER BY 1;                               -- → s1, s3\n-- 빈 제수: 논리적으로 \"공집합의 모든 원소를 만족\"은 참 → ①은 전원, ②는 0행\nDELETE FROM required;\nSELECT count(DISTINCT e.sid) FROM enroll e WHERE NOT EXISTS (SELECT 1 FROM required r\n  WHERE NOT EXISTS (SELECT 1 FROM enroll e2 WHERE e2.sid = e.sid AND e2.cid = r.cid));  -- → 3\nSELECT count(*) FROM (SELECT e.sid FROM enroll e JOIN required r USING (cid)\n  GROUP BY e.sid HAVING count(*) = (SELECT count(*) FROM required)) x;                  -- → 0\n~~~\n\n## 4. 기본 연산 5개로 유도하기 + 관계 해석\n~~~python\nfrom itertools import product\n\nclass R:\n    def __init__(self, attrs, rows):\n        self.attrs = tuple(attrs)\n        self.rows = frozenset(tuple(r) for r in rows)      # 집합: 순서·중복 없음\n    def idx(self, a):\n        return self.attrs.index(a)\n\ndef select(r, pred):  return R(r.attrs, [t for t in r.rows if pred(dict(zip(r.attrs, t)))])  # σ\ndef project(r, attrs): return R(attrs, [tuple(t[r.idx(a)] for a in attrs) for t in r.rows])  # π\ndef cross(r, s):                                                                              # ×\n    sa = [a if a not in r.attrs else 's.' + a for a in s.attrs]\n    return R(r.attrs + tuple(sa), [a + b for a, b in product(r.rows, s.rows)])\ndef union(r, s): assert r.attrs == s.attrs; return R(r.attrs, r.rows | s.rows)               # ∪\ndef minus(r, s): assert r.attrs == s.attrs; return R(r.attrs, r.rows - s.rows)               # −\n\ndef intersect(r, s): return minus(r, minus(r, s))          # R ∩ S = R − (R − S)\ndef natural_join(r, s):                                    # ⋈ = π(σ(R × S))\n    common = [a for a in r.attrs if a in s.attrs]\n    c = select(cross(r, s), lambda t: all(t[a] == t['s.' + a] for a in common))\n    keep = list(r.attrs) + [a for a in s.attrs if a not in common]\n    return R(keep, [tuple(t[c.idx(a)] for a in keep) for t in c.rows])\ndef divide(r, s):                                          # π_A(R) − π_A((π_A(R) × S) − R)\n    a = [x for x in r.attrs if x not in s.attrs]\n    pa = project(r, a)\n    return minus(pa, project(minus(project(cross(pa, s), r.attrs), r), a))\n\nE = R(('sid', 'cid'), [('s1','DB'),('s1','OS'),('s1','NW'),('s2','DB'),('s2','NW'),('s3','DB'),('s3','OS')])\nREQ = R(('cid',), [('DB',), ('OS',)])\nC = R(('cid', 'credit'), [('DB', 3), ('OS', 3), ('NW', 2)])\nprint(sorted(divide(E, REQ).rows))                              # → [('s1',), ('s3',)]\nprint(len(natural_join(E, C).rows), natural_join(E, C).attrs)   # → 7 ('sid', 'cid', 'credit')\nprint(sorted(intersect(project(E, ['cid']), REQ).rows))         # → [('DB',), ('OS',)]\n# 튜플 관계 해석: { t | ∃e∈E (t.sid = e.sid ∧ ∀r∈REQ ∃e2∈E (e2.sid = e.sid ∧ e2.cid = r.cid)) }\n# 변수 범위가 E·REQ로 제한된 안전한 식 → 결과가 유한\ntrc = {(e[0],) for e in E.rows if all(any(e2 == (e[0], r[0]) for e2 in E.rows) for r in REQ.rows)}\nassert trc == divide(E, REQ).rows\nassert cross(divide(E, REQ), REQ).rows <= E.rows              # (R ÷ S) × S ⊆ R\nprint(\"검증 통과\")                                               # → 검증 통과\n~~~\n- 도메인 관계 해석으로는 { <s> | ∃c (<s,c> ∈ E) ∧ ∀r (<r> ∈ REQ → <s,r> ∈ E) }. 결과가 등장 값의 범위로 제한되므로 안전하다.\n\n## 5. 코드(E.F. Codd)의 12규칙 요약과 실무 연결\n- 1985년 관계형 DBMS의 판정 기준으로 제시(0번 기초 규칙 + 1~12). 핵심: ① 정보 규칙(모든 정보는 테이블 값) ② 보장된 접근(테이블명+키+열명) ③ NULL의 체계적 처리 ④ 카탈로그도 관계형으로 조회 ⑤ 포괄적 데이터 부속어(SQL) ⑥ 뷰 갱신 ⑦ 집합 단위 삽입·갱신·삭제 ⑧ 물리적 독립성 ⑨ 논리적 독립성 ⑩ 무결성 독립성(제약을 카탈로그에) ⑪ 분산 독립성 ⑫ 비전복(저수준 인터페이스로 제약 우회 금지). 모두 완전히 만족하는 상용 제품은 사실상 없다.\n- 실무: EXPLAIN 트리를 대수식으로 읽으면 \"σ가 어디서 적용됐는가(Filter vs Index Cond)\", \"세미/안티 조인으로 바뀌었는가(Hash Semi Join·Hash Anti Join)\"를 판단할 수 있다. NOT IN 대신 NOT EXISTS를 쓰는 이유(NULL과 안티 조인 변환)도 대수로 설명된다.\n\n> 기술사 포인트: 연산자 표(기호·분류·차수/카디널리티) → 기본 연산 5개와 유도식 → 나눗셈의 대수식·SQL 두 가지와 빈 제수 차이 → 대수 트리와 선택 우선 최적화를 순서대로 쓰고, SQL의 bag·NULL이 순수 관계 모델과 다른 점을 견해로 덧붙인다.",
 "sum": "관계 대수는 σ·π·×·∪·− 다섯 기본 연산으로 교집합·조인·나눗셈을 유도하는 절차적 언어이고, 관계 해석은 1차 논리 기반의 비절차적 언어로 안전한 식에 한해 관계 대수와 표현력이 같다. SQL은 관계적으로 완전하지만 중복 행과 NULL을 허용하는 다중집합 의미를 가지므로 나눗셈·NOT IN 같은 질의에서 차이를 알고 써야 하며, 옵티마이저는 대수 동치 규칙으로 실행 계획 트리를 만든다.",
 "essay": {
  "q": "관계 데이터 연산에 대하여 가. 릴레이션의 특성과 관계 대수 연산자 분류 나. 조인의 종류와 나눗셈 연산의 의미 및 SQL 표현 다. 관계 해석과 안전한 식 라. 관계 대수와 질의 최적화의 관계를 설명하시오.",
  "intro": "관계 대수와 관계 해석은 관계 모델의 연산 기반으로, SQL의 의미와 옵티마이저의 변환 규칙을 설명하는 이론적 토대이다.",
  "body": [
   "릴레이션 특성(무순서·무중복·원자값)과 SQL 다중집합·NULL의 차이, 순수 관계 연산자(σ·π·⋈·÷)와 집합 연산자(∪·−·×·∩), 기본 연산 5개와 관계적 완전성",
   "세타·동등·자연·외부·세미·안티 조인 비교, 나눗셈 R÷S = π_A(R) − π_A((π_A(R)×S) − R)와 NOT EXISTS 이중 부정·GROUP BY HAVING, 빈 제수 차이",
   "튜플·도메인 관계 해석, 안전한 식과 표현력 동등성, QBE·SQL과의 관계",
   "SQL → 대수 트리 → 동치 변환(선택·프로젝트 우선, 조인 순서) → 물리 연산자, EXPLAIN에서 세미·안티 조인 확인, 코드의 12규칙"
  ],
  "concl": "관계 대수를 이해하면 SQL을 실행 계획 관점에서 읽고 NULL·중복으로 인한 의미 차이를 예방할 수 있으므로, 질의 작성과 튜닝의 공통 언어로 활용해야 한다.",
  "kw": [
   "셀렉트",
   "프로젝트",
   "조인",
   "나눗셈",
   "관계적 완전성",
   "세미 조인",
   "튜플 관계 해석",
   "안전한 식",
   "질의 트리"
  ]
 },
 "rel": [
  "md-join",
  "tx-optimizer",
  "md-sql-basics"
 ]
}
);
