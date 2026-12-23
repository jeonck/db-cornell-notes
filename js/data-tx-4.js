/* 데이터베이스 코넬 노트 데이터 (tx4) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "tx-storage",
 "s": "tx",
 "area": "저장 구조",
 "title": "저장 구조와 버퍼 관리",
 "kw": [
  "슬롯 페이지",
  "NULL 비트맵",
  "정렬 패딩",
  "TOAST",
  "fillfactor·HOT",
  "버퍼 관리자",
  "클록·LRU-K",
  "이중 버퍼링"
 ],
 "cues": [
  [
   "DBMS가 페이지(블록) 단위로 I/O하는 이유와 HDD·SSD 특성 차이는?",
   "HDD는 탐색·회전 지연(수 ms)이 전송 시간보다 훨씬 커서 한 번에 연속 블록을 읽어야 이득이고, SSD는 탐색이 없지만 읽기·쓰기 단위가 페이지, 지우기 단위가 블록이라 제자리 덮어쓰기가 불가능(FTL이 새 위치에 기록, GC·쓰기 증폭 발생)하다. 그래서 DBMS는 고정 크기 페이지(PostgreSQL 8KB, InnoDB 기본 16KB)를 I/O·캐싱·잠금·로그의 기본 단위로 쓰고, 순차 접근을 무작위 접근보다 싸게 보는 비용 모델(seq_page_cost < random_page_cost)을 둔다."
  ],
  [
   "슬롯 페이지(slotted page) 구조와 장점은?",
   "① 페이지 헤더(PostgreSQL 24B: pd_lower·pd_upper 등) ② 앞에서 자라는 슬롯(라인 포인터, 4B) 배열 ③ 뒤에서 앞으로 자라는 튜플 영역, 그 사이가 빈 공간. 레코드 식별자는 (페이지 번호, 슬롯 번호) = PostgreSQL ctid. 페이지 안에서 튜플을 옮겨 조각을 모아도 슬롯 오프셋만 바꾸면 되므로 인덱스가 가리키는 RID가 변하지 않고, 가변 길이 레코드를 자연스럽게 담는다."
  ],
  [
   "PostgreSQL 행 크기는 어떻게 정해지며 열 순서가 왜 중요한가?",
   "행 = 튜플 헤더 23B(xmin·xmax·ctid·infomask 등) + NULL 비트맵(NULL이 있는 행만, 열당 1비트) → 8B 정렬(t_hoff) + 열 값(타입별 정렬 경계: int8·timestamp 8B, int4 4B) + 라인 포인터 4B. boolean과 bigint를 번갈아 두면 매번 7B 패딩이 생긴다. 실측: 같은 6개 열이 72B vs 51B, 페이지당 107행 vs 136행, 10만 행 935 vs 736페이지(약 21% 감소). 고정 폭·큰 정렬 열을 앞에, 가변 길이 열을 뒤에 둔다."
  ],
  [
   "TOAST의 동작 순서와 저장 전략은?",
   "행이 약 2KB(8KB 페이지 기준 TOAST_TUPLE_THRESHOLD 약 2032B)를 넘으면 ① 큰 가변 길이 열을 압축(기본 pglz, lz4 선택 가능) ② 그래도 크면 별도 TOAST 테이블에 약 2KB(1996B) 청크로 나눠 넣고 본 튜플에는 18B 포인터만 남긴다. 열별 전략 PLAIN(안 함)·MAIN(압축 우선)·EXTERNAL(압축 없이 외부, substring 빠름)·EXTENDED(기본, 압축 후 외부). 실측: 같은 글자 10만 자는 1,156B로 압축되어 인라인, md5 문자열 96,000B는 압축 이득이 없어 비압축으로 49개 청크에 저장."
  ],
  [
   "fillfactor와 HOT(Heap-Only Tuple) 갱신의 관계는?",
   "PostgreSQL UPDATE는 새 버전 튜플을 만든다. 새 버전이 같은 페이지에 들어가고 인덱스 열이 바뀌지 않으면 HOT 갱신이 되어 인덱스 항목을 새로 만들지 않고 페이지 안 체인으로 연결한다. fillfactor(힙 기본 100)를 70 등으로 낮추면 삽입 시 빈 공간을 남겨 HOT 확률이 오른다. 실측: 1만 행 중 2천 행 갱신 시 fillfactor 100은 HOT 0건·페이지 154→185, 70은 HOT 2,000건·페이지 218 유지. 대가는 초기 공간(154→218페이지)과 스캔량 증가."
  ],
  [
   "버퍼 관리자의 핀·더티 개념과 LRU·클록·LRU-K, 순차 범람 대책은?",
   "핀(pin count>0) 페이지는 교체 불가, 더티 페이지는 교체 전 기록(WAL 먼저: WAL 규칙). LRU는 대용량 순차 스캔 한 번에 핫 페이지를 모두 밀어내는 순차 범람(sequential flooding)에 약하다. 클록은 참조 비트로 LRU를 근사(PostgreSQL은 usage_count 최대 5인 clock-sweep), LRU-K는 뒤에서 K번째 참조 시각으로 판단해 한 번만 읽힌 페이지를 먼저 버린다. PostgreSQL은 shared_buffers의 1/4를 넘는 테이블 순차 스캔에 256KB 링 버퍼를, InnoDB는 중간점 삽입 LRU(old 3/8)를 쓴다."
  ],
  [
   "이중 버퍼링(double buffering)과 직접 I/O의 트레이드오프는?",
   "PostgreSQL은 버퍼드 I/O라 같은 페이지가 shared_buffers와 OS 페이지 캐시에 이중으로 올라갈 수 있다(메모리 낭비). 대신 OS 미리 읽기·쓰기 병합을 공짜로 얻고 shared_buffers를 작게(관행상 메모리의 25% 시작) 둔다. InnoDB는 MySQL 8.4부터 리눅스에서 지원되면 O_DIRECT가 기본이라 버퍼 풀을 크게 잡는다. 직접 I/O는 이중 캐시를 없애지만 미리 읽기·비동기 I/O를 DBMS가 직접 해야 하며, PostgreSQL 16의 debug_io_direct는 개발용이고 18에서 비동기 I/O(io_method)가 도입되었다."
  ]
 ],
 "notes": "## 1. 저장 계층과 페이지\n- 디스크 블록 ↔ DBMS 페이지 ↔ 버퍼 프레임. I/O·캐시·잠금·WAL의 단위가 페이지다(PostgreSQL 8KB, InnoDB 기본 16KB). HDD는 탐색 지연 때문에 순차 I/O 선호, SSD는 덮어쓰기 대신 FTL 재배치(상세는 컴퓨터구조 노트).\n\n## 2. 슬롯 페이지와 레코드 형식\n| 요소 | 내용 | PostgreSQL 값 |\n|---|---|---|\n| 페이지 헤더 | LSN, 빈 공간 경계(pd_lower·pd_upper) | 24B |\n| 슬롯(라인 포인터) | 튜플 오프셋·길이 | 4B/개 |\n| 튜플 헤더 | xmin·xmax·ctid·플래그 | 23B → 8B 정렬 |\n| NULL 비트맵 | NULL 있는 행만, 열당 1비트 | t_bits |\n| 열 값 | 고정 길이는 정렬 패딩, 가변 길이는 1B/4B 헤더 | int8 8B 경계 |\n\n\n~~~sql\nCREATE EXTENSION pageinspect;\nCREATE TABLE t (id int, flag boolean, amount bigint, note text);\nINSERT INTO t VALUES (1, true, 100, 'a'), (2, NULL, 200, NULL), (3, false, NULL, repeat('x', 100));\nSELECT lower, upper, special, pagesize FROM page_header(get_raw_page('t', 0));\n-- → 36 | 7968 | 8192 | 8192   (lower = 헤더 24 + 슬롯 4×3)\nSELECT lp, lp_off, lp_len, t_hoff, t_bits FROM heap_page_items(get_raw_page('t', 0));\n-- → 1 | 8144 |  42 | 24 |            NULL 없음 → 비트맵 없음, 튜플은 페이지 끝부터\n-- → 2 | 8104 |  40 | 24 | 10100000   flag·note NULL: 값 없이 비트만\n-- → 3 | 7968 | 130 | 24 | 11010000   note 100자 = 1B 헤더 + 100B\n-- 열 순서와 정렬 패딩\nCREATE TABLE bad  (a boolean, b bigint, c boolean, d bigint, e boolean, f bigint);\nCREATE TABLE good (b bigint, d bigint, f bigint, a boolean, c boolean, e boolean);\nINSERT INTO bad  SELECT true, g, true, g, true, g FROM generate_series(1, 100000) g;\nINSERT INTO good SELECT g, g, g, true, true, true FROM generate_series(1, 100000) g;\nSELECT (SELECT pg_column_size(bad.*) FROM bad LIMIT 1) AS bad_row,\n       (SELECT pg_column_size(good.*) FROM good LIMIT 1) AS good_row,\n       pg_relation_size('bad') / 8192 AS bad_pages, pg_relation_size('good') / 8192 AS good_pages,\n       (SELECT count(*) FROM good WHERE (ctid::text::point)[0] = 0) AS good_rows_per_page;\n-- → 72 | 51 | 935 | 736 | 136   (8168B ÷ (56B 정렬 + 4B 슬롯) = 136)\n~~~\n\n## 3. TOAST·fillfactor·HOT\n- 행이 약 2KB를 넘으면 압축 → 외부 청크 순으로 줄인다. fillfactor는 페이지를 일부만 채워 같은 페이지 갱신(HOT) 여지를 남긴다.\n\n~~~sql\nCREATE TABLE doc (id int PRIMARY KEY, body text);\nINSERT INTO doc VALUES (1, repeat('a', 1000)), (2, repeat('a', 100000)),\n  (3, (SELECT string_agg(md5(g::text), '') FROM generate_series(1, 3000) g));\nSELECT id, octet_length(body) AS logical, pg_column_size(body) AS stored,\n       pg_column_compression(body) AS method FROM doc ORDER BY id;\n-- → 1 |   1000 |  1004 |        임계 미만: 그대로 인라인\n-- → 2 | 100000 |  1156 | pglz   압축만으로 인라인에 들어감\n-- → 3 |  96000 | 96000 |        압축 이득 없음 → 비압축 외부 저장\nSELECT reltoastrelid::regclass AS tt FROM pg_class WHERE relname = 'doc' \\gset\nSELECT count(*) AS chunks, max(chunk_seq) + 1 AS seqs, max(octet_length(chunk_data)) AS chunk_max FROM :tt;\n-- → 49 | 49 | 1996   (96000 ÷ 1996 → 49청크, 본 튜플엔 포인터만)\nCREATE TABLE ff100 (id int PRIMARY KEY, v int, pad char(80)) WITH (fillfactor = 100);\nCREATE TABLE ff70  (id int PRIMARY KEY, v int, pad char(80)) WITH (fillfactor = 70);\nINSERT INTO ff100 SELECT g, 0, 'x' FROM generate_series(1, 10000) g;\nINSERT INTO ff70  SELECT g, 0, 'x' FROM generate_series(1, 10000) g;\nBEGIN;\nUPDATE ff100 SET v = v + 1 WHERE id % 5 = 0;\nUPDATE ff70  SET v = v + 1 WHERE id % 5 = 0;\nSELECT relname, n_tup_upd, n_tup_hot_upd, pg_relation_size(relid) / 8192 AS pages\nFROM pg_stat_xact_user_tables WHERE relname LIKE 'ff%' ORDER BY relname;\n-- → ff100 | 2000 |    0 | 185   새 버전이 다른 페이지로 → 인덱스 항목도 새로(154→185페이지)\n-- → ff70  | 2000 | 2000 | 218   전부 HOT, 페이지 수 그대로\nCOMMIT;\n~~~\n\n## 4. 버퍼 관리자와 교체 정책\n| 정책 | 판단 근거 | 순차 범람 | 비용 |\n|---|---|---|---|\n| LRU | 마지막 참조 시각 | 취약 | 참조마다 리스트 이동(잠금 경합) |\n| 클록(2차 기회) | 참조 비트·usage_count | 취약(완화 약함) | 낮음, PostgreSQL clock-sweep |\n| LRU-K(K=2) | 뒤에서 K번째 참조 시각 | 강함 | 참조 이력 유지 |\n| 링 버퍼/중간점 삽입 | 접근 유형 힌트 | 강함 | PostgreSQL 링, InnoDB old 3/8 |\n\n- 핀 중인 페이지는 쫓아내지 않고, 더티 페이지는 해당 WAL이 먼저 디스크에 간 뒤에만 기록(WAL 규칙). 아래는 PostgreSQL 16 링 버퍼 관찰(shared_buffers 128MB, 버퍼 수는 서버 상태에 따라 다름).\n\n~~~sql\nCREATE EXTENSION pg_buffercache;\nSET max_parallel_workers_per_gather = 0;\nCREATE TABLE big AS SELECT g AS id, repeat('x', 200) AS pad FROM generate_series(1, 250000) g;\nCREATE VIEW cached AS SELECT count(*) AS bufs FROM pg_buffercache\nWHERE relfilenode = pg_relation_filenode('big') AND reldatabase = (SELECT oid FROM pg_database WHERE datname = current_database());\nSELECT pg_relation_size('big') / 8192 AS pages, bufs FROM cached;  -- 예: 7360 | 2048  CTAS는 16MB 쓰기 링만 사용\nSELECT count(*) FROM big;\nSELECT bufs FROM cached;   -- 예: 2080   순차 스캔은 256KB(32페이지) 링 → 기존 핫 페이지 보호\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT count(*) FROM big;\n-- 예: Seq Scan on big ... Buffers: shared hit=2080 read=5280  (read가 수 ms면 OS 캐시 적중 = 이중 버퍼링)\n~~~\n\n~~~python\nimport random\nfrom collections import OrderedDict\nrandom.seed(7)\nseq, start = [], 1000\nfor rnd in range(30):                # 핫 페이지 0~79 반복 + 세 번에 한 번 600페이지 순차 스캔\n    seq += [random.randrange(80) for _ in range(300)]\n    if rnd % 3 == 2:\n        seq += list(range(start, start + 600)); start += 600\n\ndef lru(n, hit=0):\n    buf = OrderedDict()\n    for p in seq:\n        if p in buf: hit += 1; buf.move_to_end(p); continue\n        if len(buf) >= n: buf.popitem(last=False)\n        buf[p] = 1\n    return hit\n\ndef clock(n, hand=0, hit=0):\n    frames, ref, where = [None] * n, [0] * n, {}\n    for p in seq:\n        if p in where: hit += 1; ref[where[p]] = 1; continue\n        while ref[hand]: ref[hand] = 0; hand = (hand + 1) % n     # 2차 기회\n        where.pop(frames[hand], None)\n        frames[hand], where[p], hand = p, hand, (hand + 1) % n\n    return hit\n\ndef lru2(n, hit=0):\n    hist, buf = {}, set()\n    for t, p in enumerate(seq):\n        h = hist.setdefault(p, []); h.append(t); del h[:-2]\n        if p in buf: hit += 1; continue\n        if len(buf) >= n:            # 2번째 전 참조가 없거나(-1) 오래된 페이지부터 교체\n            buf.remove(min(buf, key=lambda q: (hist[q][0] if len(hist[q]) == 2 else -1, hist[q][-1])))\n        buf.add(p)\n    return hit\n\nres = {f.__name__: f(100) for f in (lru, clock, lru2)}\nprint(res, len(seq))   # → {'lru': 8200, 'clock': 8200, 'lru2': 8920} 15000\nassert res['lru2'] == 9000 - 80 > res['lru']   # 핫 접근 9000 − 최초 적재 80 = 이론 최댓값\n# LRU·CLOCK은 스캔 10회마다 핫 80페이지를 다시 읽음(800회 손실), LRU-2는 한 번 읽힌 스캔 페이지를 먼저 버림\n~~~\n\n## 5. 행 저장 vs 열 저장, 이중 버퍼링\n| 구분 | 행 저장(NSM) | 열 저장(DSM) |\n|---|---|---|\n| 배치 | 한 행의 모든 열을 한 페이지에 | 열별로 따로 연속 저장 |\n| 유리한 질의 | 점 조회·행 단위 갱신(OLTP) | 일부 열 집계·대량 스캔(OLAP) |\n| 압축 | 낮음 | 높음(런 길이·사전) |\n| 갱신 | 쉬움 | 비쌈 → 델타 저장 후 병합 |\n| 예 | PostgreSQL 힙, InnoDB | 컬럼 스토어(OLAP 노트 참조) |\n\n- 이중 버퍼링: PostgreSQL은 OS 캐시에 기대는 버퍼드 I/O(shared_buffers는 메모리 25%에서 시작), InnoDB는 MySQL 8.4부터 리눅스 기본 O_DIRECT. PostgreSQL 18은 비동기 I/O(io_method)를 도입.\n\n## 6. 실무 연결·최신 동향\n- 컨테이너 메모리 한도에는 OS 페이지 캐시도 잡힌다. 파드 limits를 shared_buffers만 보고 잡으면 캐시가 밀려 read가 실제 디스크 I/O가 된다.\n- 넓은 테이블은 열 순서 재배치로 공간을 줄이고, 갱신이 잦은 테이블은 fillfactor를 낮추고 n_tup_hot_upd를 감시한다.\n\n> 기술사 포인트: 페이지 구조 → 행 형식(헤더·비트맵·패딩) → 큰 값(TOAST) → 갱신 여유(fillfactor·HOT) → 버퍼 교체(LRU 한계와 LRU-K·클록·링) 순서로 쓰고, 실측 수치(행 72→51B, 페이지 935→736)로 근거를 댄다.",
 "sum": "DBMS는 고정 크기 페이지를 I/O·캐시 단위로 쓰며, 슬롯 페이지는 RID를 고정한 채 가변 길이 레코드를 담는다. PostgreSQL 행은 23B 헤더·NULL 비트맵·정렬 패딩으로 크기가 정해지고, 큰 값은 TOAST로 압축·외부화, fillfactor는 HOT 갱신 여지를 만든다. 버퍼 관리자는 핀·더티를 관리하고 LRU의 순차 범람을 클록·LRU-K·링 버퍼로 완화하며, 버퍼드 I/O는 이중 버퍼링을 낳는다.",
 "essay": {
  "q": "DBMS 저장 구조와 버퍼 관리에 대하여 가. 슬롯 페이지 구조와 PostgreSQL 레코드 형식(NULL 비트맵·정렬 패딩·TOAST) 나. 버퍼 교체 정책(LRU·클록·LRU-K) 비교와 순차 범람 대책 다. 이중 버퍼링과 직접 I/O의 장단점 및 컨테이너 환경 운영 방안",
  "intro": "페이지는 디스크 I/O·버퍼·잠금·로그의 공통 단위이며, 저장 형식과 버퍼 정책이 I/O 횟수를 직접 결정한다.",
  "body": [
   "슬롯 페이지: 헤더·슬롯 배열·튜플 영역, RID=(페이지,슬롯)로 페이지 내 재배치에도 인덱스 불변",
   "레코드 형식: 23B 헤더+NULL 비트맵+정렬 패딩(열 순서로 72→51B), TOAST 압축→청크 외부화, fillfactor와 HOT",
   "교체 정책: 핀·더티·WAL 규칙, LRU 순차 범람, 클록(usage_count)·LRU-K·링 버퍼·중간점 삽입 비교와 시뮬레이션 결과",
   "이중 버퍼링: 버퍼드 I/O(OS 미리 읽기 이점, 메모리 중복) vs O_DIRECT(큰 버퍼 풀, 자체 미리 읽기 필요), PostgreSQL 18 비동기 I/O",
   "운영: 파드 메모리 한도에 페이지 캐시 포함, shared_buffers·fillfactor·열 순서 설계, pg_buffercache·EXPLAIN BUFFERS로 검증"
  ],
  "concl": "저장 구조 최적화는 \"같은 데이터를 더 적은 페이지로, 자주 쓰는 페이지는 더 오래 메모리에\"로 요약되며, 측정(pageinspect·BUFFERS)으로 확인하며 조정해야 한다.",
  "kw": [
   "슬롯 페이지",
   "RID",
   "NULL 비트맵",
   "정렬 패딩",
   "TOAST",
   "HOT",
   "순차 범람",
   "LRU-K",
   "이중 버퍼링"
  ]
 },
 "rel": [
  "tx-file-org",
  "tx-mvcc",
  "tx-recovery"
 ]
},
{
 "id": "tx-file-org",
 "s": "tx",
 "area": "저장 구조",
 "title": "파일 조직과 저장 엔진 비교",
 "kw": [
  "힙 파일",
  "순차 파일",
  "ISAM",
  "해시 파일",
  "클러스터 인덱스",
  "LSM 트리",
  "쓰기·읽기·공간 증폭",
  "RUM 추측"
 ],
 "cues": [
  [
   "힙·순차·해시·클러스터(B+트리)·ISAM 파일 조직의 연산 비용을 비교하면?",
   "B 페이지 기준(단순화): 힙은 삽입 O(1)(끝에 추가), 동등 검색 평균 B/2, 범위 B. 순차(정렬)는 동등·범위 log₂B 이진 탐색이지만 삽입이 평균 B(뒤쪽 밀기). 해시는 동등 1~2회 I/O지만 범위 질의는 전체 스캔. 클러스터 B+트리는 동등 h+1, 범위 h+일치 페이지, 삽입 h+2이며 리프 채움 약 67%라 공간 1.5B. ISAM은 정적 인덱스라 탐색은 빠르나 삽입이 넘침 체인으로 가 체인이 길어지면 성능이 저하된다."
  ],
  [
   "정적 해싱의 문제와 확장·선형 해싱의 해결 방식은?",
   "정적 해싱은 버킷 수가 고정이라 데이터가 늘면 넘침 체인이 길어지고 줄면 공간이 낭비된다. 확장 해싱(extendible)은 전역 깊이 d의 디렉터리(2ᵈ 항목)로 넘친 버킷만 분할하고 필요할 때 디렉터리를 두 배로 늘린다. 선형 해싱(linear)은 디렉터리 없이 분할 포인터가 가리키는 버킷을 차례로 분할(h_i, h_{i+1} 두 해시 함수)하여 점진적으로 확장한다. 상세 구조는 자료구조 노트의 동적 해싱 참고."
  ],
  [
   "클러스터 인덱스와 비클러스터 인덱스의 차이와 InnoDB의 경우는?",
   "클러스터 인덱스는 데이터 레코드 자체가 키 순서로 저장되어 범위 질의가 연속 페이지 읽기로 끝난다(테이블당 하나). 비클러스터는 키 순서와 힙 순서가 무관해 일치 행마다 힙 페이지를 따로 읽을 수 있다. InnoDB는 PRIMARY KEY(없으면 첫 NOT NULL UNIQUE, 그것도 없으면 숨은 6바이트 행 ID의 GEN_CLUST_INDEX)를 클러스터 인덱스로 쓰고, 보조 인덱스 레코드는 기본 키 열 값을 담아 클러스터 인덱스를 다시 탐색한다. 그래서 짧은 기본 키가 유리하다. PostgreSQL은 힙+보조 인덱스이며 CLUSTER는 일회성 재정렬이다."
  ],
  [
   "B+트리 저장 엔진과 LSM 트리 저장 엔진의 읽기·쓰기·공간 증폭을 비교하면?",
   "쓰기 증폭(저장 장치에 쓴 바이트 ÷ DB에 쓴 바이트): B+트리는 작은 갱신에도 페이지 전체(8~16KB)를 쓰고 WAL·전체 페이지 이미지가 더해져 무작위 갱신에서 크다. LSM은 순차 쓰기지만 컴팩션으로 레벨마다 다시 써 대략 레벨 수×비율에 비례. 읽기 증폭(조회당 읽는 횟수): B+트리는 높이 h, LSM은 여러 런을 확인(블룸 필터로 완화). 공간 증폭: B+트리는 페이지 단편화(InnoDB는 정렬 삽입 시 15/16, 무작위 시 1/2~15/16 채움), LSM은 낡은 버전이 컴팩션 전까지 남지만 레벨 방식은 약 1.1까지 줄일 수 있다."
  ],
  [
   "RUM 추측(RUM Conjecture)이란?",
   "Athanassoulis 등(EDBT 2016)이 제시한 것으로, 접근 방법 설계에서 읽기 오버헤드(Read)·갱신 오버헤드(Update)·메모리(공간) 오버헤드(Memory) 세 가지를 동시에 최소화할 수 없고 둘을 최적화하면 나머지 하나가 나빠진다는 추측이다. B+트리는 R 우선, LSM은 U 우선, 해시·비트맵·압축 구조는 M 쪽 선택으로 볼 수 있으며, 저장 엔진 선택은 워크로드에서 무엇을 희생할지 정하는 일이다."
  ],
  [
   "저장 엔진(InnoDB 대 RocksDB/MyRocks) 선택 기준은?",
   "① 읽기·범위 질의 위주, 갱신이 국지적: B+트리(InnoDB·PostgreSQL) ② 쓰기 집약·대량 삽입, SSD 수명·공간 비용이 중요: LSM(RocksDB, MySQL용 MyRocks) ③ 지연 시간 꼬리: LSM은 컴팩션·쓰기 정지가 p99를 흔들 수 있음 ④ 운영 성숙도·도구. Facebook은 UDB를 MyRocks로 옮겨 인스턴스 크기를 62.3% 줄이고 서버 수를 절반 미만으로 줄였다고 VLDB 2020 논문에서 보고했다."
  ]
 ],
 "notes": "## 1. 파일 조직(file organization)\n- 파일 조직 = 레코드를 페이지에 **어떤 순서·위치로** 배치하는가. 접근 방법(인덱스)은 그 위에 얹는 보조 구조다.\n\n| 조직 | 배치 | 강점 | 약점 |\n|---|---|---|---|\n| 힙 | 빈 곳 아무 데나 | 삽입·전체 스캔 | 검색은 전체 스캔 |\n| 순차(정렬) | 키 순서 연속 | 범위·병합 | 삽입·삭제 시 재정렬 |\n| 해시 | h(키) 버킷 | 동등 검색 1~2 I/O | 범위·정렬 불가, 버킷 수 고정(정적) |\n| ISAM | 정렬 데이터 + 정적 인덱스 | 읽기 위주 정적 데이터 | 넘침 체인 누적 |\n| 클러스터 B+트리 | 리프 = 데이터, 키 순서 | 범위·동등·갱신 균형 | 페이지 분할·단편화 |\n\n- 동적 해싱: 확장 해싱(디렉터리 배증, 넘친 버킷만 분할)·선형 해싱(분할 포인터로 순차 분할). 구조 상세는 자료구조 노트.\n\n## 2. 비용 모델로 비교(페이지 I/O 수)\n- 데이터 B=10,000페이지, 페이지당 R=100건, 팬아웃 F=100, 범위 선택도 1%로 단순화한 비용(교재식 모델을 단순화).\n\n~~~python\nfrom math import ceil, log\nB, R, F, s = 10_000, 100, 100, 0.01\nm = ceil(s * B * R)                       # 범위에 걸리는 레코드 수 10,000\nlg2 = ceil(log(B, 2))\ndef h(pages): return max(1, ceil(log(pages, F)))   # 루트~리프 높이\nrows = {   # 조직: (전체 스캔, 동등 검색, 범위 검색, 삽입)\n    '힙': (B, B // 2, B, 2),\n    '순차(정렬)': (B, lg2, lg2 + ceil(s * B), lg2 + B),          # 뒤쪽 절반 읽고 쓰기 ≈ B\n    'ISAM(넘침 2페이지)': (B, h(B) + 1 + 2, h(B) + ceil(s * B) + 2, h(B) + 2),\n    '정적 해시(80% 채움)': (ceil(B * 1.25), 1, ceil(B * 1.25), 2),\n    '클러스터 B+트리(67%)': (ceil(B * 1.5), h(1.5 * B) + 1, h(1.5 * B) + ceil(s * B * 1.5), h(1.5 * B) + 2),\n    '비클러스터 인덱스+힙': (B, h(0.1 * B) + 2, h(0.1 * B) + m, h(0.1 * B) + 4),\n}\nfor k, v in rows.items():\n    print(k, '|', ' | '.join(map(str, v)))\n# → 힙 | 10000 | 5000 | 10000 | 2\n# → 순차(정렬) | 10000 | 14 | 114 | 10014\n# → ISAM(넘침 2페이지) | 10000 | 5 | 104 | 4\n# → 정적 해시(80% 채움) | 12500 | 1 | 12500 | 2\n# → 클러스터 B+트리(67%) | 15000 | 4 | 153 | 5\n# → 비클러스터 인덱스+힙 | 10000 | 4 | 10002 | 6\nx = next(p / 1000 for p in range(1, 1000) if h(0.1 * B) + p / 1000 * B * R >= B)\nprint(f'비클러스터 범위 검색이 전체 스캔보다 비싸지는 선택도 ≈ {x:.1%}')   # → ≈ 1.0% (= 1/R)\n~~~\n\n- 비클러스터 인덱스는 일치 **레코드마다** 힙 페이지를 읽으므로 선택도가 1/R(여기선 1%)만 넘어도 전체 스캔보다 비싸다. 옵티마이저가 인덱스를 두고도 Seq Scan·Bitmap Scan을 고르는 이유다. PostgreSQL에서 클러스터 여부의 효과를 직접 보면:\n\n~~~sql\nSET max_parallel_workers_per_gather = 0;\nSELECT setseed(0.42);\nCREATE TABLE acct (k int, pad char(100));\nINSERT INTO acct SELECT g, 'x' FROM generate_series(1, 100000) g ORDER BY random();\nCREATE INDEX acct_k ON acct (k);\nANALYZE acct;\nSELECT round(correlation::numeric, 2) AS corr FROM pg_stats WHERE tablename = 'acct' AND attname = 'k';\n-- → 0.00 근처(예: 0.01, ANALYZE 표본에 따라 다름)   키 순서와 힙 순서 무관\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)\nSELECT count(pad) FROM acct WHERE k BETWEEN 5001 AND 6000;\n-- → Bitmap Heap Scan on acct ... Heap Blocks: exact=768   1,000행이 768개 페이지에 흩어짐\nCLUSTER acct USING acct_k;\nANALYZE acct;\nSELECT round(correlation::numeric, 2) AS corr FROM pg_stats WHERE tablename = 'acct' AND attname = 'k';\n-- → 1.00\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)\nSELECT count(pad) FROM acct WHERE k BETWEEN 5001 AND 6000;\n-- → Index Scan using acct_k on acct ... Buffers: 예: shared hit=18 read=5 (힙 약 17페이지 + 인덱스)\nCREATE INDEX acct_k_hash ON acct USING hash (k);\nEXPLAIN (COSTS OFF) SELECT * FROM acct WHERE k = 777;\n-- → Index Scan using acct_k_hash on acct   해시 인덱스: 동등 조건만 사용 가능\n~~~\n\n## 3. B+트리 엔진 vs LSM 트리 엔진\n| 항목 | B+트리(InnoDB·PostgreSQL) | LSM(RocksDB·MyRocks) |\n|---|---|---|\n| 쓰기 경로 | 페이지 제자리 갱신 + WAL | WAL + 멤테이블 → SSTable 순차 기록 |\n| 쓰기 증폭 | 무작위 갱신 시 큼(페이지/레코드 비) | 컴팩션 재작성(레벨 수×비율에 비례) |\n| 읽기 증폭 | 높이 h(보통 3~4) | 여러 런 확인, 블룸 필터·캐시로 완화 |\n| 공간 증폭 | 단편화(InnoDB 무작위 삽입 1/2~15/16 채움) | 낡은 버전·삭제 표시, 레벨 방식 약 1.1 |\n| 강한 곳 | 읽기·범위, 예측 가능한 지연 | 쓰기 집약, 압축·SSD 수명 |\n\n- RocksDB 정의: 쓰기 증폭 = 저장 장치 기록 바이트 ÷ DB 기록 바이트, 읽기 증폭 = 질의당 디스크 읽기 수, 공간 증폭 = DB 파일 크기 ÷ 데이터 크기. 레벨 크기 배수(max_bytes_for_level_multiplier) 기본값 10. level_compaction_dynamic_level_bytes를 켜면 마지막 레벨 기준으로 목표 크기를 정해 이론상 공간 증폭 1.111을 얻는다.\n- InnoDB: 기본 페이지 16KB, 페이지 1/16을 비워 두며 채움률이 MERGE_THRESHOLD(기본 50%) 아래로 떨어지면 병합을 시도한다.\n\n~~~python\nimport random\nrandom.seed(11)\nN_KEYS, N_OPS, REC, PAGE = 50_000, 200_000, 100, 8192\nMEM, L0_MAX, T = 1_000, 4, 10           # 멤테이블 1,000건, L0 런 4개에서 병합, 레벨 비율 10\nops = [(random.randrange(N_KEYS), n) for n in range(N_OPS)]\n\ndef leveled_lsm():\n    mem, l0, levels, written = {}, [], [], 0\n    def push(i, run):                    # 레벨 i에 병합(레벨 전체 재작성으로 단순화)\n        nonlocal written\n        while True:\n            if i == len(levels): levels.append({})\n            merged = {**levels[i], **run}           # 새 값이 이김 → 낡은 버전 제거\n            written += len(merged)\n            if len(merged) <= MEM * L0_MAX * T ** (i + 1):\n                levels[i] = merged; return\n            levels[i], run, i = {}, merged, i + 1   # 넘치면 다음 레벨로\n    for k, v in ops:\n        mem[k] = v\n        if len(mem) == MEM:\n            l0.append(mem); written += MEM; mem = {}    # 플러시 → L0 SSTable\n            if len(l0) == L0_MAX:\n                run = {}\n                for r in l0: run.update(r)\n                l0 = []; push(0, run)\n    stored = len(mem) + sum(map(len, l0)) + sum(map(len, levels))\n    return written, stored, 1 + L0_MAX + len(levels)\n\ndef btree(ckpt_every):                   # 제자리 갱신 + WAL + 체크포인트 후 첫 수정 시 전체 페이지 이미지\n    per_page, w, dirty = int(PAGE * 0.67) // REC, 0, set()\n    for n, (k, v) in enumerate(ops, 1):\n        page = k // per_page\n        w += REC\n        if page not in dirty: w += PAGE; dirty.add(page)\n        if n % ckpt_every == 0: w += len(dirty) * PAGE; dirty.clear()\n    return w / (N_OPS * REC)\n\nw, stored, runs = leveled_lsm()\nlive = len({k for k, _ in ops})\nprint(f'LSM 쓰기 증폭 {1 + w / N_OPS:.1f} 공간 증폭 {stored / live:.2f} 최악 조회 런 {runs}')\nfor c in (2_000, 50_000):\n    print(f'B+트리 체크포인트 {c}건마다 쓰기 증폭 {btree(c):.1f}')\n# → LSM 쓰기 증폭 8.4 공간 증폭 1.55 최악 조회 런 7   (WAL 1 + 플러시·컴팩션 7.4)\n# → B+트리 체크포인트 2000건마다 쓰기 증폭 68.0      흩어진 갱신이 페이지 전체 기록을 부름\n# → B+트리 체크포인트 50000건마다 쓰기 증폭 4.0      같은 페이지 갱신이 합쳐짐\n~~~\n\n- 해석: B+트리의 쓰기 증폭은 **지역성·체크포인트 간격**에 좌우되고, LSM은 키 분포와 무관하게 컴팩션 구조로 정해진다. 대신 LSM은 조회 시 여러 런을 봐야 한다(블룸 필터로 대부분 건너뜀).\n\n## 4. RUM 추측과 선택 기준\n- RUM 추측(EDBT 2016): Read·Update·Memory 오버헤드를 동시에 최소화하는 접근 방법은 없다. B+트리=R, LSM=U, 압축·비트맵·근사 구조=M 쪽 선택.\n- 선택: 읽기·범위 위주 OLTP → B+트리 / 쓰기 집약·시계열·로그·대용량 키-값 → LSM / 동등 조회만 → 해시 / 분석 스캔 → 열 저장.\n- MyRocks 사례(VLDB 2020): Facebook UDB에서 InnoDB 대비 인스턴스 크기 62.3% 감소, 서버 수 절반 미만.\n\n## 5. 실무 연결·최신 동향\n- MySQL 8.4는 change buffering 기본값을 none으로 바꿨다(8.0은 all). 쓰기 지연 기법도 SSD 시대에는 득실이 달라진다.\n- 쿠버네티스에서 LSM 기반 저장소는 컴팩션이 디스크 대역폭을 크게 쓰므로 PV IOPS·처리량 한도를 쓰기 증폭만큼 넉넉히 잡아야 한다.\n\n> 기술사 포인트: 비용 비교표(스캔·동등·범위·삽입)를 숫자로 제시하고, B+트리 vs LSM을 세 가지 증폭과 RUM 추측으로 묶어 \"워크로드가 무엇을 희생할 수 있는가\"로 결론 낸다.",
 "sum": "파일 조직은 레코드 배치 방식으로 힙·순차·해시·ISAM·클러스터 B+트리마다 스캔·동등·범위·삽입 비용이 다르며, 비클러스터 인덱스는 선택도 1/R을 넘으면 전체 스캔보다 비싸다. B+트리 엔진은 읽기·범위에, LSM 엔진은 쓰기·공간 효율에 강하고 차이는 쓰기·읽기·공간 증폭으로 설명된다. RUM 추측대로 셋을 모두 최소화할 수 없으므로 워크로드 기준으로 엔진을 고른다.",
 "essay": {
  "q": "파일 조직과 저장 엔진에 대하여 가. 힙·순차·해시·ISAM·클러스터 파일 조직의 연산 비용 비교 나. B+트리 기반 저장 엔진과 LSM 트리 기반 저장 엔진의 쓰기·읽기·공간 증폭 비교 다. RUM 추측에 근거한 저장 엔진 선택 기준",
  "intro": "파일 조직과 저장 엔진은 같은 데이터를 어떤 순서·구조로 페이지에 두느냐의 선택이며 연산별 I/O 비용을 결정한다.",
  "body": [
   "파일 조직 비용표: 힙(삽입 2, 검색 B/2), 순차(log₂B, 삽입 B), 해시(동등 1, 범위 불가), ISAM(넘침 체인), 클러스터 B+트리(h+일치 페이지)",
   "클러스터 vs 비클러스터: 선택도 1/R 교차점, PostgreSQL correlation·CLUSTER, InnoDB 클러스터 인덱스와 보조 인덱스의 기본 키 포함",
   "B+트리 vs LSM: 제자리 갱신+WAL vs 멤테이블·SSTable·컴팩션, 세 가지 증폭 정의와 시뮬레이션 수치, 블룸 필터·레벨 방식",
   "RUM 추측과 선택 기준: 읽기·범위·지연 예측성은 B+트리, 쓰기 집약·공간·SSD 수명은 LSM(MyRocks 사례)"
  ],
  "concl": "저장 엔진 선택은 정답이 아닌 희생의 선택이므로, 증폭 지표를 실측하는 벤치마크로 워크로드에 맞춰 결정해야 한다.",
  "kw": [
   "힙 파일",
   "ISAM",
   "해시 파일",
   "클러스터 인덱스",
   "LSM 트리",
   "쓰기 증폭",
   "공간 증폭",
   "컴팩션",
   "RUM 추측"
  ]
 },
 "rel": [
  "tx-storage",
  "tx-index",
  "ad-wide-column"
 ]
},
{
 "id": "tx-partitioning",
 "s": "tx",
 "area": "저장 구조",
 "title": "파티셔닝",
 "kw": [
  "범위 파티션",
  "목록 파티션",
  "해시 파티션",
  "복합 파티션",
  "파티션 프루닝",
  "로컬 인덱스",
  "ATTACH·DETACH",
  "파티셔닝 vs 샤딩"
 ],
 "cues": [
  [
   "파티셔닝의 목적 세 가지와 각각의 근거는?",
   "① 관리: 오래된 데이터를 파티션 단위로 DETACH·DROP하면 대량 DELETE·VACUUM 없이 즉시 제거, 파티션별 백업·VACUUM·인덱스 재구성 ② 성능: 파티션 프루닝으로 질의가 필요한 파티션만 읽고, 인덱스가 작아져 메모리에 들어감 ③ 가용성: 한 파티션 점검·장애가 전체에 미치는 영향 축소, 파티션별 다른 테이블스페이스(저장 계층) 배치. 단, 파티셔닝은 한 서버 안의 분할이라 처리 용량 자체를 늘리지는 않는다."
  ],
  [
   "범위·목록·해시·복합 파티션은 각각 언제 쓰는가?",
   "범위(RANGE): 시간처럼 연속 값, 시계열 보관·삭제에 최적, 최신 파티션에 쓰기 집중(핫 파티션). 목록(LIST): 지역·상태 같은 이산 값, 값 묶음 지정. 해시(HASH, MODULUS·REMAINDER): 자연스러운 범위가 없을 때 균등 분산, 동등 조건만 프루닝 가능하고 범위 조건은 프루닝 불가. 복합(서브 파티션): 예를 들어 목록(지역)→해시(사용자)나 범위(월)→해시로 관리 단위와 분산을 함께 얻는다."
  ],
  [
   "파티션 프루닝의 두 시점과 동작 조건은?",
   "① 계획 시점: WHERE 조건이 상수일 때 플래너가 대상 외 파티션을 계획에서 제거(EXPLAIN에 해당 파티션만 나옴) ② 실행 시점: 매개변수(일반 계획의 $1), 서브쿼리 결과, 조인 값처럼 실행 때 정해지는 값으로 제거. EXPLAIN에 \"Subplans Removed: N\"이나 \"(never executed)\"로 보인다. 조건이 파티션 키에 걸리고 enable_partition_pruning이 켜져 있어야 하며, 키에 함수를 씌우거나 키 조건이 없으면 모든 파티션을 읽는다."
  ],
  [
   "로컬 인덱스와 글로벌 인덱스의 차이와 PostgreSQL의 제약은?",
   "로컬 인덱스는 파티션마다 따로 만든 인덱스(파티션 관리가 독립적, DETACH·DROP이 가벼움), 글로벌 인덱스는 전체 파티션을 하나로 덮는 인덱스(파티션 키가 아닌 열의 유일성·조회에 유리하나 파티션 작업 시 전체 갱신). PostgreSQL 16은 분할 테이블 인덱스가 파티션별 로컬 인덱스의 묶음이며 글로벌 인덱스가 없다. 그래서 PRIMARY KEY·UNIQUE에 파티션 키 열이 모두 포함되어야 하고, 아니면 \"unique constraint on partitioned table must include all partitioning columns\" 오류가 난다."
  ],
  [
   "파티션 키 선택 기준은?",
   "① 주요 질의의 WHERE에 거의 항상 등장(프루닝 가능) ② 데이터 수명 주기 단위와 일치(월별 보관이면 날짜 범위) ③ 파티션 간 크기 균형과 핫스팟 회피 ④ 유일 제약에 포함 가능 ⑤ 갱신으로 키 값이 바뀌지 않음(바뀌면 파티션 간 행 이동=삭제+삽입). 파티션 수는 수십~수천 범위로 계획 시간·잠금·메모리를 고려하며, 키 없는 질의 비율이 높다면 파티셔닝보다 인덱스 설계가 우선이다."
  ],
  [
   "ATTACH/DETACH를 이용한 대량 적재·보관 절차는?",
   "적재: ① 분할 테이블과 같은 구조의 독립 테이블을 만들고 데이터 적재 ② 인덱스·제약을 미리 생성 ③ 파티션 범위와 같은 CHECK 제약 추가 ④ ATTACH PARTITION — CHECK가 범위를 증명하므로 전체 검증 스캔을 건너뛴다. 보관: DETACH PARTITION(PostgreSQL 14부터 CONCURRENTLY로 잠금 완화) 후 다른 저장소로 옮기거나 DROP. 대량 DELETE에 비해 WAL·VACUUM 부담이 거의 없다."
  ],
  [
   "파티셔닝과 샤딩의 차이는?",
   "파티셔닝은 한 DBMS 인스턴스 안에서 테이블을 논리적으로 나누어 옵티마이저가 투명하게 프루닝하며 트랜잭션·조인이 단일 노드에서 처리된다. 샤딩은 여러 노드(인스턴스)에 데이터를 나눠 쓰기 처리량·저장 용량을 수평 확장하지만 분산 트랜잭션·노드 간 조인·리밸런싱 문제가 생긴다. 파티셔닝은 샤딩의 노드 내부 구성 요소로도 쓰인다(예: postgres_fdw 원격 파티션, Citus 분산 테이블)."
  ]
 ],
 "notes": "## 1. 개념과 목적\n- 파티셔닝(partitioning) = 하나의 논리 테이블을 파티션 키 값에 따라 여러 물리 저장 단위로 나누는 것. 애플리케이션은 부모 테이블만 보고, DBMS가 행을 라우팅하고 질의에서 불필요한 파티션을 제거(프루닝)한다.\n- 목적: 관리(보관·삭제를 DDL 한 번으로), 성능(프루닝, 작은 인덱스, 파티션 단위 병렬), 가용성(장애·점검 범위 축소).\n\n| 유형 | 분할 기준 | 적합한 데이터 | 프루닝 가능 조건 | 주의 |\n|---|---|---|---|---|\n| 범위(RANGE) | 연속 구간 FROM~TO | 시계열·일자 | =, <, BETWEEN | 최신 파티션 쓰기 집중 |\n| 목록(LIST) | 값 목록 IN (...) | 지역·상태·테넌트 | =, IN | 새 값은 DEFAULT 필요 |\n| 해시(HASH) | 해시 % MODULUS | 균등 분산 필요 키 | = 만 | 범위 질의 프루닝 불가 |\n| 복합 | 위 조합(서브 파티션) | 관리+분산 동시 | 레벨별 조건 | 파티션 수 곱으로 증가 |\n\n## 2. 범위 파티션과 프루닝(PostgreSQL 16 실제 계획)\n~~~sql\nCREATE TABLE orders (id bigint, created date NOT NULL, cust int, amount numeric)\n  PARTITION BY RANGE (created);\nCREATE TABLE orders_2026_01 PARTITION OF orders FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');\nCREATE TABLE orders_2026_02 PARTITION OF orders FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');\nCREATE TABLE orders_2026_03 PARTITION OF orders FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');\nCREATE TABLE orders_default PARTITION OF orders DEFAULT;\nINSERT INTO orders SELECT g, date '2026-01-01' + (g % 90), g % 1000, g % 500 FROM generate_series(1, 90000) g;\nCREATE INDEX ON orders (cust);          -- 각 파티션에 로컬 인덱스가 자동 생성\nANALYZE orders;\nSELECT tableoid::regclass AS part, count(*) FROM orders GROUP BY 1 ORDER BY 1;\n-- → orders_2026_01 31000 / orders_2026_02 28000 / orders_2026_03 31000 (default는 0행이라 안 나옴)\nEXPLAIN (COSTS OFF) SELECT sum(amount) FROM orders WHERE created >= '2026-02-10' AND created < '2026-02-20';\n-- → Aggregate → Seq Scan on orders_2026_02   계획 시점 프루닝: 파티션 1개만\nEXPLAIN (COSTS OFF) SELECT count(*) FROM orders WHERE cust = 7;\n-- → Append → Bitmap Heap Scan on orders_2026_01 / _02 / _03 (각자 로컬 인덱스) + Seq Scan on orders_default\n--   파티션 키 조건이 없으면 모든 파티션을 방문\nSET plan_cache_mode = force_generic_plan;\nPREPARE q(date) AS SELECT count(*) FROM orders WHERE created = $1;\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF) EXECUTE q('2026-03-05');\n-- → Append (actual rows=1000) / Subplans Removed: 3 / Seq Scan on orders_2026_03\n--   실행 시점 프루닝: 일반 계획이지만 매개변수 값으로 3개 제거\n~~~\n\n## 3. 유일 제약·실행 시점 프루닝·ATTACH/DETACH\n- PostgreSQL에는 글로벌 인덱스가 없다 → 유일성은 파티션 키를 포함해야 각 파티션 안에서만 검사해도 전체 유일이 보장된다.\n\n~~~sql\nCREATE TABLE m (id bigint, created date NOT NULL, v int) PARTITION BY RANGE (created);\nCREATE TABLE m_01 PARTITION OF m FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');\nCREATE TABLE m_02 PARTITION OF m FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');\nCREATE TABLE m_03 PARTITION OF m FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');\nINSERT INTO m SELECT g, date '2026-01-01' + (g % 90), g FROM generate_series(1, 9000) g;\nANALYZE m;\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)\nSELECT count(*) FROM m WHERE created = (SELECT date '2026-02-14');\n-- → Seq Scan on m_01 (never executed) / m_02 (actual rows=100) / m_03 (never executed)\n--   서브쿼리 값이 실행 중에 정해져 나머지 파티션은 실행 자체를 건너뜀\nALTER TABLE m ADD PRIMARY KEY (id);           -- ERROR: unique constraint on partitioned table must include all partitioning columns\nALTER TABLE m ADD PRIMARY KEY (id, created);  -- 파티션 키 포함 → 성공\nCREATE TABLE m_04 (LIKE m INCLUDING DEFAULTS);          -- ① 독립 테이블에 적재\nINSERT INTO m_04 SELECT g, date '2026-04-01' + (g % 30), g FROM generate_series(100001, 103000) g;\nALTER TABLE m_04 ADD PRIMARY KEY (id, created);         -- ② 인덱스 미리 생성\nALTER TABLE m_04 ADD CONSTRAINT m_04_chk CHECK (created >= '2026-04-01' AND created < '2026-05-01');  -- ③\nALTER TABLE m ATTACH PARTITION m_04 FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');  -- ④ 검증 스캔 생략\nALTER TABLE m DETACH PARTITION m_01;                    -- 보관: 즉시 분리(대량 DELETE 불필요)\nSELECT tableoid::regclass AS part, count(*) FROM m GROUP BY 1 ORDER BY 1;\n-- → m_02 2800 / m_03 3100 / m_04 3000\nSELECT count(*) FROM m_01;                    -- → 3100 (독립 테이블로 남음: 보관·DROP 선택)\nINSERT INTO m VALUES (1, '2026-06-01', 0);    -- ERROR: no partition of relation \"m\" found for row\n~~~\n\n## 4. 복합 파티션(목록→해시)과 해시 프루닝의 한계\n~~~sql\nCREATE TABLE ev (region text NOT NULL, user_id int NOT NULL, payload text) PARTITION BY LIST (region);\nCREATE TABLE ev_kr PARTITION OF ev FOR VALUES IN ('KR') PARTITION BY HASH (user_id);\nCREATE TABLE ev_us PARTITION OF ev FOR VALUES IN ('US', 'CA') PARTITION BY HASH (user_id);\nCREATE TABLE ev_kr_h0 PARTITION OF ev_kr FOR VALUES WITH (MODULUS 2, REMAINDER 0);\nCREATE TABLE ev_kr_h1 PARTITION OF ev_kr FOR VALUES WITH (MODULUS 2, REMAINDER 1);\nCREATE TABLE ev_us_h0 PARTITION OF ev_us FOR VALUES WITH (MODULUS 2, REMAINDER 0);\nCREATE TABLE ev_us_h1 PARTITION OF ev_us FOR VALUES WITH (MODULUS 2, REMAINDER 1);\nINSERT INTO ev SELECT (ARRAY['KR','US','CA'])[1 + g % 3], g, 'x' FROM generate_series(1, 12000) g;\nANALYZE ev;\nSELECT tableoid::regclass AS part, count(*) FROM ev GROUP BY 1 ORDER BY 1;\n-- → ev_kr_h0 1991 / ev_kr_h1 2009 / ev_us_h0 4039 / ev_us_h1 3961   해시로 거의 균등\nEXPLAIN (COSTS OFF) SELECT * FROM ev WHERE region = 'KR' AND user_id = 42;\n-- → Seq Scan on ev_kr_h0   두 레벨 모두 프루닝(4개 중 1개)\nEXPLAIN (COSTS OFF) SELECT * FROM ev WHERE region = 'KR' AND user_id BETWEEN 40 AND 45;\n-- → Append → ev_kr_h0, ev_kr_h1   목록은 프루닝, 해시는 범위 조건으로 프루닝 불가\n~~~\n\n## 5. 설계 기준과 주의점\n| 판단 항목 | 권장 |\n|---|---|\n| 파티션 키 | 주요 질의 WHERE에 항상 등장, 수명 주기 단위와 일치, 값이 바뀌지 않음 |\n| 파티션 크기·수 | 파티션 하나가 메모리·VACUUM 단위로 다룰 만한 크기, 수는 과다 금지(계획 시간·잠금·relcache 메모리 증가) |\n| 인덱스 | 로컬 인덱스 전제, 유일 제약은 키 포함, 키 밖 유일성은 별도 테이블로 |\n| 운영 | 미래 파티션 미리 생성(pg_partman 등), DEFAULT 파티션 비대화 감시 |\n\n- 파티셔닝 vs 샤딩: 파티셔닝은 단일 노드 내부 분할(트랜잭션·조인 그대로), 샤딩은 노드 간 분산으로 쓰기·용량 확장(분산 트랜잭션·리밸런싱 비용). 샤딩 노트 참조.\n\n## 6. 실무 연결·최신 동향\n- 시계열 로그·감사 테이블은 월 범위 파티션 + DETACH/DROP 보관이 대량 DELETE보다 WAL·복제 지연·VACUUM 부담을 크게 줄인다.\n- 파티션 수가 많으면 모든 파티션을 여는 질의가 잠금을 대량으로 잡는다. 쿠버네티스에서 커넥션 풀(PgBouncer) 뒤 짧은 질의가 많다면 파티션 수를 수백 이하로 시작해 계획 시간을 측정하며 늘린다.\n\n> 기술사 포인트: 목적(관리·성능·가용성) → 유형 비교표 → 프루닝 두 시점(계획/실행, EXPLAIN 증거) → 키 선택 기준·유일 제약 → ATTACH/DETACH 수명 주기 → 샤딩과 구분 순으로 쓰고, \"키 없는 질의는 오히려 느려진다\"는 한계를 반드시 언급한다.",
 "sum": "파티셔닝은 논리 테이블을 키 값에 따라 범위·목록·해시·복합 파티션으로 나눠 관리(DETACH·DROP 보관), 성능(프루닝·작은 인덱스), 가용성을 얻는 기법이다. PostgreSQL은 계획 시점과 실행 시점에 프루닝하며, 로컬 인덱스만 있어 유일 제약에 파티션 키가 포함되어야 한다. 키 선택이 성패를 가르고, 단일 노드 내 분할이라는 점에서 노드 간 분산인 샤딩과 구분된다.",
 "essay": {
  "q": "대용량 주문 이력 테이블의 파티셔닝 설계에 대하여 가. 파티셔닝 목적과 범위·목록·해시·복합 파티션 비교 나. 파티션 프루닝 동작(계획 시점·실행 시점)과 로컬·글로벌 인덱스 다. 파티션 키 선택 기준과 ATTACH/DETACH를 이용한 적재·보관 절차, 파티셔닝과 샤딩의 차이",
  "intro": "파티셔닝은 테이블을 키 값으로 나누어 데이터 수명 주기 관리와 질의 범위 축소를 동시에 달성하는 물리 설계 기법이다.",
  "body": [
   "목적(관리·성능·가용성)과 유형 비교: 범위(시계열)·목록(지역)·해시(균등, 동등만 프루닝)·복합(목록→해시)",
   "프루닝: 상수 조건의 계획 시점 제거, 매개변수·서브쿼리의 실행 시점 제거(Subplans Removed, never executed), 키 없는 질의는 전 파티션 방문",
   "인덱스: 로컬(파티션별, 관리 용이) vs 글로벌(키 밖 유일성), PostgreSQL은 로컬만 → PK·UNIQUE에 파티션 키 포함",
   "키 선택과 수명 주기: WHERE 빈도·수명 단위·균형·불변성, 독립 테이블 적재→CHECK→ATTACH, DETACH CONCURRENTLY→보관·DROP",
   "파티셔닝 vs 샤딩: 단일 노드 투명 분할 vs 다중 노드 수평 확장, 파티션 수 과다의 계획·잠금 비용"
  ],
  "concl": "파티셔닝은 질의 패턴과 데이터 수명 주기가 같은 키를 가리킬 때 가장 효과적이며, 그렇지 않으면 인덱스 설계가 먼저다.",
  "kw": [
   "범위 파티션",
   "해시 파티션",
   "복합 파티션",
   "파티션 프루닝",
   "로컬 인덱스",
   "글로벌 인덱스",
   "ATTACH",
   "DETACH",
   "샤딩"
  ]
 },
 "rel": [
  "ad-sharding",
  "tx-file-org",
  "tx-optimizer"
 ]
}
);
