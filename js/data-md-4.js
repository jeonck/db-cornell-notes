/* 데이터베이스 코넬 노트 데이터 (md4) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-sql-basics",
 "s": "md",
 "area": "관계 연산·SQL",
 "title": "SQL 구성과 표준",
 "kw": [
  "DDL·DML·DCL·TCL",
  "논리적 처리 순서",
  "GROUP BY 규칙",
  "3값 논리",
  "NOT IN 함정",
  "COUNT(*) vs COUNT(col)",
  "ISO/IEC 9075",
  "FETCH FIRST"
 ],
 "cues": [
  [
   "SQL 하위 언어 네 가지와 각각의 대표 명령, 트랜잭션과의 관계는?",
   "① DDL(정의): CREATE·ALTER·DROP·TRUNCATE ② DML(조작): SELECT·INSERT·UPDATE·DELETE·MERGE ③ DCL(제어): GRANT·REVOKE ④ TCL(트랜잭션): COMMIT·ROLLBACK·SAVEPOINT. Oracle·MySQL은 DDL 실행 시 암묵적 커밋이 일어나지만 PostgreSQL은 DDL도 트랜잭션 안에서 롤백할 수 있어(트랜잭션 DDL) 스키마 마이그레이션을 원자적으로 적용할 수 있다."
  ],
  [
   "SELECT 문의 논리적 처리 순서와 그 순서에서 나오는 실무 규칙은?",
   "FROM(조인) → WHERE → GROUP BY → HAVING → SELECT(식·별칭·윈도 함수) → DISTINCT → ORDER BY → LIMIT/FETCH. 따라서 ① SELECT 별칭은 WHERE에서 못 쓰고 ORDER BY에서는 쓸 수 있다 ② 집계 조건은 HAVING에, 행 조건은 WHERE에 둔다(WHERE가 먼저 걸러야 그룹화할 행이 준다) ③ 윈도 함수 결과로 거르려면 인라인 뷰로 감싼다. 물리적 실행 순서는 옵티마이저가 바꿀 수 있다."
  ],
  [
   "GROUP BY가 있을 때 SELECT 목록에 올 수 있는 것은?",
   "GROUP BY 열, 집계 함수, 상수, 그리고 GROUP BY 열에 함수 종속인 열뿐이다. 그룹마다 한 행을 내야 하므로 그룹 안에서 값이 여러 개일 수 있는 열은 금지된다. 함수 종속 열 허용은 SQL:1999의 선택 기능(T301)이며, PostgreSQL은 GROUP BY에 기본키가 있을 때만 이를 인식한다. MySQL은 ONLY_FULL_GROUP_BY(현재 기본 활성)를 끄면 그룹 안에서 임의(비결정적) 값을 골라 주므로 이식·레거시 설정을 점검한다."
  ],
  [
   "SQL의 3값 논리에서 NULL 비교와 WHERE 절의 동작은?",
   "NULL은 \"값 없음/모름\"이라 NULL = NULL, NULL <> 1 모두 UNKNOWN이다. WHERE·ON·HAVING은 TRUE인 행만 통과시키고 FALSE와 UNKNOWN은 버린다(CHECK 제약은 반대로 FALSE만 거부). 진리표: TRUE AND UNKNOWN = UNKNOWN, FALSE AND UNKNOWN = FALSE, TRUE OR UNKNOWN = TRUE, NOT UNKNOWN = UNKNOWN. 판정은 IS NULL 또는 IS [NOT] DISTINCT FROM으로 한다."
  ],
  [
   "COUNT(*)와 COUNT(col)의 차이, 그리고 NOT IN 함정은?",
   "COUNT(*)는 행 수, COUNT(col)은 col이 NULL이 아닌 행 수다. SUM·AVG도 NULL을 무시하므로 AVG(bonus)와 AVG(COALESCE(bonus,0))는 다르다. x NOT IN (서브쿼리)는 x <> a AND x <> b AND …로 풀리는데, 목록에 NULL이 하나라도 있으면 전체가 UNKNOWN이 되어 결과가 0행이 된다. NOT EXISTS를 쓰거나 서브쿼리에 IS NOT NULL을 붙인다."
  ],
  [
   "SQL 표준의 주요 판과 추가 기능은?",
   "ISO/IEC 9075. SQL-86 → SQL-89 → SQL-92(명시적 JOIN 문법, CASE, Entry/Intermediate/Full 수준) → SQL:1999(재귀 쿼리, 트리거, 수준 대신 기능 단위) → SQL:2003(윈도 함수, MERGE) → SQL:2008(FETCH FIRST) → SQL:2011(시간 테이블) → SQL:2016(JSON, 행 패턴 인식 MATCH_RECOGNIZE, LISTAGG) → SQL:2023(Part 16 SQL/PGQ 속성 그래프 질의, JSON 데이터 타입, GREATEST·LEAST·ANY_VALUE). PostgreSQL은 Core 필수 기능 177개 중 170개 이상을 지원한다고 밝힌다."
  ]
 ],
 "notes": "## 1. 개념: 선언적 질의 언어\n- SQL은 **무엇을(what)** 원하는지 집합 조건으로 기술하고, **어떻게(how)**(접근 경로·조인 순서·알고리즘)는 옵티마이저가 정한다. 관계 대수·관계 해석에 바탕을 두지만, 실제 SQL은 **중복을 허용하는 백(bag)** 의미와 NULL을 가진다는 점이 순수 관계 모델과 다르다.\n- 같은 결과를 내는 SQL이 여럿이므로 \"올바른 SQL\"과 \"빠른 SQL\"을 구분해야 하고, 성능은 실행 계획(EXPLAIN)으로 검증한다.\n\n| 하위 언어 | 명령 | 특징 |\n|---|---|---|\n| DDL | CREATE·ALTER·DROP·TRUNCATE | 카탈로그(메타데이터) 변경. PostgreSQL은 트랜잭션 안에서 롤백 가능 |\n| DML | SELECT·INSERT·UPDATE·DELETE·MERGE | 데이터 조회·변경 |\n| DCL | GRANT·REVOKE | 권한 부여·회수 |\n| TCL | BEGIN·COMMIT·ROLLBACK·SAVEPOINT | 트랜잭션 경계 |\n\n## 2. SELECT의 논리적 처리 순서\n- FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT/FETCH. 각 단계는 앞 단계가 만든 가상 테이블을 입력으로 받는다. 물리적 실행 순서는 결과가 같다면 옵티마이저가 바꿔도 된다(예: 조건을 조인 아래로 내리기).\n\n~~~sql\nCREATE TABLE emp (id int PRIMARY KEY, name text, dept text, sal int);\nINSERT INTO emp VALUES (1,'Kim','DEV',500),(2,'Lee','DEV',400),(3,'Park','OPS',300),\n                       (4,'Choi','OPS',350),(5,'Jung',NULL,200);\nSELECT sal * 12 AS annual FROM emp WHERE annual > 4000;  -- ERROR: column \"annual\" does not exist\nSELECT name, sal * 12 AS annual FROM emp ORDER BY annual DESC LIMIT 2;\n-- → Kim 6000, Lee 4800 (ORDER BY는 SELECT 뒤라 별칭 사용 가능)\nSELECT dept, count(*) AS n, avg(sal)::int AS avg_sal\nFROM emp WHERE sal >= 300 GROUP BY dept HAVING count(*) >= 2 ORDER BY dept;\n-- → DEV 2 450, OPS 2 325 (WHERE가 Jung을 먼저 걸러 NULL 그룹이 생기지 않음)\nSELECT dept, name FROM emp GROUP BY dept;  -- ERROR: column \"emp.name\" must appear in the GROUP BY clause\nSELECT id, name, dept FROM emp GROUP BY id ORDER BY id LIMIT 2;\n-- → 1 Kim DEV, 2 Lee DEV (기본키로 묶으면 name·dept는 함수 종속이라 허용)\n~~~\n\n## 3. NULL과 3값 논리\n| A | B | A AND B | A OR B |\n|---|---|---|---|\n| TRUE | UNKNOWN | UNKNOWN | TRUE |\n| FALSE | UNKNOWN | FALSE | UNKNOWN |\n| UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |\n\n- WHERE·ON·HAVING은 TRUE만 통과, CHECK 제약은 FALSE만 거부(UNKNOWN 통과) — 같은 식이 위치에 따라 다르게 작동한다.\n\n~~~sql\nCREATE TABLE emp (id int PRIMARY KEY, name text, dept text, bonus int);\nINSERT INTO emp VALUES (1,'Kim','DEV',50),(2,'Lee','DEV',NULL),(3,'Park','OPS',30),(4,'Jung',NULL,NULL);\nCREATE TABLE black (dept text);\nINSERT INTO black VALUES ('OPS'), (NULL);\nSELECT NULL = NULL AS eq, NULL IS NULL AS isnull, NULL IS NOT DISTINCT FROM NULL AS nd;\n-- → eq = (빈칸, UNKNOWN) | t | t\nSELECT count(*) AS all_rows, count(bonus) AS has_bonus, count(DISTINCT dept) AS depts,\n       avg(bonus) AS avg_ignore_null, avg(coalesce(bonus,0)) AS avg_as_zero FROM emp;\n-- → 4 | 2 | 2 | 40.0000000000000000 | 20.0000000000000000\nSELECT name FROM emp WHERE dept <> 'DEV';     -- → Park 1행 (Jung은 UNKNOWN으로 탈락)\nSELECT name FROM emp WHERE dept NOT IN (SELECT dept FROM black);   -- → 0행! (x <> NULL = UNKNOWN)\nSELECT name FROM emp e WHERE NOT EXISTS (SELECT 1 FROM black b WHERE b.dept = e.dept) ORDER BY id;\n-- → Kim, Lee, Jung 3행\n~~~\n\n## 4. 표준 연혁과 벤더 차이\n| 판 | 주요 추가 |\n|---|---|\n| SQL-86 / SQL-89 | 최초 표준(ANSI X3.135), 무결성 제약 보강 |\n| SQL-92 | 명시적 JOIN, CASE, CAST, Entry·Intermediate·Full 적합 수준 |\n| SQL:1999 | WITH RECURSIVE, 트리거, ROLLUP·CUBE, 수준 대신 기능 단위 적합성 |\n| SQL:2003 | 윈도 함수, MERGE |\n| SQL:2008 / 2011 | OFFSET … FETCH FIRST / 시간(temporal) 테이블 |\n| SQL:2016 | SQL/JSON(JSON_VALUE·JSON_TABLE 등), MATCH_RECOGNIZE, LISTAGG |\n| SQL:2019 / 2023 | Part 15 SQL/MDA / Part 16 SQL/PGQ, JSON 데이터 타입, GREATEST·LEAST·ANY_VALUE |\n\n- PostgreSQL은 SQL:2023 Core 177개 중 170개 이상 지원을 밝히지만, JSON 데이터 타입(T801)은 미지원(대신 jsonb)이고 Part 16도 구현이 없다.\n- 벤더 차이: 행 제한은 표준 FETCH FIRST, PostgreSQL·MySQL LIMIT, Oracle은 12c부터 FETCH FIRST(이전엔 ROWNUM), SQL Server는 TOP 또는 ORDER BY … OFFSET … FETCH. 문자열 연결은 표준 || 이지만 MySQL은 기본값에서 ||가 논리 OR이고(PIPES_AS_CONCAT 모드에서만 연결) CONCAT()을 쓴다. Oracle은 길이 0 문자열을 NULL로 취급한다.\n\n~~~sql\nCREATE TABLE score (name text, pts int);\nINSERT INTO score VALUES ('A',90),('B',85),('C',85),('D',70);\nSELECT name FROM score ORDER BY pts DESC LIMIT 2;                        -- → A, B 또는 C (동점 임의)\nSELECT name FROM score ORDER BY pts DESC FETCH FIRST 2 ROWS WITH TIES;   -- → A, B, C 3행\nSELECT 'DB' || NULL AS pipe, concat('DB', NULL) AS fn, 7 / 2 AS int_div, 7 / 2.0 AS num_div;\n-- → (NULL) | DB | 3 | 3.5000000000000000  (||는 NULL 전파, 정수 나눗셈은 버림)\nSELECT any_value(name) IS NOT NULL AS ok, greatest(1, 5, 3) AS g FROM score;   -- → t | 5 (SQL:2023 함수, PG16)\n~~~\n\n## 5. 실무 연결·최신 동향\n- 타입 선택: 금액은 numeric(부동소수 금지), 시각은 timestamptz(UTC 저장·세션 시간대로 표시), 식별자는 bigint 또는 uuid, 가변 문자열은 text + CHECK(길이). 타입 불일치 비교(예: 문자열 열 = 숫자)는 인덱스를 못 타게 만든다.\n- ORM이 만든 SQL도 결국 이 규칙을 따른다. 집계 오류·NULL 누락·NOT IN 버그는 코드 리뷰보다 작은 데이터 재현으로 잡는 것이 빠르다.\n\n> 기술사 포인트: \"SQL은 선언적이다 → 논리 순서(FROM→…→LIMIT)가 문법 제약을 만들고, 물리 순서는 옵티마이저 몫\"으로 연결하고, NULL은 3값 논리 진리표 + NOT IN 함정 + 위치별(WHERE vs CHECK) 차이까지 쓰면 변별력이 생긴다.",
 "sum": "SQL은 결과 집합만 선언하고 실행 방법은 옵티마이저에 맡기는 언어이며 DDL·DML·DCL·TCL로 나뉜다. SELECT는 FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY→LIMIT 논리 순서로 해석되어 별칭·집계 규칙이 정해지고, NULL은 3값 논리로 비교·집계·NOT IN 결과를 바꾼다. 표준(ISO/IEC 9075)은 SQL:2016 JSON, SQL:2023 SQL/PGQ까지 확장되었지만 벤더별 구현 차이를 확인해야 한다.",
 "essay": {
  "q": "SQL의 NULL 처리에 대하여 가. 3값 논리와 WHERE·CHECK에서의 판정 차이 나. 집계 함수와 NOT IN에서 발생하는 문제를 예시로 설명 다. 설계·코딩 단계의 대응 방안",
  "intro": "NULL은 \"알 수 없음/해당 없음\"을 표현하는 특수 표식으로, SQL을 2값이 아닌 3값 논리로 만든다.",
  "body": [
   "3값 논리 진리표(AND·OR·NOT), NULL과의 비교는 UNKNOWN, WHERE·ON·HAVING은 TRUE만 통과·CHECK는 FALSE만 거부",
   "COUNT(*) vs COUNT(col), AVG가 NULL 행을 분모에서 제외, COALESCE 여부에 따른 결과 차이",
   "NOT IN 서브쿼리에 NULL 한 건이 있으면 0행 — 확장식 x<>a AND x<>NULL로 증명, NOT EXISTS로 대체",
   "대응: NOT NULL·DEFAULT 제약, IS [NOT] DISTINCT FROM, UNIQUE NULLS NOT DISTINCT(PostgreSQL 15+), 코드 리뷰 체크리스트"
  ],
  "concl": "NULL은 피할 대상이 아니라 의미를 정의해 쓸 대상이며, 열마다 NULL 허용 의미를 모델링 단계에서 명시하는 것이 가장 싼 해결책이다.",
  "kw": [
   "3값 논리",
   "UNKNOWN",
   "IS NULL",
   "COUNT(*)",
   "NOT IN",
   "NOT EXISTS",
   "COALESCE",
   "IS DISTINCT FROM",
   "NOT NULL 제약"
  ]
 },
 "rel": [
  "md-relational-algebra",
  "md-join",
  "md-keys-integrity"
 ]
},
{
 "id": "md-join",
 "s": "md",
 "area": "관계 연산·SQL",
 "title": "조인과 서브쿼리",
 "kw": [
  "외부 조인",
  "ON vs WHERE",
  "세미 조인",
  "안티 조인",
  "상관 서브쿼리",
  "LATERAL",
  "서브쿼리 평면화",
  "팬아웃"
 ],
 "cues": [
  [
   "내부·외부(LEFT·RIGHT·FULL)·교차 조인의 결과 행 수 관계는?",
   "내부 조인은 조건을 만족하는 짝만 낸다. LEFT는 내부 조인 결과 + 짝 없는 왼쪽 행(오른쪽 열은 NULL), RIGHT는 반대, FULL은 양쪽 모두 보존한다. 교차 조인은 |R|×|S| 카티션 곱이다. 따라서 |INNER| ≤ |LEFT|, |RIGHT| ≤ |FULL| ≤ |R|×|S|(빈 테이블이 없을 때)이고, 짝 없는 행이 NULL로 채워지는 것이 외부 조인의 본질이다."
  ],
  [
   "LEFT JOIN에서 오른쪽 테이블 조건을 ON에 둘 때와 WHERE에 둘 때의 차이는?",
   "ON 조건은 \"어떤 행과 짝지을지\"를 정하는 매칭 기준이라 조건에 맞는 짝이 없으면 왼쪽 행이 NULL로 채워져 보존된다. WHERE 조건은 조인이 끝난 뒤 거르는 필터라 NULL로 채운 행이 UNKNOWN으로 탈락해 사실상 내부 조인이 된다. 옵티마이저도 이 경우 외부 조인을 내부 조인으로 바꾼다(외부 조인 축소). 왼쪽 보존이 목적이면 오른쪽 조건은 ON에 둔다."
  ],
  [
   "세미 조인과 안티 조인이란? SQL로는 어떻게 쓰는가?",
   "세미 조인(⋉)은 상대에 짝이 \"하나라도 있는\" 왼쪽 행을 한 번씩만 내고(EXISTS·IN), 안티 조인(▷)은 짝이 \"없는\" 왼쪽 행을 낸다(NOT EXISTS, LEFT JOIN … WHERE 오른쪽 키 IS NULL). 일반 조인과 달리 짝이 여러 개여도 왼쪽 행이 중복되지 않는다. PostgreSQL은 이를 Hash Semi/Anti Join 또는 안쪽을 중복 제거한 뒤 일반 조인으로 실행한다."
  ],
  [
   "NOT IN과 NOT EXISTS는 왜 결과가 다를 수 있는가?",
   "x NOT IN (서브쿼리)에서 서브쿼리 결과에 NULL이 있으면 x <> NULL이 UNKNOWN이라 모든 행이 탈락한다(0행). NOT EXISTS는 짝의 존재 여부(TRUE/FALSE)만 보므로 NULL에 영향받지 않는다. 또한 PostgreSQL은 NOT IN을 안티 조인으로 바꾸지 못하고 해시 서브플랜(NOT (hashed SubPlan))으로 실행하며, 서브쿼리 결과가 메모리를 넘으면 행마다 서브플랜을 다시 훑을 수 있다. 실무에서는 NOT EXISTS가 기본이다."
  ],
  [
   "스칼라·인라인 뷰·상관 서브쿼리를 구분하고 서브쿼리 평면화(unnesting)를 설명하면?",
   "① 스칼라 서브쿼리: SELECT 목록 등에서 한 값(1행 1열)을 반환, 2행 이상이면 오류 ② 인라인 뷰: FROM 절의 서브쿼리(파생 테이블) ③ 상관 서브쿼리: 바깥 행의 열을 참조해 행마다 의미상 재평가. 평면화는 옵티마이저가 IN·EXISTS 서브쿼리를 세미/안티 조인으로, 단순 인라인 뷰를 바깥 질의로 끌어올려(pull-up) 조인 순서·알고리즘 선택지를 넓히는 변환이다."
  ],
  [
   "조인 팬아웃(fan-out) 문제와 해결책은?",
   "1:N 관계 두 개(예: 고객-주문, 고객-결제)를 한 번에 조인하면 고객마다 주문 수×결제 수만큼 행이 생겨 SUM·COUNT가 부풀려진다. 해결: ① 자식 테이블을 각각 먼저 집계(인라인 뷰·CTE)한 뒤 1:1로 조인 ② 존재 여부만 필요하면 EXISTS(세미 조인) ③ 스칼라 상관 서브쿼리. 조인 키의 카디널리티(1:1·1:N·N:M)를 먼저 확인하는 습관이 중요하다."
  ]
 ],
 "notes": "## 1. 조인 유형\n| 유형 | 관계 대수 | 결과 | 주의 |\n|---|---|---|---|\n| 내부(INNER) | R ⋈θ S | 조건을 만족하는 짝 | 조건 누락 시 카티션 곱 |\n| LEFT / RIGHT 외부 | R ⟕ S / R ⟖ S | 내부 결과 + 짝 없는 한쪽 행(NULL 채움) | ON vs WHERE 위치 |\n| FULL 외부 | R ⟗ S | 양쪽 보존 | 병합 조인·해시 조인으로만 실행 |\n| 교차(CROSS) | R × S | 모든 조합 | 행 수 = |R|·|S| |\n| 자연(NATURAL) | R ⋈ S | 같은 이름 열로 동등 조인 | 열 추가 시 조건이 조용히 바뀜 → 실무 비권장 |\n| 셀프 | R ⋈ ρ(R) | 자기 자신과 조인 | 별칭 필수(계층·비교) |\n| 세미 / 안티 | R ⋉ S / R ▷ S | 짝 있는/없는 R 행만, 중복 없음 | EXISTS / NOT EXISTS |\n\n~~~sql\nCREATE TABLE dept (did int PRIMARY KEY, dname text);\nCREATE TABLE emp  (eid int PRIMARY KEY, ename text, did int, sal int);\nINSERT INTO dept VALUES (10,'DEV'),(20,'OPS'),(30,'HR');\nINSERT INTO emp  VALUES (1,'Kim',10,500),(2,'Lee',10,300),(3,'Park',20,400),(4,'Jung',NULL,200);\nSELECT (SELECT count(*) FROM emp JOIN dept USING (did))       AS inner_j,  -- 3\n       (SELECT count(*) FROM emp LEFT JOIN dept USING (did))  AS left_j,   -- 4 (Jung 보존)\n       (SELECT count(*) FROM emp RIGHT JOIN dept USING (did)) AS right_j,  -- 4 (HR 보존)\n       (SELECT count(*) FROM emp FULL JOIN dept USING (did))  AS full_j,   -- 5\n       (SELECT count(*) FROM emp CROSS JOIN dept)             AS cross_j;  -- 12 = 4×3\n-- ON: 매칭 기준 → 짝 없는 HR도 NULL로 보존\nSELECT d.dname, e.ename FROM dept d LEFT JOIN emp e ON e.did = d.did AND e.sal >= 400 ORDER BY d.did;\n-- → DEV-Kim, OPS-Park, HR-NULL (3행)\n-- WHERE: 조인 후 필터 → NULL 행이 UNKNOWN으로 탈락(사실상 내부 조인)\nSELECT d.dname, e.ename FROM dept d LEFT JOIN emp e ON e.did = d.did WHERE e.sal >= 400 ORDER BY d.did;\n-- → DEV-Kim, OPS-Park (2행)\nSELECT a.ename, b.ename AS higher FROM emp a JOIN emp b ON a.did = b.did AND b.sal > a.sal;\n-- → Lee-Kim (셀프 조인: 같은 부서에서 나보다 급여가 높은 사람)\n~~~\n\n## 2. 세미·안티 조인과 NOT IN\n- EXISTS·IN은 세미 조인으로 평면화(unnesting)되어 조인 순서·알고리즘을 옵티마이저가 고를 수 있다. 아래 PostgreSQL 16 계획에서 EXISTS는 \"안쪽 키 중복 제거(HashAggregate) 후 일반 Hash Join\"으로, NOT EXISTS는 Hash Right Anti Join으로, NOT IN은 조인이 아닌 해시 서브플랜 필터로 실행된다.\n\n~~~sql\nCREATE TABLE cust (cid int PRIMARY KEY, region text);\nCREATE TABLE orders (oid int PRIMARY KEY, cid int, amt int);\nINSERT INTO cust SELECT g, (ARRAY['KR','US','JP'])[g % 3 + 1] FROM generate_series(1, 10000) g;\nINSERT INTO orders SELECT g, (g * 7) % 8000 + 1, g % 100 FROM generate_series(1, 50000) g;\nANALYZE cust; ANALYZE orders;\nSELECT count(*) FROM cust c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.cid = c.cid);      -- → 8000\nEXPLAIN (COSTS OFF) SELECT * FROM cust c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.cid = c.cid);\n-- 예: Hash Join → Seq Scan on cust c / Hash → HashAggregate(Group Key: o.cid) → Seq Scan on orders o\nEXPLAIN (COSTS OFF) SELECT * FROM cust c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.cid = c.cid);\n-- 예: Hash Right Anti Join (Hash Cond: o.cid = c.cid)\nEXPLAIN (COSTS OFF) SELECT * FROM cust c WHERE c.cid NOT IN (SELECT o.cid FROM orders o);\n-- 예: Seq Scan on cust c / Filter: (NOT (hashed SubPlan 1))\nSELECT count(*) FROM cust c JOIN orders o ON o.cid = c.cid;   -- → 50000 (조인은 주문 수만큼: 팬아웃)\nINSERT INTO orders VALUES (50001, NULL, 1);\nSELECT count(*) FROM cust c WHERE c.cid NOT IN (SELECT o.cid FROM orders o);                 -- → 0 !\nSELECT count(*) FROM cust c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.cid = c.cid);  -- → 2000\n~~~\n\n## 3. 서브쿼리 형태, LATERAL, 팬아웃\n| 형태 | 위치 | 반환 | 특징 |\n|---|---|---|---|\n| 스칼라 | SELECT·WHERE 식 | 1행 1열 | 2행 이상이면 오류, 0행이면 NULL |\n| 인라인 뷰 | FROM | 테이블 | 바깥 행 참조 불가(LATERAL 제외), pull-up 대상 |\n| 상관 서브쿼리 | WHERE·SELECT | 행마다 재평가(의미상) | 평면화 실패 시 행마다 실행 → N+1 |\n| LATERAL | FROM | 바깥 행마다 테이블 | 그룹별 상위 N, 행마다 함수 호출 |\n\n~~~sql\nCREATE TABLE cust (cid int PRIMARY KEY, name text);\nCREATE TABLE orders (oid int PRIMARY KEY, cid int, amt int);\nCREATE TABLE pay (pid int PRIMARY KEY, cid int, paid int);\nINSERT INTO cust VALUES (1,'A'),(2,'B'),(3,'C');\nINSERT INTO orders VALUES (1,1,100),(2,1,200),(3,1,50),(4,2,300);\nINSERT INTO pay VALUES (1,1,150),(2,1,150),(3,2,300);\nSELECT c.name, sum(o.amt) AS ordered, sum(p.paid) AS paid\nFROM cust c JOIN orders o ON o.cid = c.cid JOIN pay p ON p.cid = c.cid GROUP BY c.name ORDER BY c.name;\n-- → A | 700 | 900 (실제는 350 | 300: 주문 3 × 결제 2 = 6행으로 부풀림),  B | 300 | 300\nSELECT c.name, coalesce(o.s,0) AS ordered, coalesce(p.s,0) AS paid FROM cust c\nLEFT JOIN (SELECT cid, sum(amt) s FROM orders GROUP BY cid) o ON o.cid = c.cid\nLEFT JOIN (SELECT cid, sum(paid) s FROM pay GROUP BY cid) p ON p.cid = c.cid ORDER BY c.name;\n-- → A | 350 | 300,  B | 300 | 300,  C | 0 | 0 (먼저 집계 후 1:1 조인)\nSELECT c.name, t.oid, t.amt FROM cust c LEFT JOIN LATERAL\n  (SELECT oid, amt FROM orders o WHERE o.cid = c.cid ORDER BY oid DESC LIMIT 2) t ON true\nORDER BY c.name, t.oid DESC;\n-- → A-3-50, A-2-200, B-4-300, C-NULL (고객별 최근 2건)\nSELECT name, (SELECT amt FROM orders o WHERE o.cid = c.cid) FROM cust c;  -- ERROR: more than one row returned by a subquery\n~~~\n\n## 4. 실무 연결\n- ORM의 지연 로딩이 만드는 N+1 질의는 \"행마다 실행되는 상관 서브쿼리\"와 같은 구조다. 조인 또는 IN (…) 일괄 조회로 바꾸고 pg_stat_statements의 calls 수로 확인한다.\n- 조인 알고리즘(중첩 루프·해시·병합)과 조인 순서 선택은 질의 처리·옵티마이저 주제에서 다룬다. 여기서는 \"의미가 같은가\"를 먼저 보장한다.\n\n> 기술사 포인트: 외부 조인은 결과 표 2개(ON vs WHERE)로, NOT IN은 NULL 확장식(x<>a AND x<>NULL → UNKNOWN)으로 증명하고, \"세미 조인 평면화 → 옵티마이저 선택지 확대\"와 \"팬아웃 → 선집계 후 조인\"을 실무 지침으로 맺는다.",
 "sum": "조인은 짝을 맺는 방식에 따라 내부·외부·교차·세미·안티로 나뉘며, 외부 조인은 짝 없는 행을 NULL로 보존하므로 오른쪽 조건을 ON에 두느냐 WHERE에 두느냐가 결과를 바꾼다. EXISTS·IN은 세미 조인으로 평면화되지만 NOT IN은 NULL 하나로 0행이 되므로 NOT EXISTS가 안전하다. 1:N 관계를 여러 개 조인하면 팬아웃으로 집계가 부풀려지니 선집계 후 조인하거나 LATERAL·EXISTS를 쓴다.",
 "essay": {
  "q": "조인과 서브쿼리에 대하여 가. 외부 조인에서 ON 절과 WHERE 절 조건의 결과 차이를 예시로 설명 나. 세미 조인·안티 조인과 NOT IN/NOT EXISTS 차이 다. 서브쿼리 평면화와 팬아웃 문제의 실무 대응",
  "intro": "조인은 정규화로 분해된 릴레이션을 다시 결합하는 핵심 연산이며, 조건 위치와 NULL 처리에 따라 의미가 달라진다.",
  "body": [
   "외부 조인 정의(⟕·⟖·⟗)와 dept/emp 예시: ON 조건 시 3행(HR 보존), WHERE 조건 시 2행(내부 조인화), 외부 조인 축소",
   "세미 조인(EXISTS·IN)·안티 조인(NOT EXISTS) 정의, NOT IN의 NULL 함정과 실행 계획 차이(Hash Anti Join vs hashed SubPlan)",
   "스칼라·인라인 뷰·상관 서브쿼리 구분, 평면화(unnesting·pull-up)로 조인 순서 선택지 확대, LATERAL 활용",
   "팬아웃: 1:N 두 개 조인 시 합계 부풀림 → 선집계 후 조인, EXISTS, 카디널리티 확인"
  ],
  "concl": "조인 SQL은 \"결과 의미 검증(작은 데이터 재현) → 실행 계획 검증(EXPLAIN)\" 두 단계로 리뷰해야 하며, 외부 조인·NOT IN·팬아웃은 표준 체크리스트에 넣을 항목이다.",
  "kw": [
   "외부 조인",
   "ON 절",
   "WHERE 절",
   "세미 조인",
   "안티 조인",
   "NOT EXISTS",
   "평면화",
   "LATERAL",
   "팬아웃"
  ]
 },
 "rel": [
  "md-relational-algebra",
  "md-sql-basics",
  "tx-query-processing"
 ]
},
{
 "id": "md-advanced-sql",
 "s": "md",
 "area": "관계 연산·SQL",
 "title": "고급 SQL: 윈도 함수·CTE·재귀 쿼리",
 "kw": [
  "윈도 함수",
  "ROWS vs RANGE",
  "재귀 CTE",
  "CYCLE 절",
  "ROLLUP·CUBE",
  "FILTER",
  "MERGE",
  "갭과 섬"
 ],
 "cues": [
  [
   "윈도 함수와 GROUP BY 집계의 차이, OVER 절의 구성 요소는?",
   "GROUP BY는 그룹마다 행을 하나로 접지만 윈도 함수는 행을 그대로 두고 각 행 옆에 \"창(window)\"에 대한 계산값을 붙인다. OVER(PARTITION BY 구획 ORDER BY 정렬 프레임)로 정의하며 프레임은 ROWS·RANGE·GROUPS BETWEEN … AND …로 지정한다. 논리 순서상 SELECT 단계에서 계산되므로 WHERE·GROUP BY에서는 쓸 수 없고, 거르려면 인라인 뷰로 감싼다."
  ],
  [
   "ROW_NUMBER·RANK·DENSE_RANK의 차이와 상위 N 질의에서의 선택은?",
   "동점(300,300,300,200)일 때 ROW_NUMBER는 1,2,3,4(동점에도 고유 번호, 정렬이 불완전하면 비결정적), RANK는 1,1,1,4(동점 후 건너뜀), DENSE_RANK는 1,1,1,2(건너뛰지 않음). 그룹별 정확히 N건이면 ROW_NUMBER + 결정적 타이브레이커, 동점을 모두 포함하려면 RANK, \"상위 N개 값\"이면 DENSE_RANK를 쓴다."
  ],
  [
   "윈도 프레임 ROWS와 RANGE의 차이는?",
   "ROWS는 물리적 행 개수(예: 2 PRECEDING = 앞의 2행)로, RANGE는 ORDER BY 값의 범위로 프레임을 정해 같은 정렬값(피어)을 한꺼번에 포함한다. ORDER BY만 쓰면 기본 프레임은 RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW라서 같은 날짜가 두 행이면 누적합이 두 행 모두 같은 값으로 나온다. 행 단위 누적·이동평균은 ROWS를 명시한다."
  ],
  [
   "재귀 CTE의 구조와 종료·사이클 방지 방법은?",
   "WITH RECURSIVE 이름 AS (앵커 질의 UNION [ALL] 재귀 질의). 앵커 결과로 작업 테이블을 만들고, 재귀부가 직전 단계의 새 행만 입력으로 받아 새 행을 만들며, 새 행이 없으면 종료한다(반복적 고정점). 사이클이 있으면 무한 반복하므로 ① 방문 경로 배열 + dst <> ALL(path) ② UNION(중복 제거) ③ 표준 CYCLE 절(PostgreSQL 14+) ④ 깊이 상한으로 막는다."
  ],
  [
   "GROUPING SETS·ROLLUP·CUBE의 차이와 GROUPING() 함수의 용도는?",
   "GROUPING SETS는 원하는 그룹 조합을 나열한다. ROLLUP(a,b) = GROUPING SETS((a,b),(a),())로 계층 소계·총계, CUBE(a,b) = ((a,b),(a),(b),())로 모든 조합(2ⁿ)을 만든다. 소계 행에서 생략된 열은 NULL로 나오는데, 원래 데이터의 NULL과 구분하려고 GROUPING(열)이 집계에서 빠진 열이면 1을 돌려준다."
  ],
  [
   "MERGE와 INSERT … ON CONFLICT(UPSERT)의 차이는?",
   "MERGE(SQL:2003 표준, PostgreSQL 15+)는 원본 집합과 대상 테이블을 조인해 WHEN MATCHED/NOT MATCHED 별로 UPDATE·DELETE·INSERT를 고르는 일괄 동기화 문이다. ON CONFLICT는 PostgreSQL 확장으로, 유일 인덱스 충돌을 감지해 UPDATE나 DO NOTHING으로 바꾸며 동시 삽입 경합에서도 원자적 결과를 보장한다. MERGE는 동시 삽입 시 유일 제약 위반이 날 수 있으므로 동시성 높은 단건 upsert에는 ON CONFLICT가 적합하다."
  ]
 ],
 "notes": "## 1. 윈도 함수\n- 구조: 함수() OVER (PARTITION BY … ORDER BY … 프레임). 순위(ROW_NUMBER·RANK·DENSE_RANK·NTILE), 오프셋(LAG·LEAD·FIRST_VALUE), 집계(SUM·AVG OVER) 계열이 있다.\n- 실행: 구획·정렬 키로 정렬(또는 이미 정렬된 인덱스 이용) → 구획마다 프레임을 밀면서 계산. 같은 OVER 정의는 WINDOW 절로 공유하면 정렬을 한 번만 한다.\n\n| 프레임 | 기준 | 피어(같은 정렬값) | 용도 |\n|---|---|---|---|\n| ROWS | 물리 행 수 | 따로 취급 | 이동평균, 행 단위 누적 |\n| RANGE | 정렬값의 범위 | 함께 포함 | 날짜 구간 합(값 기준) |\n| GROUPS | 피어 그룹 수 | 그룹 단위 | 동점 묶음 기준 |\n\n~~~sql\nCREATE TABLE sales (d date, rep text, amt int);\nINSERT INTO sales VALUES ('2026-01-01','Kim',100),('2026-01-02','Kim',300),('2026-01-02','Lee',300),\n  ('2026-01-03','Lee',200),('2026-01-04','Kim',50),('2026-01-05','Lee',300);\nSELECT rep, d, amt, row_number() OVER (ORDER BY amt DESC, d, rep) AS rn,\n       rank() OVER w AS rk, dense_rank() OVER w AS drk\nFROM sales WINDOW w AS (ORDER BY amt DESC) ORDER BY rn;\n-- → 300 세 건: rn 1,2,3 / rank 1,1,1 / dense 1,1,1 → 200: rn 4 / rank 4 / dense 2\nSELECT d, rep, amt, lag(amt) OVER (ORDER BY d, rep) AS prev,\n  sum(amt) OVER (ORDER BY d, rep ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS run_rows,\n  sum(amt) OVER (ORDER BY d RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS run_range,\n  round(avg(amt) OVER (ORDER BY d, rep ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS mov3\nFROM sales ORDER BY d, rep;\n-- → 01-02 두 행: run_rows 400, 700 / run_range 700, 700 (피어 동시 포함), mov3 200.0, 233.3\nSELECT rep, d, amt FROM (SELECT *, rank() OVER (PARTITION BY rep ORDER BY amt DESC) rk FROM sales) t\nWHERE rk = 1 ORDER BY rep, d;\n-- → Kim 01-02 300, Lee 01-02 300, Lee 01-05 300 (그룹별 1위, 동점 포함)\n~~~\n\n## 2. CTE와 재귀 쿼리\n- CTE(WITH)는 이름 붙인 임시 결과로 가독성을 높인다. PostgreSQL 12부터 한 번만 참조되는 부작용 없는 CTE는 바깥 질의에 인라인되며, MATERIALIZED / NOT MATERIALIZED로 강제할 수 있다(표준 확장).\n- 재귀 CTE 동작: 작업 테이블 W₀ = 앵커 결과 → Wᵢ₊₁ = 재귀부(Wᵢ) → Wᵢ₊₁이 비면 종료, 결과 = ∪Wᵢ. UNION ALL은 중복을 그대로 두고, UNION은 이미 나온 행을 버려 일부 사이클을 끊는다.\n\n~~~sql\nCREATE TABLE emp (id int PRIMARY KEY, name text, mgr int REFERENCES emp);\nINSERT INTO emp VALUES (1,'CEO',NULL),(2,'CTO',1),(3,'CFO',1),(4,'Dev1',2),(5,'Dev2',2),(6,'Intern',4);\nWITH RECURSIVE org AS (\n  SELECT id, name, 1 AS depth, name::text AS path FROM emp WHERE mgr IS NULL\n  UNION ALL\n  SELECT e.id, e.name, o.depth + 1, o.path || ' > ' || e.name FROM emp e JOIN org o ON e.mgr = o.id)\nSELECT depth, path FROM org ORDER BY path;\n-- → 1 CEO / 2 CEO > CFO / 2 CEO > CTO / 3 CEO > CTO > Dev1 / 4 CEO > CTO > Dev1 > Intern / 3 CEO > CTO > Dev2\nCREATE TABLE edge (src text, dst text);\nINSERT INTO edge VALUES ('a','b'),('b','c'),('c','a'),('c','d');\nWITH RECURSIVE walk(node) AS (\n  SELECT 'a'::text UNION ALL SELECT e.dst FROM edge e JOIN walk w ON e.src = w.node\n) CYCLE node SET is_cycle USING route\nSELECT node, is_cycle, route FROM walk ORDER BY array_length(route, 1), node;\n-- → a f {(a)} / b f / c f / a t {(a),(b),(c),(a)} (재방문 감지 후 확장 중단) / d f\n~~~\n\n## 3. 다차원 집계·피벗·갭과 섬\n| 구문 | 생성 그룹 | 예(a=지역, b=제품) |\n|---|---|---|\n| GROUPING SETS((a),(b)) | 나열한 것만 | 지역별, 제품별 |\n| ROLLUP(a, b) | (a,b),(a),() — n+1개 | 지역·제품, 지역 소계, 총계 |\n| CUBE(a, b) | 모든 부분집합 — 2ⁿ개 | + 제품 소계 |\n\n~~~sql\nCREATE TABLE sales (region text, product text, amt int);\nINSERT INTO sales VALUES ('KR','TV',100),('KR','PC',200),('US','TV',300),('US','PC',50),('US','PC',70);\nSELECT region, product, sum(amt), grouping(region, product) AS g\nFROM sales GROUP BY ROLLUP (region, product) ORDER BY region, product;\n-- → 7행: KR PC 200 0 / KR TV 100 0 / KR NULL 300 1 / US PC 120 0 / US TV 300 0 / US NULL 420 1 / NULL NULL 720 3\nSELECT region, sum(amt) FILTER (WHERE product = 'TV') AS tv, sum(amt) FILTER (WHERE product = 'PC') AS pc\nFROM sales GROUP BY region ORDER BY region;\n-- → KR | 100 | 200,  US | 300 | 120 (FILTER로 행→열 피벗)\nCREATE TABLE login (uid int, d date);\nINSERT INTO login VALUES (1,'2026-03-01'),(1,'2026-03-02'),(1,'2026-03-03'),(1,'2026-03-05'),(1,'2026-03-06'),(1,'2026-03-09');\nSELECT uid, min(d) AS from_d, max(d) AS to_d, count(*) AS days\nFROM (SELECT uid, d, d - row_number() OVER (PARTITION BY uid ORDER BY d)::int AS grp FROM login) t\nGROUP BY uid, grp ORDER BY from_d;\n-- → 03-01~03-03 3일, 03-05~03-06 2일, 03-09~03-09 1일 (날짜 − 순번이 같으면 같은 섬)\n~~~\n\n## 4. MERGE와 UPSERT\n~~~sql\nCREATE TABLE stock (sku text PRIMARY KEY, qty int);\nINSERT INTO stock VALUES ('A',10),('B',5),('C',1);\nCREATE TABLE feed (sku text, delta int);\nINSERT INTO feed VALUES ('A',3),('C',-1),('D',7);\nMERGE INTO stock s USING feed f ON s.sku = f.sku\nWHEN MATCHED AND s.qty + f.delta <= 0 THEN DELETE\nWHEN MATCHED THEN UPDATE SET qty = s.qty + f.delta\nWHEN NOT MATCHED THEN INSERT VALUES (f.sku, f.delta);       -- → MERGE 3\nSELECT * FROM stock ORDER BY sku;                            -- → A 13, B 5, D 7 (C 삭제)\nINSERT INTO stock VALUES ('A', 1), ('E', 2)\nON CONFLICT (sku) DO UPDATE SET qty = stock.qty + EXCLUDED.qty RETURNING sku, qty;\n-- → A 14(갱신), E 2(삽입)\n~~~\n\n## 5. 실무 연결·최신 동향\n- 윈도 함수는 정렬 비용이 핵심이다. PARTITION BY·ORDER BY 순서의 인덱스가 있으면 Sort가 사라지는지 EXPLAIN으로 확인하고, 큰 정렬은 work_mem을 넘으면 디스크로 흘러간다(external merge).\n- MERGE는 PostgreSQL 17에서 RETURNING과 merge_action()이 추가되었다. 스트리밍 적재(CDC)의 배치 반영은 MERGE, 단건 동시 upsert는 ON CONFLICT로 나눠 쓴다.\n\n> 기술사 포인트: 순위 함수는 동점 표 한 장으로, 프레임은 ROWS/RANGE 결과 차이로, 재귀 CTE는 \"앵커→작업 테이블 반복→고정점 종료→사이클 방지 4가지\"로 단계 추적해 보이면 답안이 구조화된다.",
 "sum": "윈도 함수는 행을 접지 않고 PARTITION·ORDER·프레임으로 정의한 창에서 순위·누적·이동 계산을 하며, ROWS는 물리 행, RANGE는 정렬값 피어 단위로 프레임을 잡는다. 재귀 CTE는 앵커에서 시작해 새 행이 없을 때까지 반복하는 고정점 계산으로 계층·그래프를 탐색하고, 사이클은 경로 배열이나 CYCLE 절로 막는다. ROLLUP·CUBE·FILTER는 다차원 집계·피벗을, MERGE와 ON CONFLICT는 일괄 동기화와 동시 upsert를 담당한다.",
 "essay": {
  "q": "고급 SQL에 대하여 가. 윈도 함수의 구성(PARTITION·ORDER·프레임)과 순위 함수 비교 나. 재귀 CTE의 처리 과정과 사이클 방지 방법 다. MERGE와 UPSERT(ON CONFLICT)의 비교와 활용 지침",
  "intro": "고급 SQL은 애플리케이션 루프로 처리하던 순위·누적·계층·동기화 로직을 집합 연산으로 DBMS 안에서 한 번에 수행하게 한다.",
  "body": [
   "윈도 함수 정의, OVER 절 구성, ROWS/RANGE/GROUPS 프레임 차이와 기본 프레임 함정, ROW_NUMBER·RANK·DENSE_RANK 동점 비교표",
   "상위 N·누적합·이동평균·갭과 섬(날짜 − ROW_NUMBER) 패턴과 인라인 뷰로 윈도 결과 필터링",
   "재귀 CTE: 앵커 → 작업 테이블 → 재귀부 반복 → 고정점 종료 단계 추적, UNION ALL vs UNION, 경로 배열·CYCLE 절·깊이 제한",
   "MERGE(SQL:2003, PostgreSQL 15+, 17의 RETURNING) vs ON CONFLICT(유일 인덱스 기반 원자적 upsert), ROLLUP·CUBE·FILTER 피벗"
  ],
  "concl": "집합 기반 고급 SQL은 네트워크 왕복과 애플리케이션 코드를 줄이지만 정렬·메모리 비용이 커지므로, 실행 계획과 work_mem을 함께 검증하는 것이 운영 관점의 핵심이다.",
  "kw": [
   "윈도 함수",
   "PARTITION BY",
   "ROWS",
   "RANGE",
   "DENSE_RANK",
   "재귀 CTE",
   "CYCLE",
   "ROLLUP",
   "MERGE"
  ]
 },
 "rel": [
  "md-sql-basics",
  "md-join",
  "ad-olap"
 ]
},
{
 "id": "md-view-procedure",
 "s": "md",
 "area": "관계 연산·SQL",
 "title": "뷰·저장 프로시저·트리거·함수",
 "kw": [
  "갱신 가능 뷰",
  "WITH CHECK OPTION",
  "머티리얼라이즈드 뷰",
  "REFRESH CONCURRENTLY",
  "PROCEDURE vs FUNCTION",
  "PL/pgSQL",
  "트리거",
  "SECURITY DEFINER"
 ],
 "cues": [
  [
   "뷰의 장점과 단점은?",
   "장점: ① 논리적 데이터 독립성(기반 테이블이 바뀌어도 뷰 정의만 고치면 됨) ② 보안(열·행 일부만 노출) ③ 복잡한 질의 단순화·재사용. 단점: ① 일반 뷰는 저장하지 않아 매번 정의를 펼쳐 실행하므로 성능 이득이 없다 ② 뷰 위에 뷰를 겹치면 계획이 복잡해진다 ③ 갱신에 제약이 있다 ④ 기반 테이블 구조 변경 시 의존성 때문에 DROP·ALTER가 막힌다."
  ],
  [
   "PostgreSQL에서 뷰가 자동으로 갱신 가능하려면 어떤 조건을 만족해야 하는가?",
   "FROM에 테이블(또는 갱신 가능 뷰)이 정확히 하나이고, 최상위에 WITH·DISTINCT·GROUP BY·HAVING·LIMIT·OFFSET·UNION/INTERSECT/EXCEPT가 없으며, SELECT 목록에 집계·윈도·집합 반환 함수가 없어야 한다. 뷰의 한 행이 기반 테이블의 한 행에 1:1로 대응해야 하기 때문이다. 조건을 벗어나면 INSTEAD OF 트리거나 규칙으로 갱신 동작을 직접 정의한다."
  ],
  [
   "WITH CHECK OPTION의 역할은?",
   "갱신 가능 뷰를 통한 INSERT·UPDATE 결과 행이 뷰의 WHERE 조건을 만족하지 않으면 거부한다. 없으면 dept=DEV 뷰로 OPS 직원을 넣거나 dept를 바꿔 뷰에서 \"사라지는\" 행을 만들 수 있다. LOCAL은 해당 뷰 조건만, CASCADED(기본)는 기반 뷰 조건까지 검사한다. 뷰에 없는 열은 기본값(대개 NULL)으로 채워지므로 조건 열이 뷰에 빠져 있으면 삽입이 항상 거부될 수 있다."
  ],
  [
   "머티리얼라이즈드 뷰와 REFRESH CONCURRENTLY의 동작·제약은?",
   "머티리얼라이즈드 뷰는 질의 결과를 물리적으로 저장해 조회는 빠르지만 원본 변경이 자동 반영되지 않아 REFRESH가 필요하다. PostgreSQL은 증분 갱신 없이 전체 재계산하며, 일반 REFRESH는 ACCESS EXCLUSIVE 잠금으로 읽기까지 막는다. CONCURRENTLY는 새 결과를 임시로 만든 뒤 기존과 비교(diff)해 바뀐 행만 반영하므로 읽기를 막지 않지만, WHERE 없는 유일 인덱스가 필수이고 더 느리다."
  ],
  [
   "PostgreSQL의 PROCEDURE와 FUNCTION의 차이는?",
   "FUNCTION은 SELECT 등 식 안에서 값(스칼라·집합)을 반환하며 호출한 트랜잭션 안에서 실행되므로 COMMIT·ROLLBACK을 할 수 없다. PROCEDURE(PostgreSQL 11+)는 CALL로 호출하고 반환값이 없으며(OUT 인자 가능), 최상위에서 호출되면 내부에서 COMMIT·ROLLBACK으로 트랜잭션을 나눌 수 있어 대량 배치를 잘게 커밋할 때 쓴다. 단, BEGIN 블록 안에서 CALL하면 트랜잭션 제어가 금지된다."
  ],
  [
   "트리거의 분류와 SECURITY DEFINER 함수의 위험·대책은?",
   "트리거는 시점(BEFORE·AFTER·INSTEAD OF), 단위(FOR EACH ROW·FOR EACH STATEMENT), 이벤트(INSERT·UPDATE·DELETE·TRUNCATE)로 나뉜다. BEFORE 행 트리거는 NEW를 고치거나 NULL을 반환해 행을 건너뛸 수 있고, AFTER는 확정된 변경을 감사·전파하며, INSTEAD OF는 뷰에 쓴다. SECURITY DEFINER 함수는 소유자 권한으로 실행되므로 search_path를 신뢰 스키마 + pg_temp(마지막)로 고정하고, PUBLIC의 EXECUTE를 회수한 뒤 필요한 역할에만 부여한다."
  ]
 ],
 "notes": "## 1. 뷰\n- 뷰는 저장된 질의(가상 테이블)다. 질의 재작성 단계에서 뷰 정의가 펼쳐져(view expansion) 바깥 질의와 함께 최적화되므로, 조건 푸시다운이 되면 성능 손해도 이득도 거의 없다.\n- 보안 측면: 기본적으로 뷰 안의 테이블 접근은 **뷰 소유자 권한**으로 검사된다(PostgreSQL 15부터 security_invoker 옵션으로 호출자 권한 선택 가능). 행 수준 보안(RLS) 대체로 뷰를 쓸 때는 security_barrier로 누설 함수 푸시다운을 막는다.\n\n| 구분 | 일반 뷰 | 머티리얼라이즈드 뷰 | 테이블(+트리거 집계) |\n|---|---|---|---|\n| 저장 | 정의만 | 결과 저장 | 결과 저장 |\n| 최신성 | 항상 최신 | REFRESH 시점 | 트랜잭션 단위 최신 |\n| 조회 비용 | 원 질의와 같음 | 낮음(인덱스 가능) | 낮음 |\n| 갱신 비용 | 없음 | 전체 재계산 | 쓰기마다 트리거 비용 |\n| 용도 | 추상화·보안 | 대시보드·무거운 집계 | 실시간 카운터 |\n\n~~~sql\nCREATE TABLE emp (id int PRIMARY KEY, name text, dept text, sal int);\nINSERT INTO emp VALUES (1,'Kim','DEV',500),(2,'Lee','OPS',300);\nCREATE VIEW dev_emp AS SELECT id, name, sal FROM emp WHERE dept = 'DEV' WITH CHECK OPTION;\nUPDATE dev_emp SET sal = 550 WHERE id = 1;     -- → UPDATE 1 (기반 테이블 emp가 바뀜)\nUPDATE dev_emp SET sal = 999 WHERE id = 2;     -- → UPDATE 0 (뷰에 안 보이는 행은 못 건드림)\nINSERT INTO dev_emp VALUES (3, 'Park', 400);  -- ERROR: new row violates check option for view \"dev_emp\"\n-- (dept 열이 뷰에 없어 NULL로 채워짐 → dept = 'DEV' 불만족)\nCREATE VIEW dept_sum AS SELECT dept, sum(sal) AS total FROM emp GROUP BY dept;\nUPDATE dept_sum SET total = 0;  -- ERROR: cannot update view \"dept_sum\"\nSELECT table_name, is_updatable FROM information_schema.views WHERE table_schema = 'public' ORDER BY 1;\n-- → dept_sum NO, dev_emp YES\n~~~\n\n~~~sql\nCREATE TABLE orders (oid int PRIMARY KEY, region text, amt int);\nINSERT INTO orders SELECT g, (ARRAY['KR','US','JP'])[g % 3 + 1], g % 100 FROM generate_series(1, 30000) g;\nCREATE MATERIALIZED VIEW region_sum AS\n  SELECT region, count(*) AS n, sum(amt) AS total FROM orders GROUP BY region;\nINSERT INTO orders VALUES (30001, 'KR', 1000);\nSELECT n FROM region_sum WHERE region = 'KR';       -- → 10000 (아직 옛값)\nREFRESH MATERIALIZED VIEW CONCURRENTLY region_sum;  -- ERROR: cannot refresh materialized view \"public.region_sum\" concurrently\nCREATE UNIQUE INDEX ON region_sum (region);         -- diff 기준이 될 유일 인덱스 필수\nREFRESH MATERIALIZED VIEW CONCURRENTLY region_sum;\nSELECT region, n, total FROM region_sum ORDER BY region;\n-- → JP 10000 495000, KR 10001 496000, US 10000 495000\n~~~\n\n## 2. 트리거: 감사 로그 예제\n- 실행 순서: BEFORE 문장 → (행마다) BEFORE 행 → 제약 검사·기록 → AFTER 행 → AFTER 문장. 같은 시점 트리거는 이름 알파벳순. 트리거는 문장과 같은 트랜잭션이라 문장이 실패하면 트리거 효과도 롤백된다.\n\n~~~sql\nCREATE TABLE account (id int PRIMARY KEY, owner text, balance int CHECK (balance >= 0), updated_at timestamptz);\nCREATE TABLE audit_log (seq bigserial PRIMARY KEY, tbl text, op text, old_row jsonb, new_row jsonb,\n                        who text DEFAULT current_user, at timestamptz DEFAULT now());\nCREATE FUNCTION touch() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN NEW.updated_at := now(); RETURN NEW; END $$;\nCREATE TRIGGER t_touch BEFORE INSERT OR UPDATE ON account FOR EACH ROW EXECUTE FUNCTION touch();\nCREATE FUNCTION audit() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN\n  INSERT INTO audit_log(tbl, op, old_row, new_row) VALUES (TG_TABLE_NAME, TG_OP,\n    CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) - 'updated_at' END,\n    CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) - 'updated_at' END);\n  RETURN NULL;   -- AFTER 트리거의 반환값은 무시됨\nEND $$;\nCREATE TRIGGER t_audit AFTER INSERT OR UPDATE OR DELETE ON account FOR EACH ROW EXECUTE FUNCTION audit();\nINSERT INTO account VALUES (1, 'Kim', 100), (2, 'Lee', 50);\nUPDATE account SET balance = balance - 30 WHERE id = 1;\nDELETE FROM account WHERE id = 2;\nUPDATE account SET balance = -1 WHERE id = 1;   -- ERROR: new row for relation \"account\" violates check constraint\nSELECT seq, op, old_row ->> 'balance' AS old_bal, new_row ->> 'balance' AS new_bal FROM audit_log ORDER BY seq;\n-- → 1 INSERT NULL 100 / 2 INSERT NULL 50 / 3 UPDATE 100 70 / 4 DELETE 50 NULL (실패한 UPDATE는 기록 없음)\n~~~\n\n## 3. 프로시저 vs 함수, SECURITY DEFINER\n| 항목 | FUNCTION | PROCEDURE (PG 11+) |\n|---|---|---|\n| 호출 | SELECT f(), 식 안 | CALL p() |\n| 반환 | 값·집합(RETURNS) | 없음(OUT 인자 가능) |\n| 트랜잭션 제어 | 불가 | 최상위 CALL이면 COMMIT·ROLLBACK 가능 |\n| 변동성 표시 | IMMUTABLE·STABLE·VOLATILE(최적화·인덱스식 조건) | 해당 없음 |\n\n~~~sql\nCREATE TABLE job_log (n int);\nCREATE PROCEDURE batch_insert(total int, chunk int) LANGUAGE plpgsql AS $$\nBEGIN\n  FOR i IN 1..total LOOP\n    INSERT INTO job_log VALUES (i);\n    IF i % chunk = 0 THEN COMMIT; END IF;    -- 잘게 커밋: 잠금·롤백 비용 분산\n  END LOOP;\n  ROLLBACK;                                   -- 마지막 미완성 조각은 버림\nEND $$;\nCALL batch_insert(10, 4);\nSELECT count(*) FROM job_log;                 -- → 8 (4·8에서 커밋, 9·10은 롤백)\nCREATE FUNCTION bad_commit() RETURNS int LANGUAGE plpgsql AS $$ BEGIN COMMIT; RETURN 1; END $$;\nSELECT bad_commit();  -- ERROR: invalid transaction termination\nBEGIN;\nCALL batch_insert(4, 2);  -- ERROR: invalid transaction termination\nROLLBACK;\nBEGIN;   -- 생성과 권한 조정을 한 트랜잭션에: PUBLIC에 열린 틈을 없앤다\nCREATE FUNCTION log_count() RETURNS bigint LANGUAGE sql STABLE\n  SECURITY DEFINER SET search_path = pg_catalog, pg_temp\n  AS 'SELECT count(*) FROM public.job_log';\nREVOKE ALL ON FUNCTION log_count() FROM PUBLIC;\nCOMMIT;\nSELECT prosecdef, proconfig FROM pg_proc WHERE proname = 'log_count';   -- → t | {\"search_path=pg_catalog, pg_temp\"}\n~~~\n\n## 4. 비즈니스 로직을 DB에 둘 것인가\n- 찬성: 데이터 가까이에서 실행(왕복 감소), 모든 클라이언트에 일관된 규칙·감사 강제, 원자성.\n- 반대: 버전 관리·테스트·배포 파이프라인이 약해지기 쉽고, DB CPU는 수평 확장이 어렵다. 벤더 종속, 숨은 트리거로 인한 \"보이지 않는 부작용\", 디버깅 난이도.\n- 지침: 무결성·감사·파생 컬럼처럼 **데이터 불변식**은 DB(제약·트리거)에, 업무 흐름·외부 연동은 애플리케이션에 둔다. 함수·트리거도 마이그레이션 도구로 코드처럼 관리한다.\n\n## 5. 실무 연결\n- 쿠버네티스 운영에서 마이그레이션 잡이 뷰 의존성 때문에 ALTER TABLE에 실패하는 일이 잦다. 의존 뷰를 같은 트랜잭션에서 DROP·재생성하는 순서를 마이그레이션에 넣는다(PostgreSQL은 트랜잭션 DDL 지원).\n- 감사는 행 트리거 대신 pgaudit 같은 확장이나 논리 복제(CDC)로 외부에 흘리는 방식도 비교한다. 트리거는 쓰기마다 비용이 붙고 복제·대량 적재 경로에서 꺼지거나(session_replication_role) 우회될 수 있다.\n\n> 기술사 포인트: 갱신 가능 뷰는 \"뷰 행 ↔ 기반 행 1:1 대응\"이라는 원리에서 조건을 도출하고, 트리거는 시점×단위 표 + 감사 예제, 보안은 SECURITY DEFINER의 search_path 고정과 PUBLIC EXECUTE 회수로 마무리한다.",
 "sum": "뷰는 저장된 질의로 논리적 독립성과 보안을 주지만 성능 이득은 없고, 기반 행과 1:1 대응되는 단순 뷰만 자동 갱신되며 WITH CHECK OPTION이 뷰 조건을 벗어나는 변경을 막는다. 머티리얼라이즈드 뷰는 결과를 저장해 빠르지만 REFRESH가 필요하고 CONCURRENTLY에는 유일 인덱스가 필수다. 함수는 값을 반환하며 트랜잭션 제어가 불가하고, 프로시저(PG 11+)는 CALL로 COMMIT을 나눌 수 있으며, 트리거·SECURITY DEFINER는 감사·무결성에 유용하지만 숨은 비용과 권한 상승 위험을 관리해야 한다.",
 "essay": {
  "q": "데이터베이스 객체에 대하여 가. 뷰의 장단점과 갱신 가능 뷰의 조건, WITH CHECK OPTION 나. 머티리얼라이즈드 뷰의 갱신 방식과 운영 고려사항 다. 저장 프로시저·트리거를 이용한 비즈니스 로직 구현의 장단점과 보안 대책",
  "intro": "뷰·프로시저·트리거는 데이터 접근을 추상화하고 규칙을 DBMS 안에서 강제하는 수단이지만, 성능·유지보수·보안의 맞바꿈을 수반한다.",
  "body": [
   "뷰의 정의와 뷰 확장(재작성), 장점(독립성·보안·단순화)과 단점, 갱신 가능 조건(단일 테이블·집계/DISTINCT/집합 연산 없음, 1:1 대응), WITH CHECK OPTION LOCAL/CASCADED",
   "머티리얼라이즈드 뷰: 전체 재계산 REFRESH vs CONCURRENTLY(유일 인덱스·diff·읽기 비차단), 최신성 SLA와 갱신 주기, 증분 갱신 대안(트리거 집계 테이블)",
   "프로시저 vs 함수(트랜잭션 제어, 반환, 변동성), 트리거 분류(BEFORE/AFTER/INSTEAD OF × 행/문장)와 감사 로그 예제",
   "비즈니스 로직 배치 지침(불변식은 DB, 흐름은 앱), SECURITY DEFINER 위험과 search_path 고정·PUBLIC EXECUTE 회수·최소 권한"
  ],
  "concl": "DB 내부 로직은 \"데이터 불변식을 지키는 최소한\"으로 한정하고, 코드처럼 버전 관리·테스트하며 권한 경계를 명시할 때 장점이 위험보다 커진다.",
  "kw": [
   "갱신 가능 뷰",
   "WITH CHECK OPTION",
   "머티리얼라이즈드 뷰",
   "REFRESH CONCURRENTLY",
   "유일 인덱스",
   "PROCEDURE",
   "INSTEAD OF",
   "감사 로그",
   "SECURITY DEFINER"
  ]
 },
 "rel": [
  "md-advanced-sql",
  "md-keys-integrity",
  "ad-db-security"
 ]
}
);
