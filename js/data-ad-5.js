/* 데이터베이스 코넬 노트 데이터 (ad5) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "ad-etl-pipeline",
 "s": "ad",
 "area": "빅데이터·파이프라인",
 "title": "ETL·ELT와 CDC·데이터 파이프라인",
 "kw": [
  "ETL",
  "ELT",
  "증분 추출",
  "고수위 표시",
  "CDC",
  "논리 디코딩",
  "멱등 적재",
  "정확히 한 번"
 ],
 "cues": [
  [
   "ETL과 ELT의 차이와 선택 기준은?",
   "ETL은 별도 엔진에서 변환한 정제본만 DW에 적재하고, ELT는 원본을 먼저 적재한 뒤 DW·레이크하우스의 MPP 엔진 안에서 SQL(dbt 등)로 변환한다. 저장·연산이 분리·저렴한 클라우드에서는 원본 보존·재처리가 쉬운 ELT가 주류이고, 민감정보를 적재 전에 반드시 제거해야 하거나 대상 연산 비용을 줄여야 하면 ETL(또는 적재 전 마스킹을 둔 혼합형)을 고른다."
  ],
  [
   "타임스탬프(고수위 표시) 증분 추출의 한계와 대책은?",
   "① 삭제를 감지 못 한다(소프트 삭제·주기적 전체 대사 필요) ② now()가 트랜잭션 시작 시각이라 늦게 커밋된 행이 HWM보다 과거 값으로 나타나 영원히 빠진다 ③ 시계 오차·같은 시각 경계 문제. 대책은 HWM보다 앞으로 겹쳐 읽는 lookback 창 + 키 기준 멱등 MERGE, 또는 커밋 순서를 보장하는 로그 기반 CDC다."
  ],
  [
   "PostgreSQL 로그 기반 CDC의 요건·동작·운영 위험은?",
   "wal_level=logical, max_replication_slots ≥ 1이 필요하고, 논리 복제 슬롯 + 출력 플러그인(test_decoding, pgoutput)이 WAL을 커밋된 트랜잭션 단위·커밋 순서로 행 변경(BEGIN/INSERT/UPDATE/DELETE/COMMIT)으로 디코딩한다. 슬롯은 소비자가 확인한 위치 이후 WAL을 보존하므로 소비자가 멈추면 디스크가 차고(max_slot_wal_keep_size로 제한), DDL은 디코딩되지 않아 스키마 변경을 따로 관리해야 한다. Debezium은 초기 스냅샷(op=r) 후 슬롯 스트리밍(c·u·d)하고 LSN 오프셋을 Kafka Connect에 저장한다."
  ],
  [
   "트리거 기반 CDC와 로그 기반 CDC를 비교하면?",
   "둘 다 삭제까지 잡지만, 트리거 CDC는 원천 트랜잭션 안에서 변경 테이블에 한 번 더 쓰므로 쓰기 지연·WAL·잠금 부담이 늘고 트리거 관리가 필요하다. 로그 기반은 이미 쓰인 WAL을 읽어 원천 부하가 거의 없고 커밋 순서가 보장되지만 슬롯·로그 보존과 권한(복제 권한, 관리형 DB 파라미터) 관리가 필요하다. 슬롯을 쓸 수 없는 환경이면 트리거(또는 아웃박스 테이블) 방식이 대안이다."
  ],
  [
   "멱등 적재란 무엇이고 PostgreSQL에서 어떻게 구현하는가?",
   "같은 입력을 여러 번 적재해도 결과가 한 번 적재한 것과 같은 성질로, 재시도·재처리·겹쳐 읽기를 안전하게 만든다. 업무 키 기준 MERGE(WHEN MATCHED AND 원천이 더 새 버전이면 UPDATE, NOT MATCHED면 INSERT) 또는 INSERT … ON CONFLICT (키) DO UPDATE … WHERE EXCLUDED.updated_at > 대상.updated_at으로 구현하고, 배치는 날짜 파티션 단위 삭제 후 재삽입(덮어쓰기)으로 만든다."
  ],
  [
   "파이프라인에서 \"정확히 한 번\"을 달성하는 방법은?",
   "전송 계층은 최소 한 번이 기본이므로 효과 기준 정확히 한 번을 설계한다. ① Kafka 멱등 생산자(생산자 ID + 시퀀스 번호)와 트랜잭션(read_committed) ② 외부 싱크는 소비 오프셋을 결과와 같은 저장소에 같은 트랜잭션으로 저장(2PC 불필요) ③ 싱크 쓰기를 업무 키 기준 멱등으로. 결과를 먼저 커밋하고 오프셋을 나중에 커밋하면 중복(최소 한 번), 반대로 하면 유실(최대 한 번)이다."
  ]
 ],
 "notes": "## 1. 개념\n- **ETL**(Extract-Transform-Load): 원천에서 추출 → 별도 엔진에서 변환 → 정제된 결과만 DW에 적재. **ELT**: 원본을 먼저 적재하고 DW·레이크하우스의 MPP 엔진 안에서 SQL로 변환(dbt가 대표 도구).\n- 전환 배경: 클라우드 DW·객체 저장소로 저장·연산이 분리·저렴해져 \"원본 보존 + 재변환\"이 가능해짐. 대신 원시 계층의 개인정보 통제가 과제.\n- **CDC**(Change Data Capture): 원천의 변경(삽입·갱신·삭제)만 커밋 순서대로 전달. 파이프라인(추출 → 품질 검사 → 변환 → 적재)은 **DAG**로 오케스트레이션.\n\n| 구분 | ETL | ELT |\n|---|---|---|\n| 변환 위치 | 별도 ETL 엔진 | 대상 DW 내부(SQL, dbt) |\n| 원본 보존 | 보통 안 함(정제본만) | 원시 계층에 보존 → 재처리 쉬움 |\n| 강점 | 민감정보 적재 전 제거, 대상 부하 적음 | 확장성, 변환 SQL 버전 관리·테스트 |\n| 약점 | 변환 변경 시 재추출, 병목 | 대상 연산 비용, 원시 데이터 거버넌스 |\n\n## 2. 추출 방식 비교\n| 방식 | 원리 | 삭제 감지 | 원천 부하 | 함정 |\n|---|---|---|---|---|\n| 전체 추출 | 매번 전체 복사·비교 | 비교로 가능 | 큼 | 대용량 불가 |\n| 증분(타임스탬프) | updated_at > 고수위 표시(HWM) | 불가(소프트 삭제 필요) | 인덱스 범위 스캔 | 늦은 커밋 유실, 시계 오차 |\n| 트리거 CDC | 트리거가 변경 테이블에 기록 | 가능 | 쓰기마다 추가 쓰기 | 쓰기 지연 증가 |\n| 로그 기반 CDC | WAL·binlog·redo 디코딩 | 가능 | 거의 없음 | 슬롯·로그 보존, 스키마 변경 |\n\n- 타임스탬프 함정: now()는 **트랜잭션 시작 시각**이라, 09:50에 시작해 10:10에 커밋된 행은 HWM(10:05)보다 과거 값으로 늦게 보여 영원히 빠진다. 대책: **lookback 창 + 멱등 적재**, 또는 로그 기반 CDC.\n\n~~~sql\nCREATE TABLE src (id int PRIMARY KEY, amount int, updated_at timestamptz NOT NULL);\nCREATE TABLE dw  (id int PRIMARY KEY, amount int, updated_at timestamptz);\nCREATE TABLE wm  (job text PRIMARY KEY, hwm timestamptz);\nINSERT INTO wm VALUES ('orders', '-infinity');\nINSERT INTO src VALUES (1, 100, '2026-12-01 09:00Z'), (2, 200, '2026-12-01 09:05Z'), (3, 300, '2026-12-01 09:10Z');\n-- 추출 → 스테이징 → MERGE(멱등) → HWM 전진을 한 트랜잭션으로\nCREATE FUNCTION run_etl(lookback interval DEFAULT '0') RETURNS text LANGUAGE plpgsql AS $$\nDECLARE n_ext int; n_mrg int;\nBEGIN\n  CREATE TEMP TABLE stg ON COMMIT DROP AS\n    SELECT * FROM src WHERE updated_at > (SELECT hwm FROM wm WHERE job = 'orders' FOR UPDATE) - lookback;\n  GET DIAGNOSTICS n_ext = ROW_COUNT;\n  MERGE INTO dw t USING stg s ON t.id = s.id\n  WHEN MATCHED AND s.updated_at > t.updated_at THEN UPDATE SET amount = s.amount, updated_at = s.updated_at\n  WHEN NOT MATCHED THEN INSERT VALUES (s.id, s.amount, s.updated_at);\n  GET DIAGNOSTICS n_mrg = ROW_COUNT;\n  UPDATE wm SET hwm = greatest(hwm, (SELECT max(updated_at) FROM stg)) WHERE job = 'orders';\n  RETURN format('추출 %s, 반영 %s', n_ext, n_mrg);\nEND $$;\nSELECT run_etl();                -- → 추출 3, 반영 3 (HWM 09:10)\nUPDATE src SET amount = 250, updated_at = '2026-12-01 10:00Z' WHERE id = 2;\nINSERT INTO src VALUES (4, 400, '2026-12-01 10:05Z');\nSELECT run_etl();                -- → 추출 2, 반영 2 (HWM 10:05)\nSELECT run_etl('1 hour');        -- → 추출 3, 반영 0 : 재추출해도 불변(멱등)\nINSERT INTO src VALUES (5, 500, '2026-12-01 09:50Z');   -- 늦게 커밋된 행\nSELECT run_etl();                -- → 추출 0, 반영 0 : 유실!\nSELECT run_etl('1 hour');        -- → 추출 4, 반영 1 : lookback이 구제\nDELETE FROM src WHERE id = 1;\nSELECT run_etl('1 hour');        -- → 추출 4, 반영 0\nSELECT array_agg(id ORDER BY id) FROM dw;   -- → {1,2,3,4,5} : 삭제는 감지 못 함\n-- 같은 멱등 적재: INSERT … ON CONFLICT (id) DO UPDATE … WHERE EXCLUDED.updated_at > dw.updated_at\n~~~\n\n## 3. 로그 기반 CDC — PostgreSQL 논리 디코딩과 Debezium\n- WAL을 **논리 복제 슬롯** + 출력 플러그인(test_decoding, pgoutput)으로 행 변경으로 디코딩. 조건 wal_level=logical, max_replication_slots ≥ 1. 슬롯은 소비자 확인 위치 이후 WAL을 보존하므로 **소비자가 멈추면 디스크가 찬다**(PG 13+ max_slot_wal_keep_size로 제한).\n- 공식 문서 예시 형식(검사 서버가 wal_level=replica라 실행 안 함).\n\n~~~sql-norun\nSELECT pg_create_logical_replication_slot('regression_slot', 'test_decoding');\n-- (data에 2행을 한 트랜잭션으로 INSERT 후)\nSELECT * FROM pg_logical_slot_get_changes('regression_slot', NULL, NULL);\n-- BEGIN 10298\n-- table public.data: INSERT: id[integer]:1 data[text]:'1'\n-- table public.data: INSERT: id[integer]:2 data[text]:'2'\n-- COMMIT 10298   ← 커밋된 트랜잭션만 커밋 순서대로(DDL 제외)\n~~~\n\n- **Debezium** PostgreSQL 커넥터: 초기 일관 스냅샷(op=r) → 슬롯 스트리밍(op=c·u·d), 이벤트에 before/after/source, 오프셋(LSN)은 Kafka Connect가 저장해 재시작 시 이어 읽는다(중복 가능 → 소비자 멱등). 플러그인은 pgoutput(PG 10+ 내장) 또는 decoderbufs.\n- 슬롯을 못 쓰면 트리거 CDC로 같은 이벤트(c/u/d, before/after)를 만든다. 소비자는 오프셋 이후 변경을 **키별 최신 1건으로 압축**해 적용.\n\n~~~sql\nCREATE TABLE customers (id int PRIMARY KEY, name text, tier text);\nCREATE TABLE cdc_log (seq bigserial PRIMARY KEY, op char(1), pk int, before jsonb, after jsonb);\nCREATE FUNCTION capture() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN\n  INSERT INTO cdc_log(op, pk, before, after)   -- INSERT→c, UPDATE→u, DELETE→d; 없는 OLD·NEW는 NULL\n  VALUES (lower(left(replace(TG_OP, 'INSERT', 'c'), 1)), coalesce(NEW.id, OLD.id), to_jsonb(OLD), to_jsonb(NEW));\n  RETURN NULL;\nEND $$;\nCREATE TRIGGER trg_cdc AFTER INSERT OR UPDATE OR DELETE ON customers\n  FOR EACH ROW EXECUTE FUNCTION capture();\nINSERT INTO customers VALUES (1, 'Kim', 'silver'), (2, 'Lee', 'gold'), (3, 'Park', 'silver');\nBEGIN; UPDATE customers SET tier = 'gold' WHERE id = 1; DELETE FROM customers WHERE id = 3; COMMIT;\nUPDATE customers SET tier = 'vip' WHERE id = 1;\nSELECT string_agg(op || pk, ' ' ORDER BY seq) FROM cdc_log;   -- → c1 c2 c3 u1 d3 u1\nCREATE TABLE replica (LIKE customers INCLUDING ALL);\nCREATE TABLE cdc_offset (consumer text PRIMARY KEY, last_seq bigint);\nINSERT INTO cdc_offset VALUES ('replica', 0);\nBEGIN;   -- 적용과 오프셋 전진을 한 트랜잭션에\nMERGE INTO replica r\nUSING (SELECT DISTINCT ON (pk) pk, op, after FROM cdc_log\n       WHERE seq > (SELECT last_seq FROM cdc_offset WHERE consumer = 'replica')\n       ORDER BY pk, seq DESC) c ON r.id = c.pk\nWHEN MATCHED AND c.op = 'd' THEN DELETE\nWHEN MATCHED THEN UPDATE SET name = c.after->>'name', tier = c.after->>'tier'\nWHEN NOT MATCHED AND c.op <> 'd' THEN INSERT VALUES (c.pk, c.after->>'name', c.after->>'tier');\nUPDATE cdc_offset SET last_seq = (SELECT max(seq) FROM cdc_log) WHERE consumer = 'replica';\nCOMMIT;\nSELECT * FROM replica ORDER BY id;   -- → (1,Kim,vip) (2,Lee,gold) : 삭제까지 반영\n~~~\n\n## 4. 멱등 적재와 \"정확히 한 번\"\n- Kafka 기본은 최소 한 번이고, 0.11부터 멱등 생산자(생산자 ID + 시퀀스 번호)와 트랜잭션(read_committed)을 제공한다. 외부 싱크는 **오프셋을 결과와 같은 곳에 같은 트랜잭션으로 저장**해야 효과상 정확히 한 번이 된다(2PC 불필요). 처리 도중 종료 후 재시작하면:\n\n| 싱크 설계 | 재시작 후 결과 | 보장 |\n|---|---|---|\n| 결과 즉시 커밋 → 오프셋 나중 커밋 | 같은 구간 재처리 → 중복 | 최소 한 번 |\n| 오프셋 먼저 커밋 → 결과 처리 | 미처리 구간 건너뜀 → 유실 | 최대 한 번 |\n| 결과+오프셋 한 트랜잭션, 키 기준 MERGE | 롤백 후 재처리, 중복 키 무시 | 효과상 정확히 한 번 |\n\n## 5. 품질·오케스트레이션·dbt·리버스 ETL\n- **품질 검사**: 완전성(NULL)·유효성(범위·형식)·유일성(키)·정합성(참조·합계 대사)·적시성(신선도 SLA). 실패 시 중단 / 격리(quarantine) 후 진행 / 경고를 정책으로 정한다.\n- **오케스트레이션**: Airflow는 DAG로 의존·재시도·백필·스케줄을 관리한다(3.0, 2025-04 GA: DAG 버전 관리, 자산·이벤트 기반 스케줄링). 태스크는 날짜 파티션 덮어쓰기로 **재실행해도 같은 결과(멱등)** 가 되게 설계한다.\n- **dbt**: SELECT로 모델을 정의, ref()로 의존 DAG 생성, 증분 모델(unique_key → MERGE)과 테스트(not_null·unique). **모델 계약**(contract enforced)은 열 이름·타입을 빌드 전에 검사하고 제약을 DDL에 넣어 생산자-소비자 간 **데이터 계약**을 구현한다.\n- **배치 vs 스트리밍**: 처리량·단순성 vs 초~분 지연(CDC → Kafka → Flink·싱크).\n- **리버스 ETL**: DW의 정제 결과(고객 점수 등)를 CRM 같은 운영 시스템으로 되돌려 보냄.\n\n## 6. 실무 연결·최신 동향\n- 관리형 PostgreSQL CDC: 파라미터 그룹에서 논리 복제를 켜고, 슬롯별 보존 WAL 크기(pg_replication_slots)를 경보에 넣는다. 장애 조치 후 슬롯 유지 여부는 버전·서비스마다 달라 확인 필요.\n- 쿠버네티스에서는 Kafka·Debezium을 오퍼레이터로 운영하고, 스키마 변경은 레지스트리 호환성 규칙·데이터 계약으로 통제한다.\n\n> 기술사 포인트: 추출 방식 4가지를 \"삭제 감지·원천 부하·유실 위험\" 축으로 비교하고, 늦은 커밋 유실 → lookback + 멱등 MERGE, 로그 기반 CDC(슬롯·WAL 보존) → 오프셋과 결과를 한 트랜잭션에 저장하는 정확히 한 번 설계로 이어 쓰면 변별력이 생긴다.",
 "sum": "ETL은 변환 후 적재, ELT는 원본 적재 후 대상 엔진에서 변환하며 클라우드에서는 원본 보존·재처리가 쉬운 ELT가 주류다. 증분 추출은 타임스탬프 방식의 삭제 미감지·늦은 커밋 유실 때문에 lookback + 멱등 MERGE나 로그 기반 CDC(논리 디코딩·Debezium)로 보완하고, 오프셋을 결과와 한 트랜잭션에 저장해 효과상 정확히 한 번을 만든다.",
 "essay": {
  "q": "CDC 기반 데이터 파이프라인에 대하여 가. ETL과 ELT의 비교 나. 추출 방식(전체·타임스탬프 증분·트리거·로그 기반 CDC) 비교와 증분 추출의 유실 문제 다. 멱등 적재와 정확히 한 번 처리를 위한 설계 방안을 설명하시오.",
  "intro": "분석·AI 수요로 원천 변경을 지연 없이 정확하게 옮기는 파이프라인이 핵심 인프라가 되었고, 그 신뢰성은 추출 방식과 적재의 멱등성이 좌우한다.",
  "body": [
   "ETL vs ELT: 변환 위치, 원본 보존, 민감정보 처리, 비용 구조와 선택 기준(혼합형 포함)",
   "추출 방식 비교표: 삭제 감지·원천 부하·지연·함정, 고수위 표시와 now()=트랜잭션 시작 시각으로 인한 늦은 커밋 유실 → lookback 창",
   "로그 기반 CDC: 논리 복제 슬롯·출력 플러그인(pgoutput), Debezium 스냅샷→스트리밍, 슬롯 WAL 보존 위험과 감시",
   "멱등 적재(MERGE·ON CONFLICT, 파티션 덮어쓰기)와 정확히 한 번: 멱등 생산자·트랜잭션, 오프셋을 결과와 한 트랜잭션에 저장, 품질 검사와 격리"
  ],
  "concl": "전송은 최소 한 번을 전제로 하고 싱크를 멱등·트랜잭션 오프셋으로 설계하는 것이, 비용이 큰 분산 트랜잭션보다 현실적이고 견고한 정확히 한 번 구현이다.",
  "kw": [
   "ELT",
   "고수위 표시",
   "삭제 감지",
   "논리 디코딩",
   "복제 슬롯",
   "Debezium",
   "MERGE",
   "멱등",
   "오프셋"
  ]
 },
 "rel": [
  "ad-dw",
  "ad-replication",
  "ad-lakehouse"
 ]
},
{
 "id": "ad-lakehouse",
 "s": "ad",
 "area": "빅데이터·파이프라인",
 "title": "데이터 레이크와 레이크하우스",
 "kw": [
  "데이터 레이크",
  "데이터 늪",
  "레이크하우스",
  "Apache Iceberg",
  "Delta Lake",
  "Apache Hudi",
  "Parquet",
  "메달리온"
 ],
 "cues": [
  [
   "데이터 레이크의 문제와 레이크하우스의 정의는?",
   "레이크는 원본을 객체 저장소에 파일로 쌓고 읽을 때 스키마를 적용(schema-on-read)해 싸고 유연하지만, 트랜잭션·스키마 강제·메타데이터 관리가 없어 데이터 늪이 되기 쉽고, 레이크 + DW 2계층은 지연·이중 비용·불일치를 낳는다. 레이크하우스(Armbrust 외, CIDR 2021)는 개방형 파일 포맷(Parquet) 위에 트랜잭션 메타데이터 계층을 얹어 ACID·시간 여행·스키마 강제를 제공하고 캐시·통계로 DW급 성능을 내며 ML이 파일을 직접 읽게 한 구조다."
  ],
  [
   "오픈 테이블 포맷이 객체 저장소 위에서 ACID를 제공하는 원리는?",
   "데이터 파일은 불변이고, 변경은 새 데이터 파일과 새 메타데이터를 쓴 뒤 \"현재 메타데이터 포인터\"를 원자적으로 교체해 커밋한다(Iceberg는 카탈로그의 compare-and-swap, Delta는 다음 버전 커밋 파일 생성이 원자성 단위). 독자는 시작 시점 스냅샷을 계속 보므로 스냅샷 격리이고, 동시 작성자는 낙관적 동시성 제어로 기준 버전이 바뀌면 재검증·재시도한다. 실패 커밋이 남긴 파일은 고아 파일 정리로 지운다."
  ],
  [
   "Iceberg의 메타데이터 계층과 시간 여행·스키마 진화 원리는?",
   "카탈로그 → 메타데이터 파일(JSON: 스키마·파티션 사양·스냅샷 목록) → 매니페스트 리스트(스냅샷당 1개, 매니페스트별 파티션 통계) → 매니페스트(Avro: 데이터 파일 경로·열 통계) → 데이터 파일. 옛 스냅샷의 매니페스트 리스트를 따라가면 그 시점 파일 집합이 나오므로 시간 여행이 되고(만료 전까지), 열을 이름·위치가 아닌 필드 ID로 식별해 이름 변경·삭제·재정렬에도 옛 파일을 다시 쓰지 않는다. 파티션은 숨은 파티셔닝으로 값 변환을 메타데이터에 두어 파티션 진화가 가능하다."
  ],
  [
   "Iceberg·Delta Lake·Hudi를 비교하면?",
   "Iceberg: 메타데이터 JSON + Avro 매니페스트 트리, 카탈로그 CAS, 필드 ID 스키마 진화·숨은 파티셔닝, v3에서 이진 삭제 벡터·행 계보·variant 타입. Delta: _delta_log의 버전별 JSON 커밋 + Parquet 체크포인트, 삭제 벡터·열 매핑, txn 액션으로 스트리밍 멱등 쓰기. Hudi: 타임라인(1.0부터 LSM 트리), 레코드 키 기반 upsert·증분 질의, Copy-on-Write(파일 재작성)와 Merge-on-Read(로그 파일 + 컴팩션) 테이블 유형."
  ],
  [
   "Parquet 파일 구조와 이를 활용한 질의 최적화는?",
   "\"PAR1\" 매직 → 로우 그룹(행의 수평 분할) → 열별 컬럼 청크(연속 저장) → 페이지(압축·인코딩 최소 단위) → 푸터(파일 메타데이터) + 길이 + \"PAR1\". 메타데이터를 뒤에 써서 단일 패스 기록이 가능하다. 독자는 열 통계(min/max·null 수)로 로우 그룹을 건너뛰고(술어 푸시다운), 필요한 열만 읽는다(프로젝션). 데이터를 필터 열로 정렬·클러스터링(Z-order 등)하면 건너뛰기 효율이 크게 오른다(시뮬레이션: 10개 → 1개 로우 그룹)."
  ],
  [
   "메달리온 아키텍처와 레이크하우스 운영 시 주의점은?",
   "브론즈(원본 그대로 + 수집 메타데이터, 추가만, 재처리 기준점) → 실버(형 변환·정제·중복 제거·검증, 불량 격리) → 골드(비즈니스 집계·차원 모델). 운영에서는 스트리밍 적재가 만드는 작은 파일 문제를 컴팩션(rewrite data files·OPTIMIZE)으로, 메타데이터 증가를 스냅샷 만료로, 실패 커밋 잔여물을 고아 파일 정리로 관리하고, 카탈로그(Iceberg REST 카탈로그 사양 구현체, Unity Catalog 등)로 권한·계보를 통제한다."
  ]
 ],
 "notes": "## 1. 개념 — 레이크에서 레이크하우스로\n- **데이터 레이크**: 모든 형태의 원본을 객체 저장소(S3·HDFS)에 파일로 쌓고 읽을 때 스키마 적용(schema-on-read). 싸고 유연하지만 트랜잭션·스키마 강제·메타데이터 관리가 없어 **데이터 늪(data swamp)** 이 되기 쉽다.\n- 2계층(레이크 → DW 재적재)의 문제: 데이터 지연, 이중 저장·비용, 불일치, ML 도구가 DW 데이터를 직접 못 읽음.\n- **레이크하우스**(Armbrust 외, CIDR 2021): **개방형 파일 포맷(Parquet)** 위에 **트랜잭션 메타데이터 계층**을 얹어 ACID·시간 여행·스키마 강제를 제공하고, 캐시·통계로 DW급 성능을 내며 ML이 파일을 직접 읽게 한 구조.\n\n## 2. 오픈 테이블 포맷의 원리 — \"파일 목록을 트랜잭션으로 관리\"\n- 데이터 파일은 **불변**. 변경 = 새 파일 + 새 메타데이터를 쓰고 **현재 메타데이터 포인터를 원자적으로 교체**(Iceberg: 카탈로그 CAS, Delta: 다음 버전 커밋 파일 생성이 원자성 단위). 독자는 읽기 시작한 스냅샷을 계속 본다(스냅샷 격리).\n- 충돌은 **낙관적 동시성 제어**로: 기준 버전이 바뀌면 재검증 후 재시도. 실패 커밋의 파일은 고아 파일 정리, 오래된 스냅샷은 만료(Delta VACUUM 기본 보존 7일)로 지운다.\n- Iceberg 계층: 카탈로그 → 메타데이터 파일(JSON: 스키마·파티션 사양·스냅샷) → 매니페스트 리스트(스냅샷당 1개, 파티션 통계) → 매니페스트(Avro: 데이터 파일·열 통계) → 데이터 파일. 아래는 이를 축소한 시뮬레이션.\n\n~~~python\nimport json, itertools\nstore, catalog, seq = {}, {'t': None}, itertools.count(1)   # 객체 저장소(불변 파일) · 카탈로그(가변 포인터 하나)\n\ndef put(kind, obj):\n    path = f'{kind}-{next(seq)}'          # 항상 새 경로에 쓴다: 덮어쓰기 없음\n    store[path] = json.dumps(obj)\n    return path\n\nget = lambda p: json.loads(store[p])\n\ndef load():\n    p = catalog['t']\n    return p, get(p) if p else {'schema': {}, 'snaps': []}\n\ndef commit(base, meta, op=None, entries=None):\n    if entries is not None:               # 새 매니페스트 + 새 매니페스트 리스트(기존 매니페스트 재사용) + 새 스냅샷\n        prev = get(meta['snaps'][-1]['mlist']) if meta['snaps'] else []\n        snap = {'id': len(meta['snaps']) + 1, 'op': op, 'mlist': put('snap', prev + [put('manifest', entries)])}\n        meta = dict(meta, snaps=meta['snaps'] + [snap])\n    if catalog['t'] != base:              # 원자적 CAS: 읽은 기준이 아직 현재일 때만 교체\n        return False\n    catalog['t'] = put('metadata', meta)\n    return True\n\ndef scan(snap_id=None):\n    meta = load()[1]\n    snap = meta['snaps'][(snap_id or len(meta['snaps'])) - 1]\n    entries = [e for m in get(snap['mlist']) for e in get(m)]\n    dv = {tuple(p) for e in entries if e['k'] == 'dv' for p in get(e['path'])}\n    name = {fid: n for n, fid in meta['schema'].items()}       # 필드 ID → 현재 이름\n    return [{name[f]: r.get(f) for f in name} for e in entries if e['k'] == 'data'\n            for i, r in enumerate(get(e['path'])) if (e['path'], i) not in dv]\n\ndef append(rows, base=None):\n    bp, meta = base or load()\n    df = put('data', [{meta['schema'][c]: v for c, v in r.items()} for r in rows])\n    return commit(bp, meta, 'append', [{'k': 'data', 'path': df}])\n\ndef delete(key):                          # 삭제 벡터: 데이터 파일은 그대로, (파일, 행 위치)만 기록\n    bp, meta = load()\n    files = [e['path'] for m in get(meta['snaps'][-1]['mlist']) for e in get(m) if e['k'] == 'data']\n    pos = [(f, i) for f in files for i, r in enumerate(get(f)) if r[meta['schema']['id']] == key]\n    return commit(bp, meta, 'delete', [{'k': 'dv', 'path': put('dv', pos)}])\n\nbp, meta = load(); commit(bp, dict(meta, schema={'id': '1', 'amount': '2'}))\nappend([{'id': 'o1', 'amount': 100}, {'id': 'o2', 'amount': 200}])\nappend([{'id': 'o3', 'amount': 300}])\ndelete('o2')\nprint([(s['id'], s['op']) for s in load()[1]['snaps']])       # → [(1, 'append'), (2, 'append'), (3, 'delete')]\nprint([r['id'] for r in scan()], [r['id'] for r in scan(2)])  # → ['o1', 'o3'] ['o1', 'o2', 'o3'] (시간 여행)\n\nbp, meta = load()                         # 스키마 진화: 이름 변경 + 열 추가, 옛 파일은 그대로\ncommit(bp, dict(meta, schema={'id': '1', 'total': '2', 'channel': '3'}))\nprint(scan()[0])                          # → {'id': 'o1', 'total': 100, 'channel': None}\n\nbase = load()                             # 낙관적 동시성: 같은 기준에서 두 작성자가 커밋\na = append([{'id': 'o4', 'total': 40}], base)\nb = append([{'id': 'o5', 'total': 50}], base)                 # 패배 → 최신 메타데이터 위에서 재시도\nprint(a, b, append([{'id': 'o5', 'total': 50}]), [r['id'] for r in scan()])\n# → True False True ['o1', 'o3', 'o4', 'o5']\nprint(sum(k.startswith('data') for k in store))               # → 5 (그중 1개는 실패 커밋이 남긴 고아 파일)\n~~~\n\n| 항목 | Apache Iceberg | Delta Lake | Apache Hudi |\n|---|---|---|---|\n| 메타데이터 | 메타데이터 JSON → 매니페스트 리스트 → 매니페스트(Avro) | _delta_log/ 버전별 JSON 커밋 + Parquet 체크포인트 | .hoodie 타임라인(1.0부터 LSM 트리 타임라인) |\n| 커밋 원자성 | 카탈로그 포인터 CAS | 다음 버전 파일 배타 생성 | 타임라인 instant 완료 |\n| 행 수준 변경 | v2 삭제 파일, v3 이진 삭제 벡터 | 삭제 벡터(Deletion Vectors) | Copy-on-Write / Merge-on-Read(로그 파일 + 컴팩션) |\n| 스키마 진화 | 필드 ID 기반(이름 변경·재정렬 안전) | 열 매핑(Column Mapping) 기능 | 스키마 진화 지원 |\n| 강점 | 숨은 파티셔닝·파티션 진화, 엔진 중립 | Spark·Databricks 생태계, 스트리밍 멱등(txn) | 키 기반 upsert·증분 질의(CDC 수집) |\n\n- **필드 ID로 스키마 진화하는 이유**: 이름 매핑은 이름 변경 시 옛 파일을 못 읽고, 위치 매핑은 열 삭제·재정렬 시 엉뚱한 열을 읽는다.\n- **CoW vs MoR**: Copy-on-Write는 파일 전체 재작성(쓰기 증폭↑, 읽기 단순), Merge-on-Read(삭제 벡터·로그)는 쓰기가 싸지만 읽을 때 병합 → 주기적 컴팩션 필요.\n\n## 3. Parquet·ORC — 컬럼형 파일 구조와 건너뛰기\n- Parquet: \"PAR1\" 매직 → **로우 그룹**(행의 수평 분할) → 열마다 **컬럼 청크**(연속 저장) → **페이지**(압축·인코딩 최소 단위) → 끝에 파일 메타데이터(푸터) + 길이 + \"PAR1\". 메타데이터를 뒤에 써서 한 번에 순차 기록이 가능하다. ORC는 스트라이프·인덱스 스트라이드 구조로 같은 역할.\n- 독자는 열 통계(min/max·null 수)로 로우 그룹을 건너뛰고(술어 푸시다운) 필요한 열만 읽는다. **정렬·클러스터링(Z-order 등)** 이 건너뛰기 효율을 좌우한다.\n\n~~~python\nimport random\nrandom.seed(7)\nrows = [(random.randrange(10_000), random.randrange(1000)) for _ in range(100_000)]  # (customer_id, amount)\n\ndef row_groups(data, size=10_000):\n    # 로우 그룹마다 열 청크 통계(min/max)를 푸터에 기록\n    return [(min(r[0] for r in g), max(r[0] for r in g), g)\n            for g in (data[i:i + size] for i in range(0, len(data), size))]\n\ndef query(groups, lo, hi):\n    read = [g for mn, mx, g in groups if not (mx < lo or mn > hi)]   # 통계로 건너뛰기\n    hits = sum(lo <= c <= hi for g in read for c, _ in g)\n    return len(read), hits\n\nprint('비정렬:', query(row_groups(rows), 4200, 4299))          # → 비정렬: (10, 1007)\nprint('정렬  :', query(row_groups(sorted(rows)), 4200, 4299))  # → 정렬  : (1, 1007)\n~~~\n\n## 4. 메달리온 아키텍처\n| 계층 | 내용 | 규칙 |\n|---|---|---|\n| 브론즈 | 원본 그대로 + 수집 메타데이터 | 추가만(append-only), 재처리 기준점 |\n| 실버 | 형 변환·정제·중복 제거·검증(불량은 격리) | 기업 공통 정제 데이터 |\n| 골드 | 비즈니스 집계·차원 모델 | 소비 목적별 마트 |\n\n\n## 5. 카탈로그와 최신 동향(공식 출처 확인분)\n- 카탈로그는 테이블 이름 → 현재 메타데이터 포인터, 권한·계보를 관리한다. **Iceberg REST 카탈로그** 사양이 엔진 간 공통 인터페이스로 자리 잡았다.\n- Databricks가 Unity Catalog를 오픈소스(Apache 2.0)로 공개하고 LF AI & Data에 기부(2024-06), Delta·Iceberg REST·HMS 인터페이스 지원. **Apache Polaris**는 2024-08 인큐베이터에 들어가 2026-02 최상위 프로젝트로 졸업, Iceberg REST 카탈로그 사양의 벤더 중립 구현.\n- Databricks는 2024-06 Iceberg 창시자들이 세운 Tabular 인수를 발표하며 Delta·Iceberg 상호 운용(UniForm)을 내세웠다. Hudi 1.0은 2024-12 발표(LSM 타임라인, 비차단 동시성 제어, 보조 인덱스).\n- Iceberg 포맷 v3: 나노초 타임스탬프, variant·geometry·geography 타입, 열 기본값, 행 계보(row lineage), 이진 삭제 벡터, 테이블 암호화 키. v4는 개발 중(메타데이터 구조 재편).\n\n## 6. 실무 연결\n- 운영 핵심은 **작은 파일 문제**: 스트리밍 적재는 파일을 잘게 만들어 계획·열기 비용이 커진다 → 주기적 컴팩션(rewrite data files / OPTIMIZE), 스냅샷 만료, 고아 파일 정리를 스케줄링한다.\n- 쿠버네티스 위 Trino·Spark + S3 호환 저장소 + REST 카탈로그 구성이 흔하다. 객체 저장소엔 원자적 rename이 없어 커밋 원자성을 카탈로그가 맡는다.\n\n> 기술사 포인트: 레이크(schema-on-read, 늪) → 2계층의 한계 → 레이크하우스(개방형 포맷 + 트랜잭션 메타데이터 계층)로 논리를 세우고, \"불변 파일 + 메타데이터 포인터 원자 교체 + 낙관적 동시성\"이라는 공통 원리와 3대 포맷 비교표, 통계 기반 건너뛰기를 함께 쓰면 고득점이다.",
 "sum": "레이크하우스는 객체 저장소의 개방형 파일(Parquet) 위에 트랜잭션 메타데이터 계층을 얹어 레이크의 비용·유연성과 DW의 ACID·성능을 결합한 구조다. Iceberg·Delta·Hudi는 불변 파일 + 메타데이터 포인터 원자 교체 + 낙관적 동시성이라는 공통 원리로 스냅샷·시간 여행·스키마 진화를 제공하고, 성능은 컬럼 통계 기반 건너뛰기·클러스터링·컴팩션이 좌우한다.",
 "essay": {
  "q": "레이크하우스(Lakehouse)에 대하여 가. 데이터 레이크와 2계층(레이크+DW) 구조의 문제점 나. 오픈 테이블 포맷의 메타데이터 계층과 ACID·시간 여행·스키마 진화 원리 다. Apache Iceberg·Delta Lake·Apache Hudi 비교와 운영 고려사항을 설명하시오.",
  "intro": "데이터 레이크의 저비용·개방성과 데이터 웨어하우스의 신뢰성·성능을 하나의 저장 계층에서 얻으려는 요구가 레이크하우스와 오픈 테이블 포맷을 낳았다.",
  "body": [
   "레이크의 schema-on-read와 데이터 늪, 2계층의 지연·이중 비용·불일치, CIDR 2021 레이크하우스 정의(개방형 포맷 + 메타데이터 계층 + 성능 최적화)",
   "불변 데이터 파일, 메타데이터 포인터 원자 교체(CAS), 스냅샷 격리·시간 여행, 낙관적 동시성, 필드 ID 기반 스키마 진화",
   "Iceberg(매니페스트 트리, 숨은 파티셔닝, v3 삭제 벡터)·Delta(_delta_log, 체크포인트, 삭제 벡터)·Hudi(타임라인, CoW/MoR) 비교표",
   "Parquet 로우 그룹·통계 건너뛰기, 메달리온, 작은 파일 컴팩션·스냅샷 만료·고아 파일 정리, 카탈로그(Iceberg REST, Unity Catalog, Polaris)"
  ],
  "concl": "포맷 선택보다 카탈로그 중심의 상호 운용성과 테이블 유지보수 자동화가 장기 운영 비용을 결정하므로, 엔진 중립 카탈로그와 유지보수 작업을 플랫폼 기능으로 표준화해야 한다.",
  "kw": [
   "데이터 늪",
   "메타데이터 계층",
   "스냅샷",
   "시간 여행",
   "낙관적 동시성",
   "스키마 진화",
   "삭제 벡터",
   "Copy-on-Write",
   "컴팩션"
  ]
 },
 "rel": [
  "ad-etl-pipeline",
  "ad-olap",
  "ad-bigdata"
 ]
},
{
 "id": "ad-bigdata",
 "s": "ad",
 "area": "빅데이터·파이프라인",
 "title": "빅데이터 처리: 하둡·스파크·스트림 처리",
 "kw": [
  "HDFS",
  "MapReduce",
  "셔플",
  "RDD",
  "와이드 의존성",
  "이벤트 시간",
  "워터마크",
  "카파 아키텍처"
 ],
 "cues": [
  [
   "HDFS의 구조와 블록 복제 배치 정책은?",
   "네임노드가 네임스페이스와 블록 위치 메타데이터를 관리하고(변경은 EditLog, 전체 이미지는 FsImage, 체크포인트로 병합), 데이터노드가 블록(기본 128MB)을 저장하며 하트비트·블록 리포트를 보낸다. 복제 계수 3이면 첫째 복제본은 작성자 노드(또는 같은 랙), 둘째는 다른 랙, 셋째는 둘째와 같은 원격 랙의 다른 노드에 두어 랙 간 쓰기 트래픽을 줄이면서 랙 장애를 견딘다. 작은 파일이 많으면 네임노드 메모리가 병목이다."
  ],
  [
   "MapReduce의 동작 단계와 컴바이너·파티셔너의 역할, 한계는?",
   "map(k1,v1)→list(k2,v2) → 셔플(파티셔너 hash(k2) mod R로 리듀서 배정, 정렬·그룹) → reduce(k2, list(v2)). 컴바이너는 맵 쪽 부분 집계로 셔플량을 줄이며 결합·교환 법칙이 성립할 때만 쓴다(평균은 (합,개수)로 변환). 실패 태스크는 재실행, 느린 태스크는 투기적 실행. 한계는 단계마다 중간 결과를 디스크에 써서 반복·대화형 작업이 느리고 두 단계 모델로만 표현해야 한다는 점이다."
  ],
  [
   "Spark가 MapReduce보다 빠르고 유연한 이유는?",
   "① RDD: 불변·분할 컬렉션을 메모리에 캐시하고, 계보(lineage)로 잃은 파티션만 재계산해 복제 없이 장애를 허용 ② 지연 실행: 변환은 계획만 쌓고 액션 때 전체 DAG를 보고 최적화 ③ 내로 의존성(map·filter)은 한 스테이지 안에서 파이프라이닝, 와이드 의존성(groupByKey·join)만 셔플 = 스테이지 경계 ④ DataFrame/SQL은 Catalyst 최적화와 코드 생성, AQE가 실행 중 통계로 셔플 파티션 병합·조인 전략 변경·스큐 분할을 한다."
  ],
  [
   "reduceByKey가 groupByKey보다 유리한 이유는?",
   "reduceByKey는 셔플 전에 각 파티션에서 같은 키를 먼저 결합(맵 쪽 컴바이너)하므로 네트워크로 보내는 레코드가 키 수 수준으로 줄지만, groupByKey는 모든 값을 그대로 셔플해 네트워크·메모리 부담과 스큐에 취약하다. 단어 세기 예에서 셔플 레코드가 15 → 12로 줄었고, PostgreSQL 병렬 질의의 Partial → Finalize 집계도 같은 원리다."
  ],
  [
   "이벤트 시간·처리 시간·워터마크·윈도의 관계는?",
   "이벤트 시간은 사건 발생 시각, 처리 시간은 시스템 도착 시각이며 지연·재전송으로 둘이 어긋나 처리 시간 집계는 재현이 안 된다. 워터마크는 \"이 시각 이전 이벤트는 더 오지 않는다\"는 추정(예: 관측 최대 이벤트 시각 − 허용 지연)이고, 윈도(텀블링·슬라이딩·세션)는 윈도 끝 ≤ 워터마크일 때 결과를 확정한다. 늦게 온 데이터는 버리거나 사이드 출력·허용 지연으로 갱신하며, 허용 지연이 클수록 정확도↑·지연↑의 맞바꿈이다."
  ],
  [
   "람다와 카파 아키텍처를 비교하고 스트림 처리의 정확히 한 번 방법은?",
   "람다는 배치 계층(정확성) + 속도 계층(실시간) + 서빙 계층으로 같은 로직을 두 번 구현해 불일치·운영 부담이 있고, 카파는 스트림 계층 하나로 처리하고 재처리는 로그를 처음부터 재생한다(긴 보존·재처리 비용). 스트림의 정확히 한 번은 Flink의 분산 스냅샷(체크포인트 배리어로 연산자 상태 + 소스 오프셋을 함께 저장)과 트랜잭션 싱크, Kafka Streams의 Kafka 트랜잭션으로 구현한다."
  ]
 ],
 "notes": "## 1. 빅데이터 특성과 분산 처리 원리\n- 3V: 규모(Volume)·속도(Velocity)·다양성(Variety), 5V는 + 정확성(Veracity)·가치(Value). 한 대로 감당 못 하는 규모를 **수평 확장 + 데이터 지역성**(\"계산을 데이터로 옮기는 것이 데이터를 옮기는 것보다 싸다\")으로 푼다.\n- **HDFS**: 네임노드가 네임스페이스·블록 위치 메타데이터를 관리(변경은 EditLog, 전체는 FsImage, 체크포인트로 병합), 데이터노드가 블록(기본 128MB)을 저장하고 하트비트·블록 리포트를 보낸다. 복제 계수 3일 때 랙 인지 배치: 첫째는 작성자 노드(또는 같은 랙), 둘째는 다른 랙, 셋째는 둘째와 같은 원격 랙의 다른 노드 → 랙 간 쓰기 트래픽을 줄이면서 랙 장애에 견딤. 한 번 쓰고 여러 번 읽기(append·truncate만).\n- 한계: 네임노드 메모리에 모든 메타데이터를 두므로 **작은 파일이 많으면** 네임노드가 병목(HA·페더레이션으로 보완). 클라우드에서는 저장을 객체 저장소로 분리하는 추세.\n\n## 2. MapReduce — 맵·셔플·리듀스\n- map(k1, v1) → list(k2, v2) → **셔플**(파티셔너 hash(k2) mod R로 리듀서 배정, 정렬·그룹) → reduce(k2, list(v2)). 컴바이너는 맵 쪽 부분 집계로 셔플량을 줄인다(합·최대처럼 결합·교환 법칙이 성립할 때만; 평균은 (합, 개수)로 바꿔야 함).\n- 장애 허용: 실패한 태스크는 다른 노드에서 재실행(결정적 함수라 결과 동일), 느린 태스크는 투기적 실행.\n\n~~~python\nfrom collections import defaultdict\nfrom itertools import groupby\nimport zlib\n\nsplits = ['the quick brown fox', 'the lazy dog the end',      # 입력 스플릿 = HDFS 블록(맵 태스크 1개씩)\n          'quick quick fox', 'dog eat dog']\nR = 2                                                          # 리듀서 수\n\ndef mapper(line):                         # map: (k1, v1) → list(k2, v2)\n    for w in line.split():\n        yield w, 1\n\ndef combiner(pairs):                      # 맵 쪽 부분 집계(결합·교환 법칙이 성립하는 합에만)\n    acc = defaultdict(int)\n    for k, v in pairs:\n        acc[k] += v\n    return list(acc.items())\n\ndef partition(key):                       # 같은 키는 항상 같은 리듀서로(결정적 해시)\n    return zlib.crc32(key.encode()) % R\n\ndef run(use_combiner):\n    shuffle = [[] for _ in range(R)]      # 리듀서별 입력(네트워크로 전송되는 양)\n    for s in splits:\n        out = list(mapper(s))\n        if use_combiner:\n            out = combiner(out)\n        for k, v in out:\n            shuffle[partition(k)].append((k, v))\n    result = {}\n    for r in range(R):                    # 정렬(sort) → 키별 그룹 → reduce\n        for k, grp in groupby(sorted(shuffle[r]), key=lambda kv: kv[0]):\n            result[k] = sum(v for _, v in grp)\n    return result, sum(len(p) for p in shuffle), [sorted({k for k, _ in p}) for p in shuffle]\n\nplain, moved, parts = run(False)\ncomb, moved_c, _ = run(True)\nassert plain == comb\nprint(sorted(plain.items(), key=lambda kv: (-kv[1], kv[0]))[:4])  # → [('dog', 3), ('quick', 3), ('the', 3), ('fox', 2)]\nprint('셔플 레코드 수: 컴바이너 없음', moved, '/ 있음', moved_c)  # → 셔플 레코드 수: 컴바이너 없음 15 / 있음 12\nprint('리듀서별 키:', parts)  # → [['brown', 'eat', 'fox', 'lazy', 'the'], ['dog', 'end', 'quick']]\n~~~\n\n- 한계: 단계마다 중간 결과를 디스크(HDFS)에 쓰므로 반복 알고리즘(ML·그래프)과 대화형 질의에 느리고, 모든 것을 맵·리듀스 두 단계로 표현해야 한다.\n\n## 3. Spark — RDD·DAG·지연 실행·Catalyst\n| 개념 | 내용 |\n|---|---|\n| RDD | 불변·분할된 분산 컬렉션. 계보(lineage)를 기억해 잃은 파티션만 재계산(복제 대신) |\n| 변환 vs 액션 | map·filter·join은 **지연 실행**(계획만), count·collect·write가 실행을 촉발 |\n| 내로 의존성 | 부모 파티션 하나 → 자식 하나(map, filter): 한 스테이지에서 파이프라이닝 |\n| 와이드 의존성 | 부모 여러 파티션 → 자식(groupByKey, join): **셔플 = 스테이지 경계** |\n| Catalyst·Tungsten | DataFrame/SQL을 논리 계획 → 규칙·비용 최적화(술어 푸시다운, 조인 재배치) → 물리 계획, 코드 생성 |\n| AQE | 실행 중 통계로 셔플 파티션 병합·조인 전략 변경·스큐 분할 |\n\n- reduceByKey는 맵 쪽 결합(컴바이너)을 하므로 groupByKey보다 셔플이 적다 — 위 실험의 15 → 12와 같은 원리.\n- DBMS 병렬 질의도 같은 구조다. PostgreSQL의 부분 집계(Partial) → 수집(Gather) → 최종 집계(Finalize)가 맵 + 컴바이너 → 셔플 → 리듀스에 대응한다.\n\n~~~sql\nCREATE TABLE words AS\nSELECT (ARRAY['the', 'quick', 'brown', 'fox', 'dog'])[1 + g % 5] AS w FROM generate_series(1, 500000) g;\nANALYZE words;\nSET parallel_setup_cost = 0;\nSET parallel_tuple_cost = 0;\nEXPLAIN (COSTS OFF) SELECT w, count(*) FROM words GROUP BY w;\n-- 예: Finalize GroupAggregate            ← 리듀스: 부분 결과 병합\n--       ->  Gather Merge                ← 셔플(워커 → 리더)\n--             ->  Sort\n--                   ->  Partial HashAggregate   ← 맵 + 컴바이너: 워커별 부분 집계\n--                         ->  Parallel Seq Scan on words   ← 입력 분할\nSELECT w, count(*) FROM words GROUP BY w ORDER BY w;   -- → 5행, 각 100000\n~~~\n\n## 4. 스트림 처리 — 이벤트 시간·워터마크·윈도·체크포인트\n- **이벤트 시간**(사건 발생 시각) vs **처리 시간**(도착 시각): 지연·재전송으로 순서가 뒤섞여 처리 시간 기준 집계는 재현이 안 된다.\n- **워터마크** W(t): \"이벤트 시각 t 이전 데이터는 더 오지 않는다\"는 추정. 윈도 끝 ≤ 워터마크면 결과 확정. 지연 허용을 크게 잡으면 정확도↑·지연↑. 늦은 데이터는 버리거나 사이드 출력·허용 지연(allowed lateness)으로 갱신.\n- 윈도: 텀블링(겹침 없음), 슬라이딩(겹침), 세션(비활동 간격). Flink는 분산 스냅샷(체크포인트 배리어)으로 상태 + 소스 오프셋을 함께 저장해 장애 시 일관된 지점에서 재시작하고, 트랜잭션 싱크와 결합해 정확히 한 번을 낸다. Kafka Streams는 Kafka 트랜잭션으로 같은 보장을 낸다.\n\n~~~python\n# (도착 순서대로) 이벤트 = (이벤트 시각 초, 값). 네트워크 지연으로 순서가 뒤섞여 도착\narrivals = [(1, 'a'), (4, 'b'), (12, 'c'), (7, 'd'), (15, 'e'), (22, 'f'), (9, 'g'), (31, 'h'), (18, 'i')]\nWINDOW, DELAY = 10, 5          # 10초 텀블링 윈도, 워터마크 = 지금까지 본 최대 이벤트 시각 − 5초\n\ndef event_time_windows(events):\n    open_w, fired, late, wm = {}, [], [], float('-inf')\n    for ts, v in events:\n        start = ts - ts % WINDOW\n        if start + WINDOW <= wm:              # 이미 닫힌 윈도에 속함 → 지각 데이터(사이드 출력)\n            late.append((ts, v))\n            continue\n        open_w.setdefault(start, []).append(v)\n        wm = max(wm, ts - DELAY)              # 워터마크: \"이보다 이른 이벤트는 더 오지 않는다\"는 추정\n        for s in sorted(open_w):\n            if s + WINDOW <= wm:              # 윈도 끝 ≤ 워터마크 → 결과 확정·방출, 상태 삭제\n                fired.append((f'[{s},{s + WINDOW})', sorted(open_w.pop(s)), f'wm={wm}'))\n    return fired, late, open_w\n\nfired, late, pending = event_time_windows(arrivals)\nfor f in fired:\n    print(f)\n# → ('[0,10)', ['a', 'b', 'd'], 'wm=10')\n# → ('[10,20)', ['c', 'e'], 'wm=26')\nprint('지각:', late, '미확정:', pending)   # → 지각: [(9, 'g'), (18, 'i')] 미확정: {20: ['f'], 30: ['h']}\n\n# 처리 시간 윈도(도착 순번 3개씩 끊기)와 비교: 같은 데이터가 다른 윈도로 갈라진다\nproc = [sorted(v for _, v in arrivals[i:i + 3]) for i in range(0, len(arrivals), 3)]\nprint(proc)                               # → [['a', 'b', 'c'], ['d', 'e', 'f'], ['g', 'h', 'i']]\n~~~\n\n## 5. 람다 vs 카파 아키텍처\n| 구분 | 람다(Lambda) | 카파(Kappa) |\n|---|---|---|\n| 구성 | 배치 계층 + 속도 계층 + 서빙 계층 | 스트림 계층 하나(로그 재생으로 재처리) |\n| 장점 | 배치로 정확성 보정, 성숙한 도구 | 코드 경로 하나, 운영 단순 |\n| 단점 | 같은 로직을 두 번 구현·불일치 | 긴 보존 로그·재처리 비용, 상태 관리 난도 |\n\n## 6. 실무 연결·최신 동향(공식 출처 확인분)\n- Spark 4.0: ANSI SQL 모드 기본값, VARIANT 타입, Spark Connect 경량 Python 클라이언트, JDK 17·Scala 2.13 기본. Flink 2.0(2025-03): DFS를 주 저장소로 쓰는 분리형 상태 관리(ForSt), Materialized Table, DataSet API 제거. Kafka 4.0(2025-03): ZooKeeper 없이 KRaft만으로 동작, 새 컨슈머 그룹 프로토콜(KIP-848) GA.\n- 쿠버네티스에서 Spark(오퍼레이터·spark-submit)·Flink(쿠버네티스 오퍼레이터)를 돌리면 데이터 지역성 대신 **객체 저장소 + 셔플 서비스·원격 상태**가 설계 축이 된다. 스큐 키(핫 키)는 솔팅·AQE 스큐 조인으로 완화.\n\n> 기술사 포인트: MapReduce를 맵·셔플(파티셔너·정렬)·리듀스와 컴바이너 효과로 단계 추적하고, Spark는 내로/와이드 의존성 → 스테이지 경계 → 계보 재계산으로, 스트림은 이벤트 시간·워터마크·지각 데이터 처리와 체크포인트 기반 정확히 한 번으로 정리하면 고득점이다.",
 "sum": "빅데이터 처리는 HDFS(블록 복제·데이터 지역성)와 MapReduce(맵·셔플·리듀스)로 시작했지만 디스크 중심의 한계를 Spark가 메모리 RDD·계보·지연 실행·DAG 스테이지 최적화로 넘어섰다. 스트림 처리는 이벤트 시간·워터마크로 순서 뒤섞임을 다루고 체크포인트·트랜잭션으로 정확히 한 번을 보장하며, 아키텍처는 배치+속도의 람다에서 단일 스트림의 카파로 단순화되는 추세다.",
 "essay": {
  "q": "대용량 데이터 처리 기술에 대하여 가. HDFS와 MapReduce의 구조·동작 과정과 한계 나. Spark의 RDD·DAG·의존성 유형과 성능 향상 원리 다. 스트림 처리의 이벤트 시간·워터마크·윈도 개념과 람다·카파 아키텍처를 비교하여 설명하시오.",
  "intro": "데이터가 단일 서버의 처리 한계를 넘으면서 수평 확장·데이터 지역성·장애 허용을 전제로 한 분산 처리 모델이 필요해졌다.",
  "body": [
   "HDFS 네임노드·데이터노드, 128MB 블록, 랙 인지 3중 복제, 작은 파일 문제",
   "MapReduce 맵→셔플(파티셔너·정렬)→리듀스 단계 추적, 컴바이너 효과, 디스크 중간 결과로 인한 반복 작업 한계",
   "Spark RDD 계보·지연 실행, 내로/와이드 의존성과 스테이지 경계, Catalyst·AQE, reduceByKey vs groupByKey",
   "이벤트 시간 vs 처리 시간, 워터마크·지각 데이터, 윈도 유형, 체크포인트 기반 정확히 한 번, 람다 vs 카파 비교표"
  ],
  "concl": "배치와 스트림을 하나의 엔진·하나의 로직으로 처리하고 저장은 레이크하우스 테이블로 통합하는 방향이 운영 복잡도와 데이터 불일치를 함께 줄이는 해법이다.",
  "kw": [
   "네임노드",
   "블록 복제",
   "셔플",
   "컴바이너",
   "RDD 계보",
   "와이드 의존성",
   "워터마크",
   "이벤트 시간",
   "카파"
  ]
 },
 "rel": [
  "ad-lakehouse",
  "ad-etl-pipeline",
  "ad-distributed-db"
 ]
}
);
