/* 데이터베이스 코넬 노트 데이터 (md2) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-db-design",
 "s": "md",
 "area": "데이터 모델링",
 "title": "데이터베이스 설계 절차",
 "kw": [
  "요구사항 분석",
  "개념 설계",
  "논리 설계",
  "물리 설계",
  "하향식·상향식",
  "CRUD 매트릭스",
  "모델 검증",
  "테이블 정의서"
 ],
 "cues": [
  [
   "데이터베이스 설계 5단계와 단계별 핵심 산출물은?",
   "① 요구사항 분석: 요구사항 명세서·업무 규칙·데이터 사전 초안 ② 개념 설계: ERD(개체·관계·핵심 속성), DBMS 독립 ③ 논리 설계: 관계 스키마(테이블·키·FK), 정규화, 트랜잭션 인터페이스 정의 ④ 물리 설계: 테이블 정의서·인덱스 정의서·파티션·용량 산정, DBMS 종속 ⑤ 구현: DDL·초기 데이터 이행·테스트. 아래로 갈수록 추상화 수준이 낮아지고 특정 DBMS에 종속된다."
  ],
  [
   "개념·논리·물리 설계를 가르는 기준(독립성)은?",
   "개념 설계는 데이터 모델과 DBMS 모두에 독립(ER 모델로 \"무엇을\" 표현), 논리 설계는 데이터 모델(관계형·문서형 등)에 종속되지만 특정 제품에는 독립(키·정규화로 \"어떤 구조로\"), 물리 설계는 특정 DBMS 제품에 종속(타입·인덱스·파티션·저장 매개변수로 \"어떻게 빠르게\"). 그래서 DBMS를 바꾸면 물리 설계만 다시 하는 것이 이상적이다."
  ],
  [
   "하향식·상향식·혼합식 설계는 어떻게 다르고 언제 쓰나?",
   "하향식은 업무 개념에서 핵심 엔티티와 관계를 먼저 도출하고 속성을 채운다(신규 시스템, 전사 모델). 상향식은 기존 화면·장표·레거시 테이블의 속성을 모아 함수 종속성과 정규화로 묶어 올린다(재구축, 역공학). 혼합식(인사이드-아웃)은 핵심 엔티티를 하향식으로 잡고 세부는 상향식으로 검증한다. 실무는 대부분 혼합식이다."
  ],
  [
   "좋은 데이터 모델의 조건은?",
   "① 완전성: 업무에 필요한 데이터가 빠짐없이 정의 ② 중복 배제: 같은 사실은 한 곳에만 ③ 업무 규칙 반영: 카디널리티·필수 여부·제약이 모델에 표현 ④ 데이터 재사용·통합성: 부서별 사일로가 아닌 공유 가능한 구조 ⑤ 의사소통: 현업과 개발자가 같은 그림으로 합의 ⑥ 확장성: 신규 요구를 구조 변경 최소로 수용."
  ],
  [
   "CRUD 매트릭스로 무엇을 검증하나?",
   "프로세스(행)와 엔티티(열)의 교차점에 C·R·U·D를 표시해 데이터 모델과 프로세스 모델을 상호 검증한다. ① 모든 엔티티에 C가 있는가(없으면 생성 프로세스 누락) ② R이 없는 엔티티(쓰이지 않는 데이터) ③ D 또는 보관·파기 정책 부재 ④ 엔티티를 전혀 쓰지 않는 프로세스. 또한 U가 몰리는 엔티티는 동시성 경합 후보, R 빈도는 인덱스 설계 입력이 된다."
  ],
  [
   "모델 검증 체크리스트에 들어갈 기술적 항목은?",
   "① 모든 테이블에 PK가 있는가 ② FK 컬럼에 인덱스가 있는가(조인·부모 삭제 시 전체 스캔 방지) ③ 3NF 이상인가, 반정규화는 근거가 문서화되었는가 ④ NULL 허용 컬럼이 업무 규칙과 맞는가 ⑤ 명명 규칙·표준 도메인 준수 ⑥ 이력·보관 정책 ⑦ 예상 건수·증가율과 파티션 기준. PostgreSQL에서는 pg_constraint·pg_index 카탈로그 질의로 ①②를 자동 점검할 수 있다."
  ]
 ],
 "notes": "## 1. 정의\n- 데이터베이스 설계: 현실 세계의 업무 요구를 **DBMS가 저장·처리할 수 있는 구조**로 단계적으로 옮기는 과정. 단계마다 추상화 수준을 낮추며 산출물로 다음 단계를 검증한다.\n- 핵심 목표: 무결성(중복·이상 제거), 성능(접근 경로), 확장성(변경 비용 최소), 의사소통(현업과 합의 가능한 모델).\n\n## 2. 설계 절차와 산출물\n| 단계 | 핵심 활동 | 산출물 | 종속성 |\n|---|---|---|---|\n| 요구사항 분석 | 인터뷰·장표·업무 흐름 분석, 업무 규칙 수집 | 요구사항 명세서, 데이터 사전 초안 | 없음 |\n| 개념 설계 | 엔티티·관계·핵심 속성 도출, 주제 영역 분할 | ERD(개념), 엔티티 정의서 | DBMS·데이터 모델 독립 |\n| 논리 설계 | ER → 관계 스키마 매핑, 키 확정, 정규화 | 관계 스키마, 논리 ERD, 트랜잭션 정의 | 데이터 모델 종속 |\n| 물리 설계 | 타입·인덱스·파티션·저장 구조, 용량 산정, 반정규화 | 테이블 정의서, 인덱스 정의서, 용량 산정서 | 특정 DBMS 종속 |\n| 구현 | DDL, 이행(마이그레이션), 성능·무결성 테스트 | DDL 스크립트, 이행 계획서 | 특정 DBMS 종속 |\n\n- 데이터 모델링 3단계(개념·논리·물리)는 위 개념·논리·물리 설계에 대응한다. ANSI/SPARC 3단계 스키마(외부·개념·내부)는 **데이터 독립성**을 위한 구조라 축이 다르다는 점을 구분해 쓴다.\n- 추상화 수준: 개념(포괄적, 핵심 엔티티 수십 개) → 논리(정확: 모든 속성·키·정규형) → 물리(구체: 바이트·페이지·인덱스).\n\n## 3. 접근 방식\n| 방식 | 출발점 | 장점 | 약점 | 적합 |\n|---|---|---|---|---|\n| 하향식 | 업무 개념·주제 영역 | 전사 관점, 통합성 | 세부 속성 누락 위험 | 신규 구축 |\n| 상향식 | 화면·장표·레거시 컬럼 | 누락 적음, 현실 반영 | 부분 최적화, 통합 어려움 | 재구축·역공학 |\n| 혼합식(인사이드-아웃) | 핵심 엔티티 먼저, 세부는 상향 검증 | 균형 | 조정 비용 | 대부분의 실무 |\n\n## 4. 좋은 모델의 조건과 검증\n- 완전성·중복 배제·업무 규칙 반영·재사용·통합성·의사소통·확장성. 검증은 **사람의 리뷰(업무 규칙)** 와 **기계적 점검(카탈로그 질의)** 을 함께 한다.\n- 물리 설계 결과는 카탈로그에서 테이블 정의서로 뽑아 문서와 실제 스키마의 차이를 없앤다.\n\n~~~sql\nCREATE TABLE customer (\n  customer_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email       varchar(254) NOT NULL UNIQUE,\n  name        varchar(100) NOT NULL\n);\nCREATE TABLE orders (\n  order_id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  customer_id bigint NOT NULL REFERENCES customer,\n  status      text   NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'PAID', 'SHIPPED')),\n  ordered_at  timestamptz NOT NULL DEFAULT now()\n);\nCREATE TABLE audit_log (msg text);\nCOMMENT ON COLUMN orders.status IS '주문 상태 코드';\n\n-- 테이블 정의서: 카탈로그가 곧 문서\nSELECT column_name AS col, data_type AS type, is_nullable AS null_ok,\n       coalesce(column_default, '') AS dflt,\n       coalesce(col_description('orders'::regclass, ordinal_position), '') AS remark\nFROM information_schema.columns WHERE table_name = 'orders' ORDER BY ordinal_position;\n-- → 4행: order_id bigint NO / customer_id bigint NO / status text NO 'NEW'::text 주문 상태 코드 / ordered_at timestamp with time zone NO now()\n\n-- 체크리스트 ①: 인덱스 없는 FK 컬럼\nSELECT k.conrelid::regclass AS tbl, a.attname AS fk_col\nFROM pg_constraint k\nJOIN pg_attribute a ON a.attrelid = k.conrelid AND a.attnum = k.conkey[1]\nWHERE k.contype = 'f'\n  AND NOT EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid = k.conrelid AND i.indkey[0] = k.conkey[1]);\n-- → (orders, customer_id)\n-- 체크리스트 ②: PK 없는 테이블\nSELECT c.relname FROM pg_class c\nWHERE c.relkind = 'r' AND c.relnamespace = 'public'::regnamespace\n  AND NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'p');\n-- → audit_log\n~~~\n\n## 5. CRUD 매트릭스 — 데이터와 프로세스의 상관 분석\n- 행=프로세스(또는 단위 업무), 열=엔티티. 엔티티 생명주기(생성→조회→변경→삭제·보관)가 프로세스로 모두 덮이는지 본다.\n\n~~~python\nprocs = {\n    '회원 가입': {'고객': 'C'},\n    '상품 등록': {'상품': 'C'},\n    '주문 접수': {'고객': 'R', '상품': 'R', '주문': 'C', '주문항목': 'C'},\n    '결제 처리': {'주문': 'RU', '결제': 'C'},\n    '주문 취소': {'주문': 'U', '결제': 'U'},\n    '배송 조회': {'주문': 'R', '배송': 'R'},\n}\nentities = ['고객', '상품', '주문', '주문항목', '결제', '배송']\nfor p, m in procs.items():\n    print(p, ' '.join(m.get(e, '-').ljust(2) for e in entities))\n# → 주문 접수 R  R  C  C  -  -   (나머지 행 생략)\n\nissues = []\nfor e in entities:\n    ops = ''.join(m.get(e, '') for m in procs.values())\n    for op, msg in (('C', '생성 프로세스 없음'), ('R', '조회 프로세스 없음'), ('D', '삭제·보관 정책 없음')):\n        if op not in ops:\n            issues.append(f'{e}: {msg}')\nprint([i for i in issues if '정책' not in i])\n# → ['주문항목: 조회 프로세스 없음', '결제: 조회 프로세스 없음', '배송: 생성 프로세스 없음']\nprint(sum('정책' in i for i in issues), '개 엔티티에 D 없음')   # → 6 개 엔티티에 D 없음\nassert '배송: 생성 프로세스 없음' in issues   # 배송을 만드는 프로세스가 빠졌다 → 요구사항 재확인\n~~~\n\n- D가 하나도 없는 것은 흔한 결함이다. 개인정보 보유 기간·파기, 소프트 삭제(deleted_at) 여부를 설계 단계에서 정해야 한다.\n\n## 6. 실무 연결·최신 동향\n- 스키마를 코드로: 물리 설계 산출물을 마이그레이션 스크립트(Flyway·Liquibase 등)로 버전 관리하고, CI에서 위 카탈로그 점검 질의를 돌려 PK 누락·FK 인덱스 누락을 막는다(GitOps와 같은 발상).\n- 역공학: 운영 DB에서 ERD를 생성해 문서와 실제의 차이(drift)를 찾는다. 상향식 재설계의 출발점.\n- 클라우드 관리형 DB에서도 개념·논리 설계 책임은 사용자에게 남는다. 관리형이 대신하는 것은 물리 설계의 일부(스토리지·백업)뿐이다.\n\n> 기술사 포인트: 5단계를 표로 쓰되 \"단계별 산출물\"과 \"DBMS 종속성\"을 열로 넣고, 데이터 모델링 3단계와 ANSI/SPARC 3단계 스키마를 혼동하지 않음을 한 줄로 밝힌다. CRUD 매트릭스로 데이터-프로세스 상호 검증, 카탈로그 질의로 자동 검증하는 방안을 붙이면 실무형 답안이 된다.",
 "sum": "데이터베이스 설계는 요구사항 분석 → 개념(DBMS 독립 ERD) → 논리(데이터 모델 종속 관계 스키마·정규화) → 물리(DBMS 종속 타입·인덱스·용량) → 구현 순으로 추상화 수준을 낮추며, 단계별 산출물로 다음 단계를 검증한다. 좋은 모델은 완전성·중복 배제·업무 규칙 반영·확장성을 갖추고, CRUD 매트릭스와 카탈로그 점검으로 데이터와 프로세스를 상호 검증한다.",
 "essay": {
  "q": "데이터베이스 설계에 대하여 가. 설계 단계별 주요 활동과 산출물 나. 하향식·상향식·혼합식 접근 방법 비교 다. 데이터 모델 품질 검증 방안(CRUD 매트릭스 포함)을 설명하시오.",
  "intro": "데이터베이스 설계는 업무 요구를 무결성과 성능을 갖춘 저장 구조로 옮기는 과정이며, 설계 결함은 운영 단계에서 가장 비싸게 드러난다.",
  "body": [
   "요구사항 분석 → 개념 → 논리 → 물리 → 구현 단계별 활동·산출물(명세서, ERD, 관계 스키마, 테이블·인덱스 정의서)과 DBMS 종속성",
   "데이터 모델링 3단계의 추상화 수준 차이와 ANSI/SPARC 3단계 스키마와의 구분",
   "하향식(업무 개념 출발)·상향식(장표·레거시 속성 출발)·혼합식 비교와 적용 상황",
   "좋은 모델의 조건(완전성·중복 배제·업무 규칙·통합성·확장성), CRUD 매트릭스 상관 분석, 카탈로그 질의 기반 자동 검증(PK·FK 인덱스·NULL 정책)"
  ],
  "concl": "설계 산출물을 코드(마이그레이션)와 자동 점검으로 관리해 문서와 실제 스키마가 어긋나지 않게 하는 것이 설계 품질을 운영까지 유지하는 길이다.",
  "kw": [
   "요구사항 분석",
   "개념 설계",
   "논리 설계",
   "물리 설계",
   "ERD",
   "테이블 정의서",
   "하향식",
   "CRUD 매트릭스",
   "완전성"
  ]
 },
 "rel": [
  "md-er-model",
  "md-logical-physical",
  "md-normalization"
 ]
},
{
 "id": "md-er-model",
 "s": "md",
 "area": "데이터 모델링",
 "title": "개체-관계(ER) 모델과 표기법",
 "kw": [
  "개체·약한 개체",
  "다중값·유도 속성",
  "카디널리티",
  "참여 제약",
  "IE 표기법",
  "IDEF1X",
  "EER(특수화·범주)",
  "ER 매핑"
 ],
 "cues": [
  [
   "속성의 종류(단순·복합, 단일값·다중값, 저장·유도)와 관계 스키마 매핑은?",
   "① 복합 속성(이름=성+이름, 주소)은 구성 단순 속성들로 펼쳐 컬럼화 ② 다중값 속성(전화번호 여러 개)은 별도 릴레이션(소유 개체 PK + 값을 PK로) ③ 유도 속성(나이←생년월일, 주문 총액)은 보통 저장하지 않고 질의·뷰·생성 컬럼으로 계산하며, 성능상 저장하면 반정규화로 관리한다. 키 속성은 PK 후보가 된다."
  ],
  [
   "약한 개체란 무엇이고 어떻게 매핑하나?",
   "자신의 속성만으로 식별되지 않아 소유(식별) 개체와의 식별 관계가 있어야 존재하는 개체(예: 사원의 부양가족, 주문의 주문항목). 부분키(dep_name)와 소유 개체 PK를 합친 복합키를 PK로 하고, 소유 개체 FK에 ON DELETE CASCADE를 둔다. 약한 개체는 항상 식별 관계에 전체 참여한다."
  ],
  [
   "카디널리티 비율과 참여 제약은 어떻게 다르고 SQL로 어떻게 표현하나?",
   "카디널리티(1:1·1:N·M:N)는 상대 개체 인스턴스와 연결될 수 있는 최대 수, 참여 제약은 최소 수(전체=반드시 1 이상, 부분=0 허용)다. (min,max) 표기로 둘을 함께 쓴다. 1:N은 N쪽 FK, 1:1은 FK + UNIQUE, M:N은 관계 릴레이션. 전체 참여는 FK 쪽이면 NOT NULL로, 반대쪽(부모가 자식을 최소 1개 가져야 함)은 선언적 제약으로 표현할 수 없어 지연 트리거나 응용 로직이 필요하다."
  ],
  [
   "Chen·IE(까마귀발)·Barker·IDEF1X 표기의 핵심 차이는?",
   "Chen은 관계를 마름모로 그리고 속성도 타원으로 표현해 개념 설계·교육에 쓴다. IE(정보공학)는 관계를 선으로, 다(多)쪽을 까마귀발, 선택을 ○, 필수를 |로 표시해 실무 도구의 사실상 표준이다. Barker는 Oracle CASE*Method 계열로 실선=필수, 점선=선택, 서브타입을 슈퍼타입 박스 안에 중첩한다. IDEF1X(FIPS 184)는 식별 관계 실선·비식별 점선, 종속 엔티티를 둥근 모서리로 그린다."
  ],
  [
   "EER의 특수화·일반화 제약과 범주(category)는?",
   "특수화(하향)·일반화(상향)는 슈퍼클래스-서브클래스 IS-A 관계이며 서브클래스는 속성·관계를 상속한다. 제약은 ① 분리(disjoint, d)/중첩(overlapping, o) ② 전체/부분 완전성의 조합 4가지. 범주(union type)는 서로 다른 여러 슈퍼클래스의 합집합의 부분집합(예: 차량 소유자 = 개인 ∪ 회사 ∪ 은행)으로, 하나의 슈퍼클래스만 갖는 일반 서브클래스와 다르다."
  ],
  [
   "삼항 관계를 이항 관계 3개로 대체하면 안 되는 이유는?",
   "공급자-부품-프로젝트 삼항 관계 (S1,P1,J2),(S1,P2,J1),(S2,P1,J1)을 SP·PJ·SJ 이항 관계로 쪼개 다시 조인하면 (S1,P1,J1) 같은 가짜 튜플이 생긴다. 이항 분해는 조인 종속이 성립할 때만 무손실이며, 일반적으로 삼항 관계는 그 자체로 관계 릴레이션(세 FK의 복합 PK)으로 매핑해야 한다."
  ]
 ],
 "notes": "## 1. 구성요소\n- **개체(entity)**: 독립적으로 식별되는 사물·개념. 강한 개체는 자기 키로 식별, **약한 개체**는 소유 개체 키 + 부분키로 식별(이중 사각형, 식별 관계는 이중 마름모).\n- **속성**: 단순/복합, 단일값/다중값(이중 타원), 저장/유도(점선 타원), 키 속성(밑줄), NULL 가능 여부.\n- **관계**: 차수(degree) 단항(순환)·이항·삼항. **카디널리티**는 최대 연결 수(1:1·1:N·M:N), **참여 제약**은 최소 연결 수(전체=이중선, 부분). (min,max) 표기로 함께 쓴다.\n- 관계에도 속성이 있다(근무 시간, 수강 성적). 1:N이면 N쪽, M:N이면 관계 릴레이션으로 간다.\n\n## 2. 표기법 비교\n| 항목 | Chen(1976) | IE/까마귀발 | Barker | IDEF1X | UML 클래스 |\n|---|---|---|---|---|---|\n| 관계 | 마름모 | 선 + 관계명 | 선(양방향 문장) | 선 | 연관선 |\n| 다(多) | N, M 문자 | 까마귀발 | 까마귀발 | ● 점 | 0..* |\n| 선택/필수 | 단일선/이중선 | ○ / ǀ | 점선 / 실선 | P·Z 등 기호 | 0.. / 1.. |\n| 속성 | 타원 | 박스 안 목록 | 박스 안(# 식별자, * 필수) | 박스 안(키 영역 분리) | 클래스 칸 |\n| 서브타입 | ISA 삼각형(EER) | 반원·구분자 | 슈퍼 박스 안에 중첩 | 범주 기호 | 일반화 화살표 |\n| 쓰임 | 개념 설계·교육 | 실무 도구 표준 | Oracle 계열 방법론 | 미 연방 표준 FIPS 184(1993, 2008 철회) | 객체 모델링 |\n\n- 주의: Chen의 (min,max)는 **자기 개체 옆**에 적어 \"이 개체 하나가 관계에 몇 번 참여하는가\"를 뜻하고, 까마귀발은 **상대편 끝**에 적는(look-across) 방식이라 읽는 방향이 반대다. 답안에 어느 표기인지 밝혀야 한다.\n- IDEF1X는 식별 관계를 실선, 비식별 관계를 점선으로, 종속 엔티티를 둥근 모서리로 그린다(md-modeling-advanced의 식별·비식별 선택 기준과 연결).\n\n## 3. 확장 ER(EER)\n- 특수화/일반화: IS-A, 속성·관계 상속. 제약 = {분리 d, 중첩 o} × {전체, 부분}.\n- 술어 정의 서브클래스(구분 속성 값으로 결정) vs 사용자 정의 서브클래스.\n- **범주(union type)**: 서로 다른 슈퍼클래스들의 합집합 부분집합. 소유자 = 개인 ∪ 회사처럼 키가 서로 다르면 대리키를 부여해 매핑한다.\n\n## 4. ER → 관계 스키마 매핑(Elmasri 7단계 + EER 2단계)\n| 단계 | 대상 | 규칙 |\n|---|---|---|\n| ① | 강한 개체 | 릴레이션, 단순 속성을 컬럼으로(복합은 펼침), 키 → PK |\n| ② | 약한 개체 | 소유 개체 PK(FK) + 부분키 = PK, ON DELETE CASCADE |\n| ③ | 1:1 관계 | 외래키 방식(전체 참여 쪽에 FK + UNIQUE), 병합, 관계 릴레이션 중 택일 |\n| ④ | 1:N 관계 | N쪽에 FK, 관계 속성도 N쪽 |\n| ⑤ | M:N 관계 | 관계 릴레이션(양쪽 FK 복합 PK + 관계 속성) |\n| ⑥ | 다중값 속성 | 별도 릴레이션(소유 PK + 값) |\n| ⑦ | n항 관계 | 관계 릴레이션(참여 개체 FK들, 1쪽 참여 개체가 있으면 키에서 제외 가능) |\n| ⑧ | 특수화 | 통합·개별·서브타입별 테이블(md-modeling-advanced) |\n| ⑨ | 범주 | 대리키를 가진 범주 릴레이션 + 각 슈퍼클래스에 FK |\n\n~~~sql\nCREATE TABLE department (dept_no int PRIMARY KEY, name text NOT NULL);       -- ①\nCREATE TABLE employee (                                                       -- ① + ④\n  emp_no   int PRIMARY KEY,\n  first_nm text NOT NULL, last_nm text NOT NULL,      -- 복합 속성(이름)을 펼침\n  birth    date NOT NULL,\n  dept_no  int NOT NULL REFERENCES department         -- NOT NULL = 사원 쪽 전체 참여\n);\nCREATE TABLE dependent (                                                      -- ② 약한 개체\n  emp_no   int REFERENCES employee ON DELETE CASCADE,\n  dep_name text, relation text,\n  PRIMARY KEY (emp_no, dep_name)\n);\nCREATE TABLE project (proj_no int PRIMARY KEY, title text NOT NULL);\nCREATE TABLE works_on (                                                       -- ⑤ M:N + 관계 속성\n  emp_no  int REFERENCES employee,\n  proj_no int REFERENCES project,\n  hours   numeric(4,1) NOT NULL CHECK (hours > 0),\n  PRIMARY KEY (emp_no, proj_no)\n);\nCREATE TABLE emp_phone (                                                      -- ⑥ 다중값 속성\n  emp_no int REFERENCES employee ON DELETE CASCADE, phone text,\n  PRIMARY KEY (emp_no, phone)\n);\nINSERT INTO department VALUES (10, '플랫폼'), (20, '데이터');\nINSERT INTO employee VALUES (1, '민수', '김', '1990-03-01', 10), (2, '지영', '이', '1985-07-15', 20);\nINSERT INTO dependent VALUES (1, '김하늘', '자녀');\nINSERT INTO project VALUES (100, 'K8s 이전'), (200, 'DW 구축');\nINSERT INTO works_on VALUES (1, 100, 20), (1, 200, 10.5), (2, 200, 40);\nINSERT INTO emp_phone VALUES (1, '010-1111-2222'), (1, '02-555-0101');\n\nINSERT INTO employee VALUES (3, '철수', '박', '1995-01-01', NULL);\n-- ERROR: null value in column \"dept_no\" violates not-null constraint (전체 참여 위반)\nINSERT INTO dependent VALUES (9, '홍길순', '배우자');\n-- ERROR: violates foreign key constraint \"dependent_emp_no_fkey\" (소유 개체 없는 약한 개체)\n\nSELECT e.emp_no, e.last_nm || e.first_nm AS name,\n       date_part('year', age(date '2026-12-23', e.birth))::int AS age,   -- 유도 속성은 계산\n       count(p.phone) AS phones,\n       (SELECT sum(hours) FROM works_on w WHERE w.emp_no = e.emp_no) AS hours\nFROM employee e LEFT JOIN emp_phone p USING (emp_no)\nGROUP BY e.emp_no ORDER BY e.emp_no;\n-- → (1, 김민수, 36, 2, 30.5), (2, 이지영, 41, 0, 40.0)\n\nDELETE FROM employee WHERE emp_no = 2;\n-- ERROR: violates foreign key constraint \"works_on_emp_no_fkey\" (M:N 관계 행이 남아 있음)\nDELETE FROM works_on WHERE emp_no = 1;\nDELETE FROM employee WHERE emp_no = 1;      -- 약한 개체·다중값 행은 CASCADE로 함께 삭제\nSELECT (SELECT count(*) FROM dependent) AS dependents, (SELECT count(*) FROM emp_phone) AS phones;\n-- → (0, 0)\n~~~\n\n## 5. 삼항 관계는 이항으로 쪼갤 수 없다\n~~~python\nsupply = {('S1', 'P1', 'J2'), ('S1', 'P2', 'J1'), ('S2', 'P1', 'J1')}   # 공급자-부품-프로젝트\nsp = {(s, p) for s, p, j in supply}\npj = {(p, j) for s, p, j in supply}\nsj = {(s, j) for s, p, j in supply}\nrejoin = {(s, p, j) for s, p in sp for p2, j in pj if p == p2 if (s, j) in sj}\nprint(sorted(rejoin - supply))   # → [('S1', 'P1', 'J1')]  원래 없던 가짜 튜플\nassert rejoin > supply           # 무손실 분해가 아님(조인 종속 불성립)\n~~~\n\n## 6. 실무 연결\n- 문서·위키의 ERD는 Mermaid erDiagram처럼 까마귀발 표기를 쓰는 텍스트 도구로 코드와 함께 버전 관리하면 drift가 줄어든다.\n- 전체 참여의 \"부모 쪽\"(주문은 주문항목을 최소 1개 가져야 함)은 FK로 표현되지 않는다. PostgreSQL에서는 DEFERRABLE 제약 트리거(CREATE CONSTRAINT TRIGGER … INITIALLY DEFERRED)로 커밋 시점에 검사하거나 응용 계층에서 보장한다.\n- NoSQL 문서 모델에서도 ER 분석은 출발점이다. 다만 매핑 단계에서 1:N을 임베딩할지 참조할지를 접근 패턴으로 정한다(ad-doc-kv).\n\n> 기술사 포인트: 구성요소(개체·속성·관계, 카디널리티 vs 참여 제약)를 정의하고 표기법 비교표에서 (min,max)와 까마귀발의 읽는 방향 차이를 짚은 뒤, 매핑 7단계를 표로 정리하고 삼항 관계·M:N 실체화 같은 함정을 예로 들면 깊이가 드러난다.",
 "sum": "ER 모델은 개체(강·약)·속성(복합·다중값·유도)·관계(차수·카디널리티·참여 제약)로 개념 구조를 표현하며, Chen·IE·Barker·IDEF1X·UML은 같은 의미를 다른 기호와 읽는 방향으로 그린다. 논리 설계에서는 강한 개체 → 약한 개체 → 1:1 → 1:N → M:N → 다중값 → n항 순의 매핑 규칙으로 관계 스키마를 만들고, 삼항 관계처럼 분해 시 정보가 사라지는 구조에 주의한다.",
 "essay": {
  "q": "개체-관계(ER) 모델에 대하여 가. 구성요소와 카디널리티·참여 제약 나. 주요 표기법(Chen, IE, IDEF1X 등) 비교 다. ER 모델을 관계 스키마로 변환하는 매핑 규칙을 예를 들어 설명하시오.",
  "intro": "ER 모델은 DBMS에 독립적으로 업무 데이터 구조를 표현하는 개념 설계 도구로, 현업과 설계자가 합의하는 공통 언어다.",
  "body": [
   "개체(강한·약한), 속성(단순·복합, 단일·다중값, 저장·유도, 키), 관계(차수), 카디널리티(최대)와 참여 제약(최소), (min,max) 표기",
   "Chen·IE(까마귀발)·Barker·IDEF1X·UML 비교표: 관계·다(多)·선택/필수·서브타입 표현, Chen과 look-across 표기의 읽는 방향 차이",
   "EER: 특수화·일반화(분리/중첩 × 전체/부분), 범주(union type), 속성 상속",
   "매핑 7단계(강한 개체, 약한 개체, 1:1, 1:N, M:N, 다중값, n항)와 SQL 예시, 삼항 관계 분해 시 가짜 튜플, 부모 쪽 전체 참여의 지연 검사"
  ],
  "concl": "표기법보다 의미(최소·최대 참여, 식별 여부)를 정확히 모델에 담는 것이 중요하며, 매핑 결과는 제약(NOT NULL·FK·UNIQUE)으로 DB가 직접 강제하도록 설계해야 한다.",
  "kw": [
   "약한 개체",
   "다중값 속성",
   "유도 속성",
   "카디널리티",
   "참여 제약",
   "까마귀발",
   "IDEF1X",
   "특수화",
   "매핑"
  ]
 },
 "rel": [
  "md-db-design",
  "md-modeling-advanced",
  "md-keys-integrity"
 ]
},
{
 "id": "md-modeling-advanced",
 "s": "md",
 "area": "데이터 모델링",
 "title": "고급 모델링: 슈퍼·서브타입과 관계 설계",
 "kw": [
  "슈퍼타입·서브타입",
  "배타 관계",
  "식별·비식별 관계",
  "순환 관계",
  "선분 이력",
  "EAV 안티패턴",
  "다형 연관",
  "SQL:2011 temporal"
 ],
 "cues": [
  [
   "슈퍼·서브타입을 테이블로 변환하는 3가지 방식과 선택 기준은?",
   "① 전체 통합(단일 테이블, Single Type): 구분자 컬럼 + 서브타입 컬럼 NULL 허용, 조인 없음·NULL 많음, 전체를 함께 조회하는 처리가 많을 때 ② 서브타입별 테이블(Plus Type): 슈퍼타입 속성을 각 서브에 복제, 서브타입별 처리가 독립적일 때, 전체 조회는 UNION ALL·식별자 유일성 보장 어려움 ③ 개별 테이블(One to One Type): 슈퍼 1 + 서브 N의 1:1, 공통·개별 처리가 섞이고 서브 속성이 많을 때, 조인 비용. 기준은 트랜잭션 접근 패턴, 서브타입 속성 수, 데이터량이다."
  ],
  [
   "배타(exclusive) 관계와 포함(inclusive) 관계는? 어떻게 구현하나?",
   "배타 관계는 한 엔티티 인스턴스가 여러 부모 중 정확히 하나와만 관계를 맺는 것(계좌 소유자가 개인 또는 법인), 포함 관계는 둘 이상 동시에 가능한 것이다. 구현은 ① 부모별 nullable FK + CHECK (num_nonnulls(a, b) = 1)로 FK 무결성과 배타성을 모두 지키는 방식 ② 부모를 슈퍼타입으로 묶는 방식이 좋고, ③ 소유자 유형 + ID(다형 연관)는 FK를 걸 수 없어 피한다."
  ],
  [
   "식별 관계와 비식별 관계의 차이와 선택 기준은?",
   "식별 관계는 부모 PK가 자식 PK의 일부가 되는 관계(실선, 강한 종속), 비식별 관계는 부모 PK가 자식의 일반 FK인 관계(점선)다. 식별은 상위 키로 직접 필터할 수 있어 조인이 줄지만 PK가 자손으로 갈수록 길어지고 변경에 취약하다. 자식이 부모 없이 존재할 수 없고 생명주기가 같으면 식별, 자식이 독자적으로 다른 관계를 많이 맺거나 상속 키가 3~4개 이상으로 길어지면 비식별 + 대리키를 고른다."
  ],
  [
   "순환(재귀) 관계와 계층 데이터 표현 방법은?",
   "같은 엔티티 인스턴스끼리의 관계(사원-관리자, 부품 BOM)로 자기 참조 FK(인접 리스트)로 표현하고 WITH RECURSIVE(오라클은 CONNECT BY)로 조회한다. 대안은 경로 열거(ltree·materialized path: 하위 트리 조회 빠름, 이동 비쌈), 중첩 집합(조회 빠름, 갱신 비쌈), 클로저 테이블(모든 조상-자손 쌍 저장, 공간 O(n·깊이)). 잘못된 데이터로 순환이 생기면 CYCLE 절로 무한 재귀를 막는다."
  ],
  [
   "선분 이력과 시점 이력의 차이와 구현 시 주의점은?",
   "시점 이력은 변경 시점 하나만 저장해 쓰기는 단순하지만 특정 시점 조회에 \"다음 행\"을 찾아야 한다(LEAD·서브쿼리). 선분 이력은 유효 시작·종료를 함께 저장해 BETWEEN/범위 포함으로 시점 조회가 쉽지만 변경 시 현재 선분 종료 + 새 선분 생성의 두 작업이 필요하다. 반열린 구간 [시작, 종료)로 경계 중복을 피하고, 같은 키의 기간 겹침을 제약(EXCLUDE·WITHOUT OVERLAPS)으로 막아야 한다."
  ],
  [
   "EAV(엔티티-속성-값) 모델의 문제와 대안은?",
   "속성을 행으로 저장(entity_id, attr, value)해 스키마 변경 없이 속성을 늘릴 수 있지만 ① 타입·NOT NULL·FK 등 제약 불가 ② 한 엔티티 조회에 피벗·다중 셀프 조인 ③ 옵티마이저 통계가 속성별로 구분되지 않아 계획 품질 저하 ④ 값이 문자열로 뭉개짐. 대안은 핵심 속성은 컬럼으로, 가변 속성은 jsonb + CHECK·생성 컬럼·GIN 인덱스, 유형이 정해져 있으면 서브타입 테이블이다."
  ],
  [
   "SQL:2011의 시간 데이터 기능과 제품 지원 현황은?",
   "① 응용 시간 기간(application-time period): PERIOD FOR로 유효 기간 선언, WITHOUT OVERLAPS 키, UPDATE/DELETE FOR PORTION OF ② 시스템 버전 테이블(system-versioned): DBMS가 트랜잭션 시간 이력을 자동 보관, FOR SYSTEM_TIME AS OF 조회. 둘을 합치면 이중 시간(bitemporal). SQL Server는 2016부터, MariaDB는 10.3.4부터 시스템 버전 테이블을 지원하고, PostgreSQL 18은 PRIMARY KEY/UNIQUE의 WITHOUT OVERLAPS와 FK의 PERIOD를 도입했다(시스템 버전 테이블은 미내장)."
  ]
 ],
 "notes": "## 1. 슈퍼타입·서브타입 변환\n| 기준 | 전체 통합(Single Type) | 서브타입별(Plus Type) | 개별 테이블(One to One) |\n|---|---|---|---|\n| 구조 | 테이블 1 + 구분자 | 서브마다 테이블(공통 속성 복제) | 슈퍼 1 + 서브 N, 1:1 |\n| 조인 | 없음 | 전체 조회 시 UNION ALL | 슈퍼+서브 조회 시 조인 |\n| NULL | 많음(서브 전용 컬럼) | 적음 | 적음 |\n| 제약 | 서브 필수 컬럼은 CHECK로만 | 서브 간 식별자 유일성 보장 어려움 | 서브 NOT NULL 가능 |\n| 적합 | 함께 조회, 서브 속성 적음 | 서브별 독립 처리, 대량 | 공통·개별 처리 혼재, 서브 속성 많음 |\n| ORM 용어 | Single Table Inheritance | Concrete Table Inheritance | Class Table Inheritance |\n\n~~~sql\n-- (A) 전체 통합: 구분자 + CHECK로 서브타입 규칙\nCREATE TABLE pay_one (\n  pay_id int PRIMARY KEY, amount numeric(12,2) NOT NULL,\n  pay_type char(1) NOT NULL CHECK (pay_type IN ('C', 'B')),\n  card_no4 char(4), bank_cd char(3),\n  CHECK ((pay_type = 'C' AND card_no4 IS NOT NULL AND bank_cd IS NULL) OR\n         (pay_type = 'B' AND bank_cd IS NOT NULL AND card_no4 IS NULL))\n);\nINSERT INTO pay_one VALUES (1, 30000, 'C', '1234', NULL), (2, 50000, 'B', NULL, '088');\nINSERT INTO pay_one VALUES (3, 10000, 'C', NULL, '004');\n-- ERROR: violates check constraint \"pay_one_check\" (카드 결제에 은행 코드)\n\n-- (B) 개별 테이블: (id, 구분자)를 FK로 걸어 한 결제가 한 서브타입에만 속하게(배타)\nCREATE TABLE pay (pay_id int PRIMARY KEY, amount numeric(12,2) NOT NULL,\n  pay_type char(1) NOT NULL CHECK (pay_type IN ('C', 'B')), UNIQUE (pay_id, pay_type));\nCREATE TABLE pay_card (pay_id int PRIMARY KEY, pay_type char(1) NOT NULL DEFAULT 'C' CHECK (pay_type = 'C'),\n  card_no4 char(4) NOT NULL, FOREIGN KEY (pay_id, pay_type) REFERENCES pay (pay_id, pay_type));\nCREATE TABLE pay_bank (pay_id int PRIMARY KEY, pay_type char(1) NOT NULL DEFAULT 'B' CHECK (pay_type = 'B'),\n  bank_cd char(3) NOT NULL, FOREIGN KEY (pay_id, pay_type) REFERENCES pay (pay_id, pay_type));\nINSERT INTO pay VALUES (1, 30000, 'C'), (2, 50000, 'B');\nINSERT INTO pay_card (pay_id, card_no4) VALUES (1, '1234');\nINSERT INTO pay_bank (pay_id, bank_cd) VALUES (2, '088');\nINSERT INTO pay_bank (pay_id, bank_cd) VALUES (1, '004');\n-- ERROR: violates foreign key constraint \"pay_bank_pay_id_pay_type_fkey\" (1번은 카드 결제)\n\n-- (C) 서브타입별: 공통 속성 복제, 서브 간 식별자 중복을 막을 수단이 없음\nCREATE TABLE card_pay (pay_id int PRIMARY KEY, amount numeric(12,2) NOT NULL, card_no4 char(4) NOT NULL);\nCREATE TABLE bank_pay (pay_id int PRIMARY KEY, amount numeric(12,2) NOT NULL, bank_cd char(3) NOT NULL);\nINSERT INTO card_pay VALUES (1, 30000, '1234');\nINSERT INTO bank_pay VALUES (1, 50000, '088');\nSELECT 'A' AS how, sum(amount) FROM pay_one\nUNION ALL SELECT 'B', sum(amount) FROM pay\nUNION ALL SELECT 'C', sum(amount) FROM (SELECT amount FROM card_pay UNION ALL SELECT amount FROM bank_pay) u;\n-- → 세 방식 모두 80000.00 (필요한 테이블 수 1·1·2)\nSELECT pay_id, count(*) FROM (SELECT pay_id FROM card_pay UNION ALL SELECT pay_id FROM bank_pay) u\nGROUP BY pay_id HAVING count(*) > 1;\n-- → (1, 2): 결제 1번이 두 서브타입에 동시에 존재\n\n-- 배타 관계(계좌 소유자 = 개인 XOR 법인): 부모별 FK + num_nonnulls\nCREATE TABLE person (id int PRIMARY KEY);\nCREATE TABLE corp   (id int PRIMARY KEY);\nCREATE TABLE account (no int PRIMARY KEY,\n  person_id int REFERENCES person, corp_id int REFERENCES corp,\n  CHECK (num_nonnulls(person_id, corp_id) = 1));\nINSERT INTO person VALUES (7); INSERT INTO corp VALUES (8);\nINSERT INTO account VALUES (1, 7, NULL), (2, NULL, 8);\nINSERT INTO account VALUES (3, 7, 8);\n-- ERROR: violates check constraint \"account_check\" (두 부모 동시 참조)\n~~~\n\n## 2. 식별·비식별 관계\n| 구분 | 식별 관계 | 비식별 관계 |\n|---|---|---|\n| 부모 키 위치 | 자식 PK의 일부 | 자식의 일반 FK(필수/선택) |\n| IDEF1X 표기 | 실선 | 점선 |\n| 장점 | 상위 키로 바로 필터, 조인 감소 | PK 짧고 안정, 부모 변경에 둔감 |\n| 단점 | 자손으로 갈수록 PK 비대, SQL 조건 길어짐 | 상위 키 조건에 조인 필요 |\n| 선택 | 부모 없이 존재 불가, 생명주기 동일 | 독립 생명주기, 다른 관계 많음, 상속 키가 길어질 때 |\n\n## 3. 순환 관계와 계층 쿼리\n~~~sql\nCREATE TABLE emp (id int PRIMARY KEY, name text NOT NULL,\n                  mgr_id int REFERENCES emp (id), CHECK (mgr_id <> id));\nINSERT INTO emp VALUES (1, 'CEO', NULL), (2, 'CTO', 1), (3, 'CFO', 1),\n                       (4, '플랫폼팀장', 2), (5, 'SRE', 4), (6, '회계', 3);\nWITH RECURSIVE t AS (\n  SELECT id, 1 AS lvl, name::text AS path FROM emp WHERE mgr_id IS NULL\n  UNION ALL\n  SELECT e.id, t.lvl + 1, t.path || ' > ' || e.name FROM emp e JOIN t ON e.mgr_id = t.id\n)\nSELECT lvl, path FROM t ORDER BY path;\n-- → 6행: (1, CEO) (2, CEO > CFO) (3, CEO > CFO > 회계) (2, CEO > CTO) (3, CEO > CTO > 플랫폼팀장) (4, CEO > CTO > 플랫폼팀장 > SRE)\n\nUPDATE emp SET mgr_id = 5 WHERE id = 2;      -- 잘못된 변경: 2 → 5 → 4 → 2 순환\nWITH RECURSIVE t AS (\n  SELECT id, mgr_id FROM emp WHERE id = 5\n  UNION ALL\n  SELECT e.id, e.mgr_id FROM emp e JOIN t ON e.id = t.mgr_id\n) CYCLE id SET is_cycle USING route           -- PostgreSQL 14+ 표준 CYCLE 절\nSELECT id, route FROM t WHERE is_cycle;\n-- → (5, {(5),(4),(2),(5)})\n~~~\n\n- 대안: 경로 열거(ltree), 중첩 집합, 클로저 테이블. 읽기가 압도적이고 깊은 하위 트리 조회가 잦으면 경로 열거·클로저 테이블을 고려한다.\n\n## 4. 이력 모델과 SQL:2011 temporal\n- 시점 이력(변경 시각만) / 선분 이력([시작, 종료)) / 발생 이력(이벤트 로그). 종료 미정은 '9999-12-31' 관례 대신 무한 상한 범위가 질의·제약에 유리하다.\n- 유효 시간(valid time, 업무상 사실 기간)과 트랜잭션 시간(DB에 기록된 기간)을 모두 가지면 이중 시간(bitemporal).\n\n~~~sql\nCREATE EXTENSION btree_gist;\nCREATE TABLE price_hist (\n  product_id int NOT NULL, price int NOT NULL, valid daterange NOT NULL,\n  EXCLUDE USING gist (product_id WITH =, valid WITH &&)        -- 같은 상품 기간 겹침 금지\n);\nINSERT INTO price_hist VALUES (1, 1000, '[2026-01-01, 2026-07-01)'),\n  (1, 1200, '[2026-07-01, 2026-11-15)'), (1, 1500, '[2026-11-15,)');\nINSERT INTO price_hist VALUES (1, 900, '[2026-06-01, 2026-08-01)');\n-- ERROR: conflicting key value violates exclusion constraint (기간 겹침)\nSELECT price FROM price_hist WHERE product_id = 1 AND valid @> date '2026-09-30';   -- → 1200\nBEGIN;                                                        -- 가격 변경 = 선분 닫기 + 열기\nUPDATE price_hist SET valid = daterange(lower(valid), '2026-12-23') WHERE product_id = 1 AND upper_inf(valid);\nINSERT INTO price_hist VALUES (1, 1400, '[2026-12-23,)');\nCOMMIT;\nSELECT price, valid FROM price_hist ORDER BY lower(valid);\n-- → 4행: 1000 [2026-01-01,2026-07-01) / 1200 [2026-07-01,2026-11-15) / 1500 [2026-11-15,2026-12-23) / 1400 [2026-12-23,)\n~~~\n\n- PostgreSQL 18부터는 같은 제약을 표준에 가까운 문법으로 쓴다(비범위 컬럼에는 btree_gist 필요). PostgreSQL 19(2026-11) 릴리스 노트에도 UPDATE/DELETE FOR PORTION OF와 시스템 버전 테이블은 없다.\n\n~~~sql-norun\n-- PostgreSQL 18+\nCREATE TABLE price_hist (product_id int, price int, valid daterange,\n  PRIMARY KEY (product_id, valid WITHOUT OVERLAPS));\nCREATE TABLE order_line (line_id int PRIMARY KEY, product_id int, sold daterange,\n  FOREIGN KEY (product_id, PERIOD sold) REFERENCES price_hist (product_id, PERIOD valid));\n~~~\n\n## 5. 안티패턴\n- **EAV**: 제약·타입·통계가 무너지고 조회가 피벗 지옥이 된다 → 핵심 속성은 컬럼, 가변 속성은 jsonb + 생성 컬럼·GIN, 유형이 정해지면 서브타입.\n- **통합 코드 테이블(OTLT)**: 모든 코드를 (group, code) 한 테이블에 두면 \"주문 상태 FK가 국가 코드를 가리키는\" 오류를 막지 못한다 → 코드 그룹별 테이블 또는 CHECK·ENUM.\n- **다형 연관**(owner_type, owner_id): FK 불가 → 위 배타 관계 패턴 또는 슈퍼타입 도입.\n- PostgreSQL 테이블 상속(INHERITS)은 PK·UNIQUE·FK가 자식 테이블 간에 걸리지 않아 서브타입 구현에는 부적합하다.\n\n> 기술사 포인트: 슈퍼·서브타입 3방식을 \"접근 패턴·NULL·조인·제약\" 축의 비교표로 정리하고 선택 기준을 트랜잭션 유형으로 설명한다. 이력은 선분 이력 + 반열린 구간 + 겹침 금지 제약까지 써야 완결되며, SQL:2011 temporal과 제품 지원 현황으로 최신성을 보인다.",
 "sum": "슈퍼·서브타입은 전체 통합·서브타입별·개별 테이블 중 트랜잭션 접근 패턴과 NULL·조인·제약 비용을 비교해 고르고, 배타 관계는 부모별 FK + num_nonnulls 같은 선언적 제약으로 강제한다. 식별·비식별 관계는 생명주기와 키 길이로, 이력은 반열린 선분과 겹침 금지 제약으로 설계하며 EAV·통합 코드·다형 연관은 무결성을 잃는 안티패턴이다.",
 "essay": {
  "q": "고급 데이터 모델링에 대하여 가. 슈퍼타입·서브타입의 물리 변환 방식과 선택 기준 나. 식별 관계와 비식별 관계의 비교 및 선택 기준 다. 이력 데이터 모델링 방안과 SQL:2011 temporal 기능을 설명하시오.",
  "intro": "고급 모델링 결정은 무결성·성능·변경 용이성을 맞바꾸는 선택이며, 잘못 고르면 운영 단계에서 대규모 마이그레이션으로 이어진다.",
  "body": [
   "슈퍼·서브타입 변환 3가지(전체 통합·서브타입별·개별 테이블) 비교표와 선택 기준(접근 패턴, 서브 속성 수, 데이터량), 배타·포함 관계 구현(num_nonnulls, (id, 구분자) FK)",
   "식별·비식별 관계 비교(PK 구성, 조인, 키 비대화)와 선택 기준(생명주기, 독립성, 상속 키 길이)",
   "순환 관계와 계층 쿼리(WITH RECURSIVE, CYCLE), 인접 리스트·경로 열거·클로저 테이블",
   "시점·선분·발생 이력, 반열린 구간과 겹침 금지(EXCLUDE, WITHOUT OVERLAPS), 응용 시간·시스템 버전·이중 시간, 제품 지원 현황, EAV·다형 연관 안티패턴"
  ],
  "concl": "모델은 업무 규칙을 DB가 직접 강제할 수 있는 형태로 고르는 것이 원칙이며, 유연성을 이유로 EAV나 다형 연관을 택하기 전에 서브타입·jsonb·temporal 제약 같은 선언적 대안을 먼저 검토해야 한다.",
  "kw": [
   "슈퍼타입",
   "서브타입",
   "배타 관계",
   "식별 관계",
   "비식별 관계",
   "선분 이력",
   "WITHOUT OVERLAPS",
   "EAV",
   "순환 관계"
  ]
 },
 "rel": [
  "md-er-model",
  "md-logical-physical",
  "md-advanced-sql"
 ]
},
{
 "id": "md-logical-physical",
 "s": "md",
 "area": "데이터 모델링",
 "title": "논리 모델에서 물리 모델로",
 "kw": [
  "물리 설계",
  "데이터 타입",
  "UUID v7",
  "정렬 패딩",
  "저장 공간 산정",
  "명명 규칙",
  "접근 경로",
  "테이블 정의서"
 ],
 "cues": [
  [
   "논리 → 물리 변환의 기본 대응 규칙은?",
   "엔티티 → 테이블, 속성 → 컬럼(도메인 → 데이터 타입·길이·CHECK), 주식별자 → PK(필요 시 대리키), 관계 → FK(+ FK 인덱스), 서브타입 → 통합/분리 테이블, 다중값 속성 → 자식 테이블, 업무 규칙 → 제약·트리거. 여기에 물리 고유 결정(인덱스, 파티션, 클러스터링, 반정규화, 저장 매개변수, 용량)이 더해진다."
  ],
  [
   "정수·NUMERIC·부동소수점·문자열 타입 선택 원칙은?",
   "① 대량 테이블 PK는 bigint(int는 약 21억에서 고갈, 나중에 bigint로 바꾸면 테이블 재작성) ② 금액·수량처럼 정확해야 하면 NUMERIC(0.1+0.2=0.3이 성립), 측정값·과학 계산은 float8 ③ PostgreSQL에서 VARCHAR(n)과 TEXT는 성능이 같고 n은 길이 제약일 뿐이며 varchar 길이 확대는 재작성 없이 가능 ④ CHAR(n)은 공백 패딩으로 비교·저장에 함정이 있어 고정 코드 외엔 피한다."
  ],
  [
   "TIMESTAMPTZ를 기본으로 쓰는 이유는?",
   "PostgreSQL의 timestamptz는 입력을 UTC 시각으로 정규화해 저장하고 세션 timezone으로 표시하므로, 여러 지역 서버·클라이언트가 같은 순간을 같은 값으로 다룬다. timestamp(without time zone)은 \"어느 지역의 벽시계\"인지 정보가 없어 서머타임·지역 이전 시 오류가 난다. 둘 다 8바이트라 저장 비용 차이도 없다."
  ],
  [
   "UUID v4와 v7의 차이와 PK 선택 기준은?",
   "v4는 122비트 무작위라 생성 충돌이 사실상 없고 분산 생성이 쉽지만 B-트리에 무작위 위치로 삽입되어 페이지 분할·캐시 미스가 늘고 인덱스가 커진다. v7(RFC 9562, 2024)은 앞 48비트가 유닉스 밀리초 타임스탬프라 시간 순으로 정렬되어 bigint 순차 키처럼 오른쪽 끝에 삽입된다. 다만 생성 시각이 노출된다. 실측에서 20만 행 PK 인덱스가 v4 약 8.2~8.7MB·잎 밀도 64~68%(실행마다 다름), v7 약 6.2MB·90%였다. PostgreSQL 18부터 uuidv7()이 내장되었다."
  ],
  [
   "정렬 패딩이 저장 공간에 미치는 영향과 컬럼 순서 원칙은?",
   "PostgreSQL 튜플은 각 타입의 정렬 단위(bigint·timestamptz 8, int 4, smallint 2, bool 1)에 맞춰 시작 위치를 맞추고 튜플 전체를 8바이트로 맞춘다. bool-bigint-smallint-timestamptz-int-bool 순서는 64바이트, 8→4→2→1바이트 순으로 바꾸면 48바이트가 되어 10만 행 테이블이 834페이지에서 637페이지로 약 24% 줄었다. 큰 정렬 단위 고정 길이 컬럼 → 작은 것 → 가변 길이 순으로 배치한다."
  ],
  [
   "저장 공간 산정 절차는?",
   "① 행 크기 = 튜플 헤더 24B(+ NULL 비트맵) + 컬럼별 길이와 정렬 패딩, 8바이트 정렬 ② 페이지당 행 수 = (8192 − 페이지 헤더 24) × fillfactor ÷ (행 크기 + 항목 포인터 4) ③ 페이지 수 = 예상 건수 ÷ 페이지당 행 수 ④ 인덱스·TOAST·여유율(갱신 증가, 블로트 20~30% 등 가정)을 더하고 보관 기간·증가율로 기간별 용량을 낸다. 계산 결과는 실측(pg_relation_size)으로 검증한다."
  ],
  [
   "물리 설계 결정이 실행 계획을 바꾸는 대표 사례는?",
   "① 타입 불일치: int 컬럼을 numeric 상수(100.0)와 비교하면 컬럼 쪽이 형변환되어 PK 인덱스를 못 쓰고 Seq Scan ② 컬럼에 함수 적용(date(created_at) = …)은 인덱스를 못 타므로 반열린 범위 조건이나 식 인덱스로 바꾼다 ③ FK 인덱스 부재: 자식 조회·부모 삭제 시 전체 스캔 ④ 무작위 PK(v4)는 인덱스 비대·캐시 효율 저하 ⑤ 컬럼 순서·타입 크기가 페이지 수와 I/O를 바꾼다."
  ]
 ],
 "notes": "## 1. 변환 규칙과 물리 고유 결정\n| 논리 모델 | 물리 모델 | 결정 포인트 |\n|---|---|---|\n| 엔티티 | 테이블 | 서브타입 통합/분리, 반정규화 여부 |\n| 속성·도메인 | 컬럼·타입·길이·CHECK | 정확도(NUMERIC), 범위(bigint), 시간대(timestamptz) |\n| 주식별자 | PK | 자연키 vs 대리키(identity·UUID), 키 길이 |\n| 관계 | FK + 인덱스 | ON DELETE 동작, FK 인덱스 |\n| 업무 규칙 | NOT NULL·DEFAULT·CHECK·트리거 | NULL 정책, 기본값 |\n| (물리 전용) | 인덱스·파티션·클러스터링·fillfactor | 접근 경로, 보관 주기, 갱신 빈도 |\n\n## 2. 데이터 타입 선택\n| 용도 | 권장 | 피할 것·이유 |\n|---|---|---|\n| 대량 PK | bigint identity 또는 UUID v7 | int(약 21억 고갈 → bigint 변경은 테이블 재작성), UUID v4(무작위 삽입) |\n| 금액 | numeric(p,s) | float8(이진 근사: 0.1+0.2 ≠ 0.3) |\n| 문자열 | text 또는 varchar(n) | char(n) 공백 패딩. PostgreSQL에서 varchar(n)과 text는 성능 같음 |\n| 시각 | timestamptz | timestamp(시간대 정보 없음) |\n| 여부 | boolean | 'Y'/'N' 문자(도메인 강제 필요) |\n| 코드 | 작은 코드 테이블 FK 또는 CHECK | 통합 코드 테이블 |\n\n- 명명 규칙: 소문자 snake_case(따옴표 없는 식별자는 소문자로 접힌다), 표준 단어 사전·도메인 준수, 접미어 규칙(_id, _at, _cd), 예약어 회피, 식별자 길이 63바이트 한계.\n- NULL 정책: 기본 NOT NULL, NULL은 \"모름/해당 없음\"이 업무상 의미 있을 때만. 3값 논리(NOT IN 서브쿼리에 NULL)가 함정이다.\n\n## 3. 저장 공간 산정 — 정렬 패딩까지 계산\n- 튜플 헤더 24B, 각 컬럼은 자기 정렬 단위 배수에서 시작, 튜플 전체 8B 정렬, 행마다 항목 포인터 4B, 페이지 8192B(헤더 24B). 접속 정보는 환경 변수(PGHOST 등)로 받는다.\n\n~~~python\nimport psycopg\n\nTYPES = {'bigint': (8, 8), 'timestamptz': (8, 8), 'integer': (4, 4),\n         'smallint': (2, 2), 'boolean': (1, 1), 'uuid': (16, 1)}   # (길이, 정렬)\n\ndef align(off, a):\n    return (off + a - 1) // a * a\n\ndef estimate(cols, nrows, fillfactor=100):\n    off = 24                                   # 튜플 헤더(NOT NULL이라 NULL 비트맵 없음)\n    for c in cols:\n        ln, al = TYPES[c]\n        off = align(off, al) + ln\n    tup = align(off, 8)\n    per_page = (8192 - 24) * fillfactor // 100 // (tup + 4)\n    return tup, per_page, -(-nrows // per_page)\n\nN = 100000\ndesigns = {'bad':  ['boolean', 'bigint', 'smallint', 'timestamptz', 'integer', 'boolean'],\n           'good': ['bigint', 'timestamptz', 'integer', 'smallint', 'boolean', 'boolean'],\n           'uuid_pk': ['uuid', 'bigint', 'integer']}\nvals = {'bigint': 'i', 'timestamptz': 'now()', 'integer': 'i', 'smallint': '1',\n        'boolean': 'true', 'uuid': 'gen_random_uuid()'}\nwith psycopg.connect() as conn:\n    for name, cols in designs.items():\n        conn.execute(f\"CREATE TABLE {name} ({', '.join(f'c{i} {t} NOT NULL' for i, t in enumerate(cols))})\")\n        conn.execute(f\"INSERT INTO {name} SELECT {', '.join(vals[t] for t in cols)} FROM generate_series(1, {N}) i\")\n        pages = conn.execute(f\"SELECT pg_relation_size('{name}') / 8192\").fetchone()[0]\n        tup, per_page, est = estimate(cols, N)\n        print(f'{name:8} 튜플 {tup}B, 페이지당 {per_page}행, 추정 {est} / 실측 {pages}페이지')\n        assert est == pages\n# → bad      튜플 64B, 페이지당 120행, 추정 834 / 실측 834페이지\n# → good     튜플 48B, 페이지당 157행, 추정 637 / 실측 637페이지\n# → uuid_pk  튜플 56B, 페이지당 136행, 추정 736 / 실측 736페이지\n~~~\n\n- 컬럼 순서만 바꿔 24% 절감. 여기에 인덱스, TOAST(약 2KB 넘는 가변 값), 갱신 여유(fillfactor), 블로트 여유를 더하고 보관 기간 × 증가율로 기간별 용량을 산정한다.\n\n## 4. PK 타입과 삽입 순서 — UUID v4 vs v7\n~~~sql\nCREATE EXTENSION pgstattuple;\n-- PostgreSQL 16에는 uuidv7()이 없어(18부터 내장) 밀리초 타임스탬프 48비트를 앞에 덮어써 흉내\nCREATE FUNCTION uuid7_sim(ts timestamptz) RETURNS uuid LANGUAGE sql AS $$\n  SELECT encode(set_bit(set_bit(\n           overlay(uuid_send(gen_random_uuid())\n                   PLACING substring(int8send((extract(epoch FROM ts) * 1000)::bigint) FROM 3)\n                   FROM 1 FOR 6), 52, 1), 53, 1), 'hex')::uuid $$;\nCREATE TABLE t_seq (id bigint PRIMARY KEY);\nCREATE TABLE t_v4  (id uuid PRIMARY KEY);\nCREATE TABLE t_v7  (id uuid PRIMARY KEY);\nINSERT INTO t_seq SELECT i FROM generate_series(1, 200000) i;\nINSERT INTO t_v4  SELECT gen_random_uuid() FROM generate_series(1, 200000);\nINSERT INTO t_v7  SELECT uuid7_sim(timestamptz '2026-12-23' + i * interval '1 ms') FROM generate_series(1, 200000) i;\nSELECT substr((SELECT id::text FROM t_v7 LIMIT 1), 15, 1) AS version_digit;   -- → 7\nSELECT t, pg_size_pretty(pg_relation_size(i)) AS idx_size, round((pgstatindex(i)).avg_leaf_density) AS leaf_density\nFROM (VALUES ('bigint 순차', 't_seq_pkey'::regclass), ('uuid v4', 't_v4_pkey'), ('uuid v7', 't_v7_pkey')) v(t, i);\n-- → bigint 4408 kB·90 / uuid v4 예: 8.2~8.7 MB·64~68(무작위 페이지 분할, 실행마다 다름) / uuid v7 6184 kB·90\n~~~\n\n- v4는 삽입 위치가 무작위라 분할된 반쪽 페이지가 남아 잎 밀도가 떨어지고, 쓰기 시 모든 잎 페이지가 핫해져 버퍼 캐시 효율도 나빠진다. MySQL InnoDB처럼 PK 순서로 행을 저장하는 클러스터드 인덱스 구조에서는 테이블 자체가 이 영향을 받는다.\n\n## 5. 설계 결정이 실행 계획에 미치는 영향\n~~~sql\nSET timezone = 'UTC';\nCREATE TABLE orders (order_id int PRIMARY KEY, cust_id int NOT NULL, created_at timestamptz NOT NULL);\nINSERT INTO orders SELECT i, i % 5000, timestamptz '2026-01-01 00:00+00' + i * interval '1 minute'\nFROM generate_series(1, 200000) i;\nCREATE INDEX orders_created_idx ON orders (created_at);\nANALYZE orders;\n\nEXPLAIN (COSTS OFF) SELECT * FROM orders WHERE order_id = 100.0;     -- 타입 불일치\n-- → (Parallel) Seq Scan on orders, Filter: ((order_id)::numeric = 100.0)\nEXPLAIN (COSTS OFF) SELECT * FROM orders WHERE order_id = 100;\n-- → Index Scan using orders_pkey on orders\nEXPLAIN (COSTS OFF) SELECT count(*) FROM orders WHERE date(created_at) = '2026-02-01';\n-- → (Parallel) Seq Scan on orders, Filter: (date(created_at) = '2026-02-01'::date)\nEXPLAIN (COSTS OFF) SELECT count(*) FROM orders WHERE created_at >= '2026-02-01' AND created_at < '2026-02-02';\n-- → Index Only Scan using orders_created_idx on orders\nEXPLAIN (COSTS OFF) SELECT * FROM orders WHERE cust_id = 42;         -- FK 성격 컬럼, 인덱스 없음\n-- → Seq Scan on orders, Filter: (cust_id = 42)\nCREATE INDEX orders_cust_idx ON orders (cust_id);\nEXPLAIN (COSTS OFF) SELECT * FROM orders WHERE cust_id = 42;\n-- → Bitmap Heap Scan on orders → Bitmap Index Scan on orders_cust_idx\n\n-- 타입 결정의 \"나중 비용\": 어떤 ALTER가 테이블을 재작성하는가\nSELECT pg_relation_filenode('orders') AS f0 \\gset\nALTER TABLE orders ADD COLUMN memo varchar(20) NOT NULL DEFAULT '';\nALTER TABLE orders ALTER memo TYPE varchar(100);\nSELECT pg_relation_filenode('orders') = :f0 AS same_file;            -- → t (재작성 없음)\nALTER TABLE orders ALTER order_id TYPE bigint;\nSELECT pg_relation_filenode('orders') = :f0 AS same_file;            -- → f (전체 재작성 + 배타 잠금)\nSELECT 0.1::float8 + 0.2::float8 = 0.3 AS float_eq, 0.1::numeric + 0.2 = 0.3 AS numeric_eq;   -- → (f, t)\n~~~\n\n## 6. 테이블 정의서와 실무 연결\n- 테이블 정의서 항목: 논리명/물리명, 컬럼, 타입·길이, NULL, 기본값, 키(PK·FK·UK), 도메인, 설명, 예상 건수·증가율, 보관 기간, 파티션 기준, 인덱스 목록.\n- 운영 관점: int → bigint 변경은 큰 테이블에서 장시간 배타 잠금이 걸리는 재작성이므로 처음부터 bigint로. 고정 길이 컬럼을 앞에 두는 규칙은 마이그레이션 도구 리뷰 항목에 넣는다.\n- 최신 동향: PostgreSQL 18에서 uuidv7() 내장, 생성 컬럼 기본값이 VIRTUAL로 바뀌어 유도 속성을 저장하지 않고 정의하기 쉬워졌다. 시간 순 UUID는 분산 생성과 B-트리 친화성을 함께 얻는 절충안이다.\n\n> 기술사 포인트: 변환 규칙표 → 타입 선택표(이유 포함) → 행 크기·페이지 수 산정식 → 설계 결정이 실행 계획·인덱스 크기에 주는 영향을 실측 수치로 제시하면 \"물리 설계 = 성능 설계\"임을 설득력 있게 보일 수 있다.",
 "sum": "물리 설계는 엔티티·속성·식별자·관계를 테이블·컬럼·PK·FK로 옮기면서 데이터 타입, NULL·기본값, 명명, 인덱스·파티션, 저장 공간을 특정 DBMS 기준으로 결정하는 단계다. 정렬 패딩을 고려한 컬럼 순서, bigint·NUMERIC·timestamptz·UUID v7 같은 타입 선택, 타입 일치와 sargable 조건은 페이지 수·인덱스 크기·실행 계획을 직접 바꾼다.",
 "essay": {
  "q": "논리 데이터 모델을 물리 데이터 모델로 변환할 때 가. 변환 규칙과 물리 설계 고유 결정 사항 나. 데이터 타입 선택 기준(정수·NUMERIC·문자열·시각·UUID)과 저장 공간 산정 방법 다. 물리 설계 결정이 성능(실행 계획·인덱스)에 미치는 영향을 설명하시오.",
  "intro": "물리 설계는 논리 모델의 의미를 지키면서 특정 DBMS에서의 저장 효율과 접근 성능을 결정하는 단계로, 이후 변경 비용이 가장 큰 결정들이 여기서 이루어진다.",
  "body": [
   "변환 규칙(엔티티→테이블, 속성→컬럼, 식별자→PK, 관계→FK)과 물리 고유 결정(인덱스·파티션·클러스터링·반정규화·명명·NULL 정책)",
   "타입 선택: bigint vs int 고갈, NUMERIC vs float, varchar vs text, timestamptz, UUID v4 vs v7(RFC 9562)과 인덱스 밀도 실측",
   "저장 공간 산정: 튜플 헤더·정렬 패딩·항목 포인터·fillfactor로 행 크기와 페이지 수 계산, 컬럼 순서에 따른 24% 차이, 인덱스·TOAST·여유율",
   "성능 영향: 타입 불일치·함수 적용으로 인한 Seq Scan, FK 인덱스, 재작성 유발 ALTER, 테이블 정의서로 결정 근거 문서화"
  ],
  "concl": "물리 설계는 나중에 바꾸기 가장 비싼 결정이므로 실측 가능한 근거(행 크기 산정, 실행 계획, 인덱스 크기)로 결정하고 테이블 정의서와 마이그레이션 리뷰로 관리해야 한다.",
  "kw": [
   "물리 설계",
   "bigint",
   "NUMERIC",
   "timestamptz",
   "UUID v7",
   "정렬 패딩",
   "저장 공간 산정",
   "실행 계획",
   "테이블 정의서"
  ]
 },
 "rel": [
  "md-db-design",
  "tx-index",
  "md-denormalization"
 ]
}
);
