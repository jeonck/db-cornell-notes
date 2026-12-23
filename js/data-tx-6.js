/* 데이터베이스 코넬 노트 데이터 (tx6) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "tx-query-processing",
 "s": "tx",
 "area": "질의 처리·튜닝",
 "title": "질의 처리와 조인 알고리즘",
 "kw": [
  "질의 처리 단계",
  "반복자(Volcano) 모델",
  "벡터화 실행",
  "블록 중첩 루프 조인",
  "정렬 병합 조인",
  "해시 조인",
  "그레이스 해시 조인",
  "I/O 비용"
 ],
 "cues": [
  [
   "질의 처리의 단계와 PostgreSQL에서 각 단계가 만드는 것은?",
   "① 파싱: SQL 문자열 → 구문 트리(문법만 검사) ② 의미 분석(analyze): 카탈로그로 테이블·열·타입·권한 해석 → Query 트리 ③ 재작성(rewrite): 뷰 정의 전개·규칙 적용 ④ 최적화(plan): 접근 경로·조인 방법·조인 순서 후보의 비용을 비교해 Plan 트리 선택 ⑤ 실행(executor): Plan 트리를 노드 단위로 돌려 결과 행 생성. 준비된 문장(PREPARE)은 ①~③ 결과를 재사용하고 ④는 상황에 따라 재사용한다."
  ],
  [
   "반복자(Volcano) 모델과 벡터화 실행·컴파일 실행의 차이와 맞바꾸는 것은?",
   "Volcano는 모든 연산자가 open-next-close 인터페이스로 한 번에 한 튜플씩 위로 넘긴다: 조합이 쉽고 파이프라인으로 중간 결과를 저장하지 않지만 튜플마다 가상 함수 호출·분기 비용이 든다. 벡터화(MonetDB/X100, DuckDB)는 수백~수천 행 묶음(벡터)을 넘겨 호출 비용을 상각하고 CPU 캐시·SIMD를 활용한다. 컴파일 실행(HyPer)은 파이프라인 전체를 기계어로 만들어 튜플을 레지스터에 둔다. OLTP의 짧은 질의엔 Volcano로 충분하고, 대량 스캔·집계(OLAP)에서 벡터화·컴파일 이득이 크다."
  ],
  [
   "선택(σ) 연산의 구현 방식과 고르는 기준은?",
   "① 전체 스캔(Seq Scan): 선택도가 높거나(많이 남음) 테이블이 작을 때, 순차 I/O ② 인덱스 스캔: 선택도가 낮을 때, 인덱스 순서대로 힙을 무작위 접근 ③ 인덱스 전용 스캔: 필요한 열이 모두 인덱스에 있고 가시성 맵이 all-visible일 때 힙 생략 ④ 비트맵 스캔: 중간 선택도에서 TID를 모아 힙 블록 순서로 읽고 여러 인덱스를 AND/OR 결합. 기준은 추정 선택도 × 무작위/순차 I/O 비용비(random_page_cost 4 대 seq_page_cost 1)와 상관관계(correlation)다."
  ],
  [
   "블록 중첩 루프 조인의 I/O 비용 식과 외부 릴레이션을 작은 쪽으로 두는 이유는?",
   "버퍼 M블록 중 M−2블록을 외부 릴레이션 r에, 1블록을 내부 s에, 1블록을 출력에 쓰면 비용 = ⌈b_r/(M−2)⌉·b_s + b_r 블록 전송이다. 내부 s를 다시 읽는 횟수가 외부 블록 묶음 수에 비례하므로 b_r이 작을수록 유리하다(교과서 예 b_r=100, b_s=400, M=12에서 4,100 대 4,400). b_r ≤ M−2이면 두 릴레이션을 한 번씩만 읽어 b_r+b_s가 된다. 튜플 단위 중첩 루프는 n_r·b_s + b_r로 수백 배 나쁘다."
  ],
  [
   "정렬 병합 조인과 해시 조인을 비교하고 각각 언제 고르는가?",
   "둘 다 동등 조인에서 두 입력을 거의 한 번씩 읽는다. 정렬 병합은 입력이 이미 정렬(인덱스 순서·하위 노드 정렬)돼 있으면 정렬 비용이 없고, 결과가 정렬돼 ORDER BY·병합을 이어 쓸 수 있으며 범위·부등호 조인에도 확장된다. 해시 조인은 작은 쪽으로 해시 테이블을 만들고 큰 쪽을 한 번 스캔해 정렬 없이 빠르지만 동등 조건 전용이고 메모리(work_mem × hash_mem_multiplier)를 넘으면 배치로 나뉜다. 키 분포가 심하게 치우치면 해시 버킷이 커지는 문제가 있다."
  ],
  [
   "그레이스 해시 조인의 원리와 PostgreSQL EXPLAIN의 Batches 값의 의미는?",
   "① 분할 단계: 두 입력을 같은 해시 함수 h1으로 k개 분할해 디스크에 쓴다(같은 키는 같은 번호의 분할에만 존재) ② 조인 단계: 분할 쌍 (r_i, s_i)마다 다른 해시 함수 h2로 메모리 해시 조인. 비용은 약 3(b_r+b_s)(읽기·쓰기·다시 읽기)이고 빌드 측 분할이 메모리에 들어가려면 대략 M > √b_r이어야 한다. PostgreSQL의 Hash 노드 Batches: 1은 메모리 안에서 끝났다는 뜻, Batches: 64처럼 1보다 크면 임시 파일로 분할한 그레이스식 하이브리드 해시가 일어난 것이므로 work_mem 부족 신호다."
  ]
 ],
 "notes": "## 1. 질의 처리 단계\n| 단계 | 입력 → 출력 | 하는 일 | PostgreSQL에서 보이는 곳 |\n|---|---|---|---|\n| 파싱 | SQL 문자열 → 구문 트리 | 문법 검사만(카탈로그 안 봄) | 문법 오류 syntax error |\n| 의미 분석 | 구문 트리 → Query 트리 | 이름·타입·권한 해석 | relation does not exist |\n| 재작성 | Query → Query | 뷰 전개, 규칙(RULE) 적용, 행 보안 정책 결합 | 뷰가 기반 테이블로 풀림 |\n| 최적화 | Query → Plan 트리 | 접근 경로·조인 방법·순서 후보를 비용으로 비교 | EXPLAIN 출력 |\n| 실행 | Plan → 결과 행 | 노드를 위에서 아래로 당겨 실행 | EXPLAIN ANALYZE의 actual |\n\n## 2. 실행 모델: 한 번에 몇 행을 넘기는가\n| 구분 | 반복자(Volcano, Graefe 1994) | 벡터화(MonetDB/X100 2005·DuckDB) | 컴파일(HyPer 2011) |\n|---|---|---|---|\n| 단위 | 튜플 1개씩 next() | 벡터(수백~수천 행) | 파이프라인을 기계어로 |\n| 장점 | 연산자 조합 쉬움, 파이프라인 | 호출 비용 상각, SIMD·캐시 | 튜플이 레지스터에 머묾 |\n| 단점 | 튜플마다 함수 호출·분기 | 연산자 구현 복잡 | 컴파일 시간, 디버깅 어려움 |\n| 적합 | OLTP 짧은 질의 | OLAP 대량 스캔·집계 | 반복 실행되는 무거운 질의 |\n- PostgreSQL 실행기는 반복자 모델이다. Sort·Hash 빌드·HashAggregate는 입력을 다 받아야 첫 행을 내는 **파이프라인 차단 연산자**라 LIMIT의 조기 종료가 그 아래로 전달되지 않는다.\n- PostgreSQL JIT(LLVM)은 전체 계획이 아니라 식 평가와 튜플 해체(deforming)를 컴파일하며, 계획 비용이 jit_above_cost(기본 100000)를 넘을 때 켜진다.\n\n## 3. 선택 연산과 정렬\n- 선택: Seq Scan(순차) / Index Scan(무작위 힙 접근) / Index Only Scan(힙 생략) / Bitmap Heap Scan(TID를 블록 순서로 모아 읽기). 선택도·무작위 I/O 비용비·인덱스 상관관계로 고른다(상세는 인덱스 주제).\n- 정렬: 메모리 안이면 quicksort, LIMIT이 있으면 top-N heapsort, work_mem을 넘으면 외부 병합 정렬(external merge, 알고리즘 사이트의 외부 정렬과 같은 원리).\n\n## 4. 조인 알고리즘과 I/O 비용\n- 기호: n = 행 수, b = 블록 수, M = 버퍼 블록 수, c = 인덱스 탐색 1회 비용. 블록 전송 수만 센다. 수치는 교과서 예 r=student(n_r 5,000, b_r 100), s=takes(n_s 10,000, b_s 400), M=12, c=4(B+트리 높이 3 + 데이터 1)를 대입한 값.\n\n| 알고리즘 | I/O 비용(블록 전송) | 예 | 조건·특징 |\n|---|---|---|---|\n| 단순 중첩 루프 | n_r·b_s + b_r | 2,000,100 | 모든 조건 가능, 최악 |\n| 블록 중첩 루프 | ⌈b_r/(M−2)⌉·b_s + b_r | 4,100 | 작은 쪽을 외부로(바꾸면 4,400) |\n| 인덱스 중첩 루프 | b_r + n_r·c | 20,100 | 외부가 작고 내부에 키 인덱스 |\n| 정렬 병합 | 정렬(r) + 정렬(s) + b_r + b_s | 3,300 | 정렬 = 2b × (1 + 병합 패스 수), 이미 정렬이면 500 |\n| 그레이스 해시 | 3(b_r + b_s) | 1,500 | 분할 후 조인, M > √b_r 정도 필요 |\n| 해시(메모리 안) | b_r + b_s | 500 | 빌드 측이 메모리에 들어갈 때 |\n- 조건이 동등(=)이 아니면 해시·병합(범위 병합 제외)은 못 쓰고 중첩 루프만 남는다. 외부 행 수가 작으면 인덱스 중첩 루프가 b_r + 몇 번의 탐색으로 가장 싸다.\n\n## 5. 직접 구현해 결과와 비교 횟수 비교\n~~~python\nimport random\nfrom collections import defaultdict\nfrom functools import cmp_to_key\nrandom.seed(7)\n\n# R(emp) 2,000행 ⋈ S(dept) 100행, 조건 R.dept_id = S.id (S.id는 PK)\nS = [(d, f'd{d}') for d in range(1, 101)]\nR = [(e, random.randint(1, 120)) for e in range(1, 2001)]  # 101~120은 짝이 없음\ncnt = defaultdict(int)\n\ndef nested_loop(R, S):\n    out = []\n    for r in R:  # 외부 행마다 내부 S 전체를 다시 읽음\n        for s in S:\n            cnt['NL'] += 1\n            if r[1] == s[0]:\n                out.append((r[0], s[1]))\n    return out\n\ndef sort_merge(R, S):\n    def cmp(x, y):\n        cnt['SMJ정렬'] += 1\n        return (x > y) - (x < y)\n    rs = sorted(R, key=cmp_to_key(lambda a, b: cmp(a[1], b[1])))\n    ss = sorted(S, key=cmp_to_key(lambda a, b: cmp(a[0], b[0])))\n    out, i, j = [], 0, 0\n    while i < len(rs) and j < len(ss):\n        cnt['SMJ병합'] += 1\n        a, b = rs[i][1], ss[j][0]\n        if a < b:\n            i += 1\n        elif a > b:\n            j += 1\n        else:  # S가 PK라 같은 키는 한 행 → R 쪽만 전진\n            out.append((rs[i][0], ss[j][1]))\n            i += 1\n    return out\n\ndef hash_join(R, S, tag='Hash'):\n    table = defaultdict(list)\n    for s in S:  # 빌드: 작은 입력\n        table[s[0]].append(s)\n    out = []\n    for r in R:  # 프로브: 큰 입력을 한 번 스캔\n        for s in table.get(r[1], ()):\n            cnt[tag] += 1  # 같은 버킷 후보와만 비교\n            if r[1] == s[0]:\n                out.append((r[0], s[1]))\n    return out\n\ndef grace_hash(R, S, k=4):\n    rp, sp = defaultdict(list), defaultdict(list)\n    for r in R: rp[r[1] % k].append(r)  # ① 같은 해시 함수로 분할(디스크에 쓴다고 가정)\n    for s in S: sp[s[0] % k].append(s)\n    out = []\n    for p in range(k):  # ② 분할 쌍마다 메모리 해시 조인\n        out += hash_join(rp[p], sp[p], 'Grace')\n    return out, [(len(rp[p]), len(sp[p])) for p in range(k)]\n\nnl, smj, hj = nested_loop(R, S), sort_merge(R, S), hash_join(R, S)\ngh, parts = grace_hash(R, S)\nassert sorted(nl) == sorted(smj) == sorted(hj) == sorted(gh)\nprint('결과 행 수:', len(nl))  # → 결과 행 수: 1681\nprint(dict(cnt))  # → {'NL': 200000, 'SMJ정렬': 19164, 'SMJ병합': 1781, 'Hash': 1681, 'Grace': 1681}\nprint('Grace 분할 (|R_i|, |S_i|):', parts)  # → [(511, 25), (492, 25), (494, 25), (503, 25)]\n~~~\n- 중첩 루프 n_r·n_s = 200,000번, 정렬 병합은 정렬 비교(n log n)가 대부분이고 병합은 n_r+n_s 정도, 해시는 짝 후보와만 비교한다. 분할 쌍끼리만 조인해도 결과가 같다(assert)는 것이 그레이스 해시의 정당성이다.\n\n## 6. PostgreSQL에서 조인 방식 바꿔 보기\n- enable_hashjoin·enable_mergejoin·enable_nestloop을 off로 두면 그 방식에 큰 벌점 비용이 붙어 다른 방식이 선택된다. **진단·학습용**이며 운영 설정으로 쓰지 않는다.\n\n~~~sql\nCREATE TABLE dept (id int PRIMARY KEY, name text);\nCREATE TABLE emp  (id int PRIMARY KEY, dept_id int, salary int);\nINSERT INTO dept SELECT g, 'd' || g FROM generate_series(1, 1000) g;\nINSERT INTO emp  SELECT g, g % 1000 + 1, 3000 + g % 5000 FROM generate_series(1, 100000) g;\nCREATE INDEX ON emp (dept_id);\nANALYZE;\nSET max_parallel_workers_per_gather = 0;\nEXPLAIN SELECT d.name, e.salary FROM emp e JOIN dept d ON d.id = e.dept_id;\n-- → Hash Join (예: cost=28.50..1833.11 rows=100000)\n--     Hash Cond: (e.dept_id = d.id) / Seq Scan on emp e / Hash → Seq Scan on dept d\nSET enable_hashjoin = off; SET enable_nestloop = off;\nEXPLAIN SELECT d.name, e.salary FROM emp e JOIN dept d ON d.id = e.dept_id;\n-- → Merge Join (예: cost=0.57..5304.96)  Merge Cond: (e.dept_id = d.id)\n--     Index Scan using emp_dept_id_idx on emp e / Index Scan using dept_pkey on dept d\nRESET enable_nestloop; SET enable_mergejoin = off;\nEXPLAIN SELECT d.name, e.salary FROM emp e JOIN dept d ON d.id = e.dept_id;\n-- → Nested Loop (예: cost=0.29..4332.71)\n--     Seq Scan on emp e → Memoize (Cache Key: e.dept_id) → Index Scan using dept_pkey on dept d\nRESET ALL;\nSET max_parallel_workers_per_gather = 0;\nSET work_mem = '64kB';  -- 일부러 작게: 해시가 메모리에 안 들어감\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)\nSELECT count(*) FROM emp a JOIN emp b ON a.id = b.id;\n-- → Hash Join → Hash: Buckets: 4096  Batches: 64  (예: Memory Usage: 89kB)  ← 64개 배치로 분할\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT * FROM emp ORDER BY salary;\n-- → Sort Method: external merge  (예: Disk: 2216kB)  ← 외부 병합 정렬\n~~~\n- 추정 비용이 해시(예: 1,833) < 중첩 루프+Memoize(예: 4,333) < 병합(예: 5,305)이라 기본은 해시다. 병합은 정렬 대신 인덱스 순서를 썼고, 중첩 루프는 PostgreSQL 14에 추가된 Memoize로 같은 dept_id의 내부 결과를 캐시한다.\n\n## 7. 실무 연결·최신 동향\n- Hash Batches > 1, Sort external merge, pg_stat_database.temp_bytes 증가 → work_mem 부족. 질의·세션 단위로만 올린다(SET work_mem).\n- 중첩 루프 loops가 추정보다 수십 배 크면 외부 행 수 추정 오류다(옵티마이저 주제).\n- SQL Server 2017 적응형 조인은 첫 입력 행 수 임계값으로 해시/중첩 루프를 실행 중 고르고, Oracle 적응형 계획도 통계 수집기로 조인 방법을 바꾼다.\n\n> 기술사 포인트: 조인 알고리즘은 \"식(b_r, b_s, M) → 수치 대입 → 선택 조건(인덱스·정렬 여부·동등 조건·메모리)\" 순서로 쓰고, 그레이스 해시는 분할 원리와 M > √b_r 조건, PostgreSQL의 Batches·external merge 신호까지 연결하면 실무 감각을 보여 줄 수 있다.",
 "sum": "질의는 파싱→의미 분석→재작성→최적화→실행을 거치며, PostgreSQL 실행기는 튜플 단위 반복자 모델이고 분석 엔진은 벡터화·컴파일로 호출 비용을 줄인다. 조인은 블록 중첩 루프 ⌈b_r/(M−2)⌉·b_s+b_r, 인덱스 중첩 루프 b_r+n_r·c, 정렬 병합 정렬+b_r+b_s, 그레이스 해시 3(b_r+b_s)로 비교하며, 외부 행 수·인덱스·정렬 여부·메모리에 따라 고른다. PostgreSQL에서는 enable_*로 방식을 바꿔 비용을 비교하고 Batches·external merge로 메모리 부족을 진단한다.",
 "essay": {
  "q": "관계형 DBMS의 조인 처리에 대하여 가. 블록 중첩 루프·인덱스 중첩 루프·정렬 병합·해시 조인의 동작 원리와 I/O 비용 비교 나. 그레이스 해시 조인의 분할 원리와 메모리 조건 다. PostgreSQL 실행 계획에서 조인 방식과 메모리 부족을 진단하는 방법을 설명하시오.",
  "intro": "조인은 질의 비용의 대부분을 차지하며, 옵티마이저는 입력 크기·인덱스·정렬 여부·메모리를 비용식에 넣어 조인 방법을 고른다.",
  "body": [
   "알고리즘별 원리와 비용식: 블록 중첩 루프 ⌈b_r/(M−2)⌉·b_s+b_r(작은 쪽 외부), 인덱스 중첩 루프 b_r+n_r·c, 정렬 병합 정렬비용+b_r+b_s, 해시 b_r+b_s / 그레이스 3(b_r+b_s), 수치 예와 비교표",
   "그레이스 해시: 같은 해시 함수로 두 입력을 k개로 분할해 같은 키가 같은 분할 쌍에만 있게 하고, 쌍마다 다른 해시 함수로 메모리 조인, 빌드 분할이 메모리에 들어가려면 M > √b_r, 치우친 키는 재귀 분할",
   "실행 모델: 반복자 모델의 파이프라인과 차단 연산자(Sort·Hash), 벡터화·컴파일 실행과의 비교",
   "PostgreSQL 진단: EXPLAIN (ANALYZE, BUFFERS)의 Hash Join·Merge Join·Nested Loop, loops와 추정 rows 비교, Hash Batches > 1·Sort external merge → work_mem 세션 조정, enable_*는 진단용"
  ],
  "concl": "조인 방식 선택은 결국 카디널리티 추정의 정확도에 달려 있으므로, 비용식 이해와 함께 통계 관리·실행 계획 실측 비교를 운영 절차로 만들어야 한다.",
  "kw": [
   "블록 중첩 루프",
   "인덱스 중첩 루프",
   "정렬 병합",
   "해시 조인",
   "그레이스 해시",
   "b_r+b_s",
   "M−2",
   "work_mem",
   "Batches"
  ]
 },
 "rel": [
  "tx-optimizer",
  "tx-index",
  "md-join"
 ]
},
{
 "id": "tx-optimizer",
 "s": "tx",
 "area": "질의 처리·튜닝",
 "title": "질의 최적화와 비용 기반 옵티마이저",
 "kw": [
  "비용 기반 옵티마이저",
  "휴리스틱 변환",
  "카디널리티 추정",
  "히스토그램·MCV",
  "확장 통계",
  "System R 동적계획법",
  "GEQO",
  "적응형 질의 처리"
 ],
 "cues": [
  [
   "규칙 기반(RBO)과 비용 기반(CBO) 옵티마이저의 차이와 CBO가 주류가 된 이유는?",
   "RBO는 \"인덱스가 있으면 전체 스캔보다 우선\" 같은 고정 우선순위 규칙으로 계획을 고르므로 예측 가능하지만 데이터 분포를 모른다. CBO는 통계(행 수·NDV·히스토그램)로 각 후보 계획의 비용(I/O + CPU)을 추정해 최소 비용을 고른다. 같은 질의도 데이터 양·분포에 따라 최적 계획이 달라지기 때문에 CBO가 주류이며, Oracle 문서도 RBO를 레거시로 부른다. 대가는 통계 품질 의존과 계획 변동성이다."
  ],
  [
   "대표 휴리스틱(대수적) 변환 규칙과 그 근거는?",
   "① 선택 밀어내기: σ를 조인 아래로 내려 중간 결과를 일찍 줄임(σ 분해 σ_{p∧q} = σ_p σ_q) ② 프로젝션 밀어내기: 필요한 열만 남겨 튜플 폭 축소 ③ 조인 교환·결합 법칙: R⋈S = S⋈R, (R⋈S)⋈T = R⋈(S⋈T)로 순서 후보 생성 ④ 부분질의 평탄화·뷰 병합: IN/EXISTS 서브쿼리를 세미 조인으로 바꿔 순서 탐색 대상에 포함 ⑤ 카티션 곱 회피. 모두 결과는 같고 중간 결과 크기를 줄이는 방향이며, 비용 기반 탐색 전에 적용된다."
  ],
  [
   "카디널리티 추정의 기본 가정과, 추정 오류가 실행 계획에 미치는 영향은?",
   "가정: ① 균등성(MCV에 없는 값은 남은 빈도를 균등 분배) ② 독립성(AND 조건 선택도 = 곱) ③ 포함성(조인 키 값이 상대 쪽에 포함, 선택도 1/max(NDV_r, NDV_s)). 상관된 열에서 독립성 가정은 과소 추정을 낳고, 오류는 조인 단계마다 곱해져 커진다. 행 수를 작게 보면 중첩 루프·인덱스 스캔을 고르고 실제로는 loops가 수천 번 돌아 버퍼 읽기가 폭증한다. Leis 등(VLDB 2015)의 실험은 계획 품질 문제의 주원인이 비용 모델보다 카디널리티 추정임을 보였다."
  ],
  [
   "System R 방식 조인 순서 열거(동적계획법)의 원리와 GEQO가 필요한 이유는?",
   "크기 1인 부분집합(단일 테이블 최적 접근 경로)부터 크기 k 부분집합의 최적 계획을 크기 k−1 최적 계획 + 한 테이블로 만들어 보관한다(최적 부분 구조). 탐색 공간을 좌편향(left-deep) 트리로 제한하고 카티션 곱을 미루며, 정렬 순서가 상위에 유리한 계획(interesting order)은 비용이 높아도 함께 보관한다. 그래도 부분집합 수가 2ⁿ이라 테이블이 많으면 폭발하므로 PostgreSQL은 FROM 항목이 geqo_threshold(기본 12) 이상이면 유전 알고리즘(GEQO)으로 근사 탐색한다."
  ],
  [
   "EXPLAIN (ANALYZE, BUFFERS) 출력에서 무엇을 어떻게 읽는가?",
   "① cost=시작 비용..전체 비용(임의 단위, seq_page_cost=1 기준) ② rows=추정 행 수, actual rows=노드 1회 실행당 실제 행 수, loops=실행 횟수 → 실제 총 행 = actual rows × loops ③ 추정과 실제가 10배 이상 차이 나는 가장 아래 노드가 문제의 시작점 ④ Buffers: shared hit(캐시)·read(디스크/OS 캐시)는 시간보다 재현성이 좋은 비교 지표 ⑤ Rows Removed by Filter가 크면 인덱스나 조건 위치를 검토한다."
  ],
  [
   "PostgreSQL 확장 통계(CREATE STATISTICS)의 종류와 한계는?",
   "① ndistinct: 열 조합의 고유값 수 → GROUP BY 그룹 수 추정 ② dependencies: 열 사이 함수 종속도(예: zip → city) → 동등 조건 AND의 과소 추정 보정 ③ mcv: 열 조합의 최빈값 목록 → 존재하지 않는 조합·범위 조건까지 정밀. PostgreSQL 14부터 식(expression) 통계도 가능하다. 한계: dependencies는 열 수준의 전역 종속도만 저장해 값 조합의 호환성을 모르고, 확장 통계는 조인 선택도 추정에는 쓰이지 않으며(16 문서), 통계 대상이 늘면 ANALYZE·계획 시간이 늘어난다."
  ],
  [
   "힌트·플랜 고정과 적응형 질의 처리는 각각 어떤 문제를 푸는가?",
   "힌트(Oracle /*+ */ 주석, PostgreSQL은 코어에 없고 외부 확장 pg_hint_plan)와 플랜 고정(SQL Server Query Store 플랜 강제)은 옵티마이저가 틀릴 때 사람이 계획을 묶어 회귀를 막지만, 데이터가 변하면 고정된 계획이 낡는다. 적응형 질의 처리는 실행 중 실측으로 계획을 고친다: SQL Server 2017 적응형 조인, Oracle 적응형 계획(통계 수집기로 중첩 루프↔해시 전환), SQL Server 2022 PSP 최적화(매개변수별 여러 캐시 계획). 연구 쪽은 학습 기반 카디널리티 추정·계획 조정이 진행 중이다."
  ]
 ],
 "notes": "## 1. 옵티마이저 구조\n| 구분 | 규칙 기반(RBO) | 비용 기반(CBO) |\n|---|---|---|\n| 판단 근거 | 접근 경로 우선순위 규칙 | 통계 + 비용 모델(I/O·CPU) |\n| 장점 | 예측 가능, 통계 불필요 | 데이터 분포 반영, 대체로 더 좋은 계획 |\n| 단점 | 분포를 모름(인덱스가 항상 이김) | 통계 품질 의존, 계획 변동 |\n| 현황 | Oracle은 레거시로 분류 | PostgreSQL·Oracle·SQL Server·MySQL 등 주류 |\n- CBO = ① 논리 변환(휴리스틱) ② 후보 계획 열거(접근 경로 × 조인 방법 × 조인 순서) ③ 비용 추정(카디널리티 × 단가) ④ 최소 비용 선택. PostgreSQL 단가: seq_page_cost 1, random_page_cost 4, cpu_tuple_cost 0.01.\n\n## 2. 휴리스틱 변환\n- σ 밀어내기·분해, π 밀어내기, 조인 교환(R⋈S = S⋈R)·결합((R⋈S)⋈T = R⋈(S⋈T)), 서브쿼리 평탄화(IN → 세미 조인), 뷰 병합, 상수 접기, 술어 추론(a=b ∧ b=5 → a=5).\n- PostgreSQL은 서브쿼리를 끌어올려 조인 목록을 합치는데, 합칠 크기 한도가 from_collapse_limit·join_collapse_limit(기본 8)이다. 한도를 넘는 부분은 작성한 순서를 유지한다.\n\n## 3. 통계와 선택도\n- pg_stats: null_frac, n_distinct(NDV), most_common_vals/freqs(MCV), histogram_bounds(MCV 제외 값의 등높이 히스토그램), correlation(물리 순서와 값 순서의 상관). 표본 크기 = 300 × default_statistics_target(기본 100) = 30,000행.\n- 선택도: 값이 MCV에 있으면 그 빈도, 없으면 (1 − ΣMCV빈도 − null_frac) ÷ (NDV − MCV 개수). 범위는 히스토그램 구간 비율. AND는 곱(독립성), 조인은 1/max(NDV_r, NDV_s).\n\n~~~sql\nCREATE TABLE tick (id int, status text, amt int);\nINSERT INTO tick SELECT g,\n  CASE WHEN g % 10 < 7 THEN 'done' WHEN g % 10 < 9 THEN 'open' ELSE 'err' || (g % 5000) END,\n  g % 1000\nFROM generate_series(1, 100000) g;  -- done 70%, open 20%, err로 시작하는 값 500종(각 20행)\nANALYZE tick;\nSELECT n_distinct, (most_common_vals::text::text[])[1:2] AS mcv, most_common_freqs[1:2] AS freq\nFROM pg_stats WHERE tablename = 'tick' AND attname = 'status';\n-- → 502 | {done,open} | (예: {0.6982,0.2001})   ← 표본 추정이라 빈도는 실행마다 조금 다름\nEXPLAIN SELECT * FROM tick WHERE status = 'done';  -- → Seq Scan (예: rows=69827, 실제 70000: MCV 빈도)\nEXPLAIN SELECT * FROM tick WHERE status = 'err9';  -- → Seq Scan (예: rows=20, 실제 20: (1−0.9)/(502−2)×100000)\nEXPLAIN SELECT * FROM tick WHERE amt < 100;  -- → Seq Scan (예: rows=9702, 실제 10000: 히스토그램)\nSHOW geqo_threshold;  -- → 12\nSHOW join_collapse_limit;  -- → 8\nSHOW default_statistics_target;  -- → 100\n~~~\n\n## 4. 추정 오류의 영향과 확장 통계\n- city와 zip이 완전히 상관(zip = city × 10)인데 옵티마이저는 독립으로 보고 1/50 × 1/50을 곱한다. 실제 2,000행을 약 40행으로 보고 **중첩 루프 + 인덱스 스캔을 2,000번** 돌린다.\n\n~~~sql\nSET max_parallel_workers_per_gather = 0;\nCREATE TABLE addr (id int PRIMARY KEY, city int, zip int);\nINSERT INTO addr SELECT g, g % 50, (g % 50) * 10 FROM generate_series(1, 100000) g;\nCREATE TABLE visit (addr_id int, cnt int);\nINSERT INTO visit SELECT (g::bigint * 7919 % 100000)::int + 1, g % 7 FROM generate_series(1, 300000) g;\nCREATE INDEX ON visit (addr_id);\nANALYZE;\nEXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)\nSELECT sum(v.cnt) FROM addr a JOIN visit v ON v.addr_id = a.id WHERE a.city = 7 AND a.zip = 70;\n-- → Nested Loop (예: rows=121, actual rows=6000)\n--     Seq Scan on addr a (예: rows=41, actual rows=2000)        ← 50배 과소 추정\n--     Index Scan using visit_addr_id_idx on visit v (actual rows=3 loops=2000)\n--   (예: Buffers: shared hit=11943 read=598 → 합 약 12,500)\nCREATE STATISTICS addr_dep (dependencies) ON city, zip FROM addr;\nANALYZE addr;\nEXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)\nSELECT sum(v.cnt) FROM addr a JOIN visit v ON v.addr_id = a.id WHERE a.city = 7 AND a.zip = 70;\n-- → Hash Join (예: rows=5751, actual rows=6000)\n--     Seq Scan on visit v / Hash → Seq Scan on addr a (예: rows=1953, actual rows=2000)\n--   (예: Buffers: shared hit=1869)   ← 버퍼 접근 약 1/7\nSELECT dependencies FROM pg_stats_ext WHERE statistics_name = 'addr_dep';\n-- → {\"2 => 3\": 1.000000, \"3 => 2\": 1.000000}   (열 번호 2=city, 3=zip: 서로 완전 종속)\n~~~\n\n## 5. 조인 순서 열거: System R 동적계획법\n- 테이블 n개의 좌편향 순서는 n!, 모양까지 고려한 덤불(bushy) 트리는 (2(n−1))!/(n−1)!개. DP는 부분집합마다 최적 부분 계획 하나(+ interesting order)만 남겨 O(2ⁿ) 수준으로 줄인다(Selinger 등 1979).\n\n~~~python\nfrom itertools import permutations, combinations\n\n# 카디널리티(필터 적용 후)와 조인 선택도. 독립성 가정: |X⋈Y| = |X|·|Y|·sel\ncard = {'O': 1_000_000, 'C': 10_000, 'P': 20, 'N': 1}  # 주문·고객·상품(필터 후 20)·국가(필터 후 1)\nsel = {frozenset('OC'): 1 / 10_000, frozenset('OP'): 1 / 2_000, frozenset('CN'): 1 / 25}\n\ndef size(rels):\n    s = 1.0\n    for r in rels:\n        s *= card[r]\n    for e, f in sel.items():\n        if e <= rels:\n            s *= f\n    return s\n\ndef connected(rels, r):  # 조인 조건으로 이어지는가(카티션 곱 회피)\n    return any(frozenset((r, x)) in sel for x in rels)\n\ndef cost_of(order):  # C_out = 중간 결과 크기의 합(좌편향 트리)\n    acc, cost = frozenset(order[0]), 0.0\n    for r in order[1:]:\n        if not connected(acc, r):\n            return None\n        acc = acc | {r}\n        cost += size(acc)\n    return cost\n\nplans = {o: cost_of(o) for o in permutations(card)}  # ① 전수 탐색\nvalid = {o: c for o, c in plans.items() if c is not None}\n\nbest = {frozenset(r): (0.0, (r,)) for r in card}  # ② 동적계획법\npairs = 0\nfor k in range(2, len(card) + 1):\n    for subset in map(frozenset, combinations(card, k)):\n        for r in subset:  # 마지막에 붙일 테이블\n            rest = subset - {r}\n            if rest in best and connected(rest, r):\n                pairs += 1\n                c = best[rest][0] + size(subset)\n                if subset not in best or c < best[subset][0]:\n                    best[subset] = (c, best[rest][1] + (r,))\nc_dp, order_dp = best[frozenset(card)]\n\nassert c_dp == min(valid.values())  # DP 결과 = 전수 탐색 최적\nprint('좌편향 순서', len(plans), '개 중 카티션 곱 없는 것', len(valid), '개')  # → 좌편향 순서 24 개 중 카티션 곱 없는 것 8 개\nprint('최적:', '⋈'.join(order_dp), f'C_out={c_dp:,.0f}')  # → 최적: O⋈P⋈C⋈N C_out=20,400\nw = max(valid, key=valid.get)\nprint('최악:', '⋈'.join(w), f'C_out={valid[w]:,.0f}')  # → 최악: O⋈C⋈N⋈P C_out=1,040,400\nprint('DP가 비교한 (부분집합, 마지막 테이블) 쌍:', pairs)  # → DP가 비교한 (부분집합, 마지막 테이블) 쌍: 12\n~~~\n- 같은 결과인데 순서만으로 중간 결과가 51배 차이 난다. 필터로 작아진 상품(P)을 먼저 붙여 주문을 10,000건으로 줄이는 것이 핵심이며, 이 판단 전체가 카디널리티 추정에 기대고 있다.\n- PostgreSQL은 FROM 항목 12개(geqo_threshold) 이상이면 조인 순서를 정수 문자열(예: 4-1-3-2)로 부호화한 유전 알고리즘 GEQO로 근사 탐색한다.\n\n## 6. 실행 계획 읽기 요령\n- 안쪽(들여쓰기 깊은) 노드부터 위로 읽는다. 추정 rows와 actual rows × loops를 비교해 **어긋나기 시작한 가장 아래 노드**를 찾는다.\n- 비용은 상대값이다. 시간은 캐시 상태에 흔들리므로 튜닝 전후 비교는 Buffers(hit+read) 합계로 한다.\n\n## 7. 힌트·플랜 고정·적응형 질의 처리\n| 방식 | 예 | 장점 | 위험 |\n|---|---|---|---|\n| 통계 보강 | ANALYZE, 확장 통계, 열별 통계 목표 상향 | 근본 해결 | 수집 비용 |\n| 세션 설정 | enable_*, join_collapse_limit | 진단 용이 | 전역 적용 시 부작용 |\n| 힌트 | Oracle /*+ */, PostgreSQL 외부 확장 pg_hint_plan | 즉시 효과 | 데이터 변화에 낡음 |\n| 플랜 고정 | SQL Server Query Store 플랜 강제 | 회귀 차단 | 더 좋은 계획을 막음 |\n| 적응형 | SQL Server 2017 적응형 조인, Oracle 적응형 계획, SQL Server 2022 PSP 최적화 | 실행 중 보정 | 일부 연산자·모드 한정 |\n- 연구 동향: Leis 등(VLDB 2015)의 JOB 벤치마크 이후 학습 기반 카디널리티 추정, 계획 선택을 돕는 학습 모델(예: Bao, SIGMOD 2021)이 연구되고 있다.\n\n> 기술사 포인트: \"옵티마이저가 틀리는 이유 = 독립성·균등성 가정에 따른 카디널리티 오류\"를 중심에 놓고, 오류 → 잘못된 조인 방법(중첩 루프 loops 폭증) → 확장 통계로 해결하는 실측 전후(버퍼 수)를 제시한 뒤, DP 조인 순서 열거와 GEQO, 힌트·적응형 처리의 맞바꿈을 견해로 정리한다.",
 "sum": "비용 기반 옵티마이저는 휴리스틱 변환 뒤 접근 경로·조인 방법·조인 순서 후보를 통계(NDV·MCV·히스토그램)로 추정한 비용으로 비교하며, 조인 순서는 System R식 동적계획법(12개 이상이면 PostgreSQL GEQO)으로 탐색한다. 계획 품질의 주된 위험은 독립성·균등성 가정에 따른 카디널리티 추정 오류로, 상관된 열에서는 확장 통계(dependencies·ndistinct·mcv)로 보정한다. 힌트·플랜 고정은 회귀를 막는 대신 낡을 수 있고, 적응형 질의 처리는 실행 중 실측으로 계획을 고친다.",
 "essay": {
  "q": "비용 기반 옵티마이저(CBO)에 대하여 가. 구성 요소와 휴리스틱 변환 나. 카디널리티 추정 방법과 추정 오류가 실행 계획에 미치는 영향 다. 조인 순서 열거(동적계획법·GEQO)와 계획 안정화 방안(확장 통계·힌트·플랜 고정·적응형 처리)을 설명하시오.",
  "intro": "같은 SQL도 데이터 양과 분포에 따라 최적 계획이 달라지므로, 현대 DBMS는 통계 기반 비용 추정으로 계획을 고르는 CBO를 쓴다.",
  "body": [
   "CBO 구성: 질의 변환(σ·π 밀어내기, 조인 교환·결합, 서브쿼리 평탄화) → 계획 열거 → 비용 모델(I/O·CPU 단가) → 최소 비용 선택, RBO와 비교",
   "카디널리티 추정: MCV·히스토그램·NDV, 균등성·독립성·포함성 가정, 상관 열에서 과소 추정 → 중첩 루프 loops 폭증(실측 버퍼 약 12,500 → 확장 통계 후 1,869)",
   "조인 순서: 좌편향 트리 n!, System R 동적계획법(최적 부분 구조, interesting order, 카티션 곱 회피), 테이블이 많으면 GEQO(geqo_threshold 12)",
   "안정화: ANALYZE·확장 통계(dependencies·ndistinct·mcv, 조인 추정엔 미사용 한계), 힌트(pg_hint_plan)·Query Store 플랜 강제, 적응형 조인·적응형 계획·PSP 최적화"
  ],
  "concl": "계획을 고정하기보다 통계를 바로잡는 것이 우선이며, 추정 대 실제 행 수를 상시 관찰해 회귀를 조기에 잡는 운영 체계가 옵티마이저 품질을 결정한다.",
  "kw": [
   "비용 기반",
   "휴리스틱 변환",
   "카디널리티",
   "독립성 가정",
   "MCV",
   "히스토그램",
   "확장 통계",
   "동적계획법",
   "GEQO"
  ]
 },
 "rel": [
  "tx-query-processing",
  "tx-tuning",
  "md-relational-algebra"
 ]
},
{
 "id": "tx-tuning",
 "s": "tx",
 "area": "질의 처리·튜닝",
 "title": "데이터베이스 성능 튜닝",
 "kw": [
  "튜닝 절차",
  "대기 이벤트",
  "pg_stat_statements",
  "키셋 페이징",
  "바인드 변수",
  "N+1 문제",
  "COPY 대량 적재",
  "커넥션 풀"
 ],
 "cues": [
  [
   "데이터베이스 튜닝의 영역과 절차는?",
   "영역: ① 설계(정규화·반정규화, 파티셔닝, 인덱스 전략) ② SQL(실행 계획, 조인 방식, 부분 범위 처리) ③ 인스턴스(메모리·체크포인트·커넥션) ④ OS·스토리지(I/O, 커널 파라미터). 위쪽일수록 효과가 크고 비용이 싸다. 절차: 목표 설정(응답 시간·처리량 SLO) → 측정(대기 이벤트·상위 SQL) → 병목 가설 → 한 번에 하나 변경 → 같은 조건으로 재측정(버퍼 수·p95) → 기준선 갱신과 회귀 감시."
  ],
  [
   "응답 시간 분석이란 무엇이며 PostgreSQL에서 대기를 어떻게 관찰하는가?",
   "응답 시간 = 서비스 시간(CPU에서 일한 시간) + 대기 시간(잠금·I/O·LWLock·클라이언트 등)으로 나눠, 가장 큰 몫부터 줄이는 방법론이다. PostgreSQL은 pg_stat_activity의 wait_event_type·wait_event(예: Lock/transactionid, IO/DataFileRead, LWLock, Client/ClientRead)와 pg_blocking_pids()로 순간 상태를 보고, 이를 주기적으로 표본 수집하면 대기 분포가 된다. 잠금 대기는 log_lock_waits(deadlock_timeout 초과 시 기록)로도 남긴다."
  ],
  [
   "pg_stat_statements로 튜닝 대상을 고르는 방법과 준비 조건은?",
   "shared_preload_libraries에 넣고 재시작한 뒤 데이터베이스마다 CREATE EXTENSION 해야 한다(공유 메모리 필요). 상수만 다른 질의는 $1로 정규화돼 한 항목으로 모이므로 calls, total_exec_time, mean_exec_time, rows, shared_blks_hit/read를 본다. total_exec_time 순으로 정렬하면 \"전체 부하 기여도\"가 큰 질의(자주 실행되는 짧은 질의 포함)가, mean_exec_time 순이면 개별적으로 느린 질의가 나온다. 슬로우 쿼리 로그(log_min_duration_statement)는 개별 사례와 매개변수 값을 보완한다."
  ],
  [
   "OFFSET 페이징과 키셋(커서) 페이징의 차이는?",
   "OFFSET n LIMIT k는 앞의 n행을 읽고 버리므로 뒤 페이지일수록 비용이 n에 비례해 늘고, 그 사이 삽입·삭제가 있으면 행이 중복·누락된다. 키셋은 직전 페이지 마지막 행의 정렬 키를 기억해 WHERE (created_at, id) < (마지막값) ORDER BY created_at DESC, id DESC LIMIT k로 인덱스에서 바로 이어 읽으므로 깊이와 무관하게 k행 근처만 읽는다. 조건: 정렬 키가 유일(동률 깨기용 id 포함)하고 같은 순서의 복합 인덱스가 있어야 하며, 임의 페이지 번호 점프는 어렵다."
  ],
  [
   "바인드 변수가 성능에 주는 이점과 편향 데이터에서의 위험은?",
   "이점: SQL 문을 재사용해 파싱·계획 비용을 줄이고(하드 파싱 감소), SQL 주입을 막으며, pg_stat_statements 항목도 모인다. PostgreSQL은 준비된 문장의 처음 5번은 값별 사용자 정의(custom) 계획을 만들고, 이후 일반(generic) 계획 비용이 평균과 비슷하면 일반 계획으로 바꾼다. 위험: 값 분포가 치우치면(예: done 99%, pending 1%) 일반 계획이 한쪽 값에 나쁜 계획(대부분 행을 인덱스로 읽기)이 된다. plan_cache_mode(force_custom_plan)로 조정하거나 값 범위별로 질의를 나눈다."
  ],
  [
   "N+1 문제란 무엇이며 어떻게 해결하는가?",
   "목록 1번 조회 후 각 행의 연관 데이터를 행마다 1번씩 더 조회해 질의가 N+1번 나가는 패턴으로, ORM의 지연 로딩(lazy loading)에서 흔하다. 질의 하나하나는 빠르지만 네트워크 왕복·파싱이 N배로 늘어 응답 시간이 길어지고 pg_stat_statements에서는 calls가 매우 큰 짧은 질의로 나타난다. 해결: ① 조인으로 한 번에 조회 ② IN/ANY(배열) 일괄 조회(즉시 로딩, batch fetch) ③ 응답 형태에 맞춘 전용 질의·뷰. 대량 쓰기도 같은 원리로 한 행씩 INSERT 대신 다중 행 INSERT나 COPY를 쓴다."
  ],
  [
   "PgBouncer 같은 커넥션 풀이 필요한 이유와 풀 모드별 주의점은?",
   "PostgreSQL은 연결마다 백엔드 프로세스를 띄우므로 연결 수천 개는 메모리·문맥 전환·스냅샷 계산 비용이 크다. 풀러는 많은 클라이언트 연결을 적은 서버 연결에 다중화한다. 모드: session(클라이언트가 끊을 때 반납, 기본) / transaction(트랜잭션 끝에 반납, 가장 효율적) / statement(문장마다 반납, 다중 문장 트랜잭션 불가). transaction 모드에서는 세션 상태(SET/RESET, LISTEN, WITH HOLD 커서, 세션 수준 권고 잠금, ON COMMIT DROP이 아닌 임시 테이블, SQL PREPARE)를 쓰면 안 되고, 프로토콜 수준 준비된 문장은 max_prepared_statements를 0보다 크게 설정해야 지원된다. 쿠버네티스에서는 파드 수 × 앱 풀 크기가 max_connections를 넘지 않게 계산한다."
  ]
 ],
 "notes": "## 1. 튜닝 영역과 절차\n| 영역 | 대상 | 예 | 효과·비용 |\n|---|---|---|---|\n| 설계 | 모델·인덱스·파티션 | 복합 인덱스, 반정규화, 파티션 프루닝 | 효과 최대, 변경 비용 큼 |\n| SQL | 실행 계획 | 조인 방식, 부분 범위 처리, 키셋 페이징, N+1 제거 | 효과 큼, 비용 작음 |\n| 인스턴스 | 파라미터·커넥션 | shared_buffers, work_mem, 커넥션 풀 | 전체 영향 |\n| OS·스토리지 | I/O·커널 | IOPS, huge pages | 마지막 수단 |\n- 절차: 목표(SLO) → 측정(대기·상위 SQL) → 가설 → **한 번에 하나** 변경 → 같은 조건 재측정 → 기준선 갱신. 시간보다 재현성 좋은 **버퍼·행·호출 수**로 비교한다.\n\n## 2. 응답 시간 분석\n- 응답 시간 = 서비스 시간 + 대기 시간. pg_stat_activity의 wait_event_type/wait_event와 pg_blocking_pids()로 누가 누구를 막는지 본다(접속 정보는 환경 변수 PGHOST 등).\n\n~~~python\nimport threading, time\nimport psycopg\n\nsetup = psycopg.connect(autocommit=True)\nsetup.execute(\"CREATE TABLE account (id int PRIMARY KEY, balance int)\")\nsetup.execute(\"INSERT INTO account VALUES (1, 100), (2, 200)\")\n\na, b = psycopg.connect(), psycopg.connect()  # 세션 A(잠금 보유), B(대기)\na.execute(\"UPDATE account SET balance = balance - 10 WHERE id = 1\")  # 커밋하지 않음\npid_a = a.execute(\"SELECT pg_backend_pid()\").fetchone()[0]\npid_b = b.execute(\"SELECT pg_backend_pid()\").fetchone()[0]\nb.commit()\n\ndef worker():\n    b.execute(\"SET lock_timeout = '5s'\")  # 대기 상한\n    b.execute(\"UPDATE account SET balance = balance + 10 WHERE id = 1\")  # A의 행 잠금 대기\n    b.commit()\n\nt = threading.Thread(target=worker)\nt.start()\ntime.sleep(0.5)  # B가 대기에 들어감\nrow = setup.execute(\"SELECT wait_event_type, wait_event, state, pg_blocking_pids(pid) \"\n                    \"FROM pg_stat_activity WHERE pid = %s\", (pid_b,)).fetchone()\nprint(row[:3])  # → ('Lock', 'transactionid', 'active')\nassert row[3] == [pid_a]  # pg_blocking_pids: B를 막는 것은 A\na.commit()  # A 커밋 → B 진행\nt.join()\n~~~\n- 상위 SQL은 pg_stat_statements(shared_preload_libraries 등록·재시작 필요, 상수는 $1로 정규화)를 total_exec_time 내림차순(부하 기여도)과 mean_exec_time 내림차순(개별 지연)으로 본다.\n\n~~~sql-norun\nSELECT query, calls, total_exec_time, mean_exec_time, shared_blks_hit, shared_blks_read\nFROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10;\n~~~\n- 보완: log_min_duration_statement(예: 250ms 이상 기록, 기본 -1), log_lock_waits, auto_explain(느린 질의 계획 로그), pg_stat_io(16, I/O 통계).\n\n## 3. SQL 튜닝 전후 실측\n~~~sql\nSET max_parallel_workers_per_gather = 0;\nCREATE TABLE orders (id bigint PRIMARY KEY, customer_id int, created_at timestamptz, amount int);\nINSERT INTO orders SELECT g, g % 2000, timestamptz '2026-01-01 00:00+00' + g * interval '1 minute', g % 997\nFROM generate_series(1, 200000) g;\nVACUUM ANALYZE orders;\nEXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)\nSELECT id, created_at, amount FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 10;\n-- 튜닝 전 → Limit → Sort (top-N heapsort) → Seq Scan on orders (예: Buffers: shared hit=1471 ← 테이블 전체)\nCREATE INDEX orders_cust_created ON orders (customer_id, created_at DESC);\nEXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)\nSELECT id, created_at, amount FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 10;\n-- → Limit → Index Scan using orders_cust_created (정렬 없이 10행 읽고 멈춤, 예: Buffers: shared hit=10 read=3)\n-- 페이징: OFFSET vs 키셋\nCREATE INDEX orders_created_id ON orders (created_at DESC, id DESC);\nEXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)\nSELECT id, created_at, amount FROM orders ORDER BY created_at DESC, id DESC OFFSET 100000 LIMIT 20;\n-- → Index Scan using orders_created_id (actual rows=100020 ← 10만 행 읽고 버림, 예: Buffers: shared hit=736 read=386)\nEXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)\nSELECT id, created_at, amount FROM orders\nWHERE (created_at, id) < (timestamptz '2026-03-11 10:41:00+00', 100001)  -- 직전 페이지 마지막 행\nORDER BY created_at DESC, id DESC LIMIT 20;\n-- → Index Scan using orders_created_id, Index Cond: (ROW(created_at, id) < ROW(...)) (actual rows=20, 예: Buffers: shared hit=3 read=1)\n~~~\n- **등치 열을 앞에, 정렬 열을 뒤에** 둔 복합 인덱스가 필터와 정렬을 함께 없애 LIMIT에서 멈추는 부분 범위 처리를 가능하게 했다.\n\n## 4. 바인드 변수와 실행 계획 재사용\n~~~sql\nCREATE TABLE job (id int PRIMARY KEY, status text, payload int);\nINSERT INTO job SELECT g, CASE WHEN g % 100 = 0 THEN 'pending' ELSE 'done' END, g\nFROM generate_series(1, 100000) g;  -- done 99%, pending 1%\nCREATE INDEX ON job (status);\nANALYZE job;\nPREPARE q(text) AS SELECT count(payload) FROM job WHERE status = $1;\nEXPLAIN (COSTS OFF) EXECUTE q('pending');  -- → Index Scan using job_status_idx (값을 반영한 custom 계획)\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) EXECUTE q('done');\n-- → Seq Scan on job (actual rows=99000, 예: Buffers: shared hit=541)\nSET plan_cache_mode = force_generic_plan;  -- 일반 계획 강제: 값을 모르고 세움\nEXPLAIN EXECUTE q('done');\n-- → Index Scan using job_status_idx, Index Cond: (status = $1)  (예: rows=50000 ← 1/NDV 추정)\nEXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) EXECUTE q('done');\n-- → Index Scan (actual rows=99000, 예: Buffers: shared hit=541 read=85) ← 힙 전체 + 인덱스 페이지, 행마다 인덱스 처리\n~~~\n\n## 5. N+1과 대량 적재\n~~~python\nimport time\nimport psycopg\n\nconn = psycopg.connect(autocommit=True)\nconn.execute(\"CREATE TABLE author (id int PRIMARY KEY, name text)\")\nconn.execute(\"CREATE TABLE post (id int PRIMARY KEY, author_id int REFERENCES author, title text)\")\nt0 = time.perf_counter()\nfor i in range(1, 201):  # 한 행씩 INSERT: 왕복 200번\n    conn.execute(\"INSERT INTO author VALUES (%s, %s)\", (i, f'author{i}'))\nt1 = time.perf_counter()\nwith conn.cursor().copy(\"COPY post FROM STDIN\") as cp:  # COPY: 한 스트림으로 2만 행\n    for i in range(1, 20001):\n        cp.write_row((i, i % 200 + 1, f'post{i}'))\nt2 = time.perf_counter()\nprint(f'행당 µs  INSERT {(t1-t0)/200*1e6:.0f} / COPY {(t2-t1)/20000*1e6:.1f}')  # → 예: 행당 µs  INSERT 220 / COPY 4.4\n\ncalls = 0\ndef q(sql, args=()):  # 질의 1번 = 왕복 1번\n    global calls\n    calls += 1\n    return conn.execute(sql, args).fetchall()\n\ntop = \"SELECT id, author_id FROM post ORDER BY id DESC LIMIT 50\"\nr1 = [(p, q(\"SELECT name FROM author WHERE id = %s\", (a,))[0][0]) for p, a in q(top)]  # N+1\nn1 = calls\nr2 = q(\"SELECT p.id, a.name FROM post p JOIN author a ON a.id = p.author_id ORDER BY p.id DESC LIMIT 50\")  # ① 조인\nn2 = calls - n1\nrows = q(top)  # ② ANY(배열) 일괄 조회\nnames = dict(q(\"SELECT id, name FROM author WHERE id = ANY(%s)\", ([a for _, a in rows],)))\nr3 = [(p, names[a]) for p, a in rows]\nn3 = calls - n1 - n2\nassert r1 == [tuple(r) for r in r2] == r3\nprint('질의 수  N+1:', n1, ' JOIN:', n2, ' 일괄:', n3)  # → 질의 수  N+1: 51  JOIN: 1  일괄: 2\n~~~\n\n## 6. 인스턴스: 메모리·커넥션\n| 파라미터 | 의미 | 출발점(16 문서·기본값) |\n|---|---|---|\n| shared_buffers | 공유 버퍼 캐시 | 전용 서버 RAM의 25%, 40% 초과는 효과 적음(OS 캐시와 이중) |\n| work_mem | 정렬·해시 **연산마다** 쓰는 메모리 | 기본 4MB, 총량 = 세션 × 연산 × work_mem |\n| hash_mem_multiplier | 해시는 work_mem × 이 값 | 기본 2.0 |\n| PgBouncer pool_mode | session(기본)·transaction·statement | transaction이 효율 최고, 세션 상태 사용 불가 |\n| default_pool_size | 사용자·DB 쌍당 서버 연결 수 | 기본 20 |\n\n## 7. 실무 연결\n- 쿠버네티스: HPA로 파드가 늘면 DB 연결도 는다. 파드 수 × 앱 풀 크기 ≤ max_connections, 풀러를 앞에 둔다.\n- 잠금 경합: 긴 트랜잭션·핫 로우 갱신을 줄이고 lock_timeout으로 상한, 작업 큐는 FOR UPDATE SKIP LOCKED.\n- 회귀 감시: 배포 전후 pg_stat_statements 스냅샷 비교를 CI/CD에 넣는다.\n\n> 기술사 포인트: \"영역(설계·SQL·인스턴스·OS) → 절차(측정→가설→단일 변경→재측정) → 기법(인덱스·키셋·바인드 변수·N+1·COPY·풀러)\"으로 쓰고, 전후 실측(버퍼 1,471 → 13, OFFSET 1,122 → 4, 질의 51 → 1)으로 효과를 증명한다.",
 "sum": "튜닝은 설계·SQL·인스턴스·OS 영역에서 위쪽부터, 측정→가설→단일 변경→재측정 절차로 진행하며 응답 시간을 서비스 시간과 대기 시간(pg_stat_activity 대기 이벤트)으로 나눠 큰 몫부터 줄인다. 대상은 pg_stat_statements·슬로우 쿼리 로그로 고르고, 복합 인덱스·키셋 페이징·N+1 제거·COPY로 버퍼와 왕복 수를 줄이며, 바인드 변수의 일반 계획은 편향 데이터에서 주의한다. 인스턴스는 shared_buffers·work_mem을 연산 단위 메모리 총량으로 계산하고 커넥션 풀(PgBouncer)로 연결을 다중화한다.",
 "essay": {
  "q": "대규모 서비스의 데이터베이스 성능 저하에 대하여 가. 튜닝 영역과 절차(응답 시간 분석 포함) 나. SQL 튜닝 기법(인덱스, 페이징, 바인드 변수, N+1)과 전후 측정 방법 다. 인스턴스·커넥션 측면의 튜닝 방안을 설명하시오.",
  "intro": "성능 문제는 대부분 소수의 SQL과 대기에서 생기므로, 측정에 근거해 병목을 찾고 효과를 수치로 검증하는 체계적 튜닝이 필요하다.",
  "body": [
   "영역과 절차: 설계·SQL·인스턴스·OS, 목표(SLO) → 측정 → 가설 → 단일 변경 → 재측정, 응답 시간 = 서비스 + 대기(wait_event, pg_blocking_pids), pg_stat_statements·log_min_duration_statement",
   "SQL 기법: 등치 열 + 정렬 열 복합 인덱스로 부분 범위 처리(버퍼 1,471 → 13), OFFSET 대신 키셋 페이징(1,122 → 4), 바인드 변수의 custom/generic 계획과 편향 데이터, N+1을 조인·일괄 조회로(질의 51 → 1)",
   "측정 방법: EXPLAIN (ANALYZE, BUFFERS)의 버퍼 합, actual rows × loops, pg_stat_statements 전후 스냅샷, 시간은 p95 등 분포로",
   "인스턴스·커넥션: shared_buffers 25%, work_mem은 연산 단위(세션 × 연산 × 값), COPY 대량 적재, PgBouncer transaction 모드와 세션 상태 제약, 쿠버네티스 파드 수 × 풀 크기 계산"
  ],
  "concl": "튜닝은 일회성 작업이 아니라 기준선·상위 SQL·대기 분포를 상시 관찰하고 배포마다 회귀를 검사하는 운영 체계로 정착시켜야 한다.",
  "kw": [
   "응답 시간",
   "대기 이벤트",
   "pg_stat_statements",
   "복합 인덱스",
   "키셋 페이징",
   "바인드 변수",
   "N+1",
   "work_mem",
   "PgBouncer"
  ]
 },
 "rel": [
  "tx-optimizer",
  "tx-index",
  "ad-dba-ops"
 ]
}
);
