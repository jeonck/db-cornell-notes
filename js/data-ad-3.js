/* 데이터베이스 코넬 노트 데이터 (ad3) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "ad-nosql",
 "s": "ad",
 "area": "NoSQL·NewSQL",
 "title": "NoSQL 데이터 모델과 선택 기준",
 "kw": [
  "키-값",
  "문서",
  "와이드 컬럼",
  "그래프",
  "스키마 온 리드",
  "집합 지향 모델",
  "임베딩 vs 참조",
  "폴리글랏 퍼시스턴스"
 ],
 "cues": [
  [
   "NoSQL이 등장한 배경과 공통 특징은?",
   "① 웹 규모 트래픽·데이터를 수직 확장(scale-up)이 아닌 수평 확장(scale-out)으로 처리할 필요 ② 자주 바뀌는 스키마와 반정형 데이터 ③ 객체-관계 임피던스 불일치 ④ 장애 시에도 쓰기를 받는 가용성 요구. 공통 특징은 유연한 스키마, 키 기반 분산(샤딩·복제 내장), 단일 키·단일 집합 단위 원자성, 조인·다중 행 트랜잭션의 제한(최근 제품은 완화)이다."
  ],
  [
   "NoSQL 4유형(키-값·문서·와이드 컬럼·그래프)을 모델·질의·대표 제품으로 비교하면?",
   "키-값: 키→불투명 값, GET/PUT, Redis·Valkey·DynamoDB. 문서: 키→중첩 JSON/BSON 문서, 필드 조건·보조 인덱스·집계, MongoDB. 와이드 컬럼: 행(파티션) 키→정렬된 컬럼들, 파티션 키+클러스터링 범위 질의, Cassandra·HBase·Bigtable. 그래프: 노드·관계·속성, 패턴·경로 질의(Cypher·GQL·SPARQL), Neo4j·Neptune. 앞의 셋은 집합 지향, 그래프는 관계 지향이다."
  ],
  [
   "스키마 온 리드와 스키마 온 라이트의 차이와 트레이드오프는?",
   "스키마 온 라이트는 쓰는 시점에 DBMS가 구조·타입·제약을 검증해(관계형) 데이터 품질과 옵티마이저 통계가 좋지만 스키마 변경 비용이 크다. 스키마 온 리드는 아무 구조나 저장하고 읽는 애플리케이션이 해석하므로 변경이 빠르지만, 필드 누락·타입 혼재를 모든 읽기 코드가 방어해야 한다(암묵적 스키마). 실무는 문서 DB에도 JSON 스키마 검증을 걸어 중간 지점을 택한다."
  ],
  [
   "집합 지향(aggregate-oriented) 모델이란? 왜 분산에 유리한가?",
   "함께 읽고 함께 바뀌는 데이터 덩어리(예: 주문+품목+배송지)를 하나의 단위(문서·행 키·파티션)로 저장하는 모델(DDD의 애그리거트 개념). 집합이 원자적 갱신과 분산(샤딩)의 단위가 되므로 한 요청이 한 노드에서 끝나 분산 트랜잭션·분산 조인이 필요 없다. 대가는 집합 경계를 가로지르는 질의(예: 상품별 매출)가 비싸지는 것이다."
  ],
  [
   "문서 모델에서 임베딩과 참조는 언제 각각 선택하는가?",
   "임베딩: 항상 함께 읽힘, 1:1 또는 1:소수, 부모가 소유(생명주기 동일), 크기 상한 이내(MongoDB 문서 16MiB, DynamoDB 아이템 400KB). 참조: 1:다수로 무한히 늘어남, 자식이 독립적으로 자주 갱신됨, 다대다, 여러 집합이 공유하는 마스터 데이터. 임베딩한 복제 필드는 원본 변경 시 N개 문서를 고쳐야 하는 쓰기 증폭이 생긴다."
  ],
  [
   "RDBMS와 NoSQL의 선택 기준과 폴리글랏 퍼시스턴스는?",
   "선택 기준: ① 접근 패턴이 고정·단순한가(NoSQL) 애드혹 질의·조인이 많은가(RDBMS) ② 다중 엔터티 트랜잭션·강한 일관성 필요성 ③ 쓰기 규모와 수평 확장 필요 ④ 스키마 변화 속도 ⑤ 운영 역량·관리형 서비스. 폴리글랏 퍼시스턴스는 서비스(또는 데이터)별로 맞는 저장소를 골라 쓰는 것(주문은 PostgreSQL, 세션은 Redis, 추천은 그래프 DB)이며, 데이터 동기화(CDC)·운영 복잡도가 비용이다."
  ]
 ],
 "notes": "## 1. 등장 배경과 정의\n- NoSQL(Not only SQL): 관계형 모델·SQL·ACID를 필수로 하지 않고, 접근 패턴에 맞춘 데이터 모델과 **수평 확장(샤딩·복제 내장)** 을 우선하는 DBMS들의 통칭.\n- 배경: ① 웹 규모 쓰기량 ② 잦은 스키마 변화·반정형 데이터 ③ 객체-관계 임피던스 불일치 ④ 장애 중에도 쓰기를 받는 가용성(CAP·PACELC는 ad-cap-pacelc).\n- 맞바꾼 것: 조인·다중 행 트랜잭션·애드혹 질의의 자유를 내주고, 키 단위 접근의 예측 가능한 지연과 선형 확장을 얻었다.\n\n## 2. 4유형 비교\n| 유형 | 데이터 모델 | 질의 방식 | 기본 일관성 | 대표 제품 | 잘 맞는 곳 |\n|---|---|---|---|---|---|\n| 키-값 | 키 → 불투명 값 | GET/PUT, 키 범위 | 제품별(단일 키 원자) | Redis, Valkey, DynamoDB | 세션·캐시·카운터 |\n| 문서 | 키 → 중첩 JSON/BSON | 필드 조건·보조 인덱스·집계 | 문서 단위 원자, 다중 문서 트랜잭션 지원 | MongoDB | 카탈로그·프로필 |\n| 와이드 컬럼 | 파티션 키 → 정렬된 희소 컬럼 | 파티션 키 + 클러스터링 범위 | 조정 가능(Cassandra), 행 단위 강함(HBase) | Cassandra, HBase, Bigtable | 시계열·로그 대량 쓰기 |\n| 그래프 | 노드·관계·속성 | 패턴·경로(Cypher·GQL·SPARQL) | 제품별 | Neo4j, Neptune | 추천·사기 탐지 |\n\n## 3. 스키마 온 리드 vs 스키마 온 라이트\n- 문서 모델을 PostgreSQL jsonb로 흉내 내면 차이가 바로 보인다(접속 정보는 환경 변수 PGHOST 등).\n\n~~~sql\nCREATE TABLE users_doc (id int PRIMARY KEY, doc jsonb NOT NULL);\nINSERT INTO users_doc VALUES\n  (1, '{\"name\": \"kim\", \"email\": \"k@x.io\"}'),\n  (2, '{\"name\": \"lee\", \"phone\": \"010-1\"}'),                 -- 필드 구성이 달라도 저장\n  (3, '{\"name\": \"park\", \"email\": [\"p@x.io\", \"p2@x.io\"]}'); -- 같은 필드에 다른 타입\nSELECT id, doc->>'email' AS email, jsonb_typeof(doc->'email') AS t FROM users_doc ORDER BY id;\n-- → (1, k@x.io, string) (2, NULL, NULL) (3, [\"p@x.io\", \"p2@x.io\"], array): 해석 책임이 읽는 코드로\nALTER TABLE users_doc ADD CONSTRAINT email_is_text\n  CHECK (jsonb_typeof(doc->'email') = 'string') NOT VALID;  -- 새 쓰기부터 검사(스키마 온 라이트로 전환)\nINSERT INTO users_doc VALUES (4, '{\"name\": \"choi\", \"email\": 42}');  -- ERROR: violates check constraint\nINSERT INTO users_doc VALUES (5, '{\"name\": \"jung\"}');  -- 통과: CHECK는 NULL(필드 없음)을 막지 않음\nALTER TABLE users_doc VALIDATE CONSTRAINT email_is_text;  -- ERROR: 기존 행 3이 위반\n~~~\n\n| 구분 | 스키마 온 라이트 | 스키마 온 리드 |\n|---|---|---|\n| 검증 시점 | 쓰기(DBMS) | 읽기(애플리케이션) |\n| 변경 비용 | DDL·마이그레이션 | 낮음(코드가 버전 분기) |\n| 위험 | 배포 지연 | 암묵적 스키마, 필드 누락·타입 혼재 |\n\n## 4. 쿼리 중심 모델링: 집합·임베딩·참조\n- 관계형은 \"데이터가 무엇인가\"로 정규화하고 질의는 나중에, NoSQL은 \"어떻게 읽는가\"(접근 패턴 목록)부터 정하고 그 답 모양대로 저장한다.\n- **집합(aggregate)**: 함께 읽고 함께 바뀌는 단위. 문서 하나·파티션 하나가 원자성과 분산의 단위다.\n\n~~~sql\nCREATE TABLE product (id int PRIMARY KEY, name text);\nCREATE TABLE orders (id int PRIMARY KEY, customer text);\nCREATE TABLE order_item (order_id int REFERENCES orders, product_id int REFERENCES product,\n                         qty int, PRIMARY KEY (order_id, product_id));\nINSERT INTO product VALUES (1, '키보드'), (2, '마우스');\nINSERT INTO orders SELECT g, 'c' || g FROM generate_series(1, 100) g;\nINSERT INTO order_item SELECT g, 1, 1 FROM generate_series(1, 100) g;\nINSERT INTO order_item SELECT g, 2, 2 FROM generate_series(1, 100, 2) g;\n-- 주문 집합을 문서 하나로 임베딩(상품명까지 복제)\nCREATE TABLE order_doc AS\nSELECT o.id, jsonb_build_object('customer', o.customer,\n         'items', jsonb_agg(jsonb_build_object('pid', p.id, 'name', p.name, 'qty', i.qty) ORDER BY p.id)) AS doc\nFROM orders o JOIN order_item i ON i.order_id = o.id JOIN product p ON p.id = i.product_id\nGROUP BY o.id;\nALTER TABLE order_doc ADD PRIMARY KEY (id);\nSELECT doc FROM order_doc WHERE id = 1;   -- 조인 없이 키 하나로 화면 전체\n-- → {\"items\": [{\"pid\": 1, \"qty\": 1, \"name\": \"키보드\"}, {\"pid\": 2, \"qty\": 2, \"name\": \"마우스\"}], \"customer\": \"c1\"}\nUPDATE product SET name = '무선 키보드' WHERE id = 1;   -- → UPDATE 1 (정규화: 한 곳)\nUPDATE order_doc d\nSET doc = jsonb_set(doc, '{items}',\n      (SELECT jsonb_agg(CASE WHEN e->>'pid' = '1' THEN jsonb_set(e, '{name}', '\"무선 키보드\"') ELSE e END)\n       FROM jsonb_array_elements(d.doc->'items') e))\nWHERE doc->'items' @> '[{\"pid\": 1}]';                -- → UPDATE 100 (임베딩: 쓰기 증폭)\n~~~\n\n| 기준 | 임베딩 | 참조 |\n|---|---|---|\n| 읽기 | 함께 읽힘 → 1회 조회 | 따로 읽힘 → 조회 2회 또는 $lookup |\n| 카디널리티 | 1:1, 1:소수 | 1:다수(무한 증가), 다대다 |\n| 갱신 | 부모와 함께 | 자식 독립·빈번, 공유 마스터 |\n| 한계 | 문서 크기(16MiB·400KB), 복제 필드 쓰기 증폭 | 애플리케이션 조인, 원자성 깨짐 |\n\n- 집합을 분산 단위로 삼으면 한 요청이 한 샤드에서 끝난다. 행 단위로 흩으면 주문 한 건이 여러 샤드에 걸친다:\n\n~~~python\nimport hashlib\nN, SHARDS = 1000, 4\n\ndef shard(key):\n    return int(hashlib.md5(key.encode()).hexdigest(), 16) % SHARDS  # 결정적 해시\n\ndef row_keys(o):\n    # 관계형: 주문 1건 = 헤더 1 + 배송지 1 + 품목 3 = 5개 행, 각자 자기 PK로 분산\n    return [f'orders:{o}', f'address:{o}'] + [f'order_item:{o}-{n}' for n in range(3)]\n\nrel = [len({shard(k) for k in row_keys(o)}) for o in range(N)]\nagg = [len({shard(f'order:{o}')}) for o in range(N)]   # 집합(문서) 하나 = 키 하나\nprint('행 단위 분산: 주문당 평균 접근 샤드', round(sum(rel) / N, 2))    # → 3.06 (이론값 4·(1−0.75⁵)≈3.05)\nprint('행 단위 분산: 2개 이상 샤드 걸친 주문', sum(r > 1 for r in rel))  # → 993\nprint('집합 단위 분산: 주문당 평균 접근 샤드', sum(agg) / N)             # → 1.0\nassert max(agg) == 1\n~~~\n\n## 5. 선택 기준과 폴리글랏 퍼시스턴스\n| 질문 | RDBMS 쪽 | NoSQL 쪽 |\n|---|---|---|\n| 접근 패턴 | 애드혹·분석·조인 多 | 고정·키 기반·사전 정의 |\n| 트랜잭션 | 다중 엔터티 ACID 필수 | 집합 단위 원자성이면 충분 |\n| 규모 | 단일 노드+복제로 충분 | 쓰기 수평 확장 필수 |\n| 스키마 | 안정적·무결성 중요 | 빠른 변화·반정형 |\n\n- 폴리글랏 퍼시스턴스: 원장은 PostgreSQL, 세션·레이트 리밋은 Redis, 피드·시계열은 Cassandra, 추천은 그래프 DB. 동기화는 CDC·이벤트(ad-etl-pipeline)로, 비용은 운영 복잡도와 일관성 경계 관리.\n\n## 6. 실무 연결·최신 동향(수렴)\n- 관계형의 JSON 수용: SQL:2016 JSON 함수, PostgreSQL jsonb + GIN, MySQL JSON 타입. 반대로 NoSQL은 트랜잭션(MongoDB 4.0+)·스키마 검증·SQL 유사 언어(CQL)를 받아들였다. 경계는 모델이 아니라 **분산 구조와 운영 모델**로 옮겨 가는 중.\n- NewSQL(ad-newsql)은 SQL·ACID를 유지한 채 수평 확장을 노린다. 쿠버네티스에서는 오퍼레이터로 운영하되, 상태 저장 워크로드의 노드 교체·디스크 재배치 비용을 선택 기준에 넣는다.\n\n> 기술사 포인트: 유형 비교표 + \"접근 패턴 → 집합 경계 → 임베딩/참조\" 순서의 쿼리 중심 설계 절차를 쓰고, 선택 기준을 트랜잭션·질의 유연성·확장성·운영의 4축으로 정리한 뒤 \"관계형 JSON 수렴\"으로 견해를 맺는다.",
 "sum": "NoSQL은 조인·다중 행 트랜잭션의 자유를 내주고 접근 패턴에 맞춘 모델과 수평 확장을 얻는다. 키-값·문서·와이드 컬럼은 집합 지향(집합 = 원자성·분산 단위), 그래프는 관계 지향이다. 설계는 접근 패턴부터 정해 임베딩/참조를 고르고, 선택은 트랜잭션·질의 유연성·확장성·운영 기준으로 하며 관계형의 JSON 지원으로 경계가 수렴 중이다.",
 "essay": {
  "q": "NoSQL 데이터베이스에 대하여 가. 등장 배경과 4가지 유형별 데이터 모델·질의·대표 제품 비교 나. 집합 지향 모델과 문서 모델의 임베딩·참조 설계 기준 다. RDBMS와 NoSQL의 선택 기준 및 폴리글랏 퍼시스턴스 적용 시 고려사항을 설명하시오.",
  "intro": "웹 규모 쓰기·스키마 변화·가용성 요구로 관계형의 수직 확장 한계를 넘기 위해 접근 패턴 중심 모델과 수평 확장을 택한 DBMS군이 NoSQL이다.",
  "body": [
   "등장 배경(수평 확장·반정형·임피던스 불일치·가용성)과 키-값·문서·와이드 컬럼·그래프 비교표",
   "집합 지향 모델: 집합이 원자성·샤딩 단위, 경계 밖 질의 비용; 임베딩(함께 읽힘·1:소수·크기 상한) vs 참조(무한 증가·독립 갱신·다대다)와 쓰기 증폭",
   "스키마 온 리드 vs 라이트, 쿼리 중심 모델링 절차(접근 패턴 목록 → 키 설계)",
   "RDBMS/NoSQL 선택 4축과 폴리글랏 퍼시스턴스(CDC 동기화, 일관성 경계, 운영 복잡도)"
  ],
  "concl": "모델 차이보다 분산·운영 모델이 핵심이며, 관계형의 JSON 지원과 NoSQL의 트랜잭션 수용으로 수렴하므로 기본은 RDBMS, 접근 패턴·규모가 요구할 때 NoSQL을 더하는 것이 합리적이다.",
  "kw": [
   "수평 확장",
   "키-값",
   "문서",
   "와이드 컬럼",
   "그래프",
   "집합 지향",
   "임베딩",
   "스키마 온 리드",
   "폴리글랏 퍼시스턴스"
  ]
 },
 "rel": [
  "ad-doc-kv",
  "ad-cap-pacelc",
  "ad-newsql"
 ]
},
{
 "id": "ad-doc-kv",
 "s": "ad",
 "area": "NoSQL·NewSQL",
 "title": "문서·키-값 데이터베이스",
 "kw": [
  "MongoDB",
  "BSON",
  "집계 파이프라인",
  "Redis",
  "AOF·RDB",
  "캐시 어사이드",
  "Valkey",
  "DynamoDB 싱글 테이블"
 ],
 "cues": [
  [
   "MongoDB의 저장 단위·복제·샤딩·트랜잭션 구조를 요약하면?",
   "저장 단위는 BSON 문서(최대 16MiB, 중첩 100단계)이며 단일 문서 갱신은 원자적이다. 복제는 레플리카 셋(프라이머리 1 + 세컨더리, oplog 복제, 장애 시 선출)이고 writeConcern majority로 내구성을 높인다. 샤딩은 샤드 키(범위·해시)로 청크를 나누고 mongos가 라우팅한다. 다중 문서 트랜잭션은 4.0에서 레플리카 셋, 4.2에서 샤드 클러스터로 확장됐고 기본 수명은 60초다."
  ],
  [
   "MongoDB 집계 파이프라인과 SQL의 대응 관계는?",
   "문서가 단계(stage)를 순서대로 통과하는 스트림 처리다. $match=WHERE, $project=SELECT 목록, $unwind=배열을 행으로 펼침(LATERAL jsonb_array_elements), $group=GROUP BY, $sort=ORDER BY, $limit=LIMIT, $lookup=왼쪽 외부 조인. $match·$sort를 앞에 두어야 인덱스를 쓰고 이후 단계의 처리량이 준다."
  ],
  [
   "Redis가 단일 스레드인데도 빠른 이유와 운영상 주의점은?",
   "모든 데이터가 메모리에 있고, 명령 실행을 한 스레드의 이벤트 루프(epoll 등 I/O 다중화)에서 직렬 처리해 잠금·문맥 교환이 없으며 각 명령이 원자적이다. 대신 O(N) 명령(KEYS, 큰 집합의 DEL·SMEMBERS)이 루프 전체를 막아 꼬리 지연을 키우므로 SCAN·UNLINK를 쓰고, 큰 키(big key)·핫 키를 피하며, fork 기반 스냅숏의 지연·메모리 여유를 고려한다."
  ],
  [
   "Redis RDB와 AOF 영속성의 차이와 appendfsync 정책은?",
   "RDB는 fork 후 자식이 copy-on-write로 시점 스냅숏을 쓰는 방식으로 파일이 작고 재시작이 빠르지만 마지막 스냅숏 이후를 잃는다. AOF는 쓰기 명령을 로그로 남겨 재생하며 appendfsync always(매 쓰기, 가장 안전·느림), everysec(기본, 최대 약 1초 손실), no(OS에 맡김)를 고른다. AOF는 재작성(BGREWRITEAOF)으로 압축하고, 7.0부터는 기본+증분 파일의 다중 파트 AOF다. 둘을 함께 쓰면 재시작 시 AOF를 우선 사용한다."
  ],
  [
   "캐시 어사이드·라이트 스루·라이트 비하인드의 차이와 캐시 어사이드의 일관성 문제는?",
   "캐시 어사이드: 앱이 캐시 미스 시 DB를 읽어 적재, 쓰기는 DB 갱신 후 캐시 삭제(지연 적재, 가장 흔함). 라이트 스루: 쓰기 때 DB와 캐시를 동기로 함께 갱신(읽기 신선, 안 읽힐 데이터도 적재). 라이트 비하인드: 캐시에 먼저 쓰고 비동기로 DB 반영(쓰기 빠름, 유실 위험). 캐시 어사이드는 \"읽기 미스 → 쓰기·삭제 → 늦은 적재\" 경쟁으로 낡은 값이 TTL까지 남을 수 있어 TTL·지연 이중 삭제·버전 비교로 완화한다."
  ],
  [
   "Redis 라이선스 변화와 Valkey는?",
   "Redis 7.2까지는 BSD-3-Clause였고, 2024년 3월 발표로 7.4부터 RSALv2 또는 SSPLv1 이중 라이선스가 되어 OSI 오픈소스가 아니게 됐다. 2025년 5월 Redis 8부터 AGPLv3가 선택지로 추가되었다(RSALv2/SSPLv1/AGPLv3 중 택일). Valkey는 2024-03-28 리눅스 재단이 발표한 포크로 Redis 7.2.4에서 출발해 BSD-3을 유지하며 AWS·Google Cloud·Oracle 등이 참여했다."
  ],
  [
   "DynamoDB의 키 구조·싱글 테이블 설계·GSI와 LSI 차이는?",
   "기본 키는 파티션 키(해시로 분산) 또는 파티션 키+정렬 키(파티션 안 정렬, 범위·begins_with 질의)이고 아이템은 최대 400KB다. 싱글 테이블 설계는 여러 엔터티를 PK=CUST#id, SK=ORDER#날짜처럼 키를 겹쳐 한 테이블에 두어 한 번의 Query로 관련 아이템(아이템 컬렉션)을 가져온다. GSI는 다른 키로 비동기 복제되는 인덱스로 최종 일관 읽기만 되고 기본 20개, LSI는 같은 파티션 키에 다른 정렬 키로 강한 일관 읽기가 가능하며 5개·아이템 컬렉션 10GB 제한이 있다."
  ]
 ],
 "notes": "## 1. 문서 DB: MongoDB\n- **BSON**: 이진 JSON(Date·ObjectId·Decimal128 등 타입 확장). 문서 최대 16MiB, 중첩 100단계(큰 파일은 GridFS).\n- 모델링(임베딩 vs 참조)은 ad-nosql. 단일 문서 갱신은 원자적이므로 \"한 문서로 모으기\"가 트랜잭션보다 먼저다.\n- **레플리카 셋**: 프라이머리 1 + 세컨더리 N, oplog로 복제, 장애 시 선출. writeConcern(w:majority)·readConcern(majority, snapshot)으로 내구성·읽기 일관성을 고른다.\n- **샤딩**: 샤드 키(범위 또는 해시)로 청크 분할, mongos 라우터, config 서버. 단조 증가 키를 범위 샤딩하면 마지막 청크에 쓰기가 몰린다(ad-sharding).\n- **트랜잭션**: 4.0에서 레플리카 셋 다중 문서 ACID, 4.2에서 샤드 클러스터로 확장(한 샤드라도 커밋 실패 시 전체 중단). 기본 수명 60초.\n\n~~~javascript\n// db.orders.aggregate — 상태 A 주문의 SKU별 수량 상위 3\ndb.orders.aggregate([\n  { $match: { status: \"A\" } },          // WHERE (인덱스 사용 가능 위치)\n  { $unwind: \"$items\" },                 // 배열 → 행\n  { $group: { _id: \"$items.sku\", qty: { $sum: \"$items.qty\" } } },\n  { $sort: { qty: -1 } }, { $limit: 3 }\n])\n~~~\n\n- PostgreSQL jsonb로 실행(컬렉션 = jsonb 테이블, find 동등 조건 = @> + GIN):\n\n~~~sql\nCREATE TABLE orders (id bigserial PRIMARY KEY, doc jsonb NOT NULL);\nINSERT INTO orders (doc)\nSELECT jsonb_build_object(\n         'status', (ARRAY['A', 'B', 'C'])[1 + g % 3],\n         'cust', 'u' || (g % 500),\n         'items', jsonb_build_array(jsonb_build_object('sku', 'S' || (g % 7), 'qty', 1 + g % 4)))\nFROM generate_series(1, 30000) g;\nCREATE INDEX orders_doc_gin ON orders USING gin (doc jsonb_path_ops);\nANALYZE orders;\n-- find({cust: \"u42\", status: \"A\"})\nEXPLAIN (COSTS OFF) SELECT id FROM orders WHERE doc @> '{\"cust\": \"u42\", \"status\": \"A\"}';\n-- → Bitmap Heap Scan on orders / Recheck Cond / Bitmap Index Scan on orders_doc_gin\nSELECT count(*) FROM orders WHERE doc @> '{\"cust\": \"u42\", \"status\": \"A\"}';   -- → 20\nUPDATE orders SET doc = jsonb_set(doc, '{status}', '\"D\"') WHERE id = 3;     -- $set\n-- $match → $unwind → $group → $sort → $limit\nSELECT it->>'sku' AS sku, sum((it->>'qty')::int) AS qty, count(*) AS orders\nFROM orders, jsonb_array_elements(doc->'items') AS it\nWHERE doc @> '{\"status\": \"A\"}'\nGROUP BY 1 ORDER BY qty DESC, sku LIMIT 3;\n-- → (S6, 3573, 1429) (S2, 3572, 1429) (S5, 3571, 1429)\n~~~\n\n## 2. 키-값 DB: Redis\n| 자료구조 | 쓰임 |\n|---|---|\n| String | 캐시, INCR 카운터, SET NX 잠금 |\n| Hash | 객체 필드 |\n| List·Stream | 큐, 이벤트 로그(소비자 그룹) |\n| Set·Sorted Set | 태그, 순위표·지연 큐 |\n| HyperLogLog | 고유 방문자 추정(확률적) |\n\n- **단일 스레드 이벤트 루프**: 명령 실행은 한 스레드에서 직렬 → 잠금 없음, 명령 단위 원자성(MULTI/EXEC, Lua로 묶음). O(N) 명령(KEYS, 큰 키 DEL)은 전체를 막으므로 SCAN·UNLINK.\n- **영속성**: RDB(fork + copy-on-write 스냅숏, 최근 수 분 손실 가능) / AOF(appendfsync always·everysec(기본, 약 1초 손실)·no). 7.0부터 다중 파트 AOF(기본 + 증분 + 매니페스트). 둘 다 켜면 재시작 시 AOF 우선.\n- **라이선스**: 7.2까지 BSD-3-Clause → 7.4부터 RSALv2/SSPLv1(2024-03 발표) → 8.0부터 AGPLv3 선택지 추가(2025-05). **Valkey**: 2024-03-28 리눅스 재단 발표, Redis 7.2.4에서 포크, BSD-3 유지, AWS·Google Cloud·Oracle·Ericsson·Snap 참여.\n\n| 캐시 패턴 | 읽기 | 쓰기 | 장단점 |\n|---|---|---|---|\n| 캐시 어사이드 | 미스 시 앱이 DB 읽고 적재 | DB 갱신 후 캐시 삭제 | 단순·장애에 강함, 경쟁 조건 |\n| 리드 스루 | 캐시 계층이 DB 읽기 대행 | — | 앱 단순, 캐시 제품 의존 |\n| 라이트 스루 | 갱신된 키는 적중 | DB+캐시 동기 갱신 | 신선, 쓰기 지연·불필요 적재 |\n| 라이트 비하인드 | — | 캐시 먼저, DB는 비동기 | 쓰기 빠름, 캐시 장애 시 유실 |\n\n~~~python\nimport random\nfrom collections import OrderedDict\nrandom.seed(7)\nKEYS, CAP, TTL, STEPS = 1000, 100, 1000, 20000\nw = [1 / (k + 1) for k in range(KEYS)]                 # 지프 분포: 소수 키에 접근 집중\nops = [(random.random() < 0.1, random.choices(range(KEYS), w)[0]) for _ in range(STEPS)]  # 쓰기 10%\n\ndef run(strategy):\n    db, cache = dict.fromkeys(range(KEYS), 0), OrderedDict()   # 값 = 버전, cache: k -> (값, 만료 시각)\n    hit = miss = stale = cwrites = 0\n    def put(k, t):\n        nonlocal cwrites\n        cache[k] = (db[k], t + TTL); cache.move_to_end(k); cwrites += 1\n        if len(cache) > CAP:\n            cache.popitem(last=False)                  # LRU 축출\n    for t, (is_write, k) in enumerate(ops):\n        if is_write:\n            db[k] += 1\n            if strategy == 'aside+delete': cache.pop(k, None)   # 쓰기 후 무효화\n            if strategy == 'write-through': put(k, t)           # DB와 캐시 동시 갱신\n            continue                                            # aside+ttl: 만료만 기다림\n        e = cache.get(k)\n        if e and e[1] > t:\n            hit += 1; stale += e[0] != db[k]; cache.move_to_end(k)\n        else:\n            miss += 1; put(k, t)                       # 미스 → DB 읽고 적재\n    return round(hit / (hit + miss), 3), stale, cwrites\n\nfor s in ('aside+ttl', 'aside+delete', 'write-through'):\n    print(s, '(적중률, 낡은 읽기, 캐시 쓰기) =', run(s))\n# → aside+ttl (적중률, 낡은 읽기, 캐시 쓰기) = (0.57, 5709, 7740)\n# → aside+delete (적중률, 낡은 읽기, 캐시 쓰기) = (0.536, 0, 8348)\n# → write-through (적중률, 낡은 읽기, 캐시 쓰기) = (0.576, 0, 9635)\nassert run('aside+delete')[1] == 0 < run('aside+ttl')[1]\n\n# 캐시 어사이드 + 삭제에서도 남는 경쟁 조건: 읽기 미스와 쓰기가 엇갈리는 경우\ndb, cache = {'x': 1}, {}\nv = db['x']                       # R: 캐시 미스 → DB에서 1을 읽음(아직 적재 전)\ndb['x'] = 2; cache.pop('x', None) # W: DB를 2로 쓰고 캐시 삭제\ncache['x'] = v                    # R: 늦게 도착한 1을 캐시에 적재\nprint('캐시', cache['x'], 'DB', db['x'])   # → 캐시 1 DB 2 (TTL까지 낡은 값 → 지연 이중 삭제·버전 비교로 완화)\n~~~\n\n## 3. DynamoDB: 키 설계가 곧 질의 설계\n- 기본 키 = 파티션 키(해시 분산) [+ 정렬 키(파티션 안 정렬·범위 질의)]. 아이템 400KB, 파티션 키 2048B·정렬 키 1024B. 트랜잭션은 최대 100개 고유 아이템·4MB.\n- **GSI**: 임의의 다른 키, 비동기 전파 → 최종 일관 읽기만, 기본 테이블당 20개(조정 가능), 키 중복 허용. **LSI**: 같은 파티션 키 + 다른 정렬 키, 강한 일관 읽기 가능, 5개, 아이템 컬렉션 10GB 제한.\n- 용량 모드: 온디맨드(요청당 과금) vs 프로비저닝(RCU·WCU 예약 + 오토스케일링). 최종 일관 읽기는 강한 일관 읽기의 절반 비용.\n- **싱글 테이블 설계**: 키를 겹쳐(PK·SK 오버로딩) 한 번의 Query로 관련 아이템을 가져온다(복합 기본 키 = PostgreSQL에서 (pk, sk) B-트리로 흉내).\n\n~~~sql\nCREATE TABLE app (pk text, sk text, gsi1pk text, gsi1sk text, data jsonb,\n                  PRIMARY KEY (pk, sk));\nCREATE INDEX gsi1 ON app (gsi1pk, gsi1sk);   -- GSI: 역방향 접근 패턴\nINSERT INTO app VALUES\n  ('CUST#kim', 'PROFILE',             NULL,     NULL,       '{\"tier\": \"gold\"}'),\n  ('CUST#kim', 'ORDER#2026-11-30#o1', 'ORD#o1', 'CUST#kim', '{\"total\": 30}'),\n  ('CUST#kim', 'ORDER#2026-12-20#o7', 'ORD#o7', 'CUST#kim', '{\"total\": 12}'),\n  ('CUST#lee', 'PROFILE',             NULL,     NULL,       '{\"tier\": \"basic\"}'),\n  ('CUST#lee', 'ORDER#2026-12-05#o3', 'ORD#o3', 'CUST#lee', '{\"total\": 99}'),\n  ('ORD#o7',   'ITEM#1',              NULL,     NULL,       '{\"sku\": \"kb\", \"qty\": 1}'),\n  ('ORD#o7',   'ITEM#2',              NULL,     NULL,       '{\"sku\": \"ms\", \"qty\": 2}');\n-- AP1 고객 화면(프로필+주문): Query(PK = CUST#kim) → 3행 한 번에\nSELECT sk, data FROM app WHERE pk = 'CUST#kim' ORDER BY sk;\n-- AP2 12월 주문 최신순: Query(PK, begins_with(SK, 'ORDER#2026-12'), ScanIndexForward=false)\nSELECT sk FROM app WHERE pk = 'CUST#kim' AND starts_with(sk, 'ORDER#2026-12') ORDER BY sk DESC;\n-- → ORDER#2026-12-20#o7\n-- AP3 주문번호로 주인 찾기: GSI1 Query(gsi1pk = ORD#o3)\nSELECT gsi1sk AS owner FROM app WHERE gsi1pk = 'ORD#o3';   -- → CUST#lee\n~~~\n\n## 4. 실무 연결\n- 세션·레이트 리밋은 Redis/Valkey, 원장은 RDBMS. Redis 잠금(SET NX PX)은 GC 일시정지 등에서 상호 배제를 보장 못 하므로 펜싱 토큰을 함께 쓴다.\n- 쿠버네티스의 Redis는 StatefulSet + 센티널/클러스터 모드, maxmemory·축출 정책 필수. DynamoDB는 핫 파티션을 피하게 고카디널리티 키·쓰기 샤딩 접미사.\n\n> 기술사 포인트: MongoDB(문서·레플리카 셋·샤딩·트랜잭션 버전), Redis(단일 스레드·RDB/AOF·캐시 패턴 비교표·라이선스 변화와 Valkey), DynamoDB(키 설계·GSI/LSI)를 각각 \"구조 → 일관성 → 설계 포인트\" 순으로 쓰고 캐시 일관성 경쟁 조건과 완화책을 덧붙인다.",
 "sum": "MongoDB는 BSON 문서(16MiB) 단위 원자성에 레플리카 셋·샤딩을 얹고 4.0/4.2부터 다중 문서 트랜잭션을 지원한다. Redis는 단일 스레드 인메모리 자료구조 서버로 RDB·AOF 영속성과 캐시 패턴의 일관성 트레이드오프가 핵심이며, 7.4의 라이선스 변경 뒤 Valkey 포크와 8.0의 AGPLv3 추가가 있었다. DynamoDB는 파티션·정렬 키와 GSI/LSI로 접근 패턴을 키 설계에 새기는 싱글 테이블 설계가 특징이다.",
 "essay": {
  "q": "문서·키-값 데이터베이스에 대하여 가. MongoDB의 데이터 모델·복제·샤딩·트랜잭션 구조 나. Redis의 실행 모델과 영속성(RDB·AOF), 캐시 패턴별 일관성 비교 다. DynamoDB 싱글 테이블 설계와 GSI·LSI 활용 방안을 설명하시오.",
  "intro": "문서·키-값 DB는 키로 찾는 집합 단위 접근을 극단적으로 빠르게 만든 대신, 질의 유연성을 키·인덱스 설계와 애플리케이션 패턴으로 보완한다.",
  "body": [
   "MongoDB: BSON(16MiB)·단일 문서 원자성, 레플리카 셋(oplog·선출·writeConcern), 샤드 키·mongos, 트랜잭션 4.0(레플리카 셋)·4.2(샤드 클러스터), 집계 파이프라인",
   "Redis: 단일 스레드 이벤트 루프와 O(N) 명령 위험, RDB(fork·COW) vs AOF(always·everysec·no), 라이선스 변화와 Valkey",
   "캐시 어사이드·리드 스루·라이트 스루·라이트 비하인드 비교와 낡은 값 경쟁 조건(TTL·이중 삭제·버전)",
   "DynamoDB: 파티션 키·정렬 키, PK/SK 오버로딩 싱글 테이블, GSI(최종 일관·다른 키) vs LSI(강한 일관·10GB), 용량 모드"
  ],
  "concl": "세 제품 모두 접근 패턴을 먼저 고정해야 성능이 나오므로, 원장은 RDBMS에 두고 문서·키-값은 집합 단위 읽기와 캐시 계층에 한정해 쓰는 것이 운영 위험이 가장 낮다.",
  "kw": [
   "BSON",
   "레플리카 셋",
   "샤드 키",
   "다중 문서 트랜잭션",
   "단일 스레드",
   "AOF",
   "캐시 어사이드",
   "Valkey",
   "GSI"
  ]
 },
 "rel": [
  "ad-nosql",
  "ad-sharding",
  "ad-replication"
 ]
},
{
 "id": "ad-wide-column",
 "s": "ad",
 "area": "NoSQL·NewSQL",
 "title": "와이드 컬럼 데이터베이스: Bigtable·Cassandra·HBase",
 "kw": [
  "Bigtable",
  "컬럼 패밀리",
  "파티션 키·클러스터링 키",
  "커밋 로그·멤테이블·SSTable",
  "컴팩션 전략",
  "툼스톤",
  "조정 가능 일관성",
  "HBase 리전 서버"
 ],
 "cues": [
  [
   "Bigtable 데이터 모델의 정의와 구성 요소는?",
   "\"희소·분산·영속적인 다차원 정렬 맵\"으로 (행 키, 컬럼 키, 타임스탬프) → 바이트 값이다. 행 키 사전순으로 정렬되고 행 범위(태블릿)가 분산·부하 분산 단위다. 컬럼은 컬럼 패밀리(사전 정의, 접근 제어 단위)로 묶이며 셀마다 타임스탬프 버전을 둔다. 저장은 GFS 위 SSTable + 메모리 멤테이블, 마스터 단일성은 Chubby 잠금 서비스가 보장한다(OSDI 2006)."
  ],
  [
   "Cassandra의 링 구조와 가상 노드, 복제 전략은?",
   "파티션 키를 해시(기본 Murmur3)해 토큰 링 위에 놓고, 토큰 다음 노드부터 시계 방향으로 RF개 노드에 복제한다(마스터리스, 아무 노드나 코디네이터). 가상 노드는 물리 노드 하나가 여러 토큰을 가지게 해 부하를 고르게 하고 노드 추가·제거 시 데이터 이동을 분산한다(4.x 설정 기본 num_tokens 16). 복제 전략은 SimpleStrategy(테스트용)와 데이터센터·랙을 고려하는 NetworkTopologyStrategy가 있다."
  ],
  [
   "Cassandra 쓰기 경로와 읽기 경로를 단계별로 설명하면?",
   "쓰기: ① 커밋 로그에 순차 추가(내구성) ② 멤테이블(정렬된 메모리 구조) 갱신 후 응답 ③ 임계치에 이르면 불변 SSTable(Data·블룸 필터·인덱스·통계 파일)로 플러시 ④ 컴팩션이 SSTable을 병합. 읽기: 멤테이블과 여러 SSTable을 블룸 필터로 거른 뒤 읽어 타임스탬프가 최신인 값으로 병합(LWW)한다. 덮어쓰기·삭제도 새 기록이라 SSTable이 쌓일수록 읽기 증폭이 커진다."
  ],
  [
   "툼스톤과 gc_grace_seconds, 좀비 데이터는?",
   "분산 환경에서는 삭제를 즉시 지우면 삭제를 놓친 복제본이 복구 때 옛 값을 되살리므로 삭제를 툼스톤(삭제 표시)으로 기록한다. 툼스톤은 gc_grace_seconds(기본 864000초 = 10일)가 지난 뒤 컴팩션에서 제거된다. 그 기간 안에 복구(repair)를 돌리지 않았거나 노드가 더 오래 내려가 있으면 삭제된 데이터가 되살아난다(좀비). 툼스톤 과다는 읽기 지연·경고의 흔한 원인이다."
  ],
  [
   "조정 가능 일관성(tunable consistency)과 R+W>RF 규칙은?",
   "쓰기는 항상 모든 복제본에 보내고, 일관성 수준(ONE·QUORUM·ALL·LOCAL_QUORUM·EACH_QUORUM·ANY 등)은 코디네이터가 기다릴 응답 수만 정한다. 읽기 응답 수 R과 쓰기 응답 수 W가 R+W>RF이면 두 집합이 반드시 겹쳐 최신 쓰기를 읽는다(RF=3에서 QUORUM/QUORUM). 다중 DC에서는 LOCAL_QUORUM으로 지연을 줄인다. 수렴은 읽기 복구·힌트 핸드오프(기본 3시간 창)·머클 트리 안티엔트로피 복구가 맡는다."
  ],
  [
   "Cassandra와 HBase를 구조·일관성 관점에서 비교하면?",
   "Cassandra는 Dynamo식 마스터리스 링 + Bigtable식 저장 엔진으로 자체 디스크에 저장하고, 조정 가능 일관성으로 가용성 쪽(AP 성향)에 선다. HBase는 Bigtable 복제판으로 HMaster·리전 서버·ZooKeeper 구조이며 HDFS 위에 WAL·MemStore·HFile로 저장하고, 한 리전을 한 서버가 담당해 행 단위 강한 일관성(CP 성향)을 준다. HBase는 하둡 생태계 연계, Cassandra는 다중 DC 쓰기 가용성이 강점이다."
  ],
  [
   "Cassandra의 쿼리 우선 테이블 설계 원칙은?",
   "① 질의(접근 패턴)마다 테이블을 만든다(비정규화·중복 허용) ② 파티션 키는 질의의 등호 조건이자 분산 단위로 카디널리티가 높고 고르게 ③ 클러스터링 키는 파티션 안 정렬·범위 조건 ④ 시계열은 (센서, 날짜) 같은 버킷으로 파티션 크기를 제한 ⑤ 파티션 키 없는 필터는 ALLOW FILTERING(전체 스캔)이므로 피하고 SAI 등 인덱스는 선택적으로."
  ]
 ],
 "notes": "## 1. Bigtable 모델(OSDI 2006)\n- 정의: **희소·분산·영속적인 다차원 정렬 맵**, (행 키, 컬럼 키, 타임스탬프) → 바이트 배열.\n- 행 키 사전순 정렬 → 행 범위 = **태블릿**(분산 단위). 행 키 설계가 지역성을 정한다(예: 도메인 역순 com.example.www).\n- **컬럼 패밀리**(family:qualifier): 패밀리는 사전 정의·접근 제어 단위, 퀄리파이어는 희소. 셀마다 타임스탬프 버전.\n- 저장: 커밋 로그 + **멤테이블** → 불변 **SSTable**(마이너 컴팩션) → 병합·메이저 컴팩션. GFS에 파일, Chubby로 마스터 단일성. LSM 원리는 컴퓨터구조·자료구조 사이트 참조.\n\n## 2. Cassandra 구조\n- **링**: 파티션 키 → 해시 토큰(기본 Murmur3) → 토큰 다음 노드부터 시계 방향 RF개 복제. 마스터리스, 요청 받은 노드가 코디네이터.\n- **가상 노드**: 물리 노드당 여러 토큰(4.x cassandra.yaml 기본 num_tokens 16). 부하 균형·재배치 분산, 대신 이웃이 많아져 동시 장애 영향 범위가 커진다.\n- 복제 전략: SimpleStrategy(테스트) / NetworkTopologyStrategy(DC별 RF, 랙 분산).\n- **기본 키 = 파티션 키 + 클러스터링 키**: CQL PRIMARY KEY ((sensor_id, day), ts) WITH CLUSTERING ORDER BY (ts DESC) — 파티션 키는 등호 조건·분산 단위, 클러스터링 키는 파티션 안 정렬(범위 질의). 6절에서 PostgreSQL로 재현.\n\n## 3. 쓰기 경로·읽기 경로·컴팩션\n- 쓰기: ① 커밋 로그 순차 추가(기본 periodic, 10초 주기 fsync) ② 멤테이블 갱신 → 응답 ③ 플러시 → 불변 SSTable(Data.db, 블룸 필터 Filter.db, 인덱스, Statistics.db) ④ 컴팩션. 덮어쓰기·삭제도 **새 기록**이다.\n- 읽기: 멤테이블 + 블룸 필터를 통과한 SSTable들을 **타임스탬프 최신값 승리(LWW)** 로 병합. 쌓인 SSTable 수 = 읽기 증폭.\n\n~~~python\nclass Node:\n    def __init__(self, flush_at=3):\n        self.log, self.mem, self.sst, self.flush_at = [], {}, [], flush_at\n\n    def write(self, k, v, ts):                    # v=None 은 툼스톤(삭제 표시)\n        self.log.append((k, v, ts))               # ① 커밋 로그 순차 추가(내구성)\n        if k not in self.mem or ts >= self.mem[k][1]:\n            self.mem[k] = (v, ts)                 # ② 멤테이블 갱신(최신 타임스탬프 우선)\n        if len(self.mem) >= self.flush_at:        # ③ 정렬된 불변 SSTable로 플러시, 로그 재활용\n            self.sst.append(dict(sorted(self.mem.items()))); self.mem, self.log = {}, []\n\n    def read(self, k):                            # (값, 읽은 SSTable 수); 실제는 블룸 필터로 먼저 거름\n        c = [t[k] for t in self.sst if k in t] + ([self.mem[k]] if k in self.mem else [])\n        return (max(c, key=lambda e: e[1])[0] if c else None), sum(k in t for t in self.sst)\n\n    def compact(self, now, gc_grace):             # ④ 병합 + gc_grace 지난 툼스톤만 제거\n        m = {}\n        for t in self.sst:\n            for k, e in t.items():\n                if k not in m or e[1] > m[k][1]:\n                    m[k] = e\n        self.sst = [dict(sorted((k, e) for k, e in m.items() if not (e[0] is None and now - e[1] > gc_grace)))]\n\nn, ts = Node(), 0\nfor k, v in [('u1', 'a'), ('u2', 'b'), ('u3', 'c'), ('u1', 'a2'), ('u4', 'd'),\n             ('u2', None), ('u1', 'a3'), ('u5', 'e'), ('u6', 'f')]:\n    ts += 1; n.write(k, v, ts)\nprint('SSTable', len(n.sst), '/ u1', n.read('u1'), '/ u2', n.read('u2'))\n# → SSTable 3 / u1 ('a3', 3) / u2 (None, 2)   ← u1 하나에 SSTable 3개(읽기 증폭)\nn.compact(now=10, gc_grace=5)\nprint('컴팩션 후', len(n.sst), '/ u1', n.read('u1'), '/ u2 툼스톤', 'u2' in n.sst[0])\n# → 컴팩션 후 1 / u1 ('a3', 1) / u2 툼스톤 True (gc_grace 이내라 유지)\nn.compact(now=20, gc_grace=5)\nprint('gc_grace 경과 후 u2 툼스톤', 'u2' in n.sst[0])   # → False\n\n# 좀비: 복제본 B가 삭제를 놓친 채 gc_grace보다 오래 내려가 있었다면\na, b = Node(flush_at=1), Node(flush_at=1)\na.write('k', 'v', 1); b.write('k', 'v', 1)\na.write('k', None, 2)                # B는 다운 → 툼스톤 못 받음\na.compact(now=100, gc_grace=10)      # A: 툼스톤까지 영구 제거\na.write('k', *b.sst[0]['k'])         # 복구(repair)가 B의 옛 값을 A로 전파\nprint('좀비 부활:', a.read('k')[0])  # → v\nassert a.read('k')[0] == 'v'\n~~~\n\n| 컴팩션 전략 | 방식 | 맞는 워크로드 | 약점 |\n|---|---|---|---|\n| STCS(크기 계층) | 비슷한 크기끼리 병합 | 쓰기 위주 | 읽기 증폭·공간 |\n| LCS(레벨) | 레벨별 겹치지 않는 고정 크기 | 읽기·갱신 위주 | 쓰기 증폭 |\n| TWCS(시간 창) | 시간 창별 묶음, 창 단위 폐기 | TTL 시계열 | 늦은 데이터·삭제 |\n| UCS(통합, 5.0) | 계층·레벨 사이를 매개변수로 조정 | 범용 | 운영 경험 축적 중 |\n\n- **툼스톤**: 삭제 표시. gc_grace_seconds(기본 864000초 = 10일) 이후 컴팩션에서 제거 → 그 안에 repair 필수(위 좀비 예시).\n- 수렴 장치: 읽기 복구, **힌트 핸드오프**(다운 노드 몫을 코디네이터가 보관, 기본 max_hint_window 3시간), **안티엔트로피 복구**(머클 트리 비교 후 불일치 범위 동기화).\n\n## 4. 조정 가능 일관성\n- 쓰기는 모든 복제본에 전송, 일관성 수준은 **기다릴 응답 수**만 정한다: ONE·TWO·THREE·QUORUM·ALL·LOCAL_QUORUM·EACH_QUORUM·LOCAL_ONE·ANY(쓰기 전용, 힌트도 인정).\n- R + W > RF이면 읽기·쓰기 집합이 겹쳐 최신 쓰기를 본다. 아래는 가상 노드의 부하 균형과 일관성 조합 계산:\n\n~~~python\nimport bisect, hashlib\nfrom itertools import combinations\nh = lambda s: int(hashlib.md5(s.encode()).hexdigest()[:8], 16)   # 토큰 해시(설명용; 실제 기본은 Murmur3)\nNODES = [f'n{i}' for i in range(1, 7)]\n\nfor vn in (1, 16):                                   # 물리 노드당 가상 노드(토큰) 수\n    ring = sorted((h(f'{n}#{i}'), n) for n in NODES for i in range(vn))\n    tokens = [t for t, _ in ring]\n    load = dict.fromkeys(NODES, 0)\n    for k in range(60000):                           # 키 토큰의 시계 방향 첫 노드 = 첫 복제본\n        load[ring[bisect.bisect(tokens, h(f'key{k}')) % len(ring)][1]] += 1\n    print(f'vnodes={vn:2d} 노드별 주 담당 키 최대/최소 = {max(load.values()) / min(load.values()):.2f}')\n# → vnodes= 1 노드별 주 담당 키 최대/최소 = 5.82\n# → vnodes=16 노드별 주 담당 키 최대/최소 = 1.64\n\n# RF=3, 쓰기가 정확히 W개 복제본에만 닿은 최악 상황에서 R개를 읽을 때 낡은 값 비율(전수)\nRF = 3\nfor name, w, r in [('ONE/ONE', 1, 1), ('QUORUM쓰기/ONE읽기', 2, 1), ('QUORUM/QUORUM', 2, 2), ('ONE쓰기/ALL읽기', 1, 3)]:\n    cases = [(ws, rs) for ws in combinations(range(RF), w) for rs in combinations(range(RF), r)]\n    stale = sum(not set(ws) & set(rs) for ws, rs in cases)\n    print(name, 'W+R>RF', w + r > RF, '낡은 읽기', f'{stale}/{len(cases)}')\n# → ONE/ONE W+R>RF False 낡은 읽기 6/9\n# → QUORUM쓰기/ONE읽기 W+R>RF False 낡은 읽기 3/9\n# → QUORUM/QUORUM W+R>RF True 낡은 읽기 0/9\n# → ONE쓰기/ALL읽기 W+R>RF True 낡은 읽기 0/3\n~~~\n\n## 5. HBase와 비교\n| 항목 | Bigtable | HBase | Cassandra |\n|---|---|---|---|\n| 분산 구조 | 마스터 + 태블릿 서버 | HMaster + 리전 서버, ZooKeeper | 마스터리스 링(가십) |\n| 분할 단위 | 행 범위(태블릿) | 행 범위(리전, hbase:meta) | 해시 토큰 범위 |\n| 저장 | GFS 위 SSTable | HDFS 위 WAL·MemStore·HFile | 로컬 디스크 커밋 로그·SSTable |\n| 일관성 | 행 단위 강함 | 행 단위 강함(CP 성향) | 조정 가능(AP 성향) |\n| 강점 | 관리형(Cloud Bigtable) | 하둡 연계·범위 스캔 | 다중 DC 쓰기 가용성 |\n\n## 6. 쿼리 우선 설계를 PostgreSQL로 확인\n- 파티션 키 등호 + 클러스터링 범위 = 복합 기본 키 인덱스 범위 스캔. 키가 아닌 열 조건은 전체 스캔(CQL의 ALLOW FILTERING에 해당).\n\n~~~sql\nSET TIME ZONE 'UTC';\nCREATE TABLE readings_by_sensor_day (\n  sensor_id int, day date, ts timestamptz, val numeric,\n  PRIMARY KEY (sensor_id, day, ts));\nINSERT INTO readings_by_sensor_day\nSELECT s, t::date, t, round((50 + 50 * sin(extract(epoch FROM t) / 3600 + s))::numeric, 1)\nFROM generate_series(1, 20) s,\n     generate_series('2026-12-01'::timestamptz, '2026-12-02 23:59', '1 minute') t;\nANALYZE readings_by_sensor_day;\nEXPLAIN (COSTS OFF)\nSELECT ts, val FROM readings_by_sensor_day\nWHERE sensor_id = 7 AND day = '2026-12-01' AND ts >= '2026-12-01 09:00' AND ts < '2026-12-01 10:00'\nORDER BY ts DESC;\n-- → Index Scan Backward using readings_by_sensor_day_pkey (= 파티션 안 클러스터링 역순)\nEXPLAIN (COSTS OFF) SELECT count(*) FROM readings_by_sensor_day WHERE val > 99.5;\n-- → Aggregate / Seq Scan on readings_by_sensor_day / Filter: (val > 99.5)  ← 키 밖 조건 = 전체 스캔\n~~~\n\n## 7. 최신 동향·실무\n- Cassandra 5.0(2024-09-05 GA): SAI 보조 인덱스, UCS, 트라이 멤테이블·SSTable, 벡터 검색, 동적 데이터 마스킹, JDK 17.\n- 운영: 과대 파티션·툼스톤 과다·repair 누락이 대표 장애 원인. 쿠버네티스에서는 오퍼레이터 + 로컬 PV, repair 주기를 gc_grace 이내로 런북에 고정.\n\n> 기술사 포인트: Bigtable 모델 정의 → Cassandra 링·쓰기 경로(커밋 로그→멤테이블→SSTable→컴팩션)를 그림·단계로 → 툼스톤·gc_grace·좀비 → R+W>RF → HBase 비교표 → 쿼리 우선 설계 예 순서로 답한다.",
 "sum": "와이드 컬럼 DB는 Bigtable의 \"희소·분산·영속 다차원 정렬 맵\"(행 키·컬럼 패밀리·타임스탬프)에서 출발한다. Cassandra는 마스터리스 토큰 링·가상 노드와 커밋 로그→멤테이블→불변 SSTable→컴팩션의 LSM 쓰기 경로, 툼스톤·gc_grace, R+W>RF 조정 가능 일관성이 핵심이고, HBase는 HDFS 위 리전 서버로 행 단위 강한 일관성을 준다. 설계는 질의마다 테이블을 만들고 파티션 키·클러스터링 키로 접근 패턴을 고정한다.",
 "essay": {
  "q": "와이드 컬럼 데이터베이스에 대하여 가. Bigtable 데이터 모델과 Cassandra의 분산 구조(링·가상 노드·복제) 나. Cassandra 쓰기·읽기 경로와 컴팩션 전략, 툼스톤 관리 다. 조정 가능 일관성과 쿼리 우선 테이블 설계 방안을 설명하시오.",
  "intro": "와이드 컬럼 DB는 행 키로 분산하고 LSM 구조로 순차 쓰기만 하여 대량 쓰기와 수평 확장을 얻고, 그 대가로 질의를 키 설계에 고정한다.",
  "body": [
   "Bigtable 모델(행 키·컬럼 패밀리·타임스탬프, 태블릿, GFS·Chubby)과 Cassandra 토큰 링·가상 노드·NetworkTopologyStrategy",
   "쓰기 경로(커밋 로그→멤테이블→SSTable 플러시)·읽기 병합(LWW·블룸 필터)과 STCS·LCS·TWCS·UCS 비교",
   "툼스톤·gc_grace_seconds(10일)·좀비, 읽기 복구·힌트 핸드오프·머클 트리 복구",
   "일관성 수준과 R+W>RF, 파티션 키·클러스터링 키·버킷팅을 쓴 쿼리 우선 설계, HBase 비교"
  ],
  "concl": "와이드 컬럼 DB의 성패는 파티션 설계와 툼스톤·repair 운영에 달려 있으므로, 접근 패턴이 고정된 대량 쓰기 시계열에 한정해 쓰고 애드혹 분석은 별도 엔진으로 분리하는 것이 바람직하다.",
  "kw": [
   "컬럼 패밀리",
   "토큰 링",
   "가상 노드",
   "커밋 로그",
   "멤테이블",
   "SSTable",
   "컴팩션",
   "툼스톤",
   "R+W>RF"
  ]
 },
 "rel": [
  "ad-nosql",
  "ad-cap-pacelc",
  "tx-file-org"
 ]
},
{
 "id": "ad-graph-db",
 "s": "ad",
 "area": "NoSQL·NewSQL",
 "title": "그래프 데이터베이스와 질의 언어",
 "kw": [
  "속성 그래프",
  "RDF·SPARQL",
  "인접 무색인",
  "Cypher",
  "ISO GQL",
  "SQL/PGQ",
  "재귀 CTE",
  "GraphRAG"
 ],
 "cues": [
  [
   "속성 그래프 모델과 RDF 모델의 차이는?",
   "속성 그래프는 노드·관계(방향·타입)에 레이블과 키-값 속성을 직접 붙이는 모델로 Neo4j·Neptune(Gremlin·openCypher)·GQL이 쓴다. RDF는 모든 사실을 (주어, 술어, 목적어) 트리플로 표현하고 IRI로 전역 식별해 서로 다른 출처의 데이터를 병합·추론(RDFS·OWL)하기 좋으며 SPARQL로 질의한다. RDF는 관계 자체에 속성을 붙이려면 재화(reification)나 RDF-star 같은 확장이 필요해 운영형 질의에는 속성 그래프가, 지식 공유·온톨로지에는 RDF가 유리하다."
  ],
  [
   "인접 무색인(index-free adjacency)이란? 장단점은?",
   "각 노드 레코드가 인접 관계 목록을 직접 가리켜, 한 홉 이동이 전역 인덱스 조회(O(log n)) 없이 포인터 추적(O(1))으로 끝나는 네이티브 그래프 저장 방식이다. 홉당 비용이 전체 그래프 크기와 무관하므로 다단계 탐색이 빠르다. 대신 그래프를 노드 기준으로 분할하기 어려워 수평 확장이 힘들고, 슈퍼노드(이웃 수백만)는 여전히 느리며, 집계·전체 스캔형 분석은 컬럼 저장보다 불리하다."
  ],
  [
   "Cypher의 기본 구조와 가변 길이 경로 질의는?",
   "ASCII 아트 패턴으로 (노드)-[관계]->(노드)를 표현한다. 예: MATCH (a:Person {name:\"A\"})-[:FOLLOWS*1..3]->(b) RETURN DISTINCT b.name 은 1~3홉 팔로우 대상을 찾는다. shortestPath·WHERE·집계·CREATE/MERGE를 지원한다. Neo4j가 만들었고 2015년 openCypher로 공개되어 Neptune 등 다른 제품도 지원한다."
  ],
  [
   "ISO GQL과 SQL/PGQ는 무엇이며 어떻게 다른가?",
   "GQL(ISO/IEC 39075:2024, 2024년 4월 제1판 발행)은 SQL과 대등한 독립 그래프 질의 언어 표준으로 그래프 생성·갱신·패턴 매칭을 다룬다. SQL/PGQ(ISO/IEC 9075-16:2023, 2023년 6월)는 SQL의 한 파트로, 기존 테이블 위에 CREATE PROPERTY GRAPH로 읽기 전용 그래프 뷰를 정의하고 FROM 절의 GRAPH_TABLE(… MATCH … COLUMNS …)로 패턴 매칭해 결과를 테이블로 돌려준다. 두 표준은 패턴 매칭 문법을 공유한다."
  ],
  [
   "관계형 재귀 CTE로 그래프 질의를 하면 그래프 DB와 무엇이 다른가?",
   "WITH RECURSIVE로 홉마다 edge 테이블과 조인해 다단계 도달·경로를 구할 수 있고 경로 배열(또는 PostgreSQL 14+의 CYCLE 절)로 순환을 막는다. 그러나 홉마다 인덱스 조회(B-트리 O(log E))와 중간 결과 물질화가 생기고, 가변 길이·최단 경로를 표현하기 장황하며, 옵티마이저가 경로 폭발을 예측하기 어렵다. 2~3홉·소규모면 RDBMS로 충분하고 깊은 탐색·경로 분석이 핵심이면 그래프 DB가 유리하다."
  ],
  [
   "그래프 DB가 유리한 질의와 불리한 질의, 대표 활용은?",
   "유리: 다단계 관계(친구의 친구, 공급망 n차 협력사), 경로·최단 경로, 패턴 매칭(사기 고리·순환 송금), 영향 범위 분석(의존성·권한 상속), 추천. 불리: 전체 집계·대량 스캔 분석, 단순 키 조회, 쓰기 대량 수집, 수평 분할이 필요한 초대형 데이터. 활용은 사기 탐지·추천·IT 자산/네트워크 토폴로지·지식 그래프·GraphRAG다."
  ]
 ],
 "notes": "## 1. 개념: 속성 그래프 vs RDF\n| 구분 | 속성 그래프(LPG) | RDF |\n|---|---|---|\n| 기본 단위 | 노드·관계 + 레이블 + 속성(키-값) | (주어, 술어, 목적어) 트리플 |\n| 식별 | 내부 ID | IRI(전역 식별자) |\n| 관계 속성 | 관계에 직접 | 재화 또는 RDF-star 같은 확장 |\n| 질의 | Cypher, Gremlin, GQL, SQL/PGQ | SPARQL |\n| 강점 | 운영형 탐색·경로 질의 | 데이터 통합·온톨로지·추론(RDFS·OWL) |\n| 제품 | Neo4j, Neptune(Gremlin·openCypher) | Neptune(SPARQL), 트리플 스토어 |\n\n- RDF를 관계형 트리플 테이블에 두면 SPARQL 기본 그래프 패턴 = 자기 조인이다(트리플 스토어는 SPO·POS·OSP 순열 인덱스를 둔다):\n\n~~~sql\nCREATE TABLE triple (s text, p text, o text, PRIMARY KEY (s, p, o));   -- SPO\nCREATE INDEX triple_pos ON triple (p, o, s);                            -- POS\nINSERT INTO triple VALUES\n  (':kim', 'rdf:type', ':Engineer'), (':kim', ':worksAt', ':acme'),\n  (':lee', 'rdf:type', ':Engineer'), (':lee', ':worksAt', ':globex'),\n  (':park', 'rdf:type', ':Manager'), (':park', ':worksAt', ':acme'),\n  (':acme', ':locatedIn', ':Austin'), (':globex', ':locatedIn', ':Seoul');\n-- SPARQL: SELECT ?who WHERE { ?who rdf:type :Engineer . ?who :worksAt ?c . ?c :locatedIn :Austin }\nSELECT t1.s AS who\nFROM triple t1\nJOIN triple t2 ON t2.s = t1.s AND t2.p = ':worksAt'\nJOIN triple t3 ON t3.s = t2.o AND t3.p = ':locatedIn' AND t3.o = ':Austin'\nWHERE t1.p = 'rdf:type' AND t1.o = ':Engineer';   -- → :kim (트리플 패턴 3개 = 자기 조인 3개)\n~~~\n\n## 2. 인접 무색인(index-free adjacency)\n- 네이티브 그래프 저장: 노드 레코드가 자기 관계 목록을 직접 가리킨다 → 한 홉 = 포인터 추적 O(1), 홉 비용이 전체 그래프 크기와 무관. 비네이티브(관계형·키-값 위 그래프 계층)는 홉마다 인덱스 조회 O(log n).\n\n~~~python\nimport random\nrandom.seed(3)\nDEG, HOPS = 8, 3\n\ndef bfs(neighbors, s):\n    frontier, seen = {s}, {s}\n    for _ in range(HOPS):\n        nxt = set()\n        for u in frontier:\n            for v in neighbors(u):\n                if v not in seen:\n                    seen.add(v); nxt.add(v)\n        frontier = nxt\n    return len(seen)\n\nfor n in (1_000, 10_000, 100_000):\n    adj = [[random.randrange(n) for _ in range(DEG)] for _ in range(n)]\n    edges = sorted((u, v) for u in range(n) for v in adj[u])   # 관계형 edge(src, dst) + src 인덱스\n    srcs = [u for u, _ in edges]\n    cost = {'adj': 0, 'idx': 0}\n\n    def by_pointer(u):                       # 인접 무색인: 노드가 이웃 목록을 직접 가리킴\n        cost['adj'] += len(adj[u])\n        return adj[u]\n\n    def by_index(u):                         # 인덱스 조회: 홉마다 이진 탐색(B-트리 대용)\n        lo, hi = 0, len(srcs)\n        while lo < hi:\n            mid = (lo + hi) // 2; cost['idx'] += 1\n            if srcs[mid] < u: lo = mid + 1\n            else: hi = mid\n        out = []\n        while lo < len(srcs) and srcs[lo] == u:\n            out.append(edges[lo][1]); lo += 1; cost['idx'] += 1\n        return out\n\n    r1, r2 = bfs(by_pointer, 0), bfs(by_index, 0)\n    assert r1 == r2\n    print(f'n={n:>7,} 3홉 도달 {r1:3d}  포인터 작업 {cost[\"adj\"]:4d}  인덱스 작업 {cost[\"idx\"]:4d}  비 {cost[\"idx\"] / cost[\"adj\"]:.2f}')\n# → n=  1,000 3홉 도달 428  포인터 작업  568  인덱스 작업 1490  비 2.62\n# → n= 10,000 3홉 도달 563  포인터 작업  584  인덱스 작업 1775  비 3.04\n# → n=100,000 3홉 도달 585  포인터 작업  584  인덱스 작업 2014  비 3.45\n~~~\n\n- 해석: 같은 3홉 탐색에서 포인터 방식 작업량은 n과 무관하게 일정, 인덱스 방식은 홉마다 log E가 붙어 n이 커질수록 벌어진다(디스크면 차이는 무작위 페이지 I/O로 더 커짐). 대가: 노드 기준 분할이 어려워 수평 확장이 힘들고, 슈퍼노드는 여전히 병목.\n\n## 3. 질의 언어와 표준\n~~~cypher\n// 1~3홉 팔로우 대상과 최단 경로 (Neo4j Cypher)\nMATCH (a:Person {name: 'A'})-[:FOLLOWS*1..3]->(b:Person)\nRETURN DISTINCT b.name;\nMATCH p = shortestPath((a:Person {name: 'A'})-[:FOLLOWS*]->(f:Person {name: 'F'}))\nRETURN [n IN nodes(p) | n.name] AS route;\n~~~\n\n- **Cypher**: Neo4j가 만든 선언적 패턴 언어, 2015년 openCypher로 공개(Neptune 등 지원). **Gremlin**: Apache TinkerPop의 단계별 순회 언어. **SPARQL**: W3C RDF 질의 언어.\n- **ISO GQL(ISO/IEC 39075:2024)**: 2024년 4월 발행된 제1판, SQL과 대등한 독립 그래프 데이터베이스 언어(그래프 생성·갱신·패턴 매칭). 2026년 정오표(Cor 1)가 발행됨.\n- **SQL/PGQ(ISO/IEC 9075-16:2023, 2023년 6월)**: SQL 파트 16. 기존 테이블 위에 읽기 전용 속성 그래프를 정의하고 FROM 절에서 패턴 매칭, 결과는 테이블 → 일반 SQL과 섞어 쓴다. Oracle Database 23ai가 지원하고, PostgreSQL은 구현이 진행 중이다(포함 릴리스는 확인 필요).\n\n~~~sql-norun\n-- SQL/PGQ (표준 문법, PostgreSQL 16에서는 실행 불가)\nCREATE PROPERTY GRAPH social\n  VERTEX TABLES (person KEY (id) LABEL person PROPERTIES (id, name))\n  EDGE TABLES (follows KEY (src, dst)\n    SOURCE KEY (src) REFERENCES person (id)\n    DESTINATION KEY (dst) REFERENCES person (id) LABEL follows PROPERTIES (since));\nSELECT * FROM GRAPH_TABLE (social\n  MATCH (a IS person WHERE a.name = 'A')-[f IS follows]->(b IS person)\n  COLUMNS (b.name AS name, f.since AS since));\n~~~\n\n## 4. 같은 질의를 관계형 재귀 CTE로\n~~~sql\nCREATE TABLE person (id int PRIMARY KEY, name text);\nCREATE TABLE follows (src int REFERENCES person, dst int REFERENCES person,\n                      since int, PRIMARY KEY (src, dst));\nINSERT INTO person VALUES (1, 'A'), (2, 'B'), (3, 'C'), (4, 'D'), (5, 'E'), (6, 'F');\nINSERT INTO follows VALUES (1, 2, 2020), (2, 3, 2021), (3, 1, 2022), (3, 4, 2023),\n                           (4, 5, 2021), (2, 5, 2024), (5, 6, 2025);\n-- Cypher의 [:FOLLOWS*1..3] = 홉마다 조인, 경로 배열로 순환(3→1) 차단\nWITH RECURSIVE reach(id, hops, path) AS (\n  SELECT 1, 0, ARRAY[1]\n  UNION ALL\n  SELECT f.dst, r.hops + 1, r.path || f.dst\n  FROM reach r JOIN follows f ON f.src = r.id\n  WHERE r.hops < 3 AND f.dst <> ALL (r.path)\n)\nSELECT p.name, min(hops) AS hops\nFROM reach r JOIN person p USING (id) WHERE id <> 1\nGROUP BY p.name ORDER BY hops, p.name;\n-- → (B,1) (C,2) (E,2) (D,3) (F,3)\n-- 최단 경로: PostgreSQL 14+ CYCLE 절로 순환 감지\nWITH RECURSIVE walk(dst, hops) AS (\n  SELECT dst, 1 FROM follows WHERE src = 1\n  UNION ALL\n  SELECT f.dst, w.hops + 1 FROM walk w JOIN follows f ON f.src = w.dst\n) CYCLE dst SET is_cycle USING route\nSELECT route, hops FROM walk WHERE dst = 6 AND NOT is_cycle ORDER BY hops LIMIT 1;\n-- → {(2),(5),(6)} | 3   (A→B→E→F, 시작 노드 제외)\n~~~\n\n| 질의 유형 | 그래프 DB | 관계형(재귀 CTE) |\n|---|---|---|\n| 1~2홉 이웃 | 빠름 | 인덱스 조인으로 충분 |\n| 가변 길이·최단 경로 | 패턴 한 줄, 포인터 추적 | 장황, 홉마다 조인·중간 결과 물질화 |\n| 패턴(사기 고리·순환) | 강함 | 자기 조인 폭발 |\n| 전체 집계·스캔 | 약함 | 강함(컬럼 저장이면 더) |\n| 수평 확장 | 어려움(그래프 분할) | 성숙(샤딩·분산 SQL) |\n\n## 5. 지식 그래프와 GraphRAG\n- 지식 그래프: 엔터티·관계를 온톨로지(스키마)로 정리한 그래프. 검색 증강 생성(RAG)에서 벡터 검색(ad-vector-db)이 놓치는 다단계 관계·전역 질문을 보완한다.\n- **GraphRAG**(Microsoft, 2024 논문): ① 문서 청크에서 LLM이 엔터티·관계 추출 → 그래프 ② Leiden 알고리즘으로 계층적 커뮤니티 탐지 ③ 커뮤니티별 요약 생성 ④ 전역 질문은 커뮤니티 요약에 맵-리듀스로 답. 색인 비용(LLM 호출)이 크고 추출 품질이 결과를 좌우한다.\n\n## 6. 실무 연결\n- 사기 탐지(공유 기기·계좌 고리), 추천, IT 자산·쿠버네티스 리소스 의존성/권한 상속 분석(RBAC 경로), 공급망.\n- 선택: 깊은 탐색이 핵심이면 Neo4j·Neptune, 관계형 데이터 위 가벼운 그래프 질의면 재귀 CTE 또는 SQL/PGQ 지원 DBMS. 그래프 DB 도입 시 슈퍼노드 모델링(관계 버킷팅)과 백업·클러스터 구성(인과적 일관성 등 제품별)을 확인.\n\n> 기술사 포인트: LPG vs RDF 비교표 → 인접 무색인 원리와 한계 → Cypher·GQL(ISO/IEC 39075:2024)·SQL/PGQ(ISO/IEC 9075-16:2023) 정리 → 재귀 CTE와 비교 → GraphRAG로 최신 동향을 맺는다.",
 "sum": "그래프 DB는 노드·관계·속성으로 관계 자체를 1급 데이터로 저장해 다단계 탐색·경로·패턴 질의에 강하다. 속성 그래프(Cypher·Gremlin·GQL)는 운영형 탐색, RDF(SPARQL)는 데이터 통합·추론에 맞고, 인접 무색인은 홉 비용을 그래프 크기와 무관하게 만들지만 수평 확장이 어렵다. 표준은 ISO GQL(39075:2024)과 SQL/PGQ(9075-16:2023)이며, 관계형은 재귀 CTE로 흉내 낼 수 있으나 깊은 탐색에서 불리하고, GraphRAG로 지식 그래프가 다시 주목받는다.",
 "essay": {
  "q": "그래프 데이터베이스에 대하여 가. 속성 그래프 모델과 RDF 모델 비교 나. 인접 무색인 저장 구조와 관계형 재귀 질의 대비 장단점 다. 그래프 질의 언어 표준(ISO GQL, SQL/PGQ)과 GraphRAG 등 활용 동향을 설명하시오.",
  "intro": "관계가 데이터의 핵심인 문제(다단계 연결·경로·패턴)는 조인으로 관계를 매번 재구성하는 관계형보다 관계를 저장하는 그래프 DB가 자연스럽다.",
  "body": [
   "속성 그래프(노드·관계·레이블·속성, Cypher·Gremlin) vs RDF(트리플·IRI·SPARQL·추론) 비교표",
   "인접 무색인: 홉당 O(1) 포인터 추적 vs 인덱스 조인 O(log n), 재귀 CTE(경로 배열·CYCLE)와의 비교, 슈퍼노드·수평 확장 한계",
   "ISO GQL(ISO/IEC 39075:2024)과 SQL/PGQ(ISO/IEC 9075-16:2023, CREATE PROPERTY GRAPH·GRAPH_TABLE), 제품 지원(Neo4j·Neptune·Oracle)",
   "활용: 사기 탐지·추천·의존성 분석·지식 그래프와 GraphRAG(엔터티 추출·커뮤니티 요약·맵-리듀스)"
  ],
  "concl": "SQL/PGQ로 관계형에서도 그래프 질의가 표준화되는 만큼, 깊은 탐색이 핵심 워크로드일 때만 전용 그래프 DB를 두고 나머지는 관계형+그래프 뷰로 단순화하는 것이 바람직하다.",
  "kw": [
   "속성 그래프",
   "RDF",
   "SPARQL",
   "인접 무색인",
   "Cypher",
   "GQL",
   "SQL/PGQ",
   "재귀 CTE",
   "GraphRAG"
  ]
 },
 "rel": [
  "ad-nosql",
  "md-advanced-sql",
  "ad-vector-db"
 ]
}
);
