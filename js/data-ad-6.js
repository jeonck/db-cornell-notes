/* 데이터베이스 코넬 노트 데이터 (ad6) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "ad-db-security",
 "s": "ad",
 "area": "데이터 관리·보안",
 "title": "데이터베이스 보안",
 "kw": [
  "GRANT/REVOKE",
  "WITH GRANT OPTION",
  "행 수준 보안(RLS)",
  "VPD",
  "TDE",
  "pgaudit",
  "추론 통제",
  "SQL 인젝션"
 ],
 "cues": [
  [
   "DB 보안의 요구사항과 DBMS가 제공하는 통제 수단을 대응시키면?",
   "① 기밀성 → 접근 통제(DAC·MAC·RBAC), 뷰·행/열 수준 보안, 암호화 ② 무결성 → 권한 분리, 제약조건, 감사 ③ 가용성 → 백업·복제·자원 제한 ④ 책임 추적성 → 감사 로그(pgaudit, DB 접근 제어 솔루션) ⑤ 추론 방지 → 통계 질의 제한·잡음. 운영체제 보안과 달리 DB는 \"같은 테이블 안의 행·열·집계 결과\" 단위까지 통제해야 한다는 점이 특징이다."
  ],
  [
   "WITH GRANT OPTION으로 위임된 권한을 REVOKE하면 어떻게 되는가?",
   "SQL 표준의 권한 위임 그래프에서 A→B→C로 위임된 상태에서 A가 B의 권한을 회수하면, B를 근거로 C가 받은 권한은 \"의존 권한\"이 된다. PostgreSQL은 RESTRICT(기본)이면 \"dependent privileges exist\" 오류로 거부하고, CASCADE를 쓰면 C의 권한까지 연쇄 회수한다. 위임이 허용될수록 권한 추적이 어려워지므로 운영에서는 위임 대신 역할(RBAC)로 부여한다."
  ],
  [
   "PostgreSQL 행 수준 보안(RLS)의 USING과 WITH CHECK 차이, 우회 조건은?",
   "USING은 기존 행 중 보이는(SELECT·UPDATE·DELETE 대상) 행을 거르는 조건, WITH CHECK는 INSERT·UPDATE로 새로 쓰는 행이 만족해야 할 조건이다(위반 시 \"new row violates row-level security policy\"). RLS를 켜고 정책이 없으면 기본 거부. 슈퍼유저·BYPASSRLS 역할은 우회하고, 테이블 소유자도 FORCE ROW LEVEL SECURITY를 걸지 않으면 우회한다."
  ],
  [
   "Oracle VPD와 PostgreSQL RLS의 공통점과 차이는?",
   "둘 다 질의에 보안 조건(술어)을 자동으로 덧붙여 행 단위 통제를 하는 방식이다. Oracle VPD는 DBMS_RLS.ADD_POLICY로 등록한 정책 함수가 술어 문자열을 반환하고, 애플리케이션 컨텍스트(SYS_CONTEXT)로 사용자 속성을 넘긴다. PostgreSQL은 CREATE POLICY에 SQL 식을 직접 쓰고 current_user나 current_setting으로 컨텍스트를 받는다. 다중 등급 MAC가 필요하면 Oracle은 Label Security를 별도로 쓴다."
  ],
  [
   "TDE·컬럼 암호화·전송 구간 암호화는 각각 무엇을 막고 무엇을 못 막는가?",
   "① TDE(저장 데이터 투명 암호화): 디스크·백업 파일 탈취를 막지만, DB에 정상 접속한 사용자에게는 평문이 보인다. ② 컬럼 암호화(pgcrypto 등): DBA·권한 있는 사용자에게도 숨길 수 있지만 인덱스·범위 검색이 어렵고 키를 SQL로 넘기면 로그에 남을 위험이 있다. ③ TLS: 네트워크 도청·중간자 공격을 막는다(sslmode=verify-full). 공통 핵심은 키 관리(KMS·HSM, DEK/KEK 봉투 암호화, 순환)다."
  ],
  [
   "통계 데이터베이스의 추론 공격(트래커)과 대응책은?",
   "개별 값은 숨기고 집계만 허용해도, 질의 집합 크기 제한(k ≤ |S| ≤ N−k)을 통과하는 두 질의의 차(C1의 합 − C1∧¬C2의 합)로 한 사람의 값을 정확히 구할 수 있다(트래커 공격). 대응: ① 질의 집합 크기·중첩 제한 ② 결과에 잡음 추가(출력 섭동, 차분 프라이버시) ③ 데이터 교환·표본 질의 ④ 질의 감사. 크기 제한만으로는 막을 수 없다는 것이 핵심이다."
  ]
 ],
 "notes": "## 1. 개념\n- DBMS 안의 객체(테이블·행·열·집계)에 대한 기밀성·무결성·가용성·책임 추적성 통제. 일반 원리는 정보보안 노트, 여기서는 **DBMS가 어떻게 강제하는가**를 본다.\n- MAC(벨-라파둘라): 등급에 따라 no read up·no write down을 강제. DB 고유 쟁점은 같은 키에 등급별 행이 생기는 다중 인스턴스화(polyinstantiation).\n\n| 통제 | 단위 | PostgreSQL | Oracle 대응 |\n|---|---|---|---|\n| DAC | 객체·열 | GRANT/REVOKE, WITH GRANT OPTION | 동일 |\n| RBAC | 역할 | GRANT 역할 TO 사용자 | ROLE |\n| 행 수준 | 행 | CREATE POLICY(RLS) | VPD(DBMS_RLS) |\n| MAC | 보안 등급 | 기본 미제공(sepgsql 확장) | Label Security |\n| 감사 | 문장·객체 | pgaudit 확장 | Unified Auditing |\n\n## 2. DAC·RBAC·뷰 — 위임과 연쇄 회수\n\n~~~sql\nDROP ROLE IF EXISTS sec_owner, sec_alice, sec_bob, sec_analyst;\nCREATE ROLE sec_owner; CREATE ROLE sec_alice; CREATE ROLE sec_bob;\nCREATE ROLE sec_analyst NOLOGIN;                -- RBAC 역할\nCREATE TABLE emp (id int, name text, dept text, salary int);\nINSERT INTO emp VALUES (1, 'kim', 'dev', 7000), (2, 'lee', 'ops', 6000), (3, 'park', 'dev', 8000);\nALTER TABLE emp OWNER TO sec_owner;\nSET ROLE sec_owner;\nGRANT SELECT ON emp TO sec_alice WITH GRANT OPTION;\nSET ROLE sec_alice;\nGRANT SELECT ON emp TO sec_bob;                 -- alice가 bob에게 재위임\nRESET ROLE;\nSELECT a.grantee::regrole, a.grantor::regrole, a.privilege_type, a.is_grantable\nFROM pg_class c, aclexplode(c.relacl) a\nWHERE c.relname = 'emp' AND a.grantee <> c.relowner ORDER BY 1;\n-- → sec_alice | sec_owner | SELECT | t\n-- → sec_bob   | sec_alice | SELECT | f\nSET ROLE sec_owner;\nREVOKE SELECT ON emp FROM sec_alice;            -- ERROR: dependent privileges exist\nREVOKE SELECT ON emp FROM sec_alice CASCADE;    -- 연쇄 회수\nRESET ROLE;\nSELECT has_table_privilege('sec_alice', 'emp', 'SELECT') AS alice,\n       has_table_privilege('sec_bob', 'emp', 'SELECT') AS bob;   -- → f | f\n-- RBAC + 열 권한 + 뷰: 급여는 숨기고 부서 평균만 공개\nCREATE VIEW dept_avg AS SELECT dept, avg(salary)::int AS avg_sal, count(*) AS n FROM emp GROUP BY dept;\nALTER VIEW dept_avg OWNER TO sec_owner;\nSET ROLE sec_owner;\nGRANT SELECT (id, name, dept) ON emp TO sec_analyst;\nGRANT SELECT ON dept_avg TO sec_analyst;\nRESET ROLE;\nGRANT sec_analyst TO sec_bob;\nSET ROLE sec_bob;\nSELECT salary FROM emp;                         -- ERROR: permission denied for table emp\nSELECT * FROM dept_avg ORDER BY dept;           -- → dev | 7500 | 2,  ops | 6000 | 1  ← n=1이면 개인 급여 노출!\nRESET ROLE;\nDROP VIEW dept_avg; DROP TABLE emp;\nDROP ROLE sec_owner, sec_alice, sec_bob, sec_analyst;\n~~~\n\n## 3. 행 수준 보안(RLS)·컬럼 암호화\n- 테넌트 격리를 앱의 WHERE 절에만 맡기지 않고 DB가 강제한다. 정책 술어는 실행 계획의 Filter로 자동 결합된다(VPD도 같음).\n\n~~~sql\nDROP ROLE IF EXISTS sec_app;\nCREATE ROLE sec_app;\nCREATE TABLE orders (id int, tenant text, amount int);\nINSERT INTO orders VALUES (1, 'a', 100), (2, 'a', 200), (3, 'b', 300);\nALTER TABLE orders ENABLE ROW LEVEL SECURITY;\nCREATE POLICY tenant_iso ON orders\n  USING (tenant = current_setting('app.tenant', true))\n  WITH CHECK (tenant = current_setting('app.tenant', true));\nGRANT SELECT, INSERT, UPDATE ON orders TO sec_app;\nSET ROLE sec_app;                                -- 슈퍼유저는 RLS 우회\nSELECT count(*) FROM orders;                     -- → 0 (컨텍스트 없음 → 기본 거부)\nSET app.tenant = 'a';\nSELECT id, tenant, amount FROM orders ORDER BY id;   -- → (1,a,100), (2,a,200)\nINSERT INTO orders VALUES (4, 'b', 999);         -- ERROR: new row violates row-level security policy\nEXPLAIN (COSTS OFF) SELECT * FROM orders WHERE amount > 150;\n-- → Seq Scan on orders\n-- →   Filter: ((amount > 150) AND (tenant = current_setting('app.tenant'::text, true)))\nRESET ROLE;\nDROP TABLE orders; DROP ROLE sec_app;\n-- 컬럼 암호화: 암호문은 매번 다름 → 동등 검색은 HMAC 블라인드 인덱스로\nCREATE EXTENSION pgcrypto;\nSELECT pgp_sym_encrypt('900101-1234567', 'k1') = pgp_sym_encrypt('900101-1234567', 'k1') AS same_cipher,\n       pgp_sym_decrypt(pgp_sym_encrypt('900101-1234567', 'k1'), 'k1') AS plain,\n       hmac('900101-1234567', 'idx-key', 'sha256') = hmac('900101-1234567', 'idx-key', 'sha256') AS same_hmac;\n-- → f | 900101-1234567 | t\n~~~\n- 주의: app.tenant는 세션 사용자도 바꿀 수 있으니 신뢰된 미들웨어가 설정하거나 current_user 기반 정책을 쓴다. SQL 리터럴로 넘긴 키는 로그에 남을 수 있다.\n\n## 4. 암호화와 키 관리\n\n| 방식 | 막는 것 | 못 막는 것 |\n|---|---|---|\n| TDE(저장 암호화) | 데이터 파일·백업 탈취 | 정상 접속 사용자, SQL 인젝션 |\n| 컬럼 암호화 | DBA·권한자 열람 | 검색·인덱스 기능 저하 |\n| TLS(verify-full) | 도청·중간자 | 저장 데이터 노출 |\n\n- 봉투 암호화: DEK로 데이터를, KMS·HSM의 KEK로 DEK를 암호화하고 키를 순환·분리 보관. 커뮤니티 PostgreSQL 16에는 내장 TDE가 없어 볼륨 암호화·pgcrypto로 보완한다.\n\n## 5. SQL 인젝션과 파라미터 바인딩\n- 접속 정보는 환경 변수(PGHOST 등). psycopg 3은 값을 서버 측 바인딩(확장 질의 프로토콜)으로 보내 값이 문법이 되지 않는다.\n\n~~~python\nimport psycopg\nfrom psycopg import sql\n\nwith psycopg.connect(autocommit=True) as conn:\n    conn.execute(\"CREATE TABLE users (id int, name text, pw_hash text)\")\n    conn.execute(\"INSERT INTO users VALUES (1, 'alice', 'h1'), (2, 'bob', 'h2')\")\n    evil = \"nobody' OR '1'='1\"\n    q = f\"SELECT id FROM users WHERE name = '{evil}' ORDER BY id\"   # → ... 'nobody' OR '1'='1' ...\n    leaked = conn.execute(q).fetchall()\n    bound = conn.execute(\"SELECT id FROM users WHERE name = %s ORDER BY id\", (evil,)).fetchall()\n    print(leaked, bound)   # → [(1,), (2,)] []\n    assert leaked == [(1,), (2,)] and bound == []\n    col = sql.Identifier('name; DROP TABLE users')   # 식별자는 바인딩 불가 → 인용\n    print(sql.SQL(\"SELECT {} FROM users\").format(col).as_string(conn))   # → SELECT \"name; DROP TABLE users\" FROM users\n~~~\n\n## 6. 추론 통제: 트래커와 잡음\n\n~~~python\nimport random, sqlite3\nrandom.seed(42)\ndb = sqlite3.connect(':memory:')\ndb.execute(\"CREATE TABLE emp (name TEXT, dept TEXT, sex TEXT, salary INT)\")\ndb.executemany(\"INSERT INTO emp VALUES (?, ?, ?, ?)\", [\n    ('kim', 'dev', 'M', 7000), ('lee', 'dev', 'M', 6500), ('park', 'dev', 'F', 9100),\n    ('choi', 'ops', 'F', 6000), ('jung', 'ops', 'M', 5800), ('kang', 'hr', 'F', 5500)])\nN, K = 6, 2\n\ndef stat_sum(where, noise=0.0):\n    # 질의 집합 크기 K ≤ |S| ≤ N−K 일 때만 응답\n    cnt, total = db.execute(f\"SELECT count(*), sum(salary) FROM emp WHERE {where}\").fetchone()\n    if not (K <= cnt <= N - K):\n        return None\n    if noise:   # 라플라스 잡음 = 지수분포 두 개의 차\n        total += random.expovariate(1 / noise) - random.expovariate(1 / noise)\n    return total\n\nprint(stat_sum(\"dept = 'dev' AND sex = 'F'\"))   # → None (1명)\nc1 = stat_sum(\"dept = 'dev'\")                    # 3명 → 허용\nt = stat_sum(\"dept = 'dev' AND sex <> 'F'\")      # 2명 → 허용 (트래커)\nprint(c1, t, c1 - t)                              # → 22600 13500 9100\nassert c1 - t == 9100                            # park 급여 노출\nest = stat_sum(\"dept = 'dev'\", noise=300) - stat_sum(\"dept = 'dev' AND sex <> 'F'\", noise=300)\nprint(round(est))                                # → 9378 (정확값 아님)\nassert est != 9100\n~~~\n\n## 7. 감사·접근 제어 솔루션\n- pgaudit: shared_preload_libraries에 적재해야 동작. 세션 감사는 pgaudit.log(READ, WRITE, FUNCTION, ROLE, DDL, MISC, MISC_SET, ALL), 객체 감사는 pgaudit.role의 감사 역할이 권한을 가진 릴레이션의 SELECT·INSERT·UPDATE·DELETE만 기록한다(\"AUDIT: SESSION,…\" 형식).\n- DB 접근 제어 솔루션: ① 게이트웨이(프록시) — 차단·마스킹 가능, 우회 접속·단일 장애점 ② 에이전트 — 로컬 접속도 통제, 서버 부하 ③ 스니핑 — 감사만 ④ 하이브리드.\n- 쿠버네티스: 짧은 수명 자격 증명, hostssl + scram-sha-256, NetworkPolicy로 접근 경로 제한.\n\n> 기술사 포인트: 요구사항별 통제를 표로 대응시키고, GRANT 위임과 CASCADE 회수, RLS의 USING/WITH CHECK, 트래커 공격 같은 \"DB만의 위협\"을 실행 예로 보이면 정보보안 일반론과 차별화된다.",
 "sum": "DB 보안은 DAC(GRANT/REVOKE·위임과 연쇄 회수), RBAC, 행 수준 보안(RLS·VPD), 뷰로 기밀성을 강제하고, TDE·컬럼 암호화·TLS와 키 관리로 저장·전송 구간을 보호하며, pgaudit 같은 감사로 책임 추적성을 확보한다. 집계만 허용해도 트래커로 개인 값이 추론되므로 잡음 추가 같은 추론 통제가 필요하고, SQL 인젝션은 파라미터 바인딩으로 값과 문법을 분리해 막는다.",
 "essay": {
  "q": "데이터베이스 보안에 대하여 가. DB 보안 요구사항과 접근 통제 방식(DAC·MAC·RBAC) 나. 행 수준 보안(RLS/VPD)과 암호화(TDE·컬럼 암호화)의 구현 원리와 한계 다. 통계 데이터베이스의 추론 공격과 SQL 인젝션 대응 방안을 설명하시오.",
  "intro": "클라우드·다중 테넌트 환경에서 데이터베이스는 경계 방어만으로 보호되지 않으므로 DBMS 내부에서 객체·행·열 단위로 통제를 강제해야 한다.",
  "body": [
   "요구사항(기밀성·무결성·가용성·책임 추적성·추론 방지)과 DAC(GRANT/REVOKE, WITH GRANT OPTION, CASCADE 회수)·MAC(벨-라파둘라, 다중 등급)·RBAC(역할, 최소 권한)",
   "RLS(USING/WITH CHECK, 기본 거부, BYPASSRLS·FORCE)와 Oracle VPD(정책 함수가 술어 반환), 뷰·열 권한",
   "TDE(파일·백업 보호, 접속 사용자에겐 평문)·컬럼 암호화(검색 한계, 블라인드 인덱스)·TLS·KMS 봉투 암호화와 키 순환, pgaudit 감사",
   "트래커 공격과 질의 집합 크기 제한의 한계, 잡음·차분 프라이버시, SQL 인젝션과 파라미터 바인딩·식별자 인용·최소 권한 DB 계정"
  ],
  "concl": "권한 모델은 역할 기반으로 단순화하고, 테넌트 격리는 RLS로 DB가 강제하며, 암호화는 키 관리 체계와 함께 설계하고 감사 로그로 사후 추적성을 확보하는 심층 방어가 바람직하다.",
  "kw": [
   "GRANT",
   "WITH GRANT OPTION",
   "CASCADE",
   "RBAC",
   "행 수준 보안",
   "VPD",
   "TDE",
   "추론",
   "파라미터 바인딩"
  ]
 },
 "rel": [
  "md-view-procedure",
  "ad-data-governance",
  "ad-dba-ops"
 ]
},
{
 "id": "ad-data-governance",
 "s": "ad",
 "area": "데이터 관리·보안",
 "title": "데이터 거버넌스·품질·표준화",
 "kw": [
  "데이터 거버넌스",
  "DAMA-DMBOK",
  "데이터 표준화",
  "메타데이터",
  "데이터 계보",
  "데이터 품질 차원",
  "MDM",
  "데이터 메시"
 ],
 "cues": [
  [
   "데이터 거버넌스의 정의와 구성 요소는? 데이터 관리와의 차이는?",
   "데이터 자산에 대한 권한·의사결정·통제를 계획·감독·집행하는 체계다. 구성: ① 원칙·정책·표준 ② 조직(데이터 거버넌스 위원회, 데이터 오너, 데이터 스튜어드, CDO) ③ 프로세스(표준 관리, 품질 관리, 이슈·변경 관리) ④ 기술(메타데이터·카탈로그·품질 도구). 거버넌스는 \"누가 무엇을 결정하는가(감독)\", 데이터 관리는 \"실제로 수행하는 활동(실행)\"이며 회계 감사와 회계 업무의 관계에 비유된다."
  ],
  [
   "DAMA-DMBOK2의 지식 영역은? 3판 상황은?",
   "데이터 거버넌스를 중심에 두고 ① 데이터 아키텍처 ② 데이터 모델링·설계 ③ 데이터 저장·운영 ④ 데이터 보안 ⑤ 데이터 통합·상호운용성 ⑥ 문서·콘텐츠 관리 ⑦ 참조·마스터 데이터 ⑧ DW·BI ⑨ 메타데이터 관리 ⑩ 데이터 품질이 둘러싼 11개 영역(DAMA 휠)이다. 2024년에 오류를 바로잡은 2판 개정판이 나왔고, DMBOK 3.0 프로젝트는 2025년 6월 착수해 개발 중이며 출간일은 공지되지 않았다(2026-12 DAMA 페이지 기준)."
  ],
  [
   "데이터 표준화의 대상(단어·용어·도메인·코드)과 절차는?",
   "① 표준 단어: 더 쪼갤 수 없는 단어와 물리 약어(고객=CUST, 번호=NO) ② 표준 용어: 단어 조합(고객번호=CUST_NO) ③ 표준 도메인: 분류어별 데이터 타입·길이(번호 → VARCHAR(20), 금액 → NUMERIC(15)) ④ 표준 코드: 코드값과 의미(성별코드 M/F). 절차는 요구 수집 → 현행 분석(이음동의어·동음이의어 식별) → 표준 정의 → 확정·공표 → 적용 점검(스키마 대조) → 변경 관리."
  ],
  [
   "데이터 품질 차원 6가지와 측정 지표 예는?",
   "① 완전성: 필수값 채움률(NULL 비율) ② 유일성: 중복 없음(DISTINCT 비율) ③ 유효성: 형식·범위·도메인 준수(정규식, 코드표) ④ 정확성: 실세계 값과 일치(표본 대조) ⑤ 일관성: 시스템·테이블 간 값 일치(참조 무결성, 합계 대조) ⑥ 적시성: 필요한 시점에 최신(갱신 지연 SLA). 지표는 \"규칙 통과 행 ÷ 대상 행\"으로 정의해 추세를 관리한다."
  ],
  [
   "메타데이터의 유형과 데이터 계보(lineage)의 용도는?",
   "유형: ① 비즈니스 메타데이터(용어 정의, 소유자, 규칙) ② 기술 메타데이터(스키마, 타입, 뷰 정의, 의존 관계) ③ 운영 메타데이터(적재 시각, 건수, 작업 로그). 계보는 데이터가 어디서 와서 어떤 변환을 거쳐 어디로 가는지의 그래프로, 영향 분석(이 컬럼을 바꾸면 어떤 리포트가 깨지는가), 근본 원인 분석, 규제 대응(개인정보 흐름 증명)에 쓴다."
  ],
  [
   "MDM 구현 방식과 데이터 메시·데이터 패브릭의 차이는?",
   "MDM(마스터 데이터 관리) 방식: ① 레지스트리(원본 유지, 교차 참조 색인만) ② 통합(consolidation, 분석용 골든 레코드) ③ 공존(골든 레코드를 원천에 역동기화) ④ 중앙 집중(허브에서 생성·수정). 데이터 메시는 조직·운영 모델로 도메인 소유, 제품으로서의 데이터, 셀프서비스 플랫폼, 연합 계산 거버넌스 4원칙을 둔다. 데이터 패브릭은 기술 아키텍처로 능동 메타데이터·지식 그래프로 분산 데이터를 자동 통합한다."
  ]
 ],
 "notes": "## 1. 개념 — 거버넌스와 관리\n- 데이터 거버넌스: 데이터 자산에 대한 의사결정 권한과 책임을 정의하고 정책·표준 준수를 감독하는 체계. 데이터 관리(아키텍처·모델링·품질·보안 등)가 \"실행\"이라면 거버넌스는 \"감독\"이다.\n- 구성: 원칙(데이터는 자산, 책임 소재 명확화) → 조직(위원회·CDO·데이터 오너·스튜어드) → 프로세스(표준·품질·메타데이터·이슈 관리) → 기술(카탈로그·품질 도구).\n- DAMA-DMBOK2: 거버넌스를 중심에 둔 11개 지식 영역(DAMA 휠). 2024년에 용어·그림 오류를 바로잡은 유지보수 개정판(2판 개정판)이 나왔고, DMBOK 3.0은 2025-06-25 착수 후 개발 중(출간일 미공지).\n\n| 영역 | 핵심 산출물 | DB 실무 연결 |\n|---|---|---|\n| 데이터 아키텍처 | 전사 데이터 모델, 흐름도 | 데이터 레이크·DW·운영 DB 배치 |\n| 메타데이터 관리 | 카탈로그, 계보 | 시스템 카탈로그(pg_depend), OpenLineage |\n| 데이터 품질 | 규칙·지표·개선 | 제약조건, 품질 검사 SQL |\n| 참조·마스터 데이터 | 코드표, 골든 레코드 | 코드 테이블, MDM 허브 |\n| 데이터 보안 | 분류·접근 정책 | RLS, 마스킹, 감사 |\n\n## 2. 데이터 표준화 — 표준 사전으로 스키마 점검\n- 표준 단어 → 용어(단어 조합) → 도메인(분류어별 타입) → 코드. 용어의 마지막 단어(분류어)가 도메인을 정한다.\n- information_schema와 표준 사전을 대조해 준수율을 자동 점검한다.\n\n~~~sql\nCREATE TABLE std_word (word text PRIMARY KEY, abbr text UNIQUE);\nINSERT INTO std_word VALUES ('고객', 'CUST'), ('주문', 'ORD'), ('번호', 'NO'),\n  ('일자', 'DT'), ('금액', 'AMT'), ('명', 'NM');\nCREATE TABLE std_domain (class_abbr text PRIMARY KEY, data_type text);\nINSERT INTO std_domain VALUES ('NO', 'character varying'), ('DT', 'date'), ('AMT', 'numeric'), ('NM', 'character varying');\nCREATE TABLE ord (ord_no varchar(20), cust_no varchar(20), ord_dt date, ord_amt int, custname text);\nSELECT c.column_name, c.data_type,\n       CASE WHEN EXISTS (SELECT 1 FROM unnest(string_to_array(upper(c.column_name), '_')) w\n                         WHERE w NOT IN (SELECT abbr FROM std_word)) THEN '비표준 단어'\n            WHEN d.data_type IS NULL THEN '분류어 없음'\n            WHEN d.data_type <> c.data_type THEN '도메인 불일치(' || d.data_type || ')'\n            ELSE 'OK' END AS 진단\nFROM information_schema.columns c\nLEFT JOIN std_domain d ON d.class_abbr = upper(split_part(c.column_name, '_', -1))\nWHERE c.table_name = 'ord' ORDER BY c.ordinal_position;\n-- → ord_no   | character varying | OK\n-- → cust_no  | character varying | OK\n-- → ord_dt   | date              | OK\n-- → ord_amt  | integer           | 도메인 불일치(numeric)\n-- → custname | text              | 비표준 단어\n~~~\n\n## 3. 데이터 품질 — 차원별 지표를 SQL로 측정\n- 품질 관리: 정의(규칙·목표치) → 측정(프로파일링) → 분석(근본 원인) → 개선(정제·원천 수정) → 통제(모니터링)의 PDCA 순환. 원천 통제(제약조건·입력 검증)가 사후 정제보다 싸다.\n\n~~~sql\nCREATE TABLE code_grade (code char(1) PRIMARY KEY, label text);\nINSERT INTO code_grade VALUES ('G', '일반'), ('V', 'VIP');\nCREATE TABLE customer (cust_no int, email text, phone text, birth_dt date, grade_cd char(1), updated_at timestamp);\nINSERT INTO customer VALUES\n (1, 'a@x.com', '010-1111-2222', '1990-01-01', 'G', '2026-12-22 09:00'),\n (2, 'b@x.com', NULL,            '1985-05-05', 'V', '2026-12-22 10:00'),\n (3, 'a@x.com', '010-3333-4444', '2031-01-01', 'G', '2026-12-01 10:00'),\n (4, 'c@x',     '01055556666',   NULL,         'X', '2026-12-22 11:00'),\n (5, NULL,      '010-7777-8888', '1970-07-07', 'G', '2026-12-21 23:00');\n-- 기준 시각 고정(실무에서는 now())\nWITH base AS (SELECT timestamp '2026-12-23 00:00' AS ref, count(*)::numeric AS n FROM customer)\nSELECT '완전성(email)' AS 차원, round(100 * count(email) / n, 1) AS 점수 FROM customer, base GROUP BY n\nUNION ALL\nSELECT '유일성(email)', round(100 * count(DISTINCT email) / count(email)::numeric, 1) FROM customer\nUNION ALL\nSELECT '유효성(email 형식)', round(100 * avg((email ~ '^[^@]+@[^@]+\\.[a-z]{2,}$')::int), 1) FROM customer WHERE email IS NOT NULL\nUNION ALL\nSELECT '유효성(birth 범위)', round(100 * avg((birth_dt <= ref::date)::int), 1) FROM customer, base WHERE birth_dt IS NOT NULL\nUNION ALL\nSELECT '일관성(등급↔코드표)', round(100 * avg((g.code IS NOT NULL)::int), 1) FROM customer c LEFT JOIN code_grade g ON g.code = c.grade_cd\nUNION ALL\nSELECT '적시성(24h 이내 갱신)', round(100 * avg((updated_at >= ref - interval '24 hours')::int), 1) FROM customer, base;\n-- → 완전성 80.0 | 유일성 75.0 | 유효성 email 75.0, birth 75.0 | 일관성 80.0 | 적시성 60.0\nSELECT cust_no,\n       concat_ws(',', CASE WHEN email IS NULL THEN 'email누락' END,\n                      CASE WHEN email IN (SELECT email FROM customer GROUP BY email HAVING count(*) > 1) THEN 'email중복' END,\n                      CASE WHEN email !~ '^[^@]+@[^@]+\\.[a-z]{2,}$' THEN 'email형식' END,\n                      CASE WHEN phone !~ '^010-\\d{4}-\\d{4}$' THEN 'phone형식' END,\n                      CASE WHEN birth_dt > date '2026-12-23' THEN 'birth미래' END,\n                      CASE WHEN grade_cd NOT IN (SELECT code FROM code_grade) THEN 'grade코드' END) AS 위반\nFROM customer ORDER BY cust_no;\n-- → 1 email중복 | 2 (없음) | 3 email중복,birth미래 | 4 email형식,phone형식,grade코드 | 5 email누락\n~~~\n\n## 4. 메타데이터와 계보 — 시스템 카탈로그에서 뽑기\n- 뷰 재작성 규칙(pg_rewrite)이 참조하는 릴레이션을 pg_depend에서 읽으면 테이블 수준 계보가 나온다. 아래는 테이블 수준이라 region을 안 쓰는 mart_daily_sales도 영향 대상에 드는 과대 추정이며, refobjsubid(열 번호)를 쓰면 열 수준으로 좁힐 수 있다.\n\n~~~python\nimport psycopg\nfrom collections import defaultdict, deque\n\nDDL = '''\nCREATE TABLE src_orders (id int, cust_id int, amt numeric, ord_dt date);\nCREATE TABLE src_customers (id int, region text);\nCREATE VIEW stg_orders AS SELECT o.id, o.amt, o.ord_dt, c.region\n  FROM src_orders o JOIN src_customers c ON c.id = o.cust_id;\nCREATE VIEW mart_sales_by_region AS SELECT region, sum(amt) AS sales FROM stg_orders GROUP BY region;\nCREATE VIEW mart_daily_sales AS SELECT ord_dt, sum(amt) AS sales FROM stg_orders GROUP BY ord_dt;\n'''\nEDGES = '''\nSELECT DISTINCT src.relname AS upstream, v.relname AS downstream\nFROM pg_depend d\nJOIN pg_rewrite r ON r.oid = d.objid\nJOIN pg_class v ON v.oid = r.ev_class\nJOIN pg_class src ON src.oid = d.refobjid\nWHERE d.classid = 'pg_rewrite'::regclass AND src.oid <> v.oid\n  AND v.relnamespace = 'public'::regnamespace\nORDER BY 1, 2\n'''\nwith psycopg.connect(autocommit=True) as conn:   # 접속 정보는 환경 변수(PGHOST 등)\n    conn.execute(DDL)\n    edges = conn.execute(EDGES).fetchall()\n\ndown = defaultdict(list)\nfor u, d in edges:\n    down[u].append(d)\n    print(f'{u} → {d}')\n# → src_customers → stg_orders\n# → src_orders → stg_orders\n# → stg_orders → mart_daily_sales\n# → stg_orders → mart_sales_by_region\n\ndef impact(node):   # 영향 분석: 하류 전체를 BFS로\n    seen, q = [], deque([node])\n    while q:\n        for nxt in down[q.popleft()]:\n            if nxt not in seen:\n                seen.append(nxt); q.append(nxt)\n    return sorted(seen)\n\nprint(impact('src_customers'))   # → ['mart_daily_sales', 'mart_sales_by_region', 'stg_orders']\nassert impact('src_customers') == ['mart_daily_sales', 'mart_sales_by_region', 'stg_orders']\nassert impact('mart_daily_sales') == []\n~~~\n\n## 5. MDM·데이터 아키텍처·메시와 패브릭\n\n| 구분 | 데이터 메시 | 데이터 패브릭 | 중앙 DW·레이크 |\n|---|---|---|---|\n| 성격 | 조직·운영 모델 | 기술 아키텍처 | 플랫폼 |\n| 소유 | 도메인 팀(데이터 제품) | 중앙 + 자동화 | 중앙 데이터 팀 |\n| 거버넌스 | 연합 계산 거버넌스(정책을 코드로) | 능동 메타데이터·지식 그래프 | 중앙 통제 |\n| 위험 | 도메인 역량 편차 | 메타데이터 품질 의존 | 중앙 병목 |\n\n- MDM은 고객·상품 같은 핵심 엔터티의 골든 레코드를 만든다: 매칭(유사도 규칙) → 병합 → 생존 규칙(최신·고신뢰 출처 우선) → 배포.\n\n## 6. 실무 연결\n- 카탈로그·계보 도구는 DB 카탈로그와 파이프라인 실행 이벤트(OpenLineage 사양)를 수집해 위 그래프를 자동으로 그린다.\n- 품질 규칙을 CI의 데이터 테스트(dbt test 등)와 파이프라인 SLO(신선도·건수 이상 탐지)로 운영하면 \"데이터 옵저버빌리티\"가 된다. 플랫폼 엔지니어에게는 정책을 코드로(PaC) 관리하는 연합 거버넌스가 익숙한 모델이다.\n\n> 기술사 포인트: 거버넌스(감독)와 관리(실행)를 구분하고, 표준화 4요소·품질 6차원을 \"측정 가능한 지표\"로 정의해 보인 뒤, 계보로 영향 분석하는 흐름과 메시·패브릭 비교로 최신성을 더하면 좋다.",
 "sum": "데이터 거버넌스는 데이터 자산의 의사결정 권한·책임·정책을 감독하는 체계로, DAMA-DMBOK2는 이를 중심에 둔 11개 지식 영역을 정의한다. 표준 단어·용어·도메인·코드로 스키마를 표준화하고, 완전성·유일성·유효성·정확성·일관성·적시성 지표를 SQL로 측정해 개선하며, 메타데이터·계보로 영향 분석을 한다. MDM은 핵심 엔터티의 골든 레코드를, 데이터 메시·패브릭은 각각 조직 모델과 메타데이터 기반 통합 아키텍처를 제시한다.",
 "essay": {
  "q": "데이터 거버넌스에 대하여 가. 데이터 거버넌스의 정의와 구성 요소(원칙·조직·프로세스) 및 DAMA-DMBOK 지식 영역 나. 데이터 표준화와 데이터 품질 관리(품질 차원·측정 지표·관리 프로세스) 다. 메타데이터·계보 관리와 데이터 메시·데이터 패브릭의 비교를 설명하시오.",
  "intro": "데이터가 분석·AI의 원재료가 되면서 신뢰할 수 있는 데이터를 만드는 체계인 거버넌스가 시스템 구축만큼 중요해졌다.",
  "body": [
   "정의(감독)와 데이터 관리(실행)의 구분, 원칙·조직(위원회·CDO·오너·스튜어드)·프로세스, DMBOK2 11개 영역과 3.0 진행 상황",
   "표준 단어·용어·도메인·코드와 표준화 절차, information_schema 대조로 준수율 측정",
   "품질 차원(완전성·유일성·유효성·정확성·일관성·적시성)과 SQL 지표, 정의→측정→분석→개선 순환, 원천 통제",
   "비즈니스·기술·운영 메타데이터, 계보와 영향 분석, MDM 방식, 데이터 메시 4원칙과 데이터 패브릭 비교"
  ],
  "concl": "거버넌스는 문서가 아니라 측정 가능한 지표와 자동화된 점검(정책을 코드로)으로 운영해야 지속되며, 도메인 자율과 전사 표준의 균형을 연합 모델로 잡는 것이 바람직하다.",
  "kw": [
   "데이터 거버넌스",
   "데이터 스튜어드",
   "DMBOK",
   "표준 도메인",
   "완전성",
   "유효성",
   "메타데이터",
   "계보",
   "데이터 메시"
  ]
 },
 "rel": [
  "ad-db-security",
  "ad-etl-pipeline",
  "md-db-design"
 ]
},
{
 "id": "ad-dba-ops",
 "s": "ad",
 "area": "데이터 관리·보안",
 "title": "DB 운영과 고가용성·클라우드 DB",
 "kw": [
  "액티브-스탠바이",
  "Oracle RAC",
  "Patroni",
  "DBaaS 공동 책임",
  "Aurora 쿼럼",
  "스토리지-컴퓨트 분리",
  "무중단 스키마 변경",
  "용량 계획"
 ],
 "cues": [
  [
   "공유 디스크(Oracle RAC)와 공유 없음(PostgreSQL 스트리밍 복제) 고가용성 구조를 비교하면?",
   "공유 디스크는 여러 인스턴스가 같은 스토리지를 열고 인터커넥트로 버퍼 블록을 주고받아(Cache Fusion) 모든 노드가 읽기·쓰기 가능하며 노드 장애 시 데이터 이동 없이 서비스가 이어진다. 대신 스토리지가 단일 장애 영역이고 인터커넥트 경합이 확장을 막는다. 공유 없음은 노드마다 데이터 사본을 WAL로 복제해 스토리지 장애까지 견디지만 쓰기는 프라이머리 하나, 장애 조치 시 승격과 복제 지연만큼의 데이터 손실(비동기) 위험이 있다."
  ],
  [
   "Patroni의 자동 장애 조치 동작 원리는?",
   "각 노드의 Patroni 데몬이 분산 구성 저장소(DCS: etcd·Consul·ZooKeeper·쿠버네티스 API)의 리더 키를 TTL(기본 30초)로 갱신한다. 루프(loop_wait 기본 10초)마다 리더는 키를 갱신하고, 키가 만료되면 복제본들이 WAL 위치를 비교해 가장 앞선 노드가 키를 원자적으로 획득하고 승격한다. maximum_lag_on_failover보다 뒤처진 복제본은 후보에서 빠지고, 옛 리더는 키를 못 갱신하면 스스로 강등해 분할 뇌(split-brain)를 막는다."
  ],
  [
   "장애 조치 후 클라이언트 연결을 새 프라이머리로 보내는 방법은?",
   "① HAProxy가 Patroni REST API로 상태 확인(GET /primary는 리더일 때만 200, /replica?lag=로 지연 조건) ② libpq 다중 호스트 문자열 + target_session_attrs=read-write ③ 쿠버네티스 Service 엔드포인트를 리더 파드로 갱신 ④ DNS·가상 IP 전환. 앞단에 PgBouncer 같은 커넥션 풀러를 두면 재연결 폭주를 완화한다."
  ],
  [
   "Aurora의 \"로그가 곧 데이터베이스\" 구조와 4/6 쿼럼을 쓰는 이유는?",
   "Aurora(SIGMOD 2017 논문)는 DB 인스턴스가 페이지를 쓰지 않고 redo 로그 레코드만 스토리지로 보내며, 스토리지 노드가 로그를 적용해 페이지를 만든다. 볼륨은 10GB 세그먼트(보호 그룹) 단위로 3개 AZ에 2개씩 6개 복제, 쓰기 쿼럼 4/6·읽기 쿼럼 3/6이다. 그래서 AZ 하나가 통째로 죽어도 쓰기가 되고, AZ 하나 + 노드 하나(AZ+1)가 죽어도 데이터 손실 없이 복구할 수 있다. 10GB 세그먼트는 10Gbps 링크로 약 10초에 복구된다."
  ],
  [
   "DBaaS의 공동 책임 모델에서 사용자 책임으로 남는 것은?",
   "제공자는 하드웨어·OS·DB 엔진 패치, 자동 백업, 다중 AZ 장애 조치, 스토리지 확장을 맡는다. 사용자는 ① 스키마·인덱스·쿼리 성능 ② 계정·권한·네트워크 접근(보안 그룹) ③ 암호화 설정과 키 정책 ④ 파라미터 튜닝 ⑤ 복원 테스트·RPO/RTO 검증 ⑥ 비용 관리를 책임진다. \"관리형\"이라도 느린 쿼리와 잘못된 권한은 사용자 문제다."
  ],
  [
   "PostgreSQL에서 무중단 스키마 변경을 하는 요령은?",
   "① lock_timeout을 짧게 걸고 재시도: ACCESS EXCLUSIVE를 기다리는 DDL 뒤에 일반 SELECT까지 줄 서는 잠금 대기열 문제 방지 ② 재작성이 없는 변경 선택: 상수 기본값 ADD COLUMN(11+), CHECK·FK는 NOT VALID 후 VALIDATE ③ CREATE INDEX CONCURRENTLY ④ 타입 변경처럼 재작성이 필요한 것은 확장-축소(expand-contract): 새 컬럼 추가 → 이중 쓰기·백필 → 읽기 전환 → 옛 컬럼 삭제."
  ]
 ],
 "notes": "## 1. 고가용성 구성 비교\n- 가용성 목표는 RTO(복구 시간)·RPO(데이터 손실 허용량)로 정량화한다. 동기 복제는 RPO≈0 대신 쓰기 지연, 비동기는 빠르지만 장애 조치 시 손실 가능.\n\n| 구성 | 쓰기 노드 | 장점 | 한계 | 예 |\n|---|---|---|---|---|\n| 액티브-스탠바이(공유 없음) | 1 | 단순, 스토리지 장애도 견딤 | 승격 시간, 복제 지연 | PostgreSQL 스트리밍 복제 + Patroni |\n| 공유 디스크 클러스터 | N | 노드 장애 시 데이터 이동 없음 | 스토리지 단일 장애 영역, 인터커넥트 경합 | Oracle RAC(Cache Fusion) |\n| 액티브-액티브(다중 마스터) | N | 지역 분산 쓰기 | 충돌 해결, 일관성 약화 | 논리 복제 양방향, 분산 SQL |\n| 스토리지 계층 복제 | 1 + 읽기 복제본 | 빠른 장애 조치, 복제본이 스토리지 공유 | 클라우드 종속 | Aurora, Neon |\n\n- PostgreSQL 동기 복제: synchronous_standby_names = 'ANY 1 (s1, s2)'(쿼럼 커밋), synchronous_commit = remote_apply면 복제본에서 바로 읽어도 커밋 결과가 보인다.\n\n## 2. Patroni 자동 장애 조치와 연결 라우팅\n- 리더 선출은 DCS의 리더 키(TTL 기본 30초, loop_wait 10초, retry_timeout 10초)로 한다. 합의는 etcd 같은 DCS가 맡고(Raft 자체는 알고리즘 노트 참고), Patroni는 WAL 위치·maximum_lag_on_failover·synchronous_mode로 후보를 거른다.\n- HAProxy는 Patroni REST API로 상태 확인: GET /primary는 리더 잠금을 가진 프라이머리일 때만 200, GET /replica?lag=10MB는 지연 조건을 만족하는 복제본만 200.\n\n~~~text\n[앱] → PgBouncer → HAProxy :5000(쓰기, check /primary)  → 현재 리더\n                         :5001(읽기, check /replica?lag=10MB) → 복제본들\n각 노드: Patroni ↔ etcd(리더 키 TTL 30s) ; 리더 키 만료 → 최신 복제본이 키 획득·승격\nlibpq 대안: host=pg1,pg2,pg3 target_session_attrs=read-write\n~~~\n\n- 쿠버네티스: Zalando postgres-operator는 Patroni를 쓰고 DCS로 쿠버네티스 API를 쓸 수 있다. CloudNativePG는 자체 인스턴스 매니저로 같은 역할을 한다. 공통 주의점은 PodDisruptionBudget, 노드 장애 시 볼륨 분리 지연, 펜싱(watchdog)이다.\n\n## 3. 클라우드 DB — Aurora와 스토리지-컴퓨트 분리\n- Aurora(SIGMOD 2017 논문): 네트워크를 건너는 쓰기는 redo 로그 레코드뿐이고 스토리지가 페이지를 재구성한다(\"로그가 곧 데이터베이스\"). 10GB 세그먼트 6개가 보호 그룹을 이루며 3개 AZ에 2개씩, 쓰기 4/6·읽기 3/6 쿼럼. 최대 15개 읽기 복제본이 같은 볼륨을 공유한다. 논문의 SysBench 쓰기 실험에서 미러링 MySQL 대비 트랜잭션 35배, 트랜잭션당 I/O 7.7배 감소를 보고했다.\n\n~~~python\nfrom itertools import product\n\ndef survives(per_az, vw, vr):\n    # 모든 \"AZ 1개 + 다른 AZ의 노드 1개\" 장애 조합에서 (쓰기 가능, 읽기 가능)\n    nodes = [(az, i) for az in 'ABC' for i in range(per_az)]\n    res = set()\n    for az, extra in product('ABC', nodes):\n        if extra[0] == az:\n            continue\n        alive = [n for n in nodes if n[0] != az and n != extra]\n        res.add((len(alive) >= vw, len(alive) >= vr))\n    return res\n\nV, VW, VR = 6, 4, 3                  # 3 AZ × 2 복제, 쓰기 4/6, 읽기 3/6\nassert VR + VW > V and VW > V / 2    # 읽기∩쓰기 ≠ ∅, 쓰기∩쓰기 ≠ ∅\nfor k in range(5):                   # 임의 노드 k개 장애\n    print(f'장애 {k}개: 쓰기 {V - k >= VW}, 읽기 {V - k >= VR}')\n# → 장애 0개: 쓰기 True, 읽기 True\n# → 장애 1개: 쓰기 True, 읽기 True\n# → 장애 2개: 쓰기 True, 읽기 True    (AZ 하나 전체 장애에도 쓰기 가능)\n# → 장애 3개: 쓰기 False, 읽기 True   (AZ+1: 읽기 쿼럼으로 복구 가능)\n# → 장애 4개: 쓰기 False, 읽기 False\nprint('6복제 AZ+1:', survives(2, 4, 3))   # → 6복제 AZ+1: {(False, True)}\nprint('3복제 AZ+1:', survives(1, 2, 2))   # → 3복제 AZ+1: {(False, False)}\nassert survives(2, 4, 3) == {(False, True)}\nassert survives(1, 2, 2) == {(False, False)}\n~~~\n\n- Neon(공식 아키텍처 문서): 컴퓨트는 상태 없는 표준 Postgres로 WAL을 로컬 디스크가 아닌 세이프키퍼로 보내고, 세이프키퍼 쿼럼이 WAL을 확인하면 커밋된다. 페이지서버가 요청 LSN 시점의 페이지를 재구성하고, 장기 이력은 오브젝트 스토리지에 둔다. 컴퓨트는 0까지 축소(scale to zero)되고, 브랜치는 복사 없이 특정 시점에서 쓰기 시 복사(copy-on-write)로 갈라진다.\n- DBaaS 공동 책임: 제공자는 인프라·패치·백업 자동화·장애 조치, 사용자는 스키마·쿼리·권한·네트워크·암호화 정책·복원 검증을 맡는다.\n\n## 4. 무중단 스키마 변경 — 재작성 여부와 잠금 대기열\n- 테이블 재작성은 relfilenode가 바뀌는 것으로 확인할 수 있다. 재작성 동안 ACCESS EXCLUSIVE 잠금이 유지되므로 큰 테이블에서는 장애가 된다.\n\n~~~sql\nCREATE TABLE t (id int PRIMARY KEY, v text);\nINSERT INTO t SELECT g, 'x' FROM generate_series(1, 100000) g;\nCREATE TEMP TABLE fn (n serial, step text, node oid);\nINSERT INTO fn (step, node) VALUES ('start', pg_relation_filenode('t'));\nALTER TABLE t ADD COLUMN flag bool DEFAULT false;            -- 상수 기본값: 카탈로그만 변경(PG 11+)\nINSERT INTO fn (step, node) VALUES ('add col const default', pg_relation_filenode('t'));\nALTER TABLE t ADD COLUMN created timestamptz DEFAULT clock_timestamp();   -- 휘발성 기본값\nINSERT INTO fn (step, node) VALUES ('add col volatile default', pg_relation_filenode('t'));\nALTER TABLE t ALTER COLUMN id TYPE bigint;                   -- 타입 변경(+인덱스 재생성)\nINSERT INTO fn (step, node) VALUES ('int → bigint', pg_relation_filenode('t'));\nALTER TABLE t ADD CONSTRAINT v_chk CHECK (v <> '') NOT VALID;   -- 기존 행 검사 생략\nINSERT INTO fn (step, node) VALUES ('check NOT VALID', pg_relation_filenode('t'));\nALTER TABLE t VALIDATE CONSTRAINT v_chk;                     -- SHARE UPDATE EXCLUSIVE로 검사\nCREATE INDEX CONCURRENTLY t_v_idx ON t (v);                  -- 쓰기 차단 없이 생성\nSELECT step, node <> lag(node) OVER (ORDER BY n) AS rewritten FROM fn ORDER BY n;\n-- → start (null) | add col const default f | add col volatile default t | int → bigint t | check NOT VALID f\nSELECT conname, convalidated FROM pg_constraint WHERE conrelid = 't'::regclass AND contype = 'c';\n-- → v_chk | t\n~~~\n\n- 잠금 대기열: 긴 트랜잭션이 잡은 ACCESS SHARE 뒤에서 DDL이 ACCESS EXCLUSIVE를 기다리면, 그 뒤의 평범한 SELECT까지 막힌다. 그래서 DDL에는 짧은 lock_timeout + 재시도를 건다.\n\n~~~python\nimport threading, time\nimport psycopg\nfrom psycopg import errors\n\nwith psycopg.connect(autocommit=True) as setup:   # 접속 정보는 환경 변수(PGHOST 등)\n    setup.execute(\"CREATE TABLE t (id int)\")\n    setup.execute(\"INSERT INTO t SELECT generate_series(1, 1000)\")\na = psycopg.connect()                        # 세션 A: 긴 읽기 트랜잭션\na.execute(\"SELECT count(*) FROM t\")          # ACCESS SHARE를 트랜잭션 끝까지 보유\nresult = {}\ndef migrate():                               # 세션 B: DDL(ACCESS EXCLUSIVE 필요)\n    with psycopg.connect(autocommit=True) as b:\n        b.execute(\"SET lock_timeout = '5s'\")\n        t0 = time.monotonic()\n        b.execute(\"ALTER TABLE t ADD COLUMN note text\")\n        result['waited'] = time.monotonic() - t0\nth = threading.Thread(target=migrate); th.start()\ntime.sleep(0.5)\nwith psycopg.connect(autocommit=True) as c:  # 세션 C: 평범한 SELECT\n    print(c.execute(\"SELECT mode, granted FROM pg_locks WHERE relation = 't'::regclass\"\n                    \" ORDER BY granted DESC\").fetchall())\n    # → [('AccessShareLock', True), ('AccessExclusiveLock', False)]\n    c.execute(\"SET lock_timeout = '300ms'\")\n    try:\n        c.execute(\"SELECT count(*) FROM t\"); blocked = False\n    except errors.LockNotAvailable:\n        blocked = True                       # B 뒤에 줄 서 대기 → 타임아웃\nprint('C의 SELECT 차단:', blocked)           # → C의 SELECT 차단: True\nassert blocked\na.rollback(); a.close()                      # A 종료 → B 진행\nth.join()\nprint('B 대기 0.5초 이상:', result['waited'] >= 0.5)   # → B 대기 0.5초 이상: True\nassert result['waited'] >= 0.5\n~~~\n\n## 5. 모니터링·마이그레이션·용량 계획\n- 핵심 지표: 연결 수(max_connections 대비), 활성 대기 이벤트(pg_stat_activity), 상위 쿼리(pg_stat_statements), 복제 지연(pg_stat_replication의 replay_lag), XID 나이(age(datfrozenxid) — 랩어라운드 방지), 테이블 팽창·autovacuum, 체크포인트·WAL 생성량, 캐시 적중률, 디스크 여유.\n- 마이그레이션 전략: 오프라인 덤프·복원(단순, 긴 중단) / 논리 복제·CDC로 동기화 후 짧은 전환(최소 중단) / 블루-그린 전환. 전환 전 데이터 건수·체크섬 대조와 롤백 계획이 필수.\n- 용량 계획: 리틀의 법칙 L = λ·W — 2,000 TPS × 평균 5ms = 동시 활성 10개 → 풀 크기는 수십 개면 충분하고, 수천 개 직접 연결은 프로세스 기반 PostgreSQL에 부담이다. 저장 용량은 데이터 증가율 + WAL·인덱스·팽창 여유 + 백업 보존분으로 산정한다.\n\n> 기술사 포인트: RTO·RPO로 요구를 정량화한 뒤 공유 디스크 vs 공유 없음 vs 스토리지 계층 복제를 표로 비교하고, Patroni의 리더 키 TTL과 Aurora 4/6·3/6 쿼럼(AZ+1)을 근거와 함께 쓰며, 무중단 변경은 잠금 대기열과 확장-축소 패턴으로 설명하면 실무형 답안이 된다.",
 "sum": "DB 고가용성은 RTO·RPO 목표에 따라 액티브-스탠바이(스트리밍 복제+Patroni), 공유 디스크(Oracle RAC), 스토리지 계층 복제(Aurora 6복제 4/6 쓰기·3/6 읽기 쿼럼, Neon 세이프키퍼·페이지서버) 중에서 고르며, 장애 조치 후 연결은 HAProxy+REST 상태 확인이나 libpq target_session_attrs로 라우팅한다. DBaaS에서도 스키마·쿼리·권한·복원 검증은 사용자 책임이고, 무중단 스키마 변경은 재작성 없는 DDL·짧은 lock_timeout·확장-축소 패턴으로, 용량은 리틀의 법칙과 증가 추세로 계획한다.",
 "essay": {
  "q": "데이터베이스 고가용성과 클라우드 DB 운영에 대하여 가. 고가용성 구성 방식(액티브-스탠바이, 공유 디스크, 공유 없음)과 자동 장애 조치(Patroni) 원리 나. Amazon Aurora의 스토리지 구조와 쿼럼 설계 및 스토리지-컴퓨트 분리 동향 다. 무중단 스키마 변경과 DB 마이그레이션 전략을 설명하시오.",
  "intro": "DB는 상태를 가진 계층이라 무상태 서비스처럼 쉽게 이중화할 수 없으므로, RTO·RPO 목표에 맞는 복제·장애 조치·변경 관리 체계가 서비스 가용성을 좌우한다.",
  "body": [
   "RTO·RPO, 액티브-스탠바이(동기/비동기 복제)·공유 디스크(RAC Cache Fusion)·액티브-액티브 비교",
   "Patroni: DCS 리더 키 TTL·loop_wait, 최신 복제본 승격, 강등으로 분할 뇌 방지, HAProxy REST 상태 확인·target_session_attrs 라우팅",
   "Aurora: 로그가 곧 데이터베이스, 10GB 세그먼트 6복제(3 AZ×2), 쓰기 4/6·읽기 3/6, AZ+1 내구성, 공유 스토리지 읽기 복제본; Neon 세이프키퍼·페이지서버·브랜치",
   "무중단 변경: 재작성 없는 DDL·NOT VALID/VALIDATE·CONCURRENTLY·lock_timeout, 확장-축소; 마이그레이션: 덤프·논리 복제/CDC·블루-그린, 모니터링 지표와 용량 계획"
  ],
  "concl": "관리형 DB와 스토리지 분리 구조가 확산될수록 DBA의 역할은 장비 운영에서 RTO·RPO 설계, 변경 안전성, 관측 가능성과 비용 최적화로 옮겨 가며, 장애 조치와 복원은 정기 훈련으로 검증해야 한다.",
  "kw": [
   "RTO",
   "RPO",
   "Oracle RAC",
   "Patroni",
   "DCS",
   "4/6 쿼럼",
   "로그가 곧 데이터베이스",
   "lock_timeout",
   "확장-축소"
  ]
 },
 "rel": [
  "ad-replication",
  "tx-backup",
  "ad-newsql"
 ]
}
);
