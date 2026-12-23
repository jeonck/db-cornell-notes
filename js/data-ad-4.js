/* 데이터베이스 코넬 노트 데이터 (ad4) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "ad-dw",
 "s": "ad",
 "area": "분석·DW",
 "title": "데이터 웨어하우스와 다차원 모델링",
 "kw": [
  "주제 지향·통합·시계열·비휘발",
  "인먼 vs 킴벌",
  "팩트·차원·그레인",
  "스타 스키마",
  "스노플레이크 스키마",
  "SCD 유형 2",
  "적합 차원",
  "누적 스냅샷"
 ],
 "cues": [
  [
   "인먼(Inmon)이 정의한 데이터 웨어하우스의 4가지 특성과 OLTP DB와의 차이는?",
   "① 주제 지향(subject-oriented): 업무 처리 단위가 아니라 고객·상품 같은 분석 주제로 조직 ② 통합(integrated): 여러 소스의 코드·단위·키를 하나로 표준화 ③ 시계열(time-variant): 모든 데이터가 시점을 가지며 5~10년 이력을 보관 ④ 비휘발(non-volatile): 적재 후 갱신·삭제 없이 조회 위주. OLTP는 현재 값만 갱신하는 정규화된 처리 중심 DB라는 점에서 대비된다."
  ],
  [
   "인먼과 킴벌(Kimball) 접근법의 차이와 적합 차원(conformed dimension)의 역할은?",
   "인먼은 하향식(top-down)으로 3NF 전사 DW(CIF)를 먼저 만들고 부서별 데이터 마트를 파생한다. 킴벌은 상향식(bottom-up)으로 업무 프로세스별 스타 스키마 마트를 차례로 만들고, 여러 마트가 공유하는 적합 차원(같은 키·같은 속성 정의의 날짜·고객·상품 차원)과 버스 매트릭스로 묶어 전사 DW를 이룬다. 적합 차원이 있어야 서로 다른 팩트를 같은 축으로 비교(드릴 어크로스)할 수 있다."
  ],
  [
   "그레인(grain)이란 무엇이며 왜 차원·팩트보다 먼저 선언하는가?",
   "그레인은 팩트 테이블 한 행이 의미하는 사건의 상세 수준(예: 주문 라인 1건, 계좌별 일말 잔액)이다. 킴벌의 4단계는 ① 업무 프로세스 선택 ② 그레인 선언 ③ 차원 식별 ④ 팩트(측정값) 식별 순서다. 그레인이 정해져야 어떤 차원이 한 값으로 붙는지, 측정값을 합산해도 되는지가 결정되며, 그레인이 섞이면 이중 집계 오류가 난다. 원칙적으로 가장 원자적인 그레인을 택한다."
  ],
  [
   "스타·스노플레이크·갤럭시 스키마를 비교하면?",
   "스타: 팩트 1개를 비정규화된 차원 테이블들이 둘러싼 구조로 조인 깊이 1, 질의가 단순하고 빠르지만 차원에 중복이 있다. 스노플레이크: 차원을 정규화(상품→카테고리→부서)해 중복과 갱신 이상은 줄지만 조인이 늘고 BI 질의가 복잡해진다. 갤럭시(팩트 컨스텔레이션): 여러 팩트가 적합 차원을 공유하는 구조로 킴벌 버스 아키텍처의 실제 모습이다."
  ],
  [
   "팩트 테이블의 4가지 유형과 측정값의 가산성은?",
   "① 트랜잭션 팩트: 사건 1건 1행, 삽입만 ② 주기적 스냅샷: 일·월말 상태(재고, 잔액)를 주기마다 1행 ③ 누적 스냅샷: 주문·청구처럼 시작과 끝이 있는 과정 1건 1행, 마일스톤 날짜를 UPDATE로 채움 ④ 팩트리스: 측정값 없이 사건·커버리지만 기록(출석, 프로모션 대상). 측정값은 가산(매출액, 모든 차원 합산 가능), 반가산(잔액, 시간 축으로는 합산 불가), 비가산(비율·단가, 분자·분모를 따로 저장)으로 나눈다."
  ],
  [
   "SCD(천천히 변하는 차원) 유형 0·1·2·3·4·6을 비교하고 유형 2 구현 요소를 말하면?",
   "0 원래 값 유지, 1 덮어쓰기(이력 없음), 2 새 행 추가(완전 이력), 3 이전 값 열 추가(직전 1개 이력), 4 자주 바뀌는 속성을 미니 차원으로 분리, 6 유형 2 행에 현재 값 열(유형 1로 일괄 갱신)을 더해 당시 기준·현재 기준 집계를 모두 지원. 유형 2는 ① 버전마다 새 대리키 ② 자연키(지속 키) ③ 유효 시작·종료일 ④ 현재 행 플래그가 필요하고, 팩트 적재 시 사건 시점에 유효한 대리키를 조회해 넣는다."
  ]
 ],
 "notes": "## 1. 정의와 특성\n- 데이터 웨어하우스(DW)는 의사결정 지원을 위해 여러 운영 시스템 데이터를 **통합·이력화**해 분석용으로 저장한 저장소다. 인먼: \"주제 지향적이고, 통합되고, 시간에 따라 변하며, 비휘발적인 데이터의 집합\".\n\n| 특성 | 의미 | OLTP DB와 대비 |\n|---|---|---|\n| 주제 지향 | 고객·상품·매출 같은 분석 주제 단위 | 주문 처리 같은 업무 기능 단위 |\n| 통합 | 코드(남/여·M/F)·단위·키를 표준화 | 시스템마다 다른 표현 |\n| 시계열 | 모든 행에 시점, 장기 이력 | 현재 값 위주 |\n| 비휘발 | 적재 후 조회 위주(갱신 거의 없음) | 행 단위 INSERT/UPDATE/DELETE |\n\n## 2. 아키텍처와 두 접근법\n- 소스 → ETL → 스테이징 → DW(통합 저장소) → 데이터 마트 → BI·OLAP. ODS는 통합된 **현재** 데이터를 준실시간으로 두는 중간 계층이고, 메타데이터(출처·변환 규칙·계보)가 전 단계를 묶는다(ETL·CDC는 ad-etl-pipeline).\n\n| 구분 | 인먼(CIF) | 킴벌(버스 아키텍처) |\n|---|---|---|\n| 방향 | 하향식: 전사 DW 먼저 | 상향식: 프로세스별 마트부터 |\n| 중앙 모델 | 3NF 정규화 | 차원 모델(스타 스키마) |\n| 통합 수단 | 정규화된 전사 모델 | 적합 차원 + 버스 매트릭스 |\n| 장점 | 일관성·확장성, 단일 진실 원천 | 빠른 가치 제공, 사용자 친화 |\n| 단점 | 초기 비용·기간 큼 | 적합 차원 거버넌스 없으면 사일로 |\n\n## 3. 다차원 모델: 팩트·차원·그레인\n- **팩트**: 업무 사건의 측정값(수량·금액)과 차원 외래키. **차원**: 누가·무엇을·언제·어디서의 문맥(설명 속성, 계층). **그레인**: 팩트 한 행의 의미.\n- 설계 4단계(킴벌): ① 업무 프로세스 선택 ② 그레인 선언 ③ 차원 식별 ④ 팩트 식별.\n- 차원 키는 자연키 대신 **대리키**(무의미 정수): 소스 키 변경 격리, SCD 유형 2 버전 구분, 조인 성능.\n\n| 스키마 | 구조 | 장점 | 단점 |\n|---|---|---|---|\n| 스타 | 팩트 + 비정규화 차원(조인 깊이 1) | 질의 단순, 옵티마이저 스타 조인 | 차원 중복 |\n| 스노플레이크 | 차원을 계층별로 정규화 | 중복·갱신 이상 감소 | 조인 증가, BI 복잡 |\n| 갤럭시 | 여러 팩트가 적합 차원 공유 | 프로세스 간 비교(드릴 어크로스) | 설계 거버넌스 필요 |\n\n~~~sql\n-- 스타 스키마: 그레인 = 판매 1건(주문 라인)\nCREATE TABLE dim_date (date_sk int PRIMARY KEY, full_date date, month int, quarter int, year int);\nCREATE TABLE dim_product (product_sk serial PRIMARY KEY, product_id text, name text, category text);\nCREATE TABLE dim_store (store_sk serial PRIMARY KEY, store_id text, city text, region text);\nCREATE TABLE fact_sales (\n  date_sk int REFERENCES dim_date, product_sk int REFERENCES dim_product,\n  store_sk int REFERENCES dim_store, qty int, amount numeric(10,2));   -- 가산 측정값\n\nINSERT INTO dim_date\nSELECT to_char(d,'YYYYMMDD')::int, d, extract(month FROM d), extract(quarter FROM d), extract(year FROM d)\nFROM generate_series(date '2026-01-01', date '2026-06-30', interval '1 day') d;\nINSERT INTO dim_product (product_id, name, category) VALUES\n ('P1','노트북','전자'), ('P2','모니터','전자'), ('P3','의자','가구');\nINSERT INTO dim_store (store_id, city, region) VALUES\n ('S1','서울','수도권'), ('S2','수원','수도권'), ('S3','부산','영남');\nINSERT INTO fact_sales VALUES\n (20260105,1,1,2,3000), (20260210,2,1,1,400), (20260315,3,2,4,800),\n (20260402,1,3,1,1500), (20260420,2,3,3,1200), (20260511,3,1,2,400);\n\n-- 스타 조인: 팩트 1개 + 차원마다 1번 조인 → 차원 속성으로 그룹화\nSELECT d.quarter, s.region, p.category, sum(f.amount) AS amount\nFROM fact_sales f\nJOIN dim_date d USING (date_sk) JOIN dim_store s USING (store_sk) JOIN dim_product p USING (product_sk)\nGROUP BY d.quarter, s.region, p.category\nORDER BY 1, 2, 3;\n-- →  1 | 수도권 | 가구 |  800.00\n-- →  1 | 수도권 | 전자 | 3400.00\n-- →  2 | 수도권 | 가구 |  400.00\n-- →  2 | 영남   | 전자 | 2700.00\n~~~\n\n## 4. 팩트 테이블 유형\n| 유형 | 한 행의 의미 | 갱신 | 예 |\n|---|---|---|---|\n| 트랜잭션 | 사건 1건 | 삽입만 | POS 판매 라인 |\n| 주기적 스냅샷 | 기간 말 상태 | 주기마다 삽입 | 일별 재고, 월말 잔액(반가산) |\n| 누적 스냅샷 | 과정 1건 | 마일스톤마다 UPDATE | 주문→출고→배송, 지연 일수 |\n| 팩트리스 | 사건·커버리지 존재 | 삽입만 | 출석, 프로모션 대상 상품 |\n\n~~~sql\n-- 팩트리스 팩트(커버리지): 측정값 없이 \"프로모션 대상이었다\"는 사실만 기록\nCREATE TABLE fact_promo_coverage (date_sk int, product_sk int, store_sk int);\nCREATE TABLE fact_sales (date_sk int, product_sk int, store_sk int, qty int);\nINSERT INTO fact_promo_coverage VALUES (20260501,1,1), (20260501,2,1), (20260501,3,1), (20260501,1,2);\nINSERT INTO fact_sales VALUES (20260501,1,1,5), (20260501,3,1,2);\n\n-- 프로모션 대상이었지만 팔리지 않은 조합(판매 팩트만으로는 \"없음\"을 알 수 없다)\nSELECT c.* FROM fact_promo_coverage c\nEXCEPT\nSELECT date_sk, product_sk, store_sk FROM fact_sales\nORDER BY 2, 3;\n-- → (20260501, 1, 2), (20260501, 2, 1)  2행\n~~~\n\n## 5. 천천히 변하는 차원(SCD)\n| 유형 | 방법 | 이력 | 비고 |\n|---|---|---|---|\n| 0 | 원래 값 유지 | 최초 값 | 가입일, 최초 신용등급 |\n| 1 | 덮어쓰기 | 없음 | 오타 수정, 과거 집계도 바뀜 |\n| 2 | 새 행 + 새 대리키 + 유효기간 | 완전 | 가장 널리 쓰임, 행 증가 |\n| 3 | 이전 값 열 추가 | 직전 1개 | 조직 개편 전후 비교 |\n| 4 | 변동 속성을 미니 차원으로 분리 | 조합 단위 | 거대·급변 차원 |\n| 6 | 유형 2 + 현재 값 열(유형 1 갱신) | 완전 + 현재 | 2+3+1 = 6 |\n\n- 유형 5 = 미니 차원 + 현재 프로필 키(유형 1 아웃리거), 유형 7 = 팩트에 버전 대리키와 지속 키를 함께 둠(Kimball Design Tip #152).\n\n~~~sql\n-- SCD 유형 2: 바뀐 현재 행 만료 + 새 버전 삽입(같은 트랜잭션)\nCREATE TABLE dim_customer (\n  customer_sk  serial PRIMARY KEY,          -- 대리키(버전마다 새 값)\n  customer_id  text NOT NULL,               -- 자연키(지속 키)\n  city text,\n  valid_from date NOT NULL, valid_to date NOT NULL DEFAULT '9999-12-31',\n  is_current boolean NOT NULL DEFAULT true);\nCREATE UNIQUE INDEX ON dim_customer (customer_id) WHERE is_current;   -- 현재 행은 1개만\nCREATE TABLE fact_order (customer_sk int REFERENCES dim_customer, order_date date, amount int);\n\nINSERT INTO dim_customer (customer_id, city, valid_from) VALUES ('C1','서울','2025-01-01'), ('C2','부산','2025-01-01');\nINSERT INTO fact_order VALUES (1,'2026-02-01',100), (2,'2026-02-03',300);\n\n-- 스테이징: 2026-03-01 C1이 대전으로 이사, C3 신규\nCREATE TABLE stg_customer (customer_id text, city text);\nINSERT INTO stg_customer VALUES ('C1','대전'), ('C2','부산'), ('C3','광주');\n\nBEGIN;\n-- ① 추적 속성(city)이 바뀐 현재 행 만료\nUPDATE dim_customer d SET valid_to = date '2026-03-01' - 1, is_current = false\nFROM stg_customer s\nWHERE d.customer_id = s.customer_id AND d.is_current\n  AND d.city IS DISTINCT FROM s.city;\n-- ② 현재 행이 없는(변경됐거나 신규인) 고객의 새 버전 삽입\nINSERT INTO dim_customer (customer_id, city, valid_from)\nSELECT s.customer_id, s.city, date '2026-03-01'\nFROM stg_customer s\nWHERE NOT EXISTS (SELECT 1 FROM dim_customer d WHERE d.customer_id = s.customer_id AND d.is_current);\nCOMMIT;\n\n-- 팩트 적재 시 주문일에 유효한 버전의 대리키를 찾는다(시점 조회)\nINSERT INTO fact_order\nSELECT d.customer_sk, o.order_date, o.amount\nFROM (VALUES ('C1', date '2026-03-10', 200)) o(customer_id, order_date, amount)\nJOIN dim_customer d ON d.customer_id = o.customer_id\n AND o.order_date BETWEEN d.valid_from AND d.valid_to;\n\nSELECT customer_sk, customer_id, city, valid_from, valid_to, is_current FROM dim_customer ORDER BY 1;\n-- →  1 | C1 | 서울 | 2025-01-01 | 2026-02-28 | f\n-- →  2 | C2 | 부산 | 2025-01-01 | 9999-12-31 | t\n-- →  3 | C1 | 대전 | 2026-03-01 | 9999-12-31 | t\n-- →  4 | C3 | 광주 | 2026-03-01 | 9999-12-31 | t\n\n-- 당시 기준(as-was) vs 현재 기준(as-is) 집계(유형 6이면 열 하나로 해결)\nSELECT d.city AS city_as_was, c.city AS city_as_is, sum(f.amount)\nFROM fact_order f\nJOIN dim_customer d ON d.customer_sk = f.customer_sk\nJOIN dim_customer c ON c.customer_id = d.customer_id AND c.is_current\nGROUP BY 1, 2 ORDER BY 1;\n-- →  대전 | 대전 | 200\n-- →  부산 | 부산 | 300\n-- →  서울 | 대전 | 100   ← C1의 2월 주문은 당시 서울, 현재 기준으론 대전\n~~~\n\n## 6. 실무 연결·최신 동향\n- dbt의 snapshot은 공식 문서상 \"가변 소스 테이블 위에 SCD 유형 2를 구현\"하며 dbt_valid_from·dbt_valid_to 열과 timestamp·check 변경 감지 전략을 쓴다. 위 SQL이 그 내부 동작이다.\n- PostgreSQL 마트는 팩트를 날짜 범위 파티션 + BRIN으로, 반복 집계는 구체화 뷰(REFRESH ... CONCURRENTLY)로 두고, 대량 분석은 컬럼 저장 엔진(ad-olap)으로 넘긴다.\n- 컬럼 저장 클라우드 DW에서는 넓은 단일 테이블(OBT)도 쓰지만, 적합 차원·SCD 이력 때문에 차원 모델은 여전히 의미 계층의 기본이다. 원천 이력은 Data Vault(허브·링크·위성)로 두고 그 위에 스타 마트를 얹기도 한다(레이크하우스는 ad-lakehouse).\n\n> 기술사 포인트: 인먼 4특성 → 아키텍처 그림 → 인먼/킴벌 비교표 → \"그레인 선언이 먼저\"라는 설계 4단계 → 스키마·팩트 유형 표 → SCD 유형별 표와 유형 2 테이블 변화(만료 행·새 대리키)를 보이고, 당시 기준/현재 기준 집계 요구에 따라 유형 2·6을 고른다는 견해로 마무리한다.",
 "sum": "데이터 웨어하우스는 주제 지향·통합·시계열·비휘발 특성을 갖는 분석용 저장소로, 인먼은 3NF 전사 DW를 먼저, 킴벌은 적합 차원으로 묶이는 스타 스키마 마트를 먼저 만든다. 차원 모델은 그레인 선언 후 팩트와 차원을 정하며, 팩트는 트랜잭션·주기적 스냅샷·누적 스냅샷·팩트리스로 나뉜다. 차원 이력은 SCD 유형(특히 대리키·유효기간을 쓰는 유형 2와 현재 값을 더한 유형 6)으로 관리한다.",
 "essay": {
  "q": "데이터 웨어하우스의 다차원 모델링에 대하여 가. 인먼과 킴벌 접근법을 비교하고 나. 스타 스키마 설계 절차(그레인 선언 포함)와 팩트 테이블 유형을 설명하며 다. 고객 주소가 바뀌는 경우의 SCD 유형 1·2·3·6 처리 방안과 선택 기준을 제시하시오.",
  "intro": "DW는 운영 데이터를 통합·이력화해 의사결정을 지원하며, 다차원 모델의 품질이 분석 정확도와 질의 성능을 좌우한다.",
  "body": [
   "인먼(하향식, 3NF 전사 DW→마트, CIF) vs 킴벌(상향식, 스타 스키마 마트, 적합 차원·버스 매트릭스) 비교표",
   "설계 4단계(업무 프로세스→그레인→차원→팩트), 대리키, 스타·스노플레이크·갤럭시 비교, 측정값 가산성",
   "팩트 유형: 트랜잭션·주기적 스냅샷·누적 스냅샷·팩트리스와 적용 예",
   "SCD 유형 1(덮어쓰기)·2(새 행·유효기간·현재 플래그)·3(이전 값 열)·6(2+현재 값 열) 테이블 변화 추적과 팩트 적재 시점 조회"
  ],
  "concl": "감사·추세 분석이 필요한 속성은 유형 2를 기본으로, 현재 기준 보고 요구가 크면 유형 6을, 오류 정정성 속성은 유형 1을 적용하고 dbt snapshot 등으로 자동화하는 것이 바람직하다.",
  "kw": [
   "주제 지향",
   "비휘발",
   "적합 차원",
   "그레인",
   "대리키",
   "스타 스키마",
   "누적 스냅샷",
   "SCD 유형 2",
   "유효기간"
  ]
 },
 "rel": [
  "ad-olap",
  "ad-etl-pipeline",
  "md-denormalization"
 ]
},
{
 "id": "ad-olap",
 "s": "ad",
 "area": "분석·DW",
 "title": "OLAP과 컬럼 저장 분석 엔진",
 "kw": [
  "OLTP vs OLAP",
  "ROLAP·MOLAP·HOLAP",
  "ROLLUP·CUBE·GROUPING SETS",
  "슬라이스·다이스·피벗",
  "컬럼 저장",
  "RLE·사전·비트 패킹",
  "벡터화 실행",
  "MPP"
 ],
 "cues": [
  [
   "OLTP와 OLAP을 작업 부하·데이터·저장 구조 관점에서 비교하면?",
   "OLTP는 다수 사용자의 짧은 트랜잭션(점 조회·행 단위 INSERT/UPDATE), 현재 데이터, 정규화 모델, 행 저장 + B-트리 인덱스, 지표는 TPS·지연이다. OLAP은 소수 분석가의 대량 스캔·집계 질의, 이력 데이터, 차원 모델(스타 스키마), 컬럼 저장 + 압축 + 병렬 스캔, 지표는 질의 응답 시간·스캔 처리량이다. 그래서 같은 DBMS에서 두 부하를 섞으면 서로 자원을 빼앗는다."
  ],
  [
   "ROLAP·MOLAP·HOLAP의 차이와 장단점은?",
   "ROLAP은 관계형 DB의 스타 스키마에 SQL(GROUP BY ROLLUP 등)을 실행해 큐브를 동적으로 만든다: 대용량·상세 데이터에 강하나 집계가 느릴 수 있다. MOLAP은 다차원 배열에 미리 집계한 큐브를 저장한다: 응답이 빠르지만 차원 폭발(희소성)과 적재 시간·저장량 문제가 있다. HOLAP은 요약 집계는 MOLAP에, 상세는 ROLAP에 두는 절충이다."
  ],
  [
   "큐브 연산 5가지를 SQL로 어떻게 표현하며 ROLLUP과 CUBE의 그룹 집합 수는?",
   "① 롤업: 계층을 올려 집계(일→월, GROUP BY ROLLUP) ② 드릴다운: 반대로 상세화 ③ 슬라이스: 한 차원을 한 값으로 고정(WHERE year=2026) ④ 다이스: 여러 차원의 범위로 부분 큐브 선택 ⑤ 피벗: 축 회전(FILTER 절, crosstab). ROLLUP(a,b,c)는 계층형 n+1=4개, CUBE(a,b,c)는 모든 조합 2ⁿ=8개 그룹 집합을 만들며, GROUPING() 비트로 소계 행과 진짜 NULL을 구분한다."
  ],
  [
   "컬럼 저장이 분석 질의에 유리한 이유 네 가지와 약점은?",
   "① I/O 절감: 질의가 쓰는 열만 읽는다(100열 중 5열이면 약 5%) ② 압축: 같은 타입·낮은 카디널리티·정렬된 값이 모여 RLE·사전·비트 패킹이 잘 듣는다 ③ 지연 구체화: 압축 코드로 먼저 거르고 살아남은 행만 원래 값으로 재구성 ④ 벡터화·SIMD에 맞는 연속 배열. 약점은 행 단위 삽입·갱신과 전체 행 조회 비용이라, 보통 쓰기 버퍼(델타 저장소·파트)에 모았다가 일괄로 컬럼 형식에 병합한다."
  ],
  [
   "RLE·사전 인코딩·비트 패킹은 각각 어떤 데이터에 맞고 왜 압축된 채 연산할 수 있는가?",
   "RLE는 (값, 반복 길이)로 저장해 정렬 키나 낮은 카디널리티 열에 맞다. 사전 인코딩은 고유값을 사전에 두고 작은 정수 코드로 바꿔 문자열 열에 맞다. 비트 패킹은 정수를 필요한 최소 비트 폭(5종이면 3비트)으로 채운다. 사전 코드는 순서·동등 비교를 보존하도록 만들 수 있어 술어를 코드끼리 비교하고, RLE는 런 단위로 SUM·COUNT를 계산해 압축을 풀지 않고 처리한다."
  ],
  [
   "볼케이노 모델·벡터화 실행·질의 컴파일을 비교하면?",
   "볼케이노(반복자) 모델은 연산자가 next()로 튜플을 하나씩 넘겨 튜플마다 가상 함수 호출·분기 비용이 든다. 벡터화 실행은 수천 개 값의 배치(DuckDB 기본 2048튜플)를 한 번에 넘겨 호출 비용을 분산하고 캐시 친화적 루프와 SIMD를 쓴다(MonetDB/X100 계열). 질의 컴파일은 질의를 기계어로 생성해 연산자를 융합하고 값을 레지스터에 유지한다(HyPer 계열). PostgreSQL은 볼케이노 + 표현식 JIT 방식이다."
  ],
  [
   "MPP 분석 엔진의 구조와 데이터 분산이 성능에 주는 영향은?",
   "MPP는 각 노드가 자기 CPU·메모리·데이터 조각을 갖고 같은 질의를 병렬 실행한 뒤 조정 노드가 결과를 합친다(예: Redshift 리더 노드 + 컴퓨트 노드의 슬라이스). 조인 키로 해시 분산되면 같은 키가 같은 노드에 있어 로컬 조인이 되지만, 아니면 재분배(셔플)나 작은 테이블 브로드캐스트가 필요하다. 분산 키가 치우치면 가장 느린 노드가 전체 시간을 결정한다. 최근 클라우드 엔진은 저장(객체 스토리지)과 컴퓨트를 분리해 독립 확장한다."
  ]
 ],
 "notes": "## 1. OLTP vs OLAP\n| 구분 | OLTP | OLAP |\n|---|---|---|\n| 질의 | 다수의 짧은 트랜잭션, 점 조회 | 소수의 대량 스캔·집계 |\n| 모델 | 정규화(3NF) | 차원 모델(ad-dw), 이력 포함 |\n| 저장·접근 | 행 저장, B-트리 | 컬럼 저장, 압축, 존 맵 |\n| 지표 | TPS, p99 지연 | 응답 시간, 스캔 처리량 |\n\n## 2. OLAP 서버 유형\n| 유형 | 저장 | 장점 | 단점 |\n|---|---|---|---|\n| ROLAP | 관계형 스타 스키마 + SQL | 대용량·상세, 기존 DBMS 활용 | 복잡 집계 시 느림 |\n| MOLAP | 다차원 배열에 사전 집계 | 응답 빠름, 복잡 계산 | 차원 폭발·희소성, 적재 지연 |\n| HOLAP | 요약 MOLAP + 상세 ROLAP | 절충 | 복잡 |\n- 컬럼 저장 MPP 엔진이 ROLAP을 대화형 속도로 만들어 MOLAP 수요가 줄었다(사전 집계는 구체화 뷰로).\n\n## 3. 큐브 연산과 SQL\n| 연산 | 의미 | SQL |\n|---|---|---|\n| 롤업 | 계층 위로 집계(일→월→연) | GROUP BY ROLLUP |\n| 드릴다운 | 계층 아래로 상세화 | 그룹 열 추가 |\n| 슬라이스 | 한 차원을 한 값으로 고정 | WHERE year = 2026 |\n| 다이스 | 여러 차원의 범위 선택 | WHERE ... AND ... IN |\n| 피벗 | 축 회전 | FILTER 절, crosstab |\n- ROLLUP은 n+1개, CUBE는 2ⁿ개 그룹 집합. GROUPING SETS는 임의 조합, GROUPING()은 집계된 열을 1비트로 표시.\n\n~~~sql\nCREATE TABLE sales (year int, region text, product text, amount int);\nINSERT INTO sales VALUES\n (2025,'수도권','A',100), (2025,'수도권','B',50), (2025,'영남','A',70),\n (2026,'수도권','A',120), (2026,'영남','B',90), (2026,'영남','A',30);\n\n-- ROLLUP(year, region): (year,region) → (year) → () 계층 소계, n+1 = 3개 그룹 집합\nSELECT year, region, sum(amount), GROUPING(year, region) AS g\nFROM sales GROUP BY ROLLUP (year, region) ORDER BY year, region;\n-- →  2025 | 수도권 | 150 | 0\n-- →  2025 | 영남   |  70 | 0\n-- →  2025 |        | 220 | 1   ← 연도 소계(region이 집계됨: 비트 01)\n-- →  2026 | 수도권 | 120 | 0\n-- →  2026 | 영남   | 120 | 0\n-- →  2026 |        | 240 | 1\n-- →       |        | 460 | 3   ← 총계(비트 11)\n\n-- CUBE(region, product): 2ⁿ = 4개 그룹 집합 → 모든 축 조합의 소계\nSELECT region, product, sum(amount), GROUPING(region, product) AS g\nFROM sales GROUP BY CUBE (region, product) ORDER BY g, region, product;\n-- →  수도권 | A | 220 | 0\n-- →  수도권 | B |  50 | 0\n-- →  영남   | A | 100 | 0\n-- →  영남   | B |  90 | 0\n-- →  수도권 |   | 270 | 1   ← 지역별 소계\n-- →  영남   |   | 190 | 1\n-- →         | A | 320 | 2   ← 제품별 소계\n-- →         | B | 140 | 2\n-- →         |   | 460 | 3   ← 총계\n\n-- 슬라이스(year=2026) + 피벗(product → 열)\nSELECT region,\n       sum(amount) FILTER (WHERE product = 'A') AS \"A\",\n       sum(amount) FILTER (WHERE product = 'B') AS \"B\"\nFROM sales WHERE year = 2026 GROUP BY region ORDER BY region;\n-- →  수도권 | 120 |\n-- →  영남   |  30 | 90\n~~~\n\n## 4. 컬럼 저장과 압축\n- 행 저장(NSM)은 페이지에 행 전체를, 컬럼 저장(DSM)은 블록에 한 열의 값들을 담는다. PostgreSQL 힙은 행 저장이라 한 열만 집계해도 전 페이지를 읽는다.\n\n~~~sql\nCREATE TABLE wide AS\nSELECT g AS id, g % 100 AS amount, repeat('x', 200) AS c1, repeat('y', 200) AS c2, now() AS ts\nFROM generate_series(1, 100000) g;\nCREATE TABLE amount_only AS SELECT amount FROM wide;    -- \"열 하나만 따로 저장\"을 흉내\nVACUUM ANALYZE wide; VACUUM ANALYZE amount_only;\nSELECT relname, relpages FROM pg_class WHERE relname IN ('wide', 'amount_only') ORDER BY 2;\n-- → amount_only |  448\n-- → wide        | 5568   ← 약 12배\nSET max_parallel_workers_per_gather = 0;\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT sum(amount) FROM wide;\n-- → Aggregate → Seq Scan on wide   Buffers: shared hit+read 합계 5568 (전체 페이지)\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT sum(amount) FROM amount_only;\n-- → Aggregate → Seq Scan on amount_only   Buffers: 합계 448\n~~~\n\n| 기법 | 저장 방식 | 맞는 데이터 | 압축된 채 연산 |\n|---|---|---|---|\n| RLE | (값, 길이) | 정렬 키, 낮은 카디널리티 | 런 단위 SUM·COUNT |\n| 사전 | 고유값 사전 + 정수 코드 | 반복 문자열 | 코드끼리 = 비교 |\n| 비트 패킹 | 최소 비트 폭 | 작은 정수·사전 코드 | SIMD로 여러 값 동시 비교 |\n| FOR·델타 | 기준값 대비 차이 | 시각·순번 | 범위 술어 |\n\n~~~python\nimport random, zlib\nrandom.seed(7)\nN = 10_000\nregions = ['서울', '경기', '부산', '대구', '광주']\nrows = sorted((f'2026-05-{random.randint(1, 30):02d}', random.choice(regions),\n               f'P{random.randint(1, 200):03d}', random.randint(1, 9)) for _ in range(N))  # 날짜순 정렬\ncols = list(zip(*rows))                      # 열 단위로 전치\n\ndef rle(col):                                # (값, 길이)\n    out = []\n    for v in col:\n        if out and out[-1][0] == v: out[-1][1] += 1\n        else: out.append([v, 1])\n    return out\n\ndef dict_encode(col):                        # 값 → 정수 코드\n    d = {v: i for i, v in enumerate(sorted(set(col)))}\n    return list(d), [d[v] for v in col]\n\ndef bitpack(codes):                          # 최소 비트 폭으로 채움\n    w = max(codes).bit_length() or 1\n    acc = 0\n    for i, c in enumerate(codes): acc |= c << (i * w)\n    return w, acc.to_bytes((len(codes) * w + 7) // 8, 'little')\n\ndef bitunpack(w, b, n):\n    a = int.from_bytes(b, 'little'); return [(a >> (i * w)) & ((1 << w) - 1) for i in range(n)]\n\nruns = rle(cols[0])                          # ① 정렬된 date 열: 1만 값 → 런 30개\nassert [v for v, k in runs for _ in range(k)] == list(cols[0])\nprint('date 런 수', len(runs))                         # → date 런 수 30\ndic, codes = dict_encode(cols[1])            # ② 사전 + 비트 패킹: region 5종 → 3비트\nw, packed = bitpack(codes)\nassert [dic[c] for c in bitunpack(w, packed, N)] == list(cols[1])\nraw = sum(len(v.encode()) for v in cols[1])\nprint('region', raw, '→', len(packed), 'bytes, 폭', w)   # → region 60000 → 3750 bytes, 폭 3\ntarget = dic.index('부산')                   # ③ 지연 구체화: 정수 코드로 먼저 거른다\nhit = [i for i, c in enumerate(codes) if c == target]\nassert len(hit) == cols[1].count('부산')\n# ④ 같은 zlib라도 열 단위로 모으면 더 잘 압축된다\nrow_bytes = '\\n'.join(','.join(map(str, r)) for r in rows).encode()\ncol_bytes = [('\\n'.join(map(str, c))).encode() for c in cols]\nr = len(zlib.compress(row_bytes, 6)); c = sum(len(zlib.compress(b, 6)) for b in col_bytes)\nprint('원본', len(row_bytes), '행 저장+zlib', r, '열 저장+zlib', c)\n# → 원본 249999 행 저장+zlib 31521 열 저장+zlib 17346  (약 7.9배 vs 14.4배)\nassert c < r\n~~~\n\n## 5. 실행 모델: 볼케이노 → 벡터화 → 컴파일\n| 모델 | 단위 | 장점 | 대표 |\n|---|---|---|---|\n| 볼케이노(반복자) | 튜플 1개씩 next() | 단순, 파이프라인 | PostgreSQL(표현식 JIT 보조) |\n| 벡터화 | 값 배치(DuckDB 2048) | 호출 비용 분산, 캐시·SIMD | MonetDB/X100, DuckDB, ClickHouse |\n| 질의 컴파일 | 질의 전체를 기계어로 | 연산자 융합, 레지스터 유지 | HyPer 계열 |\n- 지연 구체화: 필터 열로 선택 벡터(위치 목록)를 먼저 만들고 살아남은 행의 다른 열만 나중에 읽는다.\n\n## 6. MPP와 대표 엔진(공식 문서로 확인한 범위)\n| 엔진 | 구조 | 저장 단위·압축 |\n|---|---|---|\n| ClickHouse | MergeTree: 삽입마다 파트 생성 → 백그라운드 병합, 벡터화 실행 | 희소 기본 인덱스(그래뉼 기본 8192행), 열별 코덱(LZ4·ZSTD·Delta·Gorilla 등) |\n| DuckDB | 임베디드 분석 DB, 벡터화 실행(기본 2048튜플) | 약 12만 행 로우 그룹, 열 세그먼트마다 경량 압축 자동 선택(RLE·비트 패킹·사전·FSST 등) |\n| Snowflake | 저장·컴퓨트·클라우드 서비스 3계층(shared-disk + shared-nothing 하이브리드), 가상 웨어하우스 = 독립 MPP 클러스터 | 마이크로 파티션(비압축 50~500MB, 열 단위), 값 범위 메타데이터로 프루닝 |\n| BigQuery | 저장·컴퓨트 분리, 슬롯(가상 컴퓨트 단위)이 쿼리 스테이지 실행, 분산 셔플 | 컬럼 형식 Capacitor, Colossus 분산 파일 시스템 |\n| Redshift | 리더 노드(계획·최종 집계) + 컴퓨트 노드(슬라이스 병렬), RMS로 저장 독립 확장 | 1MB 블록 컬럼 저장, ENCODE AUTO 기본(AZ64·BYTEDICT·ZSTD 등) |\n- 분산 설계의 핵심은 조인 키 공동 배치와 치우침(skew) 회피다. 안 맞으면 셔플·브로드캐스트가 생기고 가장 느린 노드가 질의 시간을 정한다.\n\n## 7. 실무 연결·HTAP\n- PostgreSQL 코어는 행 저장뿐이라 대용량 집계는 파티션 프루닝·BRIN·병렬 스캔·구체화 뷰로 버티거나 CDC로 컬럼 저장 엔진에 복제한다. 한 시스템에서 둘을 처리하는 HTAP은 ad-htap-trends.\n- 쿠버네티스 로그·메트릭을 컬럼 저장에 넣는 이유도 같다: 시각 정렬 + 낮은 카디널리티 레이블이 RLE·사전으로 크게 줄고 질의는 몇 열만 스캔한다.\n\n> 기술사 포인트: OLTP/OLAP 비교표로 시작해 ROLAP·MOLAP·HOLAP, 큐브 연산을 ROLLUP(n+1)·CUBE(2ⁿ) SQL과 GROUPING 비트로 보이고, 컬럼 저장의 4가지 이점(I/O·압축·지연 구체화·벡터화)을 압축 기법 표와 함께 쓴 뒤, MPP의 분산 키·셔플 트레이드오프와 저장·컴퓨트 분리 추세로 견해를 맺는다.",
 "sum": "OLAP은 대량 스캔·집계 위주의 분석 부하로, ROLAP·MOLAP·HOLAP 방식과 롤업·드릴다운·슬라이스·다이스·피벗 연산(SQL ROLLUP·CUBE·GROUPING SETS)으로 다룬다. 컬럼 저장은 필요한 열만 읽고 RLE·사전·비트 패킹으로 압축한 채 벡터화·지연 구체화로 처리해 분석에 유리하며, MPP 엔진은 분산 키와 셔플, 저장·컴퓨트 분리 구조로 확장한다.",
 "essay": {
  "q": "분석용 데이터베이스에 대하여 가. OLTP와 OLAP을 비교하고 OLAP 큐브 연산을 SQL로 표현하는 방법을 설명하며 나. 컬럼 저장 구조의 압축 기법과 실행 기법(지연 구체화·벡터화)을 기술하고 다. MPP 분석 엔진의 구조와 분산 설계 시 고려사항을 제시하시오.",
  "intro": "분석 부하는 소수 질의가 대량 데이터를 스캔·집계하므로 행 저장 OLTP와 다른 저장·실행 구조가 필요하다.",
  "body": [
   "OLTP vs OLAP 비교표, ROLAP·MOLAP·HOLAP, 롤업·드릴다운·슬라이스·다이스·피벗과 ROLLUP(n+1)·CUBE(2ⁿ)·GROUPING SETS·GROUPING()",
   "컬럼 저장의 I/O 절감, RLE·사전·비트 패킹·FOR 압축과 압축된 채 연산, 쓰기 버퍼 후 병합",
   "볼케이노 vs 벡터화 vs 질의 컴파일, SIMD, 지연 구체화(선택 벡터)",
   "MPP(shared-nothing)와 저장·컴퓨트 분리, 해시 분산·공동 배치·브로드캐스트·셔플, 데이터 치우침"
  ],
  "concl": "운영 DB는 행 저장 OLTP로 두고 CDC로 컬럼 저장 엔진에 분석 사본을 두되, 정렬 키·분산 키를 질의 패턴에 맞게 설계하는 것이 비용 대비 효과가 가장 크다.",
  "kw": [
   "OLAP",
   "ROLLUP",
   "CUBE",
   "슬라이스",
   "컬럼 저장",
   "RLE",
   "사전 인코딩",
   "벡터화",
   "MPP"
  ]
 },
 "rel": [
  "ad-dw",
  "ad-htap-trends",
  "tx-file-org"
 ]
},
{
 "id": "ad-data-mining",
 "s": "ad",
 "area": "분석·DW",
 "title": "데이터 마이닝: 연관 규칙·분류·군집",
 "kw": [
  "KDD·CRISP-DM",
  "지지도·신뢰도·향상도",
  "Apriori",
  "FP-Growth",
  "정보 이득",
  "k-평균",
  "DBSCAN",
  "정밀도·재현율"
 ],
 "cues": [
  [
   "KDD 과정과 CRISP-DM 6단계를 비교하면?",
   "KDD(Fayyad 등)는 선택 → 전처리 → 변환 → 데이터 마이닝 → 해석·평가로 데이터에서 지식을 얻는 전 과정이고, 데이터 마이닝은 그중 패턴 추출 단계다. CRISP-DM은 산업 표준 방법론으로 ① 업무 이해 ② 데이터 이해 ③ 데이터 준비 ④ 모델링 ⑤ 평가 ⑥ 전개의 6단계가 반복 순환하며, 업무 목표에서 시작해 배포·운영까지 포함한다는 점이 다르다. 실무에서는 데이터 준비가 가장 많은 시간을 차지한다."
  ],
  [
   "연관 규칙 X → Y의 지지도·신뢰도·향상도 정의와 향상도가 필요한 이유는?",
   "지지도 = P(X∪Y), 즉 X와 Y를 모두 포함한 거래 비율. 신뢰도 = P(Y|X) = σ(X∪Y)/σ(X). 향상도 = 신뢰도/P(Y) = P(X∪Y)/(P(X)P(Y)). Y 자체가 흔하면 신뢰도가 높아도 의미가 없으므로 향상도로 독립 대비 효과를 본다: 1보다 크면 양의 상관, 1이면 독립, 1보다 작으면 음의 상관. 예: 빵 → 우유는 신뢰도 0.75지만 우유 비율이 0.8이라 향상도 0.94로 오히려 음의 상관이다."
  ],
  [
   "Apriori 알고리즘의 원리와 한계는?",
   "하향 폐쇄성(anti-monotone): 빈발 항목 집합의 모든 부분집합은 빈발이므로, 비빈발 집합을 포함하는 상위 집합은 계수하지 않는다. 단계 k마다 ① 빈발 (k−1)-집합을 조인해 후보 생성 ② 부분집합 중 비빈발이 있으면 가지치기 ③ DB를 스캔해 지지도 계수 ④ 최소 지지도 이상만 남긴다. 한계는 단계마다 DB 전체 재스캔과 빈발 1-항목이 많을 때 2-후보가 n(n−1)/2개로 폭발한다는 점이다."
  ],
  [
   "FP-Growth는 Apriori의 어떤 문제를 어떻게 해결하는가?",
   "DB를 2회만 스캔한다: 1회차에 항목 빈도를 세고, 2회차에 각 거래를 빈도 내림차순으로 정렬해 접두사를 공유하는 FP-트리(헤더 테이블·노드 링크)에 압축 저장한다. 이후 항목별 조건부 패턴 기반 → 조건부 FP-트리를 재귀적으로 만들어 후보 생성 없이 빈발 집합을 뽑는다(분할 정복). 트리가 메모리에 들어가야 한다는 제약이 있어 대규모에선 분산 판(예: 병렬 FP-Growth)을 쓴다."
  ],
  [
   "의사결정나무의 분할 기준(정보 이득·이득비·지니)과 과적합 대책은?",
   "엔트로피 H = −Σ pᵢ log₂ pᵢ. ID3는 정보 이득(부모 H − 자식 H의 가중 평균)이 최대인 속성으로 분할하지만 값 종류가 많은 속성을 편애한다. C4.5는 분할 정보로 나눈 이득비로 이를 보정하고, CART는 지니 불순도 1 − Σ pᵢ²로 이진 분할한다. 과적합은 최대 깊이·최소 표본 수 같은 사전 가지치기와 검증 오류 기반 사후 가지치기로 막는다. 테니스 예제에서 outlook의 이득 0.247이 최대라 루트가 된다."
  ],
  [
   "k-평균과 DBSCAN을 비교하면?",
   "k-평균은 k를 미리 정하고 할당·중심 재계산을 반복해 군집 내 제곱 거리 합(SSE)을 줄인다: 빠르지만(반복당 O(nk)) 구형·비슷한 크기 군집을 가정하고 초기값·이상치에 민감하다(k-means++, 엘보·실루엣으로 보완). DBSCAN은 반경 eps와 minPts로 핵심점·경계점·잡음을 정의해 밀도 연결된 점을 묶는다: k가 필요 없고 임의 모양 군집과 잡음(이상치) 분리가 가능하지만 밀도가 다른 군집과 고차원에서 eps 선택이 어렵다."
  ],
  [
   "분류 모델 평가 지표와 불균형 데이터(이상 탐지)에서 주의할 점은?",
   "혼동 행렬(TP·FP·FN·TN)에서 정확도 = (TP+TN)/전체, 정밀도 = TP/(TP+FP), 재현율 = TP/(TP+FN), F1은 둘의 조화 평균이며, ROC-AUC는 임계값 전 구간의 TPR-FPR 곡선 아래 면적이다. 사기·장애 탐지처럼 양성이 1%면 모두 음성이라 해도 정확도 99%이므로 재현율·정밀도·PR-AUC를 보고, 시간 순서 데이터는 무작위가 아닌 시간 분할로 검증해 미래 정보 누수를 막는다."
  ]
 ],
 "notes": "## 1. 데이터 마이닝과 과정 모델\n- 대용량 데이터에서 유효하고 유용한 **패턴**(연관·분류·군집·순차·이상)을 찾는 일. DB 관점의 핵심은 \"몇 번의 스캔으로, 데이터 가까이서\"다.\n\n| 구분 | KDD(Fayyad 등) | CRISP-DM |\n|---|---|---|\n| 단계 | 선택 → 전처리 → 변환 → 마이닝 → 해석·평가 | 업무 이해 → 데이터 이해 → 준비 → 모델링 → 평가 → 전개 |\n| 관점 | 지식 발견 절차(마이닝은 한 단계) | 산업 방법론(반복 순환, 배포까지) |\n\n## 2. 연관 규칙: 지지도·신뢰도·향상도\n| 척도 | 식 | 의미 |\n|---|---|---|\n| 지지도 | P(X∪Y) | 규칙이 얼마나 자주 나오나(빈발성) |\n| 신뢰도 | σ(X∪Y) / σ(X) | X를 산 사람 중 Y도 산 비율 |\n| 향상도 | P(X∪Y) / (P(X)·P(Y)) | 독립 대비 효과(1 기준) |\n- ① 최소 지지도 이상 빈발 집합 찾기(비용 대부분) ② 최소 신뢰도 이상 규칙 생성.\n- SQL 자기 조인으로 2-항목 집합을 계수하면 DB 안에서 바로 계산된다.\n\n~~~sql\nCREATE TABLE basket (tid int, item text, PRIMARY KEY (tid, item));\nINSERT INTO basket VALUES\n (1,'빵'),(1,'우유'),\n (2,'빵'),(2,'기저귀'),(2,'맥주'),(2,'계란'),\n (3,'우유'),(3,'기저귀'),(3,'맥주'),(3,'콜라'),\n (4,'빵'),(4,'우유'),(4,'기저귀'),(4,'맥주'),\n (5,'빵'),(5,'우유'),(5,'기저귀'),(5,'콜라');\n\nWITH n AS (SELECT count(DISTINCT tid)::numeric AS n FROM basket),\nitem AS (SELECT item, count(*) AS cnt FROM basket GROUP BY item),\npair AS (                                  -- 2-항목 집합의 출현 거래 수(자기 조인)\n  SELECT a.item AS x, b.item AS y, count(*) AS cnt\n  FROM basket a JOIN basket b ON a.tid = b.tid AND a.item <> b.item\n  GROUP BY a.item, b.item)\nSELECT p.x || ' → ' || p.y AS rule,\n       round(p.cnt / n.n, 2)                          AS support,\n       round(p.cnt::numeric / ix.cnt, 2)              AS confidence,\n       round((p.cnt / n.n) / ((ix.cnt / n.n) * (iy.cnt / n.n)), 2) AS lift\nFROM pair p CROSS JOIN n\nJOIN item ix ON ix.item = p.x JOIN item iy ON iy.item = p.y\nWHERE p.cnt / n.n >= 0.6                   -- 최소 지지도 60%\nORDER BY lift DESC, confidence DESC, rule;\n-- → 맥주 → 기저귀 | 0.60 | 1.00 | 1.25\n-- → 기저귀 → 맥주 | 0.60 | 0.75 | 1.25\n-- → 기저귀 → 빵 | 0.60 | 0.75 | 0.94  … 빵 → 우유 등 6행 모두 0.75 / 0.94 (총 8행)\n--   신뢰도가 같아도 향상도 < 1이면 음의 상관\n~~~\n\n## 3. 빈발 패턴 알고리즘: Apriori·FP-Growth·순차 패턴\n| 구분 | Apriori | FP-Growth |\n|---|---|---|\n| 원리 | 하향 폐쇄성 가지치기 | FP-트리 + 조건부 트리 재귀 |\n| DB 스캔 | 최대 항목 집합 길이만큼 | 2회 |\n| 후보 생성 | 있음(폭발 위험) | 없음 |\n| 메모리 | 후보 집합 | FP-트리 적재 |\n- 순차 패턴(A 구매 후 B): GSP(Apriori식), PrefixSpan(투영 DB, 패턴 성장).\n\n~~~python\nfrom itertools import combinations\nimport random\n\ndef apriori(tx, minsup):\n    tx = [frozenset(t) for t in tx]\n    Lk = [frozenset([i]) for i in sorted({i for t in tx for i in t})]\n    freq, k, stat = {}, 1, []\n    while Lk:\n        cnt = {c: sum(c <= t for t in tx) for c in Lk}       # DB 1회 스캔으로 후보 계수\n        Lk = [c for c, n in cnt.items() if n >= minsup]\n        stat.append((k, len(cnt), len(Lk)))\n        freq.update({c: cnt[c] for c in Lk})\n        L = set(Lk)                                           # 조인 후 가지치기(하향 폐쇄성)\n        Lk = list({a | b for a, b in combinations(Lk, 2) if len(a | b) == k + 1\n                   and all(frozenset(s) in L for s in combinations(a | b, k))})\n        k += 1\n    return freq, stat\n\ndef brute(tx, minsup):                                        # 검증용: 모든 부분집합 계수\n    items = sorted({i for t in tx for i in t})\n    sets = (frozenset(c) for r in range(1, len(items) + 1) for c in combinations(items, r))\n    return {s: n for s in sets if (n := sum(s <= t for t in tx)) >= minsup}\n\nT = [{'빵', '우유'}, {'빵', '기저귀', '맥주', '계란'}, {'우유', '기저귀', '맥주', '콜라'},\n     {'빵', '우유', '기저귀', '맥주'}, {'빵', '우유', '기저귀', '콜라'}]\nfreq, stat = apriori(T, 3)\nassert freq == brute(T, 3)\nprint(stat)          # → [(1, 6, 4), (2, 6, 4), (3, 1, 0)]  (k, 후보 수, 빈발 수)\ns, x = frozenset({'기저귀', '맥주'}), frozenset({'맥주'})     # 규칙 맥주 → 기저귀\nconf = freq[s] / freq[x]; lift = conf / (freq[s - x] / len(T))\nprint(conf, lift)    # → 1.0 1.25\n\nrandom.seed(3)       # 큰 데이터: 3-후보 C(12,3)=220개 중 74개만 계수\nbig = [set(random.sample(range(12), random.randint(2, 6))) for _ in range(300)]\nf2, st2 = apriori(big, 30)\nassert f2 == brute([frozenset(t) for t in big], 30)\nprint(st2)           # → [(1, 12, 12), (2, 66, 46), (3, 74, 0)]\n~~~\n- 추적: k=3 후보는 {빵·우유·기저귀} 1개뿐. {맥주·빵·기저귀}는 {맥주·빵}(지지 2)이 비빈발이라 계수 전에 제거된다.\n\n## 4. 분류·군집·이상 탐지\n| 과업 | 대표 기법 | 핵심 기준 | 주의 |\n|---|---|---|---|\n| 분류(지도) | 의사결정나무(ID3·C4.5·CART), 나이브 베이즈, 앙상블 | 정보 이득·이득비·지니 | 과적합 → 가지치기 |\n| 군집(비지도) | k-평균, 계층적, DBSCAN | SSE, 밀도 | k·eps 선택, 정규화 |\n| 이상 탐지 | z-점수, LOF, 고립 숲, DBSCAN 잡음 | 거리·밀도 | 레이블 부족 |\n\n~~~python\nfrom collections import Counter\nfrom math import log2, dist\n# ① ID3: 정보 이득 = 부모 엔트로피 − 자식 엔트로피 가중 평균\nrows = '''sunny hot high weak no,sunny hot high strong no,overcast hot high weak yes,rain mild high weak yes,\nrain cool normal weak yes,rain cool normal strong no,overcast cool normal strong yes,sunny mild high weak no,\nsunny cool normal weak yes,rain mild normal weak yes,sunny mild normal strong yes,overcast mild high strong yes,\novercast hot normal weak yes,rain mild high strong no'''\nD = [r.split() for r in rows.replace('\\n', '').split(',')]\n\ndef H(rs):\n    return -sum(k / len(rs) * log2(k / len(rs)) for k in Counter(r[-1] for r in rs).values())\n\ndef gain(rs, j):\n    return H(rs) - sum(n / len(rs) * H([r for r in rs if r[j] == v]) for v, n in Counter(r[j] for r in rs).items())\n\ng = {c: round(gain(D, j), 3) for j, c in enumerate(['outlook', 'temp', 'humidity', 'wind'])}\nprint(round(H(D), 3), g)  # → 0.94 {'outlook': 0.247, 'temp': 0.029, 'humidity': 0.152, 'wind': 0.048}\nassert max(g, key=g.get) == 'outlook'                     # 루트 분할 속성\n\n# ② k-평균(로이드): 최근접 중심 할당 ↔ 중심 재계산, 수렴 시 종료\nP = [(1, 1), (1.5, 2), (2, 1), (8, 8), (9, 8.5), (8.5, 9), (5, 15)]\nC = [P[0], P[3]]                                           # 초기 중심 고정\nwhile True:\n    lab = [min((0, 1), key=lambda k: dist(p, C[k])) for p in P]\n    newC = [tuple(sum(v) / len(v) for v in zip(*[p for p, l in zip(P, lab) if l == k])) for k in (0, 1)]\n    if newC == C: break\n    C = newC\nprint(lab)                # → [0, 0, 0, 1, 1, 1, 1]  이상치 (5,15)가 군집 1 중심을 왜곡\n\n# ③ DBSCAN: eps 안 이웃 ≥ minPts면 핵심점, 밀도 연결되면 같은 군집, 아니면 잡음(−1)\ndef dbscan(P, eps, minpts):\n    nb = lambda i: [j for j in range(len(P)) if dist(P[i], P[j]) <= eps]\n    lab, cid = [None] * len(P), 0\n    for i in range(len(P)):\n        if lab[i] is not None: continue\n        if len(nb(i)) < minpts: lab[i] = -1; continue\n        lab[i], seeds = cid, nb(i)\n        while seeds:\n            j = seeds.pop()\n            if lab[j] in (None, -1):\n                expand = lab[j] is None and len(nb(j)) >= minpts\n                lab[j] = cid\n                if expand: seeds += nb(j)\n        cid += 1\n    return lab\nassert dbscan(P, 1.5, 3) == [0, 0, 0, 1, 1, 1, -1]        # 이상치만 잡음으로 분리\n~~~\n\n## 5. 평가 지표\n| 지표 | 식 | 쓰임 |\n|---|---|---|\n| 정밀도 | TP/(TP+FP) | 오탐 비용 큼(스팸) |\n| 재현율 | TP/(TP+FN) | 미탐 비용 큼(사기·장애) |\n| F1 | 2PR/(P+R) | 불균형 단일 지표 |\n| ROC-AUC·PR-AUC | 임계값 전 구간 면적 | 불균형은 PR-AUC |\n\n## 6. DB 안에서 하는 분석·실무 연결\n- 데이터를 옮기지 않고 SQL로 집계·특징을 만드는 것이 대용량에서 가장 싸다. 클라우드 DW는 SQL로 모델까지 만든다(예: BigQuery ML CREATE MODEL ... model_type='kmeans').\n- SRE 이상 탐지(지연·오류율 급변)는 계절성 때문에 예측 기반이 낫고, 경보 피로를 줄이려면 정밀도를 본다. 고객 데이터는 가명 처리(ad-db-security).\n\n> 기술사 포인트: CRISP-DM 6단계로 틀을 잡고, 연관 규칙은 세 척도의 식과 \"신뢰도는 높은데 향상도 < 1\" 반례를 계산으로 보인 뒤 Apriori 단계별 후보·가지치기 추적과 FP-Growth 비교표를, 분류는 정보 이득 계산, 군집은 k-평균 vs DBSCAN, 평가는 불균형에서 정확도의 함정을 짚으면 변별력이 생긴다.",
 "sum": "데이터 마이닝은 KDD·CRISP-DM 과정 안에서 연관·분류·군집·순차·이상 패턴을 찾는 단계로, 연관 규칙은 지지도·신뢰도와 독립 대비 효과인 향상도로 평가한다. Apriori는 하향 폐쇄성으로 후보를 가지치기하지만 반복 스캔이 필요하고, FP-Growth는 FP-트리로 2회 스캔·후보 생성 없이 처리한다. 분류는 정보 이득·지니로 의사결정나무를, 군집은 k-평균·DBSCAN을 쓰며 불균형 데이터는 정밀도·재현율로 평가한다.",
 "essay": {
  "q": "데이터 마이닝에 대하여 가. CRISP-DM 절차를 설명하고 나. 연관 규칙의 평가 척도(지지도·신뢰도·향상도)와 Apriori·FP-Growth 알고리즘을 예를 들어 비교하며 다. 분류·군집 기법(의사결정나무, k-평균, DBSCAN)과 모델 평가 지표를 기술하시오.",
  "intro": "데이터 마이닝은 DW에 축적된 대량 데이터에서 의사결정에 쓸 수 있는 패턴을 찾는 과정으로, 알고리즘 선택만큼 절차와 평가 척도가 중요하다.",
  "body": [
   "CRISP-DM 6단계(업무 이해·데이터 이해·준비·모델링·평가·전개)와 KDD 과정 비교",
   "지지도·신뢰도·향상도 식과 계산 예(향상도 < 1 반례), SQL 자기 조인으로 DB 내 계산",
   "Apriori(하향 폐쇄성·조인·가지치기·반복 스캔) vs FP-Growth(FP-트리·조건부 패턴 기반·2회 스캔) 단계 추적",
   "의사결정나무(엔트로피·정보 이득·이득비·지니·가지치기), k-평균 vs DBSCAN, 정밀도·재현율·F1·ROC-AUC와 불균형 데이터"
  ],
  "concl": "패턴의 통계적 유의성(향상도)과 업무 가치를 함께 평가하고, 데이터 가까이에서 SQL로 전처리·계수하며 개인정보 보호 원칙을 지키는 것이 실무적으로 바람직하다.",
  "kw": [
   "CRISP-DM",
   "지지도",
   "신뢰도",
   "향상도",
   "Apriori",
   "FP-트리",
   "정보 이득",
   "DBSCAN",
   "재현율"
  ]
 },
 "rel": [
  "ad-dw",
  "ad-olap",
  "ad-ai-db"
 ]
}
);
