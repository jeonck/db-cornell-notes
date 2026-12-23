/* 데이터베이스 코넬 노트 데이터 (ad7) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "ad-vector-db",
 "s": "ad",
 "area": "최신 동향",
 "title": "벡터 데이터베이스와 임베딩 검색",
 "kw": [
  "임베딩",
  "코사인 유사도",
  "근사 최근접 이웃(ANN)",
  "HNSW",
  "IVF",
  "곱 양자화(PQ)",
  "pgvector",
  "RRF"
 ],
 "cues": [
  [
   "코사인·내적·L2 거리는 언제 같은 순위를 주고, 언제 달라지는가?",
   "벡터를 단위 길이로 정규화하면 ‖a−b‖² = 2 − 2·cos(a,b)이고 내적 = 코사인이므로 세 척도의 순위가 같다. 정규화하지 않으면 내적은 노름(길이)이 큰 벡터를 우대하고 L2는 길이가 다른 벡터를 멀다고 본다. 따라서 임베딩 모델이 학습한 척도(대개 코사인)를 인덱스 연산자 클래스와 맞춰야 한다."
  ],
  [
   "정확 k-NN 대신 근사 최근접 이웃(ANN)을 쓰는 이유와 평가 지표는?",
   "정확 k-NN은 질의마다 N개 전체와 거리를 계산해 O(N·d)이며, 고차원에서는 트리 인덱스가 차원의 저주로 전수 탐색과 비슷해진다. ANN은 후보 일부만 탐색해 지연을 줄이는 대신 일부 정답을 놓친다. 평가는 recall@k(정답 k개 중 찾은 비율)와 지연·QPS·메모리·빌드 시간의 곡선(재현율-지연 트레이드오프)으로 한다."
  ],
  [
   "IVF와 HNSW의 원리와 조정 파라미터를 비교하면?",
   "IVF는 k-평균으로 공간을 nlist개 셀로 나누고 질의와 가까운 nprobe개 셀만 탐색한다(nprobe↑ → 재현율↑·지연↑, 빌드 빠르고 메모리 작음, 데이터 분포가 바뀌면 재학습 필요). HNSW는 계층형 근접 그래프를 위층에서 아래층으로 탐욕 탐색한다(M·ef_construction은 빌드 품질, ef_search는 질의 시 후보 큐 크기). HNSW는 재현율-지연 곡선이 좋지만 메모리·빌드 비용이 크다."
  ],
  [
   "곱 양자화(PQ)와 DiskANN은 어떤 문제를 푸는가?",
   "PQ는 d차원 벡터를 m개 부분 공간으로 쪼개 각 부분을 코드북 인덱스(보통 1바이트)로 바꿔 메모리를 수십 배 줄이고, 거리는 미리 계산한 표 조회로 근사한다(정확도 손실 → 원본으로 재순위화). DiskANN은 Vamana 그래프를 SSD에 두고 PQ 압축 벡터만 메모리에 올려 단일 노드에서 10억 규모 검색을 목표로 한다."
  ],
  [
   "벡터 검색의 필터링 문제와 pgvector의 대응은?",
   "ANN 인덱스는 상위 후보를 먼저 뽑고 WHERE 조건을 나중에 적용하므로 선택도가 낮은 필터에서 결과가 LIMIT보다 적게 나온다(과필터링). pgvector 문서 예: hnsw.ef_search 기본 40에서 10%만 맞는 조건이면 평균 4행만 남는다. 대응: ① 0.8.0의 반복 인덱스 스캔(hnsw.iterative_scan) ② 필터 열 B-트리 인덱스로 정확 검색 ③ 값 종류가 적으면 부분 인덱스, 많으면 파티셔닝."
  ],
  [
   "하이브리드 검색에서 RRF를 쓰는 이유와 RAG에서 벡터 DB의 역할은?",
   "BM25 같은 키워드 점수와 벡터 거리는 척도가 달라 직접 더하기 어렵다. RRF(Reciprocal Rank Fusion)는 점수 대신 순위만 써서 Σ 1/(k + rank), k=60으로 합산해 튜닝 없이 견고하다. RAG에서 벡터 DB는 질문과 의미가 가까운 문서 조각을 찾아 LLM 프롬프트에 넣는 검색기이며, 권한 필터·최신성·출처 메타데이터를 함께 관리해야 한다."
  ]
 ],
 "notes": "## 1. 개념 — 임베딩과 유사도\n- 임베딩(embedding): 텍스트·이미지를 의미가 가까울수록 가까운 점이 되도록 학습된 d차원 실수 벡터(보통 수백~수천 차원). 벡터 DB는 \"이 벡터와 가장 가까운 k개\"를 빠르게 찾는 저장·인덱스 계층이다.\n\n| 척도 | 정의 | 특징 |\n|---|---|---|\n| L2(유클리드) | ‖a−b‖ | 길이와 방향 모두 반영 |\n| 내적(IP) | a·b | 노름이 큰 벡터 우대, 추천 모델에서 사용 |\n| 코사인 | a·b / (‖a‖‖b‖) | 방향만 비교, 텍스트 임베딩 기본 |\n\n- 단위 벡터로 정규화하면 ‖a−b‖² = 2 − 2·cos 이므로 세 척도의 순위가 같아진다. 정규화하지 않은 채 모델과 다른 척도의 인덱스를 쓰면 순위가 틀어진다.\n\n## 2. 정확 k-NN vs ANN — 재현율과 비용의 맞바꿈\n| 방식 | 질의 비용 | 메모리 | 재현율 | 갱신 |\n|---|---|---|---|---|\n| 전수(Flat) | N·d | 원본 | 1.0 | 쉬움 |\n| IVF(역파일) | nlist + 후보 셀 크기 | 원본 + 중심 | nprobe에 비례 | 분포 변하면 재학습 |\n| IVF-PQ | 표 조회 근사 | 원본의 수십 분의 1 | PQ 오차 → 재순위화 | 코드북 재학습 |\n| HNSW | 약 log N 홉 × ef | 원본 + 간선(M) | 높음 | 삽입 가능, 삭제 비쌈 |\n| DiskANN(Vamana) | SSD 랜덤 읽기 수 | PQ 코드만 메모리 | 높음 | SSD 기반 대규모 |\n\n- 고차원에서는 KD-트리·R-트리가 거의 모든 노드를 방문하게 된다(차원의 저주). 그래서 그래프·군집·양자화 기반 근사가 주류다. 원 논문: HNSW(Malkov·Yashunin), PQ(Jégou 외 2011), DiskANN(Subramanya 외, NeurIPS 2019).\n\n### IVF를 직접 구현해 recall@10과 비용을 측정\n~~~python\nimport heapq, random\nrandom.seed(7)\nD, N, Q, K = 16, 4000, 40, 10\ncenters = [[random.gauss(0, 1) for _ in range(D)] for _ in range(30)]\ndata = [[x + random.gauss(0, 0.9) for x in centers[i % 30]] for i in range(N)]\nqueries = [[x + random.gauss(0, 0.9) for x in random.choice(centers)] for _ in range(Q)]\n\ndef l2(a, b):\n    return sum((x - y) ** 2 for x, y in zip(a, b))\n\ndef knn_exact(q):                      # 정답: 브루트포스\n    return [i for _, i in heapq.nsmallest(K, ((l2(q, v), i) for i, v in enumerate(data)))]\ntruth = [knn_exact(q) for q in queries]\n\ndef kmeans(pts, k, iters=6):           # IVF 학습 단계(코스 양자화기)\n    cents = random.sample(pts, k)\n    for _ in range(iters):\n        b = [[] for _ in range(k)]\n        for p in pts:\n            b[min(range(k), key=lambda j: l2(p, cents[j]))].append(p)\n        cents = [[sum(c) / len(g) for c in zip(*g)] if g else cents[j] for j, g in enumerate(b)]\n    return cents\n\nNLIST = 50\ncents = kmeans(data, NLIST)\nlists = [[] for _ in range(NLIST)]     # 역리스트: 셀 → 벡터 id\nfor i, v in enumerate(data):\n    lists[min(range(NLIST), key=lambda j: l2(v, cents[j]))].append(i)\n\ndef knn_ivf(q, nprobe):\n    near = heapq.nsmallest(nprobe, range(NLIST), key=lambda j: l2(q, cents[j]))\n    cand = [i for j in near for i in lists[j]]\n    top = heapq.nsmallest(K, ((l2(q, data[i]), i) for i in cand))\n    return [i for _, i in top], NLIST + len(cand)\n\nrec = {}\nfor nprobe in (1, 2, 4, 8, 16):\n    hit = work = 0\n    for q, t in zip(queries, truth):\n        got, cost = knn_ivf(q, nprobe)\n        hit += len(set(got) & set(t)); work += cost\n    rec[nprobe] = hit / (Q * K)\n    print(f'nprobe={nprobe:2d} recall@10={rec[nprobe]:.3f} 거리 계산 {work / Q:5.0f}회 (전수 {N})')\nassert rec[1] < rec[4] < rec[16] and rec[16] > 0.95\n# → nprobe= 1 recall@10=0.733 거리 계산   151회 (전수 4000)\n# → nprobe= 2 recall@10=0.868 거리 계산   223회 (전수 4000)\n# → nprobe= 4 recall@10=0.948 거리 계산   373회 (전수 4000)\n# → nprobe= 8 recall@10=0.985 거리 계산   676회 (전수 4000)\n# → nprobe=16 recall@10=1.000 거리 계산  1300회 (전수 4000)\n~~~\n- 해석: 계산량을 전수의 약 9%(nprobe=4)로 줄여도 재현율 0.95, 마지막 몇 %의 재현율을 얻으려면 비용이 급증한다. 이 곡선에서 SLO(지연)와 품질 목표가 만나는 점을 고르는 것이 튜닝이다.\n\n## 3. pgvector와 전용 벡터 DB\n~~~sql-norun\nCREATE EXTENSION vector;\nCREATE TABLE items (id bigserial PRIMARY KEY, tenant int, embedding vector(1536));\nCREATE INDEX ON items USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64);\nSET hnsw.ef_search = 100;                 -- 기본 40, 클수록 재현율↑ 지연↑\nSET hnsw.iterative_scan = relaxed_order;  -- 0.8.0+: 필터로 행이 모자라면 계속 탐색\nSELECT id FROM items WHERE tenant = 42 ORDER BY embedding <=> $1 LIMIT 10;\n-- IVFFlat: USING ivfflat (embedding vector_l2_ops) WITH (lists = 1000); SET ivfflat.probes = 32;\n~~~\n- 연산자: <-> L2, <#> 음의 내적, <=> 코사인, <+> L1, <~> 해밍·<%> 자카드(bit). 저장은 vector 16,000차원까지, 인덱스는 vector 2,000·halfvec 4,000·bit 64,000차원까지.\n- 버전 흐름(공식 CHANGELOG): 0.5.0(2023-08) HNSW, 0.6.0 병렬 HNSW 빌드, 0.7.0(2024-04) halfvec·sparsevec·binary_quantize, 0.8.0(2024-10) 반복 인덱스 스캔·필터 비용 추정 개선. 2026년에도 0.8.x 패치가 이어졌다.\n\n| 관점 | pgvector(PostgreSQL 확장) | 전용 벡터 DB(Milvus·Qdrant·Pinecone 등) |\n|---|---|---|\n| 일관성 | 벡터와 메타데이터가 한 트랜잭션·MVCC | 원본 DB와 이중 쓰기·동기화 필요 |\n| 필터·조인 | SQL 그대로, RLS로 권한 | 자체 필터 문법 |\n| 규모 | 단일 노드 메모리·HNSW 빌드가 한계 | 샤딩·GPU·디스크 인덱스 |\n| 운영 | 기존 백업·HA·모니터링 재사용 | 별도 클러스터 운영 |\n\n## 4. 하이브리드 검색과 필터링\n- 이 서버에는 pgvector가 없어 contrib cube 타입(최대 100차원, GiST로 정확 k-NN)으로 개념만 재현한다.\n\n~~~sql\nCREATE EXTENSION cube;\nCREATE TABLE docs (id int PRIMARY KEY, body text, emb cube,\n  tsv tsvector GENERATED ALWAYS AS (to_tsvector('simple', body)) STORED);\nINSERT INTO docs VALUES\n (1, 'postgres streaming replication lag tuning', cube(array[0.90, 0.10, 0.00])),\n (2, 'logical replication slots in postgres',     cube(array[0.80, 0.30, 0.10])),\n (3, 'kubernetes operator for database failover', cube(array[0.60, 0.20, 0.70])),\n (4, 'vector search with hnsw graphs',            cube(array[0.10, 0.90, 0.20])),\n (5, 'read replica scaling for analytics',        cube(array[0.85, 0.15, 0.20])),\n (6, 'backup and point in time recovery',         cube(array[0.30, 0.10, 0.90]));\nCREATE INDEX ON docs USING gist (emb);\nCREATE INDEX ON docs USING gin (tsv);\n\n-- ① 벡터 순위(L2): → (1, 0.104) (5, 0.109) (2, 0.197)\nSELECT id, round((emb <-> cube(array[0.88, 0.12, 0.10]))::numeric, 3) AS dist\nFROM docs ORDER BY emb <-> cube(array[0.88, 0.12, 0.10]) LIMIT 3;\n\n-- ② 키워드 순위 + 벡터 순위를 RRF(k=60)로 결합\nWITH kw AS (\n  SELECT id, row_number() OVER (ORDER BY ts_rank(tsv, q) DESC, id) AS r\n  FROM docs, to_tsquery('simple', 'replication') q WHERE tsv @@ q\n), vec AS (\n  SELECT id, row_number() OVER (ORDER BY emb <-> cube(array[0.88, 0.12, 0.10]), id) AS r\n  FROM docs ORDER BY emb <-> cube(array[0.88, 0.12, 0.10]) LIMIT 4\n)\nSELECT id, kw.r AS kw_rank, vec.r AS vec_rank,\n       round(coalesce(1.0 / (60 + kw.r), 0) + coalesce(1.0 / (60 + vec.r), 0), 5) AS rrf\nFROM kw FULL JOIN vec USING (id) ORDER BY rrf DESC, id;\n-- → (1, 1, 1, 0.03279) (2, 2, 3, 0.03200) (5, null, 2, 0.01613) (3, null, 4, 0.01563)\n~~~\n- 5번 문서는 벡터로 2위지만 키워드가 없어 3위로, 2번은 둘 다 상위라 2위로 올라간다. 순위만 쓰므로 ts_rank와 거리의 척도를 맞출 필요가 없다.\n- 필터링: ANN은 \"후보 먼저, 필터 나중\"이라 선택도 낮은 조건(특정 테넌트·권한)에서 결과가 모자란다. 멀티테넌트 RAG라면 테넌트별 파티션·부분 인덱스나 반복 스캔을 검토하고, 필터 결과가 작으면 B-트리로 거른 뒤 정확 거리 계산이 더 빠르고 재현율 100%다.\n\n## 5. RAG와 실무 연결\n- RAG 파이프라인: 문서 분할(chunk) → 임베딩 → 저장(벡터 + 원문 + 출처·권한·시각) → 질의 임베딩 → 하이브리드 검색 → 재순위화 → 프롬프트.\n- 운영 이슈: ① 임베딩 모델을 바꾸면 전체 재임베딩·재색인(이중 컬럼으로 점진 전환) ② HNSW 빌드는 maintenance_work_mem에 그래프가 들어가야 빠름 ③ 문서 삭제·권한 변경이 벡터 쪽에도 즉시 반영돼야 함(이중 저장의 정합성) ④ 재현율을 정기적으로 정확 검색과 비교해 회귀 감시.\n- Redis 8도 벡터 세트(vector sets) 자료형을 추가하는 등 범용 DB가 벡터 기능을 흡수하는 추세다.\n\n> 기술사 포인트: \"ANN = 재현율을 지연·메모리와 맞바꾸는 것\"을 축으로, IVF(nprobe)·HNSW(ef_search) 파라미터와 recall 곡선, 필터링 문제와 하이브리드 RRF를 표로 정리하고 \"일관성과 운영 단순성이 중요하면 pgvector, 수억 개 이상·초저지연이면 전용 DB\"라는 선택 기준으로 견해를 마무리한다.",
 "sum": "벡터 DB는 임베딩 간 거리(코사인·내적·L2)로 의미 검색을 하는 저장·인덱스 계층이며, 정확 k-NN 대신 IVF·HNSW·PQ·DiskANN 같은 ANN으로 재현율을 지연·메모리와 맞바꾼다. 필터링 시 결과 부족(과필터링)과 키워드·벡터 점수 결합(RRF)이 실무 핵심이고, pgvector는 트랜잭션 일관성과 운영 단순성, 전용 벡터 DB는 대규모 확장성이 강점이다.",
 "essay": {
  "q": "RAG 서비스를 위한 벡터 검색 계층에 대하여 가. 정확 k-NN과 근사 최근접 이웃(ANN)의 차이와 평가 지표 나. IVF·HNSW·PQ의 원리와 재현율-지연 트레이드오프 다. 하이브리드 검색(RRF)과 필터링 문제 해결 방안 라. pgvector와 전용 벡터 DB의 선택 기준을 설명하시오.",
  "intro": "LLM의 환각을 줄이는 RAG에서 검색 품질이 답변 품질을 결정하며, 고차원 벡터의 최근접 이웃 검색을 실시간으로 수행하기 위해 ANN 인덱스가 필수가 되었다.",
  "body": [
   "정확 k-NN O(N·d)와 차원의 저주, ANN의 recall@k·지연·QPS·메모리 평가 곡선",
   "IVF(k-평균 셀, nprobe), HNSW(계층 그래프, M·ef_construction·ef_search), PQ(부분 공간 코드북, 재순위화), DiskANN(SSD) 비교표",
   "키워드(BM25)와 벡터 순위를 RRF Σ1/(60+rank)로 결합, 과필터링과 반복 인덱스 스캔·부분 인덱스·파티셔닝·사전 필터 정확 검색",
   "pgvector(트랜잭션·RLS·기존 운영 재사용) vs 전용 DB(샤딩·GPU·대규모), 재임베딩·정합성 운영"
  ],
  "concl": "벡터 검색은 별도 시스템이 아니라 데이터 플랫폼의 한 인덱스 유형으로 보고, 재현율 SLO를 정의해 정기 측정하며 권한·최신성을 원본 데이터와 같은 트랜잭션 경계에서 관리하는 것이 바람직하다.",
  "kw": [
   "임베딩",
   "코사인 유사도",
   "recall@k",
   "IVF",
   "HNSW",
   "곱 양자화",
   "RRF",
   "과필터링",
   "pgvector"
  ]
 },
 "rel": [
  "tx-index-special",
  "ad-ai-db",
  "ad-nosql"
 ]
},
{
 "id": "ad-ai-db",
 "s": "ad",
 "area": "최신 동향",
 "title": "AI와 데이터베이스",
 "kw": [
  "학습형 인덱스",
  "RMI",
  "학습형 카디널리티 추정",
  "Bao",
  "자율 운영 DB",
  "Text-to-SQL",
  "최소 권한",
  "MCP"
 ],
 "cues": [
  [
   "학습형 인덱스(Kraska 외 2018)의 핵심 아이디어와 주장은?",
   "\"인덱스는 모델이다\": B-트리는 키를 정렬 배열의 위치로 사상하는 함수이므로, 키의 누적분포함수(CDF)를 회귀 모델로 근사해 위치를 예측하고 저장된 최대 오차 범위 안에서만 탐색하면 된다. 계층형 모델(RMI)로 구성하며, 논문(SIGMOD 2018)은 여러 실제 데이터셋에서 캐시 최적화 B-트리보다 최대 70% 빠르고 메모리는 한 자릿수 배 적다고 보고했다."
  ],
  [
   "학습형 인덱스의 한계는?",
   "① 삽입·갱신 시 분포가 바뀌면 재학습·오차 범위 재계산이 필요(ALEX·PGM-index 같은 후속 연구가 다룸) ② 최악 오차가 크면 탐색 범위가 넓어짐 ③ 다차원·문자열 키와 동시성 제어·회복(로그) 통합이 어려움 ④ 분포가 무작위에 가까우면 이점이 작다. 그래서 상용 DBMS의 범용 B-트리를 대체하기보다 읽기 위주·정적 데이터에 적합하다."
  ],
  [
   "학습형 카디널리티 추정과 Bao는 기존 옵티마이저의 어떤 약점을 겨냥하는가?",
   "전통 옵티마이저는 열 독립·균등 분포 가정으로 결합 조건과 다중 조인의 카디널리티를 크게 틀리고, 오차가 조인 단계마다 곱해진다. 학습형 추정(예: MSCN)은 질의 특징으로 카디널리티를 예측한다. Bao(SIGMOD 2021)는 옵티마이저를 대체하지 않고 조인·스캔 연산자 on/off 힌트 집합 중 하나를 질의별로 고르며, 트리 합성곱 신경망으로 실행 시간을 예측하고 톰슨 샘플링으로 탐색과 활용을 조절한다."
  ],
  [
   "자율 운영 DB의 대표 기능과 안전장치는?",
   "자동 튜닝(설정 값: OtterTune 등), 자동 인덱스 생성·삭제, 회귀한 실행 계획 되돌리기가 대표적이다. 예: Azure SQL Database 자동 튜닝은 FORCE_LAST_GOOD_PLAN(기본 켜짐)·CREATE_INDEX·DROP_INDEX를 제공하고, 적용 후 성능 이득을 검증해 개선이 없거나 회귀하면 되돌린다. 핵심 안전장치는 검증·자동 롤백·변경 이력이다."
  ],
  [
   "Text-to-SQL 벤치마크(Spider·BIRD·Spider 2.0)가 보여 주는 것은?",
   "Spider(2018)는 200개 DB·10,181개 질문의 교차 도메인 벤치마크, BIRD(2023)는 95개 DB·33.4GB의 더러운 실제 데이터와 외부 지식을 요구해 논문 기준 ChatGPT 실행 정확도 40.08% 대 인간 92.96%였다. Spider 2.0(ICLR 2025)은 열 1,000개 이상 기업 DB의 632개 워크플로로, o1-preview 기반 에이전트가 21.3%만 해결했다(Spider 1.0 91.2%, BIRD 73.0%). 벤치마크가 실제 기업 스키마에 가까울수록 정확도가 급락한다."
  ],
  [
   "LLM·에이전트에게 DB 접근을 줄 때의 통제 방안은?",
   "① 프롬프트·도구 설명이 아니라 DB 권한으로 막기: SELECT만 허가된 전용 로그인 역할, 필요한 뷰·스키마만 노출, RLS ② 읽기 전용 트랜잭션은 다중 문장(COMMIT; DROP …)으로 탈출 가능하므로 한 번에 한 문장(준비된 문장)만 실행 ③ statement_timeout·행 수 제한·읽기 전용 복제본 ④ 생성 SQL 검증(EXPLAIN, 허용 목록)과 감사 로그 ⑤ MCP 서버도 단순 프록시이므로 동일한 최소 권한 원칙 적용."
  ]
 ],
 "notes": "## 1. 개념 — 두 방향\n| 방향 | 의미 | 예 |\n|---|---|---|\n| AI for DB | ML로 DBMS 내부를 개선 | 학습형 인덱스, 학습형 카디널리티·옵티마이저(Bao), 자동 튜닝·자동 인덱스 |\n| DB for AI | AI 워크로드를 위한 데이터 관리 | 피처 스토어, 벡터 검색, DB 안 ML(BigQuery ML 등), 학습 데이터 버전 관리 |\n| LLM × DB | 자연어 인터페이스·에이전트 | Text-to-SQL, MCP 서버를 통한 에이전트 DB 접근 |\n\n## 2. 학습형 인덱스 — \"인덱스는 모델이다\"\n- Kraska·Beutel·Chi·Dean·Polyzotis, \"The Case for Learned Index Structures\"(SIGMOD 2018). 정렬 배열에서 키 → 위치 함수는 키의 CDF × N이다. 이 함수를 회귀로 근사하면 B-트리 노드 대신 몇 개의 파라미터로 위치를 예측하고, 학습 시 기록한 최소·최대 오차 범위 안에서만 이진 탐색해 정확성을 보장한다.\n- RMI(Recursive Model Index): 1단계 모델이 키를 2단계 모델 중 하나로 보내고, 2단계 모델이 위치를 예측한다(B-트리의 \"어느 자식으로 갈까\"를 모델이 대신).\n\n~~~python\nimport math, random\nrandom.seed(42)\nkeys = sorted({int(random.lognormvariate(10, 1.0)) for _ in range(60000)})   # 한쪽에 몰린 분포\nn = len(keys)\n\ndef fit(xs, ys):                       # 최소제곱 직선: pos ≈ a·key + b\n    m = len(xs); mx = sum(xs) / m; my = sum(ys) / m\n    sxx = sum((x - mx) ** 2 for x in xs)\n    a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx if sxx else 0.0\n    return a, my - a * mx\n\nM = 64                                  # 2단계 RMI: 루트 1개 + 리프 64개\nroot = fit(keys, [i * M / n for i in range(n)])\nleaf_of = lambda k: min(M - 1, max(0, int(root[0] * k + root[1])))\ngroups = [[] for _ in range(M)]\nfor i, k in enumerate(keys):\n    groups[leaf_of(k)].append(i)\nleaves = []\nfor g in groups:\n    if not g:\n        leaves.append((0.0, 0.0, 0, 0)); continue\n    a, b = fit([keys[i] for i in g], g)\n    errs = [i - (a * keys[i] + b) for i in g]\n    leaves.append((a, b, math.floor(min(errs)), math.ceil(max(errs))))   # 오차 범위 저장\n\ndef search(lo, hi, k):\n    steps = 0\n    while lo < hi:\n        mid = (lo + hi) // 2; steps += 1\n        if keys[mid] < k: lo = mid + 1\n        else: hi = mid\n    return lo, steps\n\ndef lookup(k):\n    a, b, lo_e, hi_e = leaves[leaf_of(k)]\n    p = int(a * k + b)\n    return search(max(0, p + lo_e - 1), min(n, p + hi_e + 2), k)   # 예측 위치 ± 오차만 탐색\n\nli = bs = 0\nfor k in keys:                          # 모든 키의 위치가 정확한지 검증\n    pos, s = lookup(k)\n    assert keys[pos] == k\n    li += s; bs += search(0, n, k)[1]\nw = [hi - lo for _, _, lo, hi in leaves]\nprint('키', n, '/ 오차 범위 폭 최대', max(w), '평균', round(sum(w) / M, 1))\nprint('평균 비교 횟수: 이진 탐색', round(bs / n, 2), '/ 학습형', round(li / n, 2))\n# → 키 40079 / 오차 범위 폭 최대 1898 평균 51.3\n# → 평균 비교 횟수: 이진 탐색 15.36 / 학습형 5.71\n~~~\n- 단계 추적: 키 k → 루트 직선이 리프 번호 결정 → 리프 직선이 위치 p 예측 → [p+최소오차, p+최대오차] 구간(평균 폭 51)만 이진 탐색. 모델 파라미터는 직선 65개뿐이다. 다만 분포가 급한 리프는 오차 폭이 1,898까지 커지고, 키를 삽입하면 위치가 밀려 재학습이 필요하다.\n\n## 3. 학습형 옵티마이저 — 왜 카디널리티가 문제인가\n- 비용 기반 옵티마이저는 열 독립 가정으로 선택도를 곱한다. 상관된 열에서 추정이 수십~수백 배 틀리고, 조인 순서 선택이 무너진다. PostgreSQL의 확장 통계는 사람이 지정하는 대응책이고, 학습형 추정(MSCN, Kipf 외 CIDR 2019)은 이를 데이터로 배우려는 시도다.\n\n~~~sql\nCREATE TABLE addr (id int, city int, zip int);\nINSERT INTO addr SELECT g, g % 100, (g % 100) * 10 + (g % 3 = 0)::int\nFROM generate_series(1, 30000) g;            -- zip이 정해지면 city가 정해짐(함수 종속)\nANALYZE addr;\nSELECT count(*) FROM addr WHERE city = 7 AND zip = 70;   -- → 200\nEXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF) SELECT * FROM addr WHERE city = 7 AND zip = 70;\n-- → Seq Scan on addr (cost=... rows=2 ...) (actual rows=200 loops=1)   독립 가정: 1% × 0.67% × 30000\nCREATE STATISTICS addr_dep (dependencies) ON city, zip FROM addr;\nANALYZE addr;\nEXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF) SELECT * FROM addr WHERE city = 7 AND zip = 70;\n-- → Seq Scan on addr (cost=... rows=200 ...) (actual rows=200 loops=1)  종속성 반영\nSELECT dependencies FROM pg_stats_ext WHERE statistics_name = 'addr_dep';\n-- → {\"3 => 2\": 1.000000}   (3번 열 zip → 2번 열 city, 종속도 1.0)\n~~~\n- Bao(Marcus 외, SIGMOD 2021): PostgreSQL 훅으로 붙는 확장. 해시·머지·중첩 루프 조인과 순차·인덱스·인덱스 전용 스캔을 켜고 끄는 힌트 집합(실험에서 48개) 중 질의마다 하나를 고른다. 트리 합성곱 신경망으로 계획별 실행 시간을 예측하고, 톰슨 샘플링(문맥적 다중 슬롯 머신)으로 탐색한다. 옵티마이저를 \"대체\"가 아니라 \"조언\"해 실패 위험을 줄인 것이 실용화의 핵심이다.\n- PostgreSQL 19(2026-11)의 pg_plan_advice·pg_stash_advice 확장도 계획을 고정·조언하는 방향이다.\n\n## 4. 자율 운영 DB\n| 기능 | 예 | 안전장치 |\n|---|---|---|\n| 설정 자동 튜닝 | OtterTune(Van Aken 외, SIGMOD 2017) | 스테이징 실험, 점진 적용 |\n| 자동 인덱스 | Azure SQL CREATE_INDEX·DROP_INDEX(기본 꺼짐) | 적용 후 이득 검증, 회귀 시 자동 되돌림 |\n| 계획 회귀 교정 | Azure SQL FORCE_LAST_GOOD_PLAN(기본 켜짐) | 이전 좋은 계획 강제 |\n\n## 5. Text-to-SQL과 에이전트의 DB 접근 통제\n- 벤치마크: Spider(Yu 외, 2018) 200개 DB·10,181개 질문 → BIRD(Li 외, NeurIPS 2023) 95개 DB·33.4GB, 실행 정확도 ChatGPT 40.08% 대 인간 92.96% → Spider 2.0(ICLR 2025) 기업 워크플로 632개, o1-preview 에이전트 21.3%.\n- 위험: 잘못된 조인으로 \"그럴듯한 틀린 숫자\", 과도한 스캔(비용·부하), 권한 밖 데이터 노출, 쓰기·DDL. 2025년 8월 Datadog Security Labs는 보관(archived)된 참조용 PostgreSQL MCP 서버가 BEGIN TRANSACTION READ ONLY 안에서 사용자 SQL을 실행했지만 \"COMMIT; DROP …\" 같은 다중 문장으로 탈출할 수 있음을 보고했다. 아래는 그 원리와 방어를 재현한다(접속 정보는 환경 변수 PGHOST 등으로).\n\n~~~python\nimport psycopg\nROLE = 'agent_ro_demo'\nadmin = psycopg.connect(autocommit=True)\ndef reset():\n    admin.execute(\"CREATE TABLE IF NOT EXISTS orders(id int PRIMARY KEY, amount int)\")\n    admin.execute(\"INSERT INTO orders SELECT g, g * 10 FROM generate_series(1, 5) g ON CONFLICT DO NOTHING\")\nexists = lambda: admin.execute(\"SELECT to_regclass('orders') IS NOT NULL\").fetchone()[0]\nllm_sql = \"SELECT count(*) FROM orders; COMMIT; DROP TABLE orders;\"\nreset()\n\nc1 = psycopg.connect()                       # ① 읽기 전용 트랜잭션만 믿은 경우\nc1.execute(\"SET TRANSACTION READ ONLY\")\nc1.execute(llm_sql); c1.rollback()\nprint('① 테이블 남아 있나?', exists())        # → False (COMMIT으로 트랜잭션을 끝낸 뒤 DROP)\nreset()\n\nc2 = psycopg.connect()                       # ② 준비된 문장: 한 번에 한 문장만\ntry:\n    c2.execute(llm_sql, prepare=True)\nexcept psycopg.errors.SyntaxError as e:\n    print('②', e.diag.message_primary)       # → cannot insert multiple commands into a prepared statement\n\nadmin.execute(f\"DROP ROLE IF EXISTS {ROLE}\")  # ③ 최소 권한: SELECT만 가진 로그인 역할\nadmin.execute(f\"CREATE ROLE {ROLE} LOGIN\")\nadmin.execute(f\"GRANT SELECT ON orders TO {ROLE}\")\nc3 = psycopg.connect(user=ROLE, autocommit=True)\nprint('③ 읽기', c3.execute(\"SELECT sum(amount) FROM orders\").fetchone()[0])   # → 150\nfor bad in (\"DELETE FROM orders\", \"DROP TABLE orders\"):\n    try:\n        c3.execute(bad)\n    except psycopg.errors.InsufficientPrivilege as e:\n        print('③ 거부:', e.diag.message_primary)\n# → ③ 거부: permission denied for table orders\n# → ③ 거부: must be owner of table orders\nc3.close(); assert exists()\nadmin.execute(f\"REVOKE ALL ON orders FROM {ROLE}\"); admin.execute(f\"DROP ROLE {ROLE}\")\n~~~\n- 교훈: 방어선은 DB 권한(역할·GRANT·RLS)이 1차, 프로토콜(단일 문장)·타임아웃·복제본이 2차, 생성 SQL 검토·감사 로그가 3차다. SET ROLE로 낮춘 권한은 RESET ROLE로 되돌릴 수 있으니 처음부터 권한 낮은 역할로 접속한다.\n\n## 6. 실무 연결·최신 동향\n- 쿠버네티스 환경에서는 에이전트용 DB 자격 증명을 별도 시크릿·짧은 수명(동적 자격 증명)으로 발급하고, 읽기 전용 복제본 서비스에만 연결하며, pgaudit 등으로 질의를 남긴다.\n- DB for AI: 피처 스토어(학습·서빙 피처 일치, 시점 정합 조인), 벡터 검색(ad-vector-db), DB 안 ML(데이터 이동 최소화).\n\n> 기술사 포인트: AI for DB(학습형 인덱스의 CDF 근사·오차 범위, Bao의 힌트 선택)와 DB for AI(피처 스토어·벡터)를 표로 나누고, LLM의 DB 접근은 \"모델을 믿지 말고 권한으로 막는다\"(최소 권한 역할, 단일 문장, 감사)를 견해로 제시한다.",
 "sum": "AI for DB는 학습형 인덱스(키 CDF를 회귀로 근사하고 오차 범위만 탐색)·학습형 카디널리티 추정·Bao 같은 조언형 옵티마이저·자동 튜닝으로 DBMS를 개선하고, DB for AI는 피처 스토어·벡터 검색·DB 안 ML로 AI 데이터를 관리한다. Text-to-SQL은 실제 기업 스키마에서 정확도가 크게 떨어지므로, LLM·에이전트의 DB 접근은 최소 권한 역할·단일 문장 실행·타임아웃·감사로 통제해야 한다.",
 "essay": {
  "q": "인공지능과 데이터베이스의 융합에 대하여 가. 학습형 인덱스의 원리와 한계 나. 학습형 질의 최적화(카디널리티 추정, Bao)의 접근 방식 다. Text-to-SQL과 LLM 에이전트의 데이터베이스 접근 시 위험과 통제 방안을 설명하시오.",
  "intro": "데이터 분포를 가정이 아닌 학습으로 반영하려는 AI for DB와, LLM이 SQL을 직접 생성·실행하는 LLM × DB가 동시에 확산되면서 성능 향상과 함께 새로운 통제 문제가 생겼다.",
  "body": [
   "학습형 인덱스: 위치=CDF×N 근사, RMI 2단계 모델, 최소·최대 오차 범위 이진 탐색, Kraska 외 2018의 속도·메모리 주장과 삽입·최악 오차 한계",
   "옵티마이저: 독립 가정의 카디널리티 오차 증폭, 확장 통계와 학습형 추정(MSCN), Bao의 힌트 집합·트리 합성곱 신경망·톰슨 샘플링, 자동 튜닝의 검증·롤백",
   "Text-to-SQL: Spider·BIRD·Spider 2.0 정확도 격차, 틀린 조인·과도한 스캔·권한 밖 노출",
   "통제: 읽기 전용 트랜잭션 탈출(다중 문장)과 준비된 문장, SELECT 전용 로그인 역할·RLS·뷰, statement_timeout·복제본, 감사 로그"
  ],
  "concl": "AI는 DBMS를 대체하기보다 기존 옵티마이저·운영자를 조언하는 형태로 들어올 때 안전하며, LLM 에이전트에는 사람 사용자와 같은 최소 권한·감사 체계를 기계 속도에 맞춰 더 엄격하게 적용해야 한다.",
  "kw": [
   "학습형 인덱스",
   "CDF",
   "RMI",
   "오차 범위",
   "카디널리티 추정",
   "Bao",
   "Text-to-SQL",
   "최소 권한",
   "읽기 전용"
  ]
 },
 "rel": [
  "tx-optimizer",
  "ad-vector-db",
  "ad-db-security"
 ]
},
{
 "id": "ad-special-db",
 "s": "ad",
 "area": "최신 동향",
 "title": "특수 목적 데이터베이스",
 "kw": [
  "인메모리 DB",
  "세이브포인트",
  "AOF",
  "시계열 DB",
  "하이퍼테이블",
  "PostGIS",
  "SQLite WAL",
  "불변 원장"
 ],
 "cues": [
  [
   "인메모리 DB는 휘발성 메모리에서 어떻게 영속성(Durability)을 확보하는가?",
   "데이터는 메모리에 두되 ① 커밋 전에 리두 로그를 디스크에 기록 ② 주기적 스냅샷(체크포인트·세이브포인트)으로 로그 재생 범위를 줄인다. SAP HANA는 커밋 시 로그 볼륨에 기록하고 기본 5분마다 세이브포인트를 만들어, 재시작 시 마지막 세이브포인트 + 이후 리두만 재생한다. Redis는 RDB 스냅샷과 AOF(appendfsync always·everysec(기본, 최대 약 1초 손실)·no)를 조합한다."
  ],
  [
   "시계열 DB의 특성과 핵심 기능은?",
   "시간순 추가 위주·최근 데이터 집중 조회·대량 집계가 특징이다. 핵심 기능: ① 시간 범위 자동 파티셔닝(TimescaleDB 하이퍼테이블의 청크, 기본 7일) ② 다운샘플링(연속 집계·time_bucket) ③ 보존 정책(오래된 청크를 통째로 삭제: add_retention_policy) ④ 열 압축(오래된 청크를 열 저장으로). InfluxDB 3는 Arrow·DataFusion·Parquet 기반이다."
  ],
  [
   "공간 DB에서 좌표계(SRID)와 공간 인덱스가 중요한 이유는?",
   "경위도(SRID 4326, WGS 84)는 각도라서 1도의 거리가 위도마다 다르다(경도 1도 ≈ 111km × cos 위도). 평면 유클리드 거리로 계산하면 거리와 순위가 왜곡되므로 PostGIS는 geography 타입(타원체 거리)이나 적절한 투영 좌표계를 쓴다. 공간 인덱스(GiST 기반 R-트리)는 최소 경계 사각형(MBR)으로 1차 필터 후 정확 기하 연산으로 2차 정제한다."
  ],
  [
   "SQLite WAL 모드의 동작과 롤백 저널 모드와의 차이는?",
   "WAL 모드는 변경을 본 파일이 아닌 -wal 파일 끝에 덧붙이고, 읽기는 시작 시점의 WAL 위치까지 본 스냅샷을 읽어 쓰기와 읽기가 서로 막지 않는다(쓰기는 동시에 1개). 체크포인트가 WAL 내용을 본 파일에 반영한다(기본 1000페이지마다 자동). 롤백 저널 모드는 원본 페이지를 저널에 백업한 뒤 본 파일을 고치므로 커밋 단계에서 읽기가 막힌다. WAL은 네트워크 파일 시스템에서는 쓰지 않는다."
  ],
  [
   "블록체인 원장 DB(불변 원장)의 원리와 제품 현황은?",
   "행 또는 트랜잭션 해시를 이전 해시와 연결(해시 체인·머클 트리)해 변조를 탐지 가능하게(tamper-evident) 만든다. 막는 것이 아니라 검증으로 드러내므로 마지막 해시(다이제스트)를 DB 밖 불변 저장소에 보관해야 한다. Amazon QLDB는 2025-07-31 지원 종료(Aurora PostgreSQL 이전 권장), SQL Server 2022+·Azure SQL은 원장 테이블(갱신 가능·추가 전용), Oracle은 19.10부터 블록체인 테이블을 제공한다."
  ],
  [
   "특수 목적 DB를 도입할지, PostgreSQL 확장으로 해결할지 판단 기준은?",
   "① 규모·지연 요구(초당 수백만 포인트, 마이크로초 응답이면 전용) ② 다른 데이터와의 조인·트랜잭션 필요성(필요하면 확장: TimescaleDB·PostGIS·pgvector) ③ 운영 역량(새 엔진의 백업·HA·모니터링 비용) ④ 라이선스·벤더 상태(Redis 라이선스 변경, QLDB 종료 같은 사례) ⑤ 데이터 수명주기(보존·다운샘플링 기능 유무)."
  ]
 ],
 "notes": "## 1. 개념 — 범용 DB가 비싼 지점의 특화\n| 유형 | 최적화 대상 | 대표 | 핵심 기법 |\n|---|---|---|---|\n| 인메모리 | 지연(μs~ms) | SAP HANA, Redis | 메모리 상주 + 로그·스냅샷 영속화 |\n| 시계열 | 시간순 대량 추가·집계 | TimescaleDB, InfluxDB | 시간 파티션, 다운샘플링, 보존 정책, 열 압축 |\n| 공간 | 거리·포함·교차 질의 | PostGIS | 좌표계(SRID), R-트리(GiST), 2단계 필터 |\n| 임베디드 | 서버 없는 로컬 저장 | SQLite | 단일 파일, WAL |\n| 불변 원장 | 변조 탐지 | SQL 원장·Oracle 블록체인 테이블 | 해시 체인, 외부 다이제스트 |\n| 멀티모델 | 한 엔진에 여러 모델 | PostgreSQL(jsonb·확장) | 관계+문서·벡터·공간 |\n\n## 2. 인메모리 DB의 영속성\n- SAP HANA: 데이터 볼륨(페이지)과 로그 볼륨 분리. 커밋은 로그가 디스크에 기록돼야 완료, 기본 5분마다 세이브포인트. 재시작 시 마지막 세이브포인트 + 이후 리두만 재생(ARIES 체크포인트와 같은 역할).\n- Redis: RDB(주기 스냅샷, 수 분 손실 감수) + AOF(모든 쓰기 기록; appendfsync always·everysec(기본, 최대 약 1초 손실)·no). 7.0부터 AOF는 기준+증분 파일+매니페스트 구조.\n- 라이선스: Redis는 2024-03 SSPL 계열로 바꿨다가 Redis 8(2025-05)에서 AGPLv3를 선택지로 추가했고, 그 사이 Valkey 포크가 생겼다.\n\n## 3. 시계열 DB — 파티션·다운샘플링·보존\n- TimescaleDB: create_hypertable(청크 기본 7일), add_columnstore_policy(열 압축), 연속 집계(다운샘플링), add_retention_policy(청크 삭제). 같은 패턴을 순수 PostgreSQL 16으로 재현(파티션 가지치기로 하루치 질의는 그 파티션만 읽음):\n\n~~~sql\nCREATE TABLE metrics (ts timestamptz NOT NULL, host text, cpu float8) PARTITION BY RANGE (ts);\nCREATE TABLE metrics_d1 PARTITION OF metrics FOR VALUES FROM ('2026-12-01') TO ('2026-12-02');\nCREATE TABLE metrics_d2 PARTITION OF metrics FOR VALUES FROM ('2026-12-02') TO ('2026-12-03');\nCREATE TABLE metrics_d3 PARTITION OF metrics FOR VALUES FROM ('2026-12-03') TO ('2026-12-04');\nINSERT INTO metrics\nSELECT '2026-12-01'::timestamptz + make_interval(secs => s * 10), 'h' || (s % 2), 50 + 40 * sin(s / 500.0)\nFROM generate_series(0, 3 * 8640 - 1) s;           -- 10초 간격 × 3일 = 25,920행\nCREATE INDEX ON metrics USING brin (ts);            -- 시간순 적재 → 작은 BRIN\nANALYZE metrics;\n\n-- 다운샘플링: 10초 원본 → 6시간 평균 (세션 시간대 UTC 기준)\nSELECT date_bin('6 hours', ts, '2026-12-01') AS bucket, count(*) AS n, round(avg(cpu)::numeric, 1) AS avg_cpu\nFROM metrics WHERE ts < '2026-12-02' AND host = 'h0' GROUP BY 1 ORDER BY 1;\n-- → 00:00 1080 62.8 / 06:00 1080 53.0 / 12:00 1080 34.9 / 18:00 1080 58.6\n\nALTER TABLE metrics DETACH PARTITION metrics_d1;    -- 보존: DELETE·VACUUM 대신 파티션 삭제\nDROP TABLE metrics_d1;\nSELECT min(ts)::date AS oldest, count(*) FROM metrics;   -- → 2026-12-02, 17280\n~~~\n- InfluxDB 3(2025-04 GA)는 Arrow·DataFusion·Parquet·객체 스토리지 기반이며 SQL과 InfluxQL을 지원한다.\n\n## 4. 공간 DB — 좌표계와 2단계 필터\n- PostGIS: geometry(평면)·geography(타원체), SRID로 좌표계 명시, GiST R-트리가 MBR로 후보를 좁히고 ST_DWithin 등이 정확 계산. 여기서는 PostGIS 대신 contrib earthdistance(구면 근사)와 내장 point로 확인한다.\n\n~~~sql\nCREATE EXTENSION cube;\nCREATE EXTENSION earthdistance;\nCREATE TABLE city (name text PRIMARY KEY, lat float8, lon float8, xy point);\nINSERT INTO city(name, lat, lon) VALUES\n ('서울', 37.5665, 126.9780), ('인천', 37.4563, 126.7052), ('대전', 36.3504, 127.3845),\n ('광주', 35.1595, 126.8526), ('부산', 35.1796, 129.0756),\n ('춘천', 37.8813, 127.7298), ('천안', 36.8151, 127.1139);\nUPDATE city SET xy = point(lon, lat);\nCREATE INDEX ON city USING gist (xy);\n\n-- ① 대권 거리(km): → 인천 27, 춘천 75, 천안 85, 대전 140, 광주 268, 부산 325\nSELECT b.name, round((earth_distance(ll_to_earth(a.lat, a.lon), ll_to_earth(b.lat, b.lon)) / 1000)::numeric) AS km\nFROM city a, city b WHERE a.name = '서울' AND b.name <> '서울' ORDER BY km;\n\n-- ② 도 단위 평면 거리: → 인천 0.294, 천안 0.764, 춘천 0.815 ... (순위 역전)\nSELECT name, round((xy <-> point(126.9780, 37.5665))::numeric, 3) AS deg\nFROM city WHERE name <> '서울' ORDER BY xy <-> point(126.9780, 37.5665);\n\n-- ③ 반경 100km: earth_box 1차 필터 → 정확 거리 2차 정제\nSELECT name FROM city\nWHERE earth_box(ll_to_earth(37.5665, 126.9780), 100000) @> ll_to_earth(lat, lon)\n  AND earth_distance(ll_to_earth(37.5665, 126.9780), ll_to_earth(lat, lon)) < 100000\nORDER BY name;                                       -- → 서울, 인천, 천안, 춘천\n~~~\n- 춘천은 동쪽(경도 1°≈88km), 천안은 남쪽(위도 1°≈111km)이라 도 단위 순위가 실제와 뒤집힌다 → SRID·geography 명시.\n\n## 5. 모바일·임베디드 DB — SQLite WAL\n~~~python\nimport os, sqlite3, tempfile\npath = os.path.join(tempfile.mkdtemp(), 'app.db')\nw = sqlite3.connect(path, isolation_level=None)\nprint(w.execute('PRAGMA journal_mode=WAL').fetchone()[0])            # → wal\nw.execute('CREATE TABLE t(id INTEGER PRIMARY KEY, v TEXT)')\nw.execute(\"INSERT INTO t(v) VALUES ('a'), ('b')\")\nr = sqlite3.connect(path, isolation_level=None)\nr.execute('BEGIN')\nprint('reader 1:', r.execute('SELECT count(*) FROM t').fetchone()[0])  # → 2\nw.execute('BEGIN IMMEDIATE'); w.execute(\"INSERT INTO t(v) VALUES ('c')\"); w.execute('COMMIT')\nprint('reader 2:', r.execute('SELECT count(*) FROM t').fetchone()[0])  # → 2 (옛 스냅샷)\nr.execute('COMMIT')\nprint('reader 3:', r.execute('SELECT count(*) FROM t').fetchone()[0])  # → 3\nprint('-wal 존재:', os.path.exists(path + '-wal'))                    # → True\nprint(w.execute('PRAGMA wal_checkpoint(TRUNCATE)').fetchone())         # → (0, 0, 0) 체크포인트\nprint('-wal 크기:', os.path.getsize(path + '-wal'))                    # → 0 (본 파일에 반영 후 비움)\n~~~\n- 롤백 저널 모드에서는 커밋 단계의 배타 잠금 동안 읽기가 \"database is locked\"로 실패한다. 앱의 UI 읽기가 백그라운드 쓰기에 막히지 않도록 WAL을 켠다.\n\n## 6. 불변 원장 — 막기보다 드러내기\n- Oracle 블록체인 테이블(19.10~): 삽입만, 삭제는 금지·기간 제한, 행 해시 체인. SQL Server 2022+·Azure SQL 원장: 갱신 가능(이력 테이블)·추가 전용 원장 테이블, SHA-256 머클 트리 블록, 다이제스트는 불변 저장소에. Amazon QLDB는 2025-07-31 지원 종료.\n\n~~~sql\nCREATE TABLE ledger (seq bigint PRIMARY KEY, payload text NOT NULL, prev_hash bytea NOT NULL, row_hash bytea NOT NULL);\nCREATE FUNCTION ledger_append(p text) RETURNS void LANGUAGE sql AS $$\n  INSERT INTO ledger\n  SELECT coalesce(max(seq), 0) + 1, p,\n         coalesce((SELECT row_hash FROM ledger ORDER BY seq DESC LIMIT 1), '\\x00'::bytea),\n         sha256(convert_to((coalesce(max(seq), 0) + 1)::text || '|' || p, 'UTF8')\n                || coalesce((SELECT row_hash FROM ledger ORDER BY seq DESC LIMIT 1), '\\x00'::bytea))\n  FROM ledger;\n$$;\nCREATE FUNCTION no_change() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN RAISE EXCEPTION 'ledger is append-only'; END $$;\nCREATE TRIGGER ledger_ro BEFORE UPDATE OR DELETE ON ledger FOR EACH ROW EXECUTE FUNCTION no_change();\nSELECT ledger_append('A→B 100');\nSELECT ledger_append('B→C 40');\nSELECT ledger_append('C→A 10');\nUPDATE ledger SET payload = 'A→B 900' WHERE seq = 1;    -- ERROR: ledger is append-only\nALTER TABLE ledger DISABLE TRIGGER ledger_ro;            -- 특권 관리자의 몰래 수정\nUPDATE ledger SET payload = 'A→B 900' WHERE seq = 1;\nALTER TABLE ledger ENABLE TRIGGER ledger_ro;\nSELECT seq, payload,\n       sha256(convert_to(seq::text || '|' || payload, 'UTF8') || prev_hash) = row_hash AS hash_ok,\n       coalesce(lead(prev_hash) OVER (ORDER BY seq) = row_hash, true) AS link_ok\nFROM ledger ORDER BY seq;\n-- → (1, A→B 900, f, t) (2, …, t, t) (3, …, t, t)  1행 변조 탐지\n~~~\n- 한계: 이후 해시를 전부 다시 계산하면 탐지 불가 → 다이제스트를 주기적으로 DB 밖(WORM)에 보관. 동시 추가의 max(seq) 경합은 직렬화 필요.\n\n## 7. 선택 기준과 실무 연결\n| 기준 | PostgreSQL 확장 | 전용 엔진 |\n|---|---|---|\n| 조인·트랜잭션 | 필요 → TimescaleDB·PostGIS·pgvector | 불필요 |\n| 규모·지연 | 수 TB, ms | 초당 수백만 쓰기, μs |\n| 운영 | 기존 백업·HA 재사용 | 전담 운영 필요 |\n| 벤더 위험 | 낮음 | 서비스 종료·라이선스 변경 평가 |\n\n> 기술사 포인트: 유형별 \"무엇을 특화하고 무엇을 포기했나\"(인메모리=영속화 비용, 시계열=임의 갱신, 원장=수정·삭제)를 표로 쓰고, 단계 추적(세이브포인트+리두, 파티션 보존, 해시 체인 검증)을 하나 이상 보인 뒤 \"확장 우선, 한계가 수치로 확인되면 전용 엔진\"으로 맺는다.",
 "sum": "특수 목적 DB는 인메모리(로그·세이브포인트·스냅샷으로 영속화), 시계열(시간 파티션·다운샘플링·보존 정책·열 압축), 공간(SRID와 R-트리 2단계 필터), 임베디드(SQLite WAL로 읽기·쓰기 비차단), 불변 원장(해시 체인과 외부 다이제스트로 변조 탐지)처럼 범용 RDBMS가 비싼 지점을 특화한다. 도입 판단은 조인·트랜잭션 필요성, 규모·지연, 운영 역량, 벤더·라이선스 위험으로 하며 PostgreSQL 확장으로 먼저 해결 가능한지 검토한다.",
 "essay": {
  "q": "특수 목적 데이터베이스에 대하여 가. 인메모리 데이터베이스의 영속성 확보 방법 나. 시계열 데이터베이스의 데이터 수명주기 관리(파티셔닝·다운샘플링·보존 정책) 다. 불변 원장 데이터베이스의 변조 탐지 원리와 한계 라. 범용 RDBMS 확장과 전용 엔진의 선택 기준을 설명하시오.",
  "intro": "IoT·관측·위치·감사 데이터처럼 접근 패턴이 뚜렷한 데이터가 늘면서, 범용 RDBMS의 일부 기능을 포기하고 특정 패턴을 극단적으로 최적화한 특수 목적 데이터베이스가 확산되었다.",
  "body": [
   "인메모리: 커밋 시 리두 로그 기록 + 세이브포인트(HANA 기본 5분), 재시작 시 세이브포인트+리두 재생, Redis RDB·AOF와 appendfsync 손실 창",
   "시계열: 시간 범위 파티션(하이퍼테이블 청크), BRIN, 연속 집계·time_bucket 다운샘플링, 파티션 단위 보존 삭제와 열 압축",
   "불변 원장: 해시 체인·머클 트리, 추가 전용 테이블, 다이제스트 외부 보관 필요성, QLDB 종료·SQL 원장·Oracle 블록체인 테이블",
   "선택 기준: 조인·트랜잭션 필요성, 규모·지연, 운영 역량, 라이선스·벤더 위험, SQLite WAL 같은 임베디드 요구"
  ],
  "concl": "특수 목적 엔진은 새로운 운영 부담과 데이터 사일로를 만들므로, PostgreSQL 확장으로 시작해 성능 한계가 측정으로 확인될 때 전용 엔진을 도입하는 단계적 접근이 바람직하다.",
  "kw": [
   "인메모리",
   "세이브포인트",
   "AOF",
   "시계열",
   "다운샘플링",
   "보존 정책",
   "SRID",
   "WAL",
   "해시 체인"
  ]
 },
 "rel": [
  "ad-nosql",
  "tx-partitioning",
  "tx-recovery"
 ]
},
{
 "id": "ad-htap-trends",
 "s": "ad",
 "area": "최신 동향",
 "title": "HTAP과 데이터베이스 최신 동향",
 "kw": [
  "HTAP",
  "이중 형식 저장",
  "TiFlash",
  "스토리지-컴퓨트 분리",
  "제로 ETL",
  "PostgreSQL 18",
  "SQL:2023",
  "UUIDv7"
 ],
 "cues": [
  [
   "HTAP의 정의와 해결하려는 문제는?",
   "HTAP(Hybrid Transactional/Analytical Processing)은 하나의 시스템에서 OLTP와 실시간 분석을 함께 처리하는 것이다. 기존에는 운영 DB → ETL → DW로 옮겨 분석 결과가 몇 시간 늦고 파이프라인 운영 비용이 컸다. 핵심 난제는 분석 질의가 OLTP 지연을 해치지 않는 격리(성능 격리)와 분석이 최신 커밋을 보는 신선도(일관성)를 동시에 얻는 것이다."
  ],
  [
   "HTAP 구현 방식(행+열 이중 저장)의 제품별 차이는?",
   "① TiDB: 행 저장 TiKV의 Raft 그룹에 열 저장 TiFlash를 Raft Learner로 비동기 복제, 읽을 때 리더에게 진행도를 확인해 스냅샷 격리로 최신 데이터 보장, 옵티마이저가 행·열·혼합을 비용으로 선택(분리형). ② Oracle Database In-Memory: 디스크는 행 형식 그대로, SGA에 행(버퍼 캐시)과 열(IM 열 저장)을 동시에 두는 이중 형식, 트랜잭션 저널로 읽기 일관성(통합형). ③ SQL Server: 행 저장 테이블 위 갱신 가능한 비클러스터형 열 저장 인덱스(2016+, 실시간 운영 분석), 델타 행 그룹이 약 100만 행이면 압축."
  ],
  [
   "스토리지-컴퓨트 분리와 서버리스 DB의 원리와 트레이드오프는?",
   "컴퓨트(질의 처리)는 상태 없이 늘리고 줄이며, 스토리지는 로그·페이지를 복제하는 공유 분산 계층에 둔다(Aurora \"로그가 곧 DB\", Neon의 페이지 서버·세이프키퍼). 장점: 빠른 확장·읽기 복제본 추가, 0까지 축소(서버리스), 스토리지 수준 복제·분기(branching). 단점: 원격 스토리지 지연, 콜드 스타트, 쓰기는 여전히 단일 주 노드인 경우가 많고, 벤더 종속."
  ],
  [
   "제로 ETL이란? ETL을 정말 없애는가?",
   "운영 DB의 변경을 관리형 복제(CDC)로 분석 저장소에 거의 실시간 반영해 사용자가 파이프라인을 만들지 않게 하는 서비스 형태다. 예: Aurora PostgreSQL → Redshift 제로 ETL(2024-10 GA, 커밋 후 수 초 내 반영). 변환(T)이 사라지는 것이 아니라 분석 쪽(ELT·뷰)으로 옮겨질 뿐이며, 스키마 변경·필터링·비용·종속성 관리가 남는다."
  ],
  [
   "PostgreSQL 17·18의 주요 변화는?",
   "17(2024-09): VACUUM 메모리 최대 20배 절감, JSON_TABLE·SQL/JSON 함수, MERGE RETURNING, pg_basebackup 증분 백업 + pg_combinebackup, 논리 복제 장애 조치 제어, pg_createsubscriber. 18(2025-09): 비동기 I/O(io_method = worker·io_uring·sync, 일부 상황 최대 3배), uuidv7(), 가상 생성 컬럼이 기본, OAuth 인증, B-트리 스킵 스캔, pg_upgrade 통계 유지, WITHOUT OVERLAPS 시간 제약, RETURNING OLD/NEW, initdb 기본 데이터 체크섬, MD5 인증 사용 중단 예고."
  ],
  [
   "SQL:2023의 주요 추가 기능은?",
   "ISO/IEC 9075:2023(2023년 6월 발행). ① 새 Part 16 SQL/PGQ: SQL 안에서 속성 그래프를 정의하고 그래프 패턴으로 질의 ② JSON 데이터 타입과 단순화된 점 표기 접근 ③ GREATEST·LEAST·LPAD·RPAD·LTRIM·RTRIM·ANY_VALUE 등 새 함수. PostgreSQL 16은 any_value·SQL/JSON 생성자·IS JSON을, 17은 JSON_TABLE을 지원한다."
  ],
  [
   "플랫폼 엔지니어 관점에서 최신 DB 동향의 시사점은?",
   "① PostgreSQL이 확장(pgvector·TimescaleDB·PostGIS·Citus 등)으로 사실상 플랫폼이 되었으므로 확장 버전·호환성을 표준 이미지·오퍼레이터로 관리 ② 분리형 스토리지·서버리스로 DB도 선언적·일회성 환경(브랜치 DB)이 가능 ③ 제로 ETL·HTAP로 분석 경로 단순화, 대신 비용·종속성 감시 ④ AI 에이전트의 DB 접근 통제 ⑤ 메이저 업그레이드(18의 통계 유지·비동기 I/O 등)를 정기 플랫폼 작업으로 운영."
  ]
 ],
 "notes": "## 1. HTAP — 정의와 구현 방식\n- OLTP(행 단위 짧은 트랜잭션, 행 저장 유리)와 OLAP(대량 스캔·집계, 열 저장 유리)를 한 시스템에서. 난제는 성능 격리(분석이 OLTP 지연을 해치지 않음)와 신선도(분석이 최신 커밋을 봄)의 동시 달성이다.\n\n| 방식 | 구조 | 예 | 신선도·격리 |\n|---|---|---|---|\n| 분리형 이중 저장 | 행 엔진 + 별도 열 복제본(다른 노드) | TiDB TiKV + TiFlash(Raft Learner) | 비동기 복제, 읽을 때 진행도 확인 → 최신 보장, 자원 격리 좋음 |\n| 통합형 이중 형식 | 한 인스턴스 메모리에 행·열 공존 | Oracle Database In-Memory | 트랜잭션 저널로 일관성, 같은 자원 공유 |\n| 행 테이블 위 열 인덱스 | 갱신 가능한 열 저장 인덱스 | SQL Server 실시간 운영 분석(2016+) | 엔진이 자동 유지, 델타 행 그룹 |\n| 관리형 복제(제로 ETL) | OLTP DB → 분석 DB CDC | Aurora → Redshift | 수 초 지연, 완전 격리 |\n\n- 공통 원리: 쓰기는 행 형식 델타로 받고 열 형식 메인과 주기적으로 병합, 질의는 메인+델타를 합쳐 일관된 결과를 낸다.\n\n~~~python\nimport random\nrandom.seed(3)\n\nclass DualStore:                    # 행 저장(원본) + 열 저장 메인 + 델타(병합 대기)\n    def __init__(self):\n        self.rows, self.delta = {}, {}\n        self.main = {'id': [], 'region': [], 'amount': []}\n    def upsert(self, i, region, amount):\n        self.rows[i] = (region, amount); self.delta[i] = (region, amount)\n    def delete(self, i):\n        self.rows.pop(i, None); self.delta[i] = None\n    def merge(self):                # 델타 병합: 새 열 저장을 만들어 교체\n        live = {i: (r, a) for i, r, a in zip(*self.main.values())}\n        for i, v in self.delta.items():\n            if v is None: live.pop(i, None)\n            else: live[i] = v\n        ids = sorted(live)\n        self.main = {'id': ids, 'region': [live[i][0] for i in ids], 'amount': [live[i][1] for i in ids]}\n        self.delta = {}\n    def olap_sum(self, region):     # 열 2개만 스캔 + 델타로 덮어쓴 id는 메인에서 제외\n        s = sum(a for i, r, a in zip(*self.main.values()) if i not in self.delta and r == region)\n        return s + sum(v[1] for v in self.delta.values() if v and v[0] == region)\n    def oltp_sum(self, region):\n        return sum(a for r, a in self.rows.values() if r == region)\n\nst = DualStore()\nfor i in range(10000):\n    st.upsert(i, random.choice('NSEW'), random.randint(1, 100))\nst.merge()\nfor _ in range(500):                # 병합 후에도 OLTP 변경 계속\n    i = random.randrange(12000)\n    if random.random() < 0.2: st.delete(i)\n    else: st.upsert(i, random.choice('NSEW'), random.randint(1, 100))\nprint('델타', len(st.delta), '/ 열+델타', st.olap_sum('N'), '/ 행 저장', st.oltp_sum('N'))\nassert st.olap_sum('N') == st.oltp_sum('N')          # 병합 전에도 일관\nst.merge(); assert not st.delta and st.olap_sum('N') == st.oltp_sum('N')\n# → 델타 491 / 열+델타 123232 / 행 저장 123232\n~~~\n- 델타가 커지면 분석이 느려지고 병합은 CPU·메모리를 쓴다 → 병합 주기가 핵심 튜닝 변수.\n\n## 2. 스토리지-컴퓨트 분리·서버리스·제로 ETL\n- Aurora(SIGMOD 2017 \"로그가 곧 DB\"): 컴퓨트는 리두 로그만 보내고 스토리지가 페이지 재구성. Neon: 페이지 서버·세이프키퍼로 스토리지 분리, 컴퓨트 0까지 축소·DB 분기. 2025년 Databricks의 Neon 인수, Snowflake의 Crunchy Data 인수처럼 분석 플랫폼이 PostgreSQL을 흡수하는 흐름이 있다.\n- 제로 ETL: Aurora PostgreSQL → Redshift가 2024-10-15 GA(커밋 후 수 초 내 반영, DDL 복제·테이블 필터). 변환이 없어지는 것이 아니라 분석 쪽 ELT로 옮겨진다.\n\n## 3. PostgreSQL 17·18·19 주요 변화(공식 발표 기준)\n| 버전(출시) | 주요 변화 |\n|---|---|\n| 17(2024-09-26) | VACUUM 메모리 최대 20배↓, JSON_TABLE·SQL/JSON, MERGE RETURNING, 증분 백업(pg_combinebackup), 논리 복제 장애 조치 제어, pg_createsubscriber, COPY ON_ERROR |\n| 18(2025-09-25) | 비동기 I/O(io_method: worker·io_uring·sync, 일부 최대 3배), uuidv7(), 가상 생성 컬럼 기본, OAuth 인증, B-트리 스킵 스캔, pg_upgrade 통계 유지, WITHOUT OVERLAPS, RETURNING OLD/NEW, 기본 데이터 체크섬, MD5 사용 중단 예고 |\n| 19(2026-11-19) | REPACK (CONCURRENTLY)(VACUUM FULL·CLUSTER 대체), pg_plan_advice, 병렬 autovacuum 인덱스, 재시작 없는 논리 복제 활성화·시퀀스 복제, WAIT FOR LSN(대기 서버 read-your-writes), JIT 기본 꺼짐 |\n\n~~~sql-norun\n-- PostgreSQL 18 문법(이 검사 서버는 16이라 실행하지 않음)\nSHOW io_method;                                    -- worker(기본) | io_uring | sync\nCREATE TABLE ev (id uuid DEFAULT uuidv7() PRIMARY KEY, net numeric,\n                 gross numeric GENERATED ALWAYS AS (net * 1.1));   -- 18: 기본이 VIRTUAL(조회 시 계산)\nUPDATE ev SET net = net * 2 RETURNING old.net, new.net;            -- 18: RETURNING OLD/NEW\n~~~\n\n- PG16에서 실행 가능한 동향 기능:\n\n~~~sql\nCREATE TABLE inventory (sku text PRIMARY KEY, qty int NOT NULL, attrs jsonb);\nINSERT INTO inventory VALUES ('A', 10, '{\"color\":\"red\"}'), ('B', 5, '{\"color\":\"blue\"}');\nCREATE TABLE feed (sku text, delta int, op text);\nINSERT INTO feed VALUES ('A', -3, 'upd'), ('B', 0, 'del'), ('C', 7, 'upd');\n\nMERGE INTO inventory i USING feed f ON i.sku = f.sku           -- ① CDC 피드 한 번으로 갱신·삭제·삽입\nWHEN MATCHED AND f.op = 'del' THEN DELETE\nWHEN MATCHED THEN UPDATE SET qty = i.qty + f.delta\nWHEN NOT MATCHED THEN INSERT VALUES (f.sku, f.delta, json_object('color': 'n/a')::jsonb);\nSELECT sku, qty, attrs FROM inventory ORDER BY sku;\n-- → (A, 7, {\"color\": \"red\"}) (C, 7, {\"color\": \"n/a\"})\n\nSELECT '{\"a\":1}' IS JSON OBJECT AS is_obj, '[1,2' IS JSON AS is_valid,   -- ② SQL/JSON·any_value(PG16)\n       json_array(1, 'x', true) AS arr,\n       (SELECT any_value(sku) FROM inventory WHERE qty = 7) IS NOT NULL AS any_value_ok;\n-- → t | f | [1, \"x\", true] | t\n\nCREATE TABLE price (net numeric, gross numeric GENERATED ALWAYS AS (net * 1.1) STORED);\nINSERT INTO price(net) VALUES (100);\nSELECT net, gross FROM price;                                    -- → 100 | 110.0\nCREATE TABLE price_v (net numeric, gross numeric GENERATED ALWAYS AS (net * 1.1) VIRTUAL);  -- ERROR: PG16은 STORED만(구문 오류)\n~~~\n\n### UUIDv7이 왜 화제인가 — B-트리 삽입 지역성\n~~~python\nimport random, uuid, psycopg\nrandom.seed(7)\n\ndef uuid7(ms):   # RFC 9562: 상위 48비트 유닉스 ms, 버전 7, 변형 10, 나머지 난수\n    rnd = random.getrandbits(80)\n    v = (ms & ((1 << 48) - 1)) << 80 | 0x7 << 76 | ((rnd >> 62) & 0xFFF) << 64\n    return uuid.UUID(int=v | 0b10 << 62 | rnd & ((1 << 62) - 1))\n\nbase = 1_766_448_000_000\nids7 = [uuid7(base + i) for i in range(1000)]\nids4 = [uuid.UUID(int=random.getrandbits(128), version=4) for _ in range(1000)]\nprint(ids7[0].version, ids4[0].version, sorted(ids7) == ids7, sorted(ids4) == ids4)   # → 7 4 True False\nprint(int(ids7[0].hex[:12], 16) == base)     # → True (생성 시각이 ID에서 드러남)\nwith psycopg.connect(autocommit=True) as c:\n    for name, ids in (('v7', ids7), ('v4', ids4)):\n        c.execute(f'CREATE TABLE t_{name}(id uuid PRIMARY KEY, n int)')\n        with c.cursor() as cur:\n            cur.executemany(f'INSERT INTO t_{name} VALUES (%s, %s)', [(u, i) for i, u in enumerate(ids)])\n        inv = c.execute(f'SELECT count(*) FROM (SELECT n, lag(n) OVER (ORDER BY id) p FROM t_{name}) s WHERE n < p').fetchone()[0]\n        print(name, '인덱스 순서상 삽입 순서 역전:', inv)\n# → v7 인덱스 순서상 삽입 순서 역전: 0     (오른쪽 끝 리프에만 추가)\n# → v4 인덱스 순서상 삽입 순서 역전: 504   (무작위 리프 → 페이지 분할·WAL↑)\n~~~\n\n## 4. SQL:2023과 시장 동향\n- SQL:2023(ISO/IEC 9075:2023, 2023-06): Part 16 SQL/PGQ(속성 그래프), JSON 타입·점 표기, GREATEST·LEAST·ANY_VALUE 등.\n- DB-Engines: 올해의 DBMS 2023 PostgreSQL, 2024 Snowflake, 인기 1위는 Oracle(2025-10 발표). 웹 언급량 지표라 채택률과 다르다.\n- 확장 생태계(pgvector·TimescaleDB·PostGIS·Citus 등)로 PostgreSQL이 멀티모델 플랫폼화.\n\n## 5. 플랫폼 엔지니어 관점 시사점\n- 표준 이미지·오퍼레이터에 승인된 확장·버전을 고정하고 메이저 업그레이드를 연례 플랫폼 작업으로 운영.\n- 분석 요구는 \"복제본 → 제로 ETL → HTAP\" 순으로 단순한 것부터, 비용·종속성·신선도 SLO를 수치로 비교.\n- io_method=io_uring은 노드 커널·seccomp 정책과 함께 검증.\n\n> 기술사 포인트: HTAP은 \"성능 격리 vs 신선도\" 축으로 분리형(TiFlash)·통합형(Oracle In-Memory)·열 인덱스(SQL Server)를 비교하고 델타-메인 병합을 추적으로 보이며, 동향은 버전·연도(17: 2024, 18: 2025)를 정확히 쓴다.",
 "sum": "HTAP은 OLTP와 실시간 분석을 한 시스템에서 처리하며, 행 저장 델타와 열 저장 메인을 병합하는 이중 저장(TiDB TiFlash 분리형, Oracle In-Memory 통합형, SQL Server 열 저장 인덱스)으로 성능 격리와 신선도를 맞바꾼다. 스토리지-컴퓨트 분리·서버리스·제로 ETL이 확산되고, PostgreSQL은 17(증분 백업·JSON_TABLE)·18(비동기 I/O·uuidv7·가상 생성 컬럼)·19(REPACK)와 확장 생태계로 플랫폼화되고 있다.",
 "essay": {
  "q": "HTAP(Hybrid Transactional/Analytical Processing)과 데이터베이스 최신 동향에 대하여 가. HTAP의 개념과 필요성 나. 행·열 이중 저장 구현 방식(분리형·통합형) 비교 다. 스토리지-컴퓨트 분리와 제로 ETL 라. PostgreSQL 최신 버전의 주요 변화와 플랫폼 운영 시사점을 설명하시오.",
  "intro": "ETL 지연 없이 운영 데이터를 즉시 분석하려는 요구와 클라우드 탄력성 요구가 겹치면서, 하나의 데이터베이스가 트랜잭션과 분석을 함께 처리하고 스토리지와 컴퓨트를 분리하는 방향으로 진화하고 있다.",
  "body": [
   "HTAP 정의, OLTP·OLAP 저장 형식 차이, 성능 격리와 신선도의 상충",
   "TiDB TiKV+TiFlash(Raft Learner 비동기 복제, 진행도 확인 읽기), Oracle In-Memory(이중 형식, 트랜잭션 저널), SQL Server 갱신 가능한 열 저장 인덱스, 델타-메인 병합",
   "Aurora·Neon의 스토리지-컴퓨트 분리와 서버리스, Aurora→Redshift 제로 ETL(2024 GA)과 남는 과제(변환·스키마 변경·비용)",
   "PostgreSQL 17(증분 백업·JSON_TABLE·VACUUM 메모리), 18(비동기 I/O·uuidv7·가상 생성 컬럼·OAuth·스킵 스캔), 19(REPACK·pg_plan_advice), SQL:2023 SQL/PGQ"
  ],
  "concl": "HTAP·제로 ETL은 파이프라인을 줄이는 대신 엔진 종속과 비용을 늘리므로, 신선도 SLO를 기준으로 복제본부터 단계적으로 선택하고 PostgreSQL 업그레이드·확장 관리를 플랫폼 표준 작업으로 내재화하는 것이 바람직하다.",
  "kw": [
   "HTAP",
   "이중 형식",
   "TiFlash",
   "Raft Learner",
   "델타 병합",
   "스토리지-컴퓨트 분리",
   "제로 ETL",
   "비동기 I/O",
   "SQL/PGQ"
  ]
 },
 "rel": [
  "ad-olap",
  "ad-newsql",
  "ad-dba-ops"
 ]
}
);
