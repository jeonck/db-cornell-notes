/* 데이터베이스 코넬 노트 데이터 (ad2) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "ad-cap-pacelc",
 "s": "ad",
 "area": "분산 DB",
 "title": "CAP·PACELC와 일관성 모델",
 "kw": [
  "CAP 정리",
  "PACELC",
  "선형화 가능성",
  "인과 일관성",
  "최종 일관성",
  "세션 보장",
  "정족수(R+W>N)",
  "BASE"
 ],
 "cues": [
  [
   "CAP 정리를 정확히 말하면? 길버트·린치 증명의 전제는?",
   "네트워크 분할(P)이 일어난 동안에는 선형화 가능한 일관성(C)과 가용성(A, 장애 없는 노드가 받은 모든 요청에 응답)을 동시에 보장할 수 없다는 정리다. 브루어가 2000년 PODC 기조연설에서 추측으로 제시했고, 길버트·린치(2002)가 비동기 네트워크 모델(시계 없음, 메시지 임의 유실)에서 증명했다. 분할된 두 노드 중 한쪽에 쓰고 다른 쪽에서 읽으면, 응답하면 옛 값(C 위반), 거부하면 A 위반이라는 구성이다."
  ],
  [
   "CAP에 대한 대표적 오해 세 가지는?",
   "① \"셋 중 둘을 고른다\": 분할은 선택이 아니라 일어나는 사건이므로 실제 선택은 분할 시 C냐 A냐이며 CA 분산 시스템은 성립하지 않는다. ② CAP의 C는 ACID의 C(무결성 제약)가 아니라 단일 객체의 선형화 가능성이다. ③ CAP의 A는 99.99% 같은 SLA가 아니라 \"살아 있는 모든 노드가 응답\"이라는 극단적 정의다. 또 분할이 없을 때의 지연-일관성 트레이드오프는 말하지 않는다(→ PACELC)."
  ],
  [
   "PACELC란 무엇이고 대표 분류는?",
   "Abadi(2012, IEEE Computer)가 제안: 분할(P)이면 가용성(A)과 일관성(C) 중, 그렇지 않으면(Else) 지연(L)과 일관성(C) 중 선택한다. 논문은 기본 설정의 Dynamo·Cassandra·Riak을 PA/EL, VoltDB/H-Store·Megastore·BigTable·HBase를 PC/EC, MongoDB를 PA/EC, PNUTS를 PC/EL로 분류했다. 같은 제품도 일관성 수준 설정에 따라 분류가 바뀐다."
  ],
  [
   "선형화·순차·인과·PRAM·최종 일관성의 차이는?",
   "① 선형화: 실시간 순서까지 지키는 하나의 전역 순서(가장 강함) ② 순차: 각 프로세스의 프로그램 순서만 지키는 전역 순서(실시간 무시) ③ 인과: 인과 관계(happens-before)가 있는 쓰기만 모두가 같은 순서로 봄, 동시 쓰기는 순서가 달라도 됨 ④ PRAM(FIFO): 한 프로세스의 쓰기 순서만 보존 ⑤ 최종: 쓰기가 멈추면 언젠가 수렴. 아래로 갈수록 조정(왕복)이 줄어 지연과 가용성이 좋아진다."
  ],
  [
   "세션 보장 네 가지는 무엇이며 왜 필요한가?",
   "Terry 외(1994, Bayou)가 정리한 클라이언트 관점 보장: ① 자기 쓰기 읽기(read-your-writes) ② 단조 읽기(monotonic reads, 한 번 본 값보다 옛 값을 다시 보지 않음) ③ 단조 쓰기(같은 세션의 쓰기 순서 유지) ④ 읽은 뒤 쓰기(writes-follow-reads). 최종 일관성 복제본에 읽기를 분산할 때 \"방금 쓴 글이 안 보임\" 같은 사용자 체감 이상을 막는 최소 장치이며, 세션 고정·버전 토큰(LSN 대기)으로 구현한다."
  ],
  [
   "Cassandra의 조정 가능한 일관성에서 R+W>RF의 의미와 한계는?",
   "쓰기 확인 복제본 수 W와 읽기 응답 복제본 수 R의 합이 복제 계수 RF보다 크면 두 집합이 반드시 겹쳐 확인된 최신 쓰기가 다음 읽기에 보인다(RF=3이면 QUORUM/QUORUM). 그러나 동시 쓰기는 타임스탬프 기반 최종 쓰기 우선(LWW)으로 정리되고 실패한 쓰기가 일부 복제본에 남을 수 있어 선형화를 보장하지는 않는다. 비교 후 교환이 필요하면 경량 트랜잭션(LWT)을 쓴다."
  ]
 ],
 "notes": "## 1. CAP 정리의 정확한 의미\n- 브루어(2000, PODC 기조연설)의 추측을 길버트·린치(2002)가 증명. 전제: 비동기 네트워크(시계 없음, 메시지 임의 유실 가능).\n  - C = 원자적(선형화 가능) 읽기·쓰기 객체, A = 장애 없는 노드가 받은 모든 요청이 결국 응답, P = 노드 간 메시지가 임의로 유실되어도 동작.\n  - 증명 골격: 분할된 G1·G2에서 G1에 v1을 쓰고 G2에서 읽는다 → 응답하면 옛 값 v0(C 위반), 응답을 미루면 A 위반.\n\n| 흔한 오해 | 바른 이해 |\n|---|---|\n| 셋 중 둘을 고른다 | 분할은 일어나는 사건. 선택은 \"분할 동안 C냐 A냐\" |\n| CA 분산 DB가 있다 | 분할이 나면 결국 C나 A 중 하나를 잃는다(단일 노드만 CA) |\n| C = ACID의 C | 단일 객체의 선형화 가능성(ACID의 C는 무결성 제약) |\n| A = 고가용성 SLA | 살아 있는 모든 노드가 응답한다는 극단적 정의 |\n| 평소에도 C와 A 중 하나 | 분할이 없을 때는 지연과 일관성의 문제(PACELC) |\n\n- 브루어 스스로(2012, \"CAP Twelve Years Later\")도 분할은 드물고, 분할 감지 → 제한 모드 → 복구·보상의 연속적 설계 문제라고 정리했다.\n\n## 2. PACELC — 평소의 대가는 지연\n- if P then A or C, else L or C. 동기 복제(과반 확인)는 평소에도 왕복 지연을 낸다.\n\n| 분류 | Abadi(2012)가 든 예(기본 설정 기준) | 성격 |\n|---|---|---|\n| PA/EL | Dynamo, Cassandra, Riak | 항상 빠르고 가용, 낡은 읽기 허용 |\n| PC/EC | VoltDB/H-Store, Megastore, BigTable, HBase | 항상 강한 일관성, 지연 비용 |\n| PA/EC | MongoDB | 평소 일관, 분할 시 가용성 쪽 |\n| PC/EL | PNUTS | 평소 저지연, 분할 시 일관성 쪽 |\n\n- 주의: 분류는 설정에 따라 바뀐다. Cassandra를 QUORUM으로 쓰면 EC 쪽에 가깝고, PostgreSQL도 비동기 스탠바이 읽기는 EL, synchronous_commit=remote_apply면 EC에 가깝다.\n\n## 3. 일관성 모델 계층과 판별\n| 모델 | 보장 | 대표 구현 |\n|---|---|---|\n| 선형화(linearizable) | 실시간 순서를 지키는 단일 전역 순서 | Raft·Paxos 리더 읽기, etcd, Spanner |\n| 순차(sequential) | 프로세스별 프로그램 순서만 지키는 전역 순서 | (교과서 모델) |\n| 인과(causal) | happens-before 관계의 쓰기 순서 보존 | 벡터 시계 기반 저장소 |\n| PRAM(FIFO) | 한 프로세스의 쓰기 순서만 보존 | 단순 비동기 복제 |\n| 최종(eventual) | 쓰기가 멈추면 수렴 | DNS, 기본 설정 AP 저장소 |\n\n- 트랜잭션 축(직렬 가능성)과 객체 축(선형화)은 별개다. 둘을 합친 것이 엄격 직렬 가능성(strict serializability)이며, Spanner 논문의 외부 일관성이 여기에 해당한다.\n- 아래는 이력(호출·응답 시각)을 모든 순서로 대입해 판별하는 검사기. H1은 새 값을 본 뒤 끝난 읽기 다음에 시작한 읽기가 옛 값을 보는 신구 역전이다.\n\n~~~python\nfrom itertools import permutations\n\n# 연산 = (프로세스, 종류, 값, 호출 시각, 응답 시각). 단일 레지스터 x, 초기값 0\ndef legal(order):\n    x = 0\n    for p, op, v, s, e in order:\n        if op == 'w':\n            x = v\n        elif v != x:\n            return False\n    return True\n\ndef check(h, realtime):\n    for order in permutations(h):\n        pos = {o: i for i, o in enumerate(order)}\n        # 프로그램 순서: 같은 프로세스의 연산은 호출 순서대로\n        if any(a[0] == b[0] and a[3] < b[3] and pos[a] > pos[b] for a in h for b in h):\n            continue\n        # 실시간 순서: a가 끝난 뒤 b가 시작했다면 a가 먼저(선형화만)\n        if realtime and any(a[4] < b[3] and pos[a] > pos[b] for a in h for b in h):\n            continue\n        if legal(order):\n            return order\n    return None\n\ndef classify(h):\n    if check(h, True):\n        return '선형화 가능'\n    if check(h, False):\n        return '순차 일관(선형화 불가)'\n    return '순차 일관도 아님'\n\nH = {\n    'H0 겹친 쓰기': [('A', 'w', 1, 0, 4), ('B', 'r', 0, 1, 2), ('C', 'r', 1, 3, 5)],\n    'H1 신구 역전': [('A', 'w', 1, 0, 4), ('B', 'r', 1, 1, 2), ('C', 'r', 0, 3, 5)],\n    'H2 낡은 읽기': [('A', 'w', 1, 0, 2), ('B', 'r', 0, 3, 4), ('B', 'r', 1, 5, 6)],\n    'H3 순서 역전': [('A', 'w', 1, 0, 1), ('A', 'w', 2, 2, 3), ('B', 'r', 2, 4, 5), ('B', 'r', 1, 6, 7)],\n}\nfor name, h in H.items():\n    print(name, '→', classify(h))\nw = check(H['H2 낡은 읽기'], False)\nprint('H2의 합법 순서:', [f'{p}.{op}({v})' for p, op, v, *_ in w])\n# → H0 겹친 쓰기 → 선형화 가능\n# → H1 신구 역전 → 순차 일관(선형화 불가)\n# → H2 낡은 읽기 → 순차 일관(선형화 불가)\n# → H3 순서 역전 → 순차 일관도 아님\n# → H2의 합법 순서: ['B.r(0)', 'A.w(1)', 'B.r(1)']\n~~~\n\n- 세션 보장(Terry 외 1994): 자기 쓰기 읽기·단조 읽기·단조 쓰기·읽은 뒤 쓰기. 읽기 복제본을 쓰는 서비스의 최소 요구 사항이다.\n\n## 4. 조정 가능한 일관성 — Cassandra\n- 요청마다 ONE·TWO·THREE·QUORUM(과반)·ALL·LOCAL_ONE·LOCAL_QUORUM·EACH_QUORUM, 쓰기 전용 ANY(힌트 저장도 성공)를 고른다. W + R > RF면 확인된 쓰기가 다음 읽기에 보인다.\n- 아래 시뮬레이션: RF=3, 쓰기는 무작위 W개 확인 후 성공, 나머지는 비동기 전달.\n\n~~~python\nimport random\nrandom.seed(7)\n\nN = 3  # 복제 계수(RF)\n\ndef run(R, W, trials=20000, p_deliver=0.3):\n    ver = [0] * N            # 각 복제본이 가진 최신 버전\n    pending = []             # (복제본, 버전) 아직 전달 안 된 비동기 복제\n    latest = stale = 0\n    for t in range(1, trials + 1):\n        acked = random.sample(range(N), W)       # W개 확인이면 쓰기 성공\n        for i in range(N):\n            if i in acked:\n                ver[i] = max(ver[i], t)\n            else:\n                pending.append((i, t))\n        latest = t\n        keep = []                                # 비동기 전달: 틱마다 p 확률로 도착\n        for i, v in pending:\n            if random.random() < p_deliver:\n                ver[i] = max(ver[i], v)\n            else:\n                keep.append((i, v))\n        pending = keep\n        got = max(ver[i] for i in random.sample(range(N), R))   # R개 중 최신 버전\n        stale += got < latest\n    return stale / trials\n\nfor name, R, W in [('ONE/ONE', 1, 1), ('ONE/QUORUM', 1, 2), ('QUORUM/ONE', 2, 1),\n                   ('QUORUM/QUORUM', 2, 2), ('ONE/ALL', 1, 3), ('ALL/ONE', 3, 1)]:\n    rate = run(R, W)\n    print(f'읽기/쓰기 {name:14s} R+W={R + W}  낡은 읽기 비율 {rate:.3f}')\n    if R + W > N:\n        assert rate == 0.0   # 읽기·쓰기 집합이 반드시 겹친다\n# → 읽기/쓰기 ONE/ONE        R+W=2  낡은 읽기 비율 0.463\n# → 읽기/쓰기 ONE/QUORUM     R+W=3  낡은 읽기 비율 0.235\n# → 읽기/쓰기 QUORUM/ONE     R+W=3  낡은 읽기 비율 0.161\n# → 읽기/쓰기 QUORUM/QUORUM  R+W=4  낡은 읽기 비율 0.000\n# → 읽기/쓰기 ONE/ALL        R+W=4  낡은 읽기 비율 0.000\n# → 읽기/쓰기 ALL/ONE        R+W=4  낡은 읽기 비율 0.000\n~~~\n\n- 한계: 정족수 겹침은 \"확인된 쓰기의 가시성\"일 뿐 선형화가 아니다(동시 쓰기의 LWW, 실패한 부분 쓰기). 비교 후 교환은 경량 트랜잭션(Paxos 기반)으로 따로 처리한다.\n\n## 5. BASE와 분할 복구\n- BASE(Basically Available, Soft state, Eventually consistent)는 ACID의 반대가 아니라 \"가용성을 위해 일관성을 늦춘다\"는 설계 태도다. 대가는 분할 복구 시 충돌 해결이다.\n\n~~~sql\n-- 분할 중 두 복제본이 각자 쓰기를 받은 상황(AP 선택)\nCREATE TABLE replica_a (k text PRIMARY KEY, qty int, ts int);\nCREATE TABLE replica_b (k text PRIMARY KEY, qty int, ts int);\nINSERT INTO replica_a VALUES ('cart:42/book', 2, 10), ('cart:42/pen', 1, 11);\nINSERT INTO replica_b VALUES ('cart:42/book', 5, 12);\n\n-- 복구 후 최종 쓰기 우선(LWW): 키별로 타임스탬프가 큰 것만 남긴다\nSELECT DISTINCT ON (k) k, qty, ts, src\nFROM (SELECT *, 'A' AS src FROM replica_a UNION ALL SELECT *, 'B' FROM replica_b) u\nORDER BY k, ts DESC;\n-- → cart:42/book | 5 | 12 | B   (A의 qty=2 갱신은 조용히 사라짐)\n-- → cart:42/pen  | 1 | 11 | A\n\n-- 상태 기반 CRDT G-Counter: 병합 = 복제본별 max, 값 = 합\nCREATE TABLE gcounter (node text, k text, cnt int, PRIMARY KEY (node, k));\nINSERT INTO gcounter VALUES ('A', 'likes', 3), ('B', 'likes', 4);   -- 분할 중 각자 증가\nSELECT k, sum(cnt) AS value FROM (\n  SELECT node, k, max(cnt) AS cnt FROM gcounter GROUP BY node, k) m\nGROUP BY k;\n-- → likes | 7   (양쪽 증가분 보존: 교환·결합·멱등 병합)\n~~~\n\n## 6. 실무 연결\n- 쿠버네티스의 etcd는 Raft 기반 CP: 소수 쪽으로 분할된 멤버는 쓰기를 받지 못하고, API 서버는 과반 쪽에서만 갱신된다.\n- PostgreSQL 비동기 스트리밍 복제 + 자동 장애 조치(Patroni·오퍼레이터)는 분할 시 A를 택하는 셈이라 확인된 커밋을 잃을 수 있다(RPO > 0). synchronous_standby_names와 synchronous_commit(remote_write·on·remote_apply)로 C 쪽으로 옮기면 쓰기 지연이 늘어난다(EL → EC).\n- 읽기 복제본 라우팅에는 세션 보장이 필요: 쓰기 후 받은 LSN을 복제본이 재생했는지(pg_last_wal_replay_lsn) 확인하거나 일정 시간 주 서버로 고정한다.\n\n> 기술사 포인트: CAP를 \"분할 시 C(선형화)와 A 중 택일\"로 정확히 정의하고 오해를 표로 바로잡은 뒤, PACELC로 평소의 지연 비용까지 확장하고, 일관성 계층·세션 보장·정족수 식(R+W>N)과 그 한계(LWW)를 이어 쓰면 변별력이 생긴다.",
 "sum": "CAP 정리는 네트워크 분할 동안 선형화 일관성과 가용성을 함께 보장할 수 없다는 정리이며, PACELC는 분할이 없을 때도 지연과 일관성을 맞바꾼다는 점을 더한다. 일관성은 선형화·순차·인과·PRAM·최종의 계층과 세션 보장으로 세분되고, Cassandra처럼 R+W>N 정족수로 요청마다 조정할 수 있으나 정족수 겹침만으로 선형화가 되지는 않는다.",
 "essay": {
  "q": "분산 데이터베이스의 일관성에 대하여 가. CAP 정리의 정확한 의미와 흔한 오해 나. PACELC와 일관성 모델 계층(선형화·순차·인과·최종) 다. 조정 가능한 일관성(정족수)과 분할 복구 전략을 설명하시오.",
  "intro": "분산 DB는 복제와 분할을 전제로 하므로 일관성·가용성·지연의 맞바꿈을 이해하고 업무별로 선택하는 것이 설계의 핵심이다.",
  "body": [
   "CAP: 비동기 네트워크, 선형화 C, 모든 생존 노드 응답 A, 길버트·린치 증명, 셋 중 둘·CA·ACID C 혼동 등 오해 정정",
   "PACELC: 분할 시 A/C, 평소 L/C, Abadi 분류(PA/EL, PC/EC 등)와 설정 의존성",
   "일관성 계층: 선형화 > 순차 > 인과 > PRAM > 최종, 세션 보장 4종, 엄격 직렬 가능성",
   "정족수 R+W>N, Cassandra ONE·QUORUM·ALL, LWW 한계와 LWT, 분할 복구(LWW·형제 버전·CRDT)"
  ],
  "concl": "결제·재고처럼 불변식이 중요한 데이터는 CP와 합의 복제로, 피드·카운터처럼 수렴이면 충분한 데이터는 AP와 CRDT로 나누는 업무별 일관성 설계가 바람직하다.",
  "kw": [
   "CAP",
   "분할",
   "선형화",
   "PACELC",
   "지연",
   "인과 일관성",
   "세션 보장",
   "정족수",
   "CRDT"
  ]
 },
 "rel": [
  "ad-replication",
  "ad-distributed-tx",
  "ad-wide-column"
 ]
},
{
 "id": "ad-sharding",
 "s": "ad",
 "area": "분산 DB",
 "title": "샤딩과 수평 확장",
 "kw": [
  "샤드 키",
  "해시 샤딩",
  "범위 샤딩",
  "디렉터리 샤딩",
  "핫스팟",
  "리샤딩",
  "스노플레이크·UUIDv7",
  "Vitess·Citus"
 ],
 "cues": [
  [
   "수직 확장과 수평 확장(샤딩)의 차이와 샤딩의 대가는?",
   "수직 확장은 한 서버의 CPU·메모리·디스크를 키워 단순하지만 상한과 단일 장애점이 있다. 샤딩은 행을 샤드 키로 나눠 여러 독립 DB에 분산하는 공유 무(shared-nothing) 수평 확장으로 쓰기 처리량과 용량을 늘린다. 대가: ① 크로스 샤드 조인·트랜잭션 ② 전역 유일 키·전역 제약 ③ 리샤딩 운영 ④ 라우팅 계층과 장애 지점 증가."
  ],
  [
   "좋은 샤드 키의 조건은?",
   "① 높은 카디널리티(샤드 수보다 훨씬 많은 고유값) ② 고른 빈도 분포(큰 테넌트·유명인 키 없음) ③ 단조 증가가 아님(범위 샤딩에서 최신 샤드 쏠림 방지) ④ 주요 질의와 트랜잭션이 키 하나로 한 샤드에 들어감(라우팅·코로케이션) ⑤ 값이 바뀌지 않음(바뀌면 행 이동). SaaS는 tenant_id, 소셜은 user_id가 전형이며 큰 테넌트는 복합 키로 쪼갠다."
  ],
  [
   "범위·해시·디렉터리·지리 샤딩을 비교하면?",
   "① 범위: 키 구간별, 범위 스캔에 유리하나 단조 키 핫스팟, 구간 분할로 리샤딩 ② 해시: 고른 분포, 범위 질의는 전 샤드 분산 ③ 디렉터리(룩업): 키→샤드 매핑 테이블, 유연한 이동·대형 테넌트 전용 샤드 가능하나 조회 비용과 매핑 저장소가 핵심 의존성 ④ 지리: 지역별 배치로 지연·데이터 주권 대응, 지역 간 불균형. 일관 해싱은 노드 증감 시 이동량을 1/N 수준으로 줄이는 해시 변형이다."
  ],
  [
   "리샤딩 시 이동량은 방식별로 어떻게 다른가? 무중단 절차는?",
   "모듈로 해시는 N→N+1에서 약 N/(N+1)(4→5면 약 80%)이 이동, 일관 해싱은 약 1/(N+1)(약 20%), 키 범위 분할은 쪼개는 샤드의 절반만 이동하고 다른 샤드는 건드리지 않는다. 무중단 절차: ① 대상 샤드 준비 ② 스냅샷 복사 ③ 변경 로그(binlog·WAL·CDC)로 따라잡기 ④ 검증(행 수·체크섬) ⑤ 읽기→쓰기 순서로 트래픽 전환 ⑥ 원본 정리(Vitess Reshard는 VReplication으로 이 흐름을 수행)."
  ],
  [
   "크로스 샤드 조인과 트랜잭션은 어떻게 다루는가?",
   "① 코로케이션: 함께 조인되는 테이블을 같은 키로 샤딩해 샤드 안에서 조인 ② 참조(브로드캐스트) 테이블: 작은 코드 테이블을 모든 샤드에 복제 ③ 스캐터-개더: 라우터가 전 샤드에 질의 후 병합(지연=가장 느린 샤드) ④ 비정규화·CQRS 읽기 모델 ⑤ 트랜잭션은 2PC(원자성, 지연·차단 위험) 또는 사가(보상 트랜잭션, 최종 일관). 가장 좋은 방법은 샤드 키 설계로 크로스 샤드를 드물게 만드는 것이다."
  ],
  [
   "샤딩 환경의 전역 ID 생성 방식(스노플레이크·UUIDv7)은?",
   "스노플레이크(트위터, 2010)는 64비트 = 부호 0 + 41비트 밀리초 + 10비트 머신 ID + 12비트 시퀀스로, 조정 없이 생성되고 대략 시간순 정렬되나 시계 역행·머신 ID 관리가 필요하다. UUIDv7(RFC 9562, 2024)은 앞 48비트 유닉스 밀리초 + 무작위 비트의 128비트로 시간순 정렬되어 UUIDv4보다 B+트리 삽입 지역성이 좋다(PostgreSQL 18에 uuidv7() 내장). 단, 시간순 키를 범위 샤드 키로 쓰면 최신 샤드 핫스팟이 생긴다."
  ]
 ],
 "notes": "## 1. 개념 — 수직 확장에서 샤딩까지\n| 구분 | 수직 확장(scale-up) | 수평 확장(샤딩, scale-out) |\n|---|---|---|\n| 방법 | 더 큰 서버 | 행을 샤드 키로 나눠 여러 DB에 분산 |\n| 확장 한계 | 단일 서버 상한 | 샤드 수만큼(이론상 선형) |\n| 트랜잭션·조인 | 로컬 ACID 그대로 | 크로스 샤드는 2PC·사가·스캐터-개더 |\n| 운영 | 단순 | 라우팅, 리샤딩, 전역 ID, 스키마 변경 배포 |\n\n- 샤딩 = 공유 무(shared-nothing) 수평 분할. 단일 DB 파티셔닝(→ tx-partitioning)을 서버 밖으로 넓힌 것이며 라우터(라이브러리·프록시·코디네이터)가 키→샤드를 정한다.\n\n## 2. 샤드 키 선택 기준과 방식\n- 카디널리티(고유값 ≫ 샤드 수), 빈도 분포(치우침 없음), 단조성(범위 샤딩 시 금물), 질의 패턴(주요 질의가 키 하나로 라우팅), 트랜잭션 경계(한 트랜잭션 = 한 샤드), 불변성.\n\n| 방식 | 배치 규칙 | 장점 | 단점 |\n|---|---|---|---|\n| 범위 | 키 구간 | 범위 스캔, 구간 분할로 리샤딩 | 단조 키 → 최신 샤드 쓰기 집중 |\n| 해시 | hash(key) mod N 또는 해시 구간 | 고른 분포 | 범위 질의는 전 샤드, mod N은 리샤딩 비쌈 |\n| 디렉터리 | 키→샤드 매핑 테이블 | 테넌트 단위 이동, 전용 샤드 | 매핑 조회·캐시, 매핑 저장소 의존 |\n| 지리 | 지역 속성 | 지연·데이터 주권 | 지역 간 불균형 |\n\n- 일관 해싱 원리는 알고리즘 노트 참고(여기서는 이동량만 비교).\n\n~~~python\nimport hashlib, random\nfrom collections import Counter\nrandom.seed(42)\n\nS = 4  # 샤드 수\ndef h(x):  # 결정적 해시(파이썬 hash()는 실행마다 달라짐)\n    return int.from_bytes(hashlib.md5(str(x).encode()).digest()[:8], 'big')\n\ndef report(name, shard_of, keys):\n    c = Counter(shard_of(k) for k in keys)\n    loads = [c.get(i, 0) for i in range(S)]\n    print(f'{name:22s} {loads}  최대/평균 {max(loads) / (len(keys) / S):.2f}')\n\nusers = range(1, 100_001)\nnew_users = range(100_001, 110_001)          # 오늘 가입한 1만 명(신규 쓰기)\nrng = lambda k: min((k - 1) // 25_000, S - 1)\nreport('범위·기존 행', rng, users)             # ① 기존 행은 고름\nreport('범위·신규 쓰기', rng, new_users)        #    새 쓰기는 마지막 샤드로\nreport('해시·신규 쓰기', lambda k: h(k) % S, new_users)   # ② 해시는 고르게\ncountries = random.choices(['KR', 'US', 'JP'], weights=[60, 30, 10], k=100_000)\nreport('해시(국가 코드)', lambda k: h(k) % S, countries)  # ③ 카디널리티 3 < 샤드 4\ntenants = [0 if random.random() < 0.3 else random.randint(1, 999) for _ in range(100_000)]\nreport('해시(tenant_id)', lambda k: h(k) % S, tenants)   # ④ 상위 테넌트가 30%\nreport('해시(tenant, order)', lambda k: h(k) % S, [(t, i) for i, t in enumerate(tenants)])\n# → 범위·기존 행                [25000, 25000, 25000, 25000]  최대/평균 1.00\n# → 범위·신규 쓰기               [0, 0, 0, 10000]  최대/평균 4.00\n# → 해시·신규 쓰기               [2444, 2568, 2479, 2509]  최대/평균 1.03\n# → 해시(국가 코드)              [59870, 0, 0, 40130]  최대/평균 2.39\n# → 해시(tenant_id)          [17663, 17871, 16407, 48059]  최대/평균 1.92\n# → 해시(tenant, order)      [24722, 25274, 24974, 25030]  최대/평균 1.01\n~~~\n\n- ⑤ 복합 키는 큰 테넌트를 쪼개 분포를 맞추지만, 테넌트 단위 질의는 다시 여러 샤드로 흩어진다(분포 ↔ 지역성).\n\n## 3. 핫스팟과 리샤딩\n- 핫스팟 원인: 단조 키(시간·시퀀스), 유명인·대형 테넌트, 낮은 카디널리티. 대책: 해시·솔팅(키 앞에 버킷 번호), 복합 키, 대형 테넌트 전용 샤드(디렉터리), 핫 샤드 분할.\n\n~~~python\nimport bisect, hashlib\n\ndef h64(x):\n    return int.from_bytes(hashlib.md5(str(x).encode()).digest()[:8], 'big')\n\nkeys = list(range(200_000))\nH = {k: h64(k) for k in keys}\nmoved = lambda before, after: sum(before(k) != after(k) for k in keys) / len(keys)\n\nprint('모듈로 4→5     ', f'{moved(lambda k: H[k] % 4, lambda k: H[k] % 5):.3f}')\n\ndef ring(n, vnodes=100):                     # 일관 해싱(노드당 가상 노드 100개)\n    pts = sorted((h64(f'node{i}#{v}'), i) for i in range(n) for v in range(vnodes))\n    hs = [p for p, _ in pts]\n    return lambda k: pts[bisect.bisect(hs, H[k]) % len(pts)][1]\nprint('일관 해싱 4→5   ', f'{moved(ring(4), ring(5)):.3f}')\n\n# Vitess식 키 범위: keyspace ID 상위 바이트로 -40, 40-80, 80-c0, c0- → 80-c0만 둘로 분할\nby_range = lambda bounds: (lambda k: bisect.bisect(bounds, H[k] >> 56))\nbefore, after = by_range([0x40, 0x80, 0xC0]), by_range([0x40, 0x80, 0xA0, 0xC0])\nsrc = sum(before(k) == 2 for k in keys) / len(keys)\nmv = sum(after(k) == 3 for k in keys) / len(keys)        # a0-c0 로 옮겨 간 행\nprint('범위 분할 80-c0 ', f'{mv:.3f}  (원본 샤드 비중 {src:.3f}, 다른 샤드는 그대로)')\n# → 모듈로 4→5      0.801\n# → 일관 해싱 4→5    0.199\n# → 범위 분할 80-c0  0.124  (원본 샤드 비중 0.250, 다른 샤드는 그대로)\n~~~\n\n- 무중단 리샤딩: 대상 준비 → 스냅샷 복사 → 변경 로그로 따라잡기 → 검증 → 읽기·쓰기 순 전환 → 원본 정리. 논리 샤드를 물리 노드보다 훨씬 많이 두면 리샤딩이 \"샤드 이동\"으로 단순해진다.\n\n## 4. 크로스 샤드 질의 — 라우팅과 스캐터-개더\n~~~sql\n-- 단일 노드 해시 분할로 \"샤드 라우팅\"을 흉내 낸다(분할 = 샤드, 플래너 = 라우터)\nCREATE TABLE orders (tenant_id int, order_id bigint, amount int,\n                     PRIMARY KEY (tenant_id, order_id)) PARTITION BY HASH (tenant_id);\nDO $$ BEGIN FOR r IN 0..3 LOOP\n  EXECUTE format('CREATE TABLE orders_s%s PARTITION OF orders\n                  FOR VALUES WITH (MODULUS 4, REMAINDER %s)', r, r);\nEND LOOP; END $$;\nINSERT INTO orders SELECT g % 1000, g, g % 97 FROM generate_series(1, 200000) g;\nANALYZE orders;\nSELECT tableoid::regclass AS shard, count(*) FROM orders GROUP BY 1 ORDER BY 1;\n-- → orders_s0 51800 | orders_s1 46800 | orders_s2 55200 | orders_s3 46200\n--   (tenant가 1,000개뿐이라 ±10% 흔들림: 샤드 키 카디널리티가 분포를 좌우)\n\n-- ① 샤드 키가 조건에 있으면 샤드 하나로 라우팅\nEXPLAIN (COSTS OFF) SELECT sum(amount) FROM orders WHERE tenant_id = 7;\n-- → Aggregate → Bitmap Heap Scan on orders_s3 (Bitmap Index Scan on orders_s3_pkey)\n\n-- ② 샤드 키가 없으면 모든 샤드에 뿌리고 모은다(scatter-gather)\nEXPLAIN (COSTS OFF) SELECT sum(amount) FROM orders WHERE order_id = 12345;\n-- → Aggregate → Append → Seq Scan on orders_s0, orders_s1, orders_s2, orders_s3\n~~~\n\n- 대책: 같은 키로 샤딩한 테이블끼리 코로케이션 조인, 작은 테이블은 참조 테이블로 복제, 보조 키는 룩업 테이블. 크로스 샤드 쓰기는 2PC·사가(→ ad-distributed-tx).\n\n## 5. 전역 ID 생성\n~~~sql\n-- 기본키 인덱스 지역성: 무작위(v4형) vs 시간순(v7형) UUID 10만 건\n-- PostgreSQL 16에는 uuidv7()이 없어(18부터 내장) 앞 48비트=밀리초, 버전 니블=7로 만든다\nCREATE TABLE t_v4 (id uuid PRIMARY KEY);\nCREATE TABLE t_v7 (id uuid PRIMARY KEY);\nINSERT INTO t_v4 SELECT md5(g::text)::uuid FROM generate_series(1, 100000) g;\nINSERT INTO t_v7\nSELECT (lpad(to_hex(1766000000000 + g), 12, '0') || '7' ||\n        substr(md5(g::text), 1, 3) || '8' || substr(md5(g::text), 4, 15))::uuid\nFROM generate_series(1, 100000) g;\nSELECT substr((SELECT id::text FROM t_v7 ORDER BY id LIMIT 1), 15, 1) AS version_nibble;\n-- → 7\nSELECT 'v4형' AS kind, pg_relation_size('t_v4_pkey') / 8192 AS index_pages\nUNION ALL SELECT 'v7형', pg_relation_size('t_v7_pkey') / 8192;\n-- → v4형 | 540   (무작위 위치 삽입 → 잎 중간 분할, 채움률 약 70%)\n-- → v7형 | 388   (오른쪽 끝 추가 → 잎을 거의 가득 채움)\n~~~\n\n| 방식 | 크기 | 정렬 | 조정 필요 | 주의 |\n|---|---|---|---|---|\n| 샤드별 시퀀스+오프셋 | 64비트 | 샤드 안 | 샤드 수 고정 | 증설 어려움 |\n| 티켓 서버 | 64비트 | 전역 | 중앙 서버 | 병목·SPOF |\n| 스노플레이크(0+41비트 ms+10비트 머신+12비트 순번) | 64비트 | 대략 시간순 | 머신 ID 할당 | 시계 역행, 밀리초당 4096개 |\n| UUIDv4 | 128비트 | 없음 | 없음 | 인덱스 지역성 나쁨 |\n| UUIDv7(RFC 9562) | 128비트 | 시간순 | 없음 | 범위 샤드 키로 쓰면 핫스팟 |\n\n## 6. Vitess·Citus 구조와 샤딩 전 대안\n| 항목 | Vitess(MySQL) | Citus(PostgreSQL 확장) |\n|---|---|---|\n| 라우팅 | VTGate(무상태 프록시, MySQL 프로토콜) | 코디네이터 노드 |\n| 샤드 | 키스페이스의 샤드 = MySQL 복제 세트, 이름은 키 범위(-80, 80-) | 워커 노드의 작은 테이블, 해시 테이블 기본 32개(citus.shard_count) |\n| 배치 규칙 | VSchema의 기본 Vindex → keyspace ID | 분산 열(distribution column), 코로케이션 |\n| 메타데이터 | 토폴로지 서비스(etcd·ZooKeeper·Consul) | 코디네이터 메타데이터 테이블 |\n| 리샤딩 | VReplication 기반 Reshard·MoveTables | 샤드 재배치, 12.0부터 스키마 기반 샤딩 |\n| 작은 테이블 | 참조 테이블 | 참조 테이블(모든 워커에 복제) |\n\n- 샤딩 전 대안: ① 수직 확장 ② 읽기 복제본 ③ 캐시 ④ 파티셔닝·아카이빙 ⑤ 기능별 DB 분리 ⑥ 튜닝. 쓰기·용량이 단일 노드를 넘을 때 샤딩하고, 운영 부담이 크면 분산 SQL(→ ad-newsql)도 검토.\n\n> 기술사 포인트: 샤드 키 기준(카디널리티·분포·단조성·질의 패턴)을 먼저 제시하고, 방식 비교표 → 핫스팟·리샤딩 이동량(모듈로 80% vs 일관 해싱 20% vs 범위 분할) → 크로스 샤드 대책 → 전역 ID 순으로 쓰며 \"샤딩은 마지막 수단\"이라는 견해로 맺는다.",
 "sum": "샤딩은 샤드 키로 행을 여러 독립 DB에 나누는 공유 무 수평 확장으로, 키는 높은 카디널리티·고른 분포·비단조성·질의 라우팅 가능성을 갖춰야 한다. 범위·해시·디렉터리·지리 방식마다 핫스팟과 리샤딩 이동량이 다르고, 크로스 샤드 조인·트랜잭션과 전역 ID(스노플레이크·UUIDv7)가 운영의 핵심 과제이므로 읽기 복제·캐시·파티셔닝으로 부족할 때 도입한다.",
 "essay": {
  "q": "대규모 OLTP 시스템의 샤딩에 대하여 가. 샤드 키 선정 기준과 샤딩 방식(범위·해시·디렉터리) 비교 나. 핫스팟과 리샤딩 방안 다. 크로스 샤드 트랜잭션과 전역 ID 생성 방안을 설명하시오.",
  "intro": "단일 DB의 쓰기 처리량과 용량 한계를 넘기 위한 샤딩은 확장성을 주지만 트랜잭션·조인·운영 복잡도를 대가로 요구한다.",
  "body": [
   "샤드 키 기준: 카디널리티, 빈도 분포, 단조성, 질의 패턴·트랜잭션 경계, 불변성(tenant_id·user_id 예)",
   "방식 비교: 범위(범위 스캔·핫스팟), 해시(고른 분포·범위 질의 비용), 디렉터리(유연성·매핑 의존), 지리",
   "핫스팟 대책(솔팅·복합 키·전용 샤드)과 리샤딩 이동량(모듈로·일관 해싱·범위 분할), 무중단 절차(복사·CDC·전환)",
   "크로스 샤드: 코로케이션·참조 테이블·스캐터-개더·2PC/사가, 전역 ID: 스노플레이크·UUIDv7, Vitess·Citus 사례"
  ],
  "concl": "샤딩은 수직 확장·읽기 복제·파티셔닝을 소진한 뒤 도입하되, 샤드 키를 업무 경계(테넌트)에 맞추고 논리 샤드를 넉넉히 두어 리샤딩을 이동 문제로 단순화해야 한다.",
  "kw": [
   "샤드 키",
   "카디널리티",
   "해시 샤딩",
   "범위 샤딩",
   "핫스팟",
   "리샤딩",
   "코로케이션",
   "스노플레이크",
   "UUIDv7"
  ]
 },
 "rel": [
  "tx-partitioning",
  "ad-distributed-tx",
  "ad-newsql"
 ]
},
{
 "id": "ad-newsql",
 "s": "ad",
 "area": "NoSQL·NewSQL",
 "title": "NewSQL과 분산 SQL",
 "kw": [
  "NewSQL",
  "Spanner",
  "TrueTime",
  "커밋 대기",
  "CockroachDB",
  "HLC",
  "TiDB·Percolator",
  "YugabyteDB"
 ],
 "cues": [
  [
   "NewSQL(분산 SQL)의 등장 배경과 공통 구조는?",
   "NoSQL이 수평 확장을 위해 SQL·ACID를 포기하자, 둘 다 유지하면서 확장하려는 요구에서 나왔다(용어는 451 Group의 Aslett, 2011). 공통 구조: ① 키 범위(레인지·리전·태블릿) 자동 분할 ② 분할마다 Raft·Paxos 합의 복제 ③ MVCC와 분산 트랜잭션(2PC 변형) ④ 무상태 SQL 계층 ⑤ 자동 재조정. 즉 \"애플리케이션 샤딩\"을 DB 내부로 옮긴 것이다."
  ],
  [
   "Spanner의 TrueTime과 커밋 대기는 어떻게 외부 일관성을 보장하는가?",
   "TrueTime의 TT.now()는 실제 시각을 반드시 포함하는 구간 [earliest, latest]를 돌려준다(GPS·원자시계 기반, 논문 기준 ε 약 1~7ms). 읽기-쓰기 트랜잭션은 커밋 타임스탬프 s를 TT.now().latest 이상으로 잡고, TT.after(s)가 참이 될 때까지(약 2ε) 결과 공개를 미룬다. 그러면 T1 커밋 뒤 시작한 T2는 반드시 s보다 큰 타임스탬프를 받아, 타임스탬프 순서가 실제 시간 순서와 일치(외부 일관성)한다."
  ],
  [
   "CockroachDB는 원자시계 없이 어떻게 순서를 정하는가?",
   "하이브리드 논리 시계(HLC, 물리 시각 + 논리 카운터)로 타임스탬프를 주고, 노드 간 최대 시계 오차(기본 --max-offset 500ms)를 가정한다. 읽기 시각 바로 위의 불확실 구간 안에서 값을 만나면 그 값이 과거일 수 있으므로 읽기 시각을 올려 재시작한다. 오차가 허용치의 80%를 넘는 노드는 스스로 종료해 가정을 지킨다. 데이터는 기본 512MiB 레인지 단위로 나뉘고 레인지마다 Raft 그룹과 리스홀더가 있다."
  ],
  [
   "TiDB의 아키텍처와 Percolator 트랜잭션을 설명하면?",
   "무상태 TiDB 서버(MySQL 프로토콜, SQL 처리), PD(메타데이터·배치·TSO 타임스탬프 발급), TiKV(리전 단위 Raft 복제 KV, v8.4.0부터 리전 기본 256MiB), TiFlash(Raft learner로 붙는 컬럼 저장, HTAP)로 구성된다. 트랜잭션은 Percolator 기반 2PC: PD에서 start_ts를 받아 프리라이트(주 키·보조 키에 락+데이터) 후 commit_ts로 주 키를 커밋하는 순간이 원자적 커밋 지점이고, 보조 키는 비동기로 정리된다. v3.0.8부터 새 클러스터 기본은 비관적 트랜잭션이다."
  ],
  [
   "Spanner·CockroachDB·TiDB·YugabyteDB의 차이를 한 줄씩 비교하면?",
   "① Spanner: TrueTime+Paxos, 외부 일관성, 관리형 서비스 ② CockroachDB: HLC+레인지별 Raft, PostgreSQL 와이어 호환, 기본 SERIALIZABLE(READ COMMITTED 지원) ③ TiDB: PD의 중앙 TSO+Percolator, MySQL 호환, TiFlash로 HTAP ④ YugabyteDB: PostgreSQL 언어 계층 재사용(YSQL, v2025.1부터 PostgreSQL 15 기반)과 YCQL, RocksDB 기반 DocDB 태블릿별 Raft, HLC. 시계 방식(원자시계·HLC·중앙 TSO)이 지연과 지리 분산 특성을 가른다."
  ],
  [
   "분산 SQL의 지연 비용과 한계, 도입 판단 기준은?",
   "쓰기마다 과반 복제 왕복이 들고 여러 분할에 걸치면 2PC가 더해지므로 단일 노드 PostgreSQL보다 지연이 크며, 리전 간 배치면 RTT가 지연 하한이 된다. 직렬화 충돌 시 40001 재시도 처리가 필요하고, 단조 증가 키는 한 분할에 쓰기를 몰아 핫스팟을 만든다. 데이터·쓰기가 단일 노드를 넘거나 리전 장애에도 RPO 0이 필요할 때 도입하고, 그렇지 않으면 단일 노드+복제본이 더 단순하고 빠르다."
  ]
 ],
 "notes": "## 1. 등장 배경과 공통 구조\n- NoSQL은 확장을 위해 SQL·ACID를 내려놓았고, 애플리케이션 샤딩은 복잡도가 컸다. NewSQL(Aslett, 2011)은 SQL+ACID+수평 확장을 함께 노린다(Pavlo·Aslett, 2016).\n- 공통 구조: 키 범위 자동 분할 → 분할별 합의 복제 → MVCC 분산 트랜잭션 → 무상태 SQL → 자동 재조정. 핵심 난제인 전역 순서를 원자시계(Spanner)·HLC(CockroachDB·YugabyteDB)·중앙 TSO(TiDB)로 정한다.\n\n## 2. Google Spanner — TrueTime과 커밋 대기(OSDI 2012)\n- 스팬서버 하나가 100~1,000개 태블릿을 맡고 태블릿마다 Paxos 그룹을 둔다. 여러 그룹에 걸친 쓰기는 2PL + 2PC, 교착은 wound-wait로 피한다.\n- TrueTime: TT.now() = [earliest, latest]가 실제 시각을 반드시 포함. 논문 기준 ε는 약 1~7ms 톱니(30초 폴링), 대부분 약 4ms.\n- 커밋 규칙: s ≥ TT.now().latest, TT.after(s)가 참일 때까지 결과 비공개 → T1 커밋 뒤 시작한 T2의 타임스탬프 > s(외부 일관성). 읽기 전용 트랜잭션은 락 없이 스냅숏을 읽는다.\n\n~~~python\nimport random\nrandom.seed(3)\n\ndef trial(eps, commit_wait, gap=0.1):\n    # 오차 ∈ [−ε, +ε] → TT.now() = [로컬−ε, 로컬+ε]는 실제 시각을 포함\n    off_a, off_b = random.uniform(-eps, eps), random.uniform(-eps, eps)\n    tt_now = lambda off, t: (t + off - eps, t + off + eps)\n    t = 1000.0                       # T1이 A에서 커밋\n    s1 = tt_now(off_a, t)[1]         # 커밋 타임스탬프 = TT.now().latest\n    if commit_wait:                  # TT.after(s1) (= earliest > s1) 까지 공개를 미룸\n        while tt_now(off_a, t)[0] <= s1:\n            t += 0.01\n    t2 = t + gap                     # 결과를 본 클라이언트가 B에서 T2 시작\n    s2 = tt_now(off_b, t2)[1]\n    return s1 < s2, t - 1000.0       # 외부 일관성: s1 < s2\n\nfor eps in (1, 4, 7):\n    for cw in (False, True):\n        res = [trial(eps, cw) for _ in range(3000)]\n        bad = sum(not ok for ok, _ in res)\n        avg = sum(w for _, w in res) / len(res)\n        print(f'ε={eps}ms 커밋대기={\"O\" if cw else \"X\"}  순서 위반 {bad:4d}/3000  평균 대기 {avg:.1f}ms')\n        if cw:\n            assert bad == 0\n# → ε=1ms 커밋대기=X  순서 위반 1342/3000  평균 대기 0.0ms\n# → ε=1ms 커밋대기=O  순서 위반    0/3000  평균 대기 2.0ms\n# → ε=4ms 커밋대기=X  순서 위반 1452/3000  평균 대기 0.0ms\n# → ε=4ms 커밋대기=O  순서 위반    0/3000  평균 대기 8.0ms\n# → ε=7ms 커밋대기=X  순서 위반 1488/3000  평균 대기 0.0ms\n# → ε=7ms 커밋대기=O  순서 위반    0/3000  평균 대기 14.0ms\n~~~\n\n- 커밋 대기 ≈ 2ε, 즉 시계 인프라가 곧 쓰기 지연이다(실제로는 Paxos 통신과 겹침).\n\n## 3. CockroachDB — 레인지별 Raft와 HLC\n- 레인지(기본 512MiB, 복제 3개)마다 Raft 그룹. 리스홀더만 읽기를 서비스하고 쓰기를 제안하며 보통 Raft 리더와 같다(v25.2부터 리더 리스). 비투표 복제본은 팔로워 읽기용.\n- 트랜잭션: 쓰기 인텐트(잠정 값 겸 락) + 트랜잭션 레코드(PENDING·STAGING·COMMITTED·ABORTED). 병렬 커밋으로 커밋 합의 왕복을 2회→1회로 줄인다. 기본 SERIALIZABLE, READ COMMITTED도 지원.\n- 시계: HLC + 최대 오차 가정(--max-offset 기본 500ms), 오차가 그 80%를 넘는 노드는 스스로 종료.\n\n~~~python\nclass HLC:  # 하이브리드 논리 시계(Kulkarni 외 2014): l = 최대 물리 시각, c = 카운터\n    def __init__(self):\n        self.l, self.c = 0, 0\n    def now(self, pt):                       # 로컬 이벤트·송신\n        l0 = self.l\n        self.l = max(l0, pt)\n        self.c = self.c + 1 if self.l == l0 else 0\n        return (self.l, self.c)\n    def recv(self, pt, m):                   # 수신: 상대 타임스탬프 m = (lm, cm)\n        l0, (lm, cm) = self.l, m\n        self.l = max(l0, lm, pt)\n        if self.l == l0 == lm:   self.c = max(self.c, cm) + 1\n        elif self.l == l0:       self.c += 1\n        elif self.l == lm:       self.c = cm + 1\n        else:                    self.c = 0\n        return (self.l, self.c)\n\na, b = HLC(), HLC()\ne1 = a.now(pt=100)                           # A(시계 정상)에서 쓰기\ne2 = b.recv(pt=97, m=e1)                     # B(3ms 느림)가 메시지 받고 쓰기\nprint('물리 시각만:', 100, '→', 97, '| HLC:', e1, '→', e2)\nassert e1 < e2                               # 인과 순서 보존\n\ndef read(versions, rt, max_off):             # 불확실 구간 (rt, rt+max_off] 안의 값 → 재시작\n    for ts in sorted(versions, reverse=True):\n        if rt < ts <= rt + max_off:\n            return f'ts={ts}: 불확실 구간 ({rt}, {rt + max_off}] 안 → 읽기 시각을 {ts}(으)로 올려 재시작'\n        if ts <= rt:\n            return f'ts={ts} 값을 읽음'\nprint(read([90, 100], rt=98, max_off=5))     # 100은 이미 커밋된 과거 값일 수 있음\nprint(read([90, 104], rt=98, max_off=5))     # 104는 확실히 미래 값 → 무시\n# → 물리 시각만: 100 → 97 | HLC: (100, 0) → (100, 1)\n# → ts=100: 불확실 구간 (98, 103] 안 → 읽기 시각을 100(으)로 올려 재시작\n# → ts=90 값을 읽음\n~~~\n\n## 4. TiDB — 중앙 TSO와 Percolator, YugabyteDB\n- TiDB 서버(무상태, MySQL 프로토콜) / PD(배치·TSO) / TiKV(리전별 Raft, v8.4.0부터 리전 기본 256MiB) / TiFlash(Raft learner 컬럼 복제본 → HTAP). v3.0.8부터 기본 비관적 트랜잭션.\n- Percolator 2PC: 주 키의 커밋 기록이 원자적 커밋 지점, 남은 보조 키 락은 읽는 쪽이 주 키를 보고 롤포워드·롤백.\n\n~~~python\nimport itertools\ntso = itertools.count(10)                    # PD의 TSO: 단조 증가 타임스탬프\ndata, lock, write = {}, {}, {}               # Percolator의 data·lock·write 열\n\ndef last_commit(k, before=10**9):\n    return max((ct for (kk, ct) in write if kk == k and ct < before), default=None)\n\ndef prewrite(start, muts, primary):\n    if any((last_commit(k) or 0) > start or k in lock for k in muts):\n        return False                         # 쓰기 충돌·남은 락\n    for k, v in muts.items():\n        lock[k] = (start, primary)           # 보조 키 락은 주 키를 가리킴\n        data[(k, start)] = v\n    return True\n\ndef get(k, ts):\n    if k in lock and lock[k][0] < ts:        # 남은 락 → 주 키 상태로 판정\n        st, prim = lock.pop(k)\n        cts = next((ct for (kk, ct), s in write.items() if kk == prim and s == st), None)\n        if cts:\n            write[(k, cts)] = st; print(f'  {k}: 주 키 {prim} 커밋됨 → 롤포워드')\n        else:\n            del data[(k, st)]; print(f'  {k}: 주 키 미커밋 → 롤백')\n            if lock.pop(prim, None): del data[(prim, st)]\n    ct = last_commit(k, ts + 1)\n    return data[(k, write[(k, ct)])] if ct else None\n\ns1 = next(tso)                               # T1: alice→bob 이체, 주 키 alice\nassert prewrite(s1, {'alice': 70, 'bob': 130}, 'alice')\nc1 = next(tso); write[('alice', c1)] = s1; del lock['alice']   # 주 키 커밋 = 커밋 지점\nprint('T1', s1, c1, '남은 락', list(lock), '| T2 bob 프리라이트:', prewrite(next(tso), {'bob': 0}, 'bob'))\nprint('T3 읽기 bob:', get('bob', next(tso)))\nassert prewrite(next(tso), {'alice': 0, 'bob': 200}, 'alice')  # T4: 주 키 커밋 전 장애\nprint('T5 읽기 bob:', get('bob', next(tso)))\n# → T1 10 11 남은 락 ['bob'] | T2 bob 프리라이트: False\n# →   bob: 주 키 alice 커밋됨 → 롤포워드\n# → T3 읽기 bob: 130\n# →   bob: 주 키 미커밋 → 롤백\n# → T5 읽기 bob: 130\nassert not lock\n~~~\n\n- YugabyteDB: YSQL은 PostgreSQL 언어 계층 재사용(v2025.1부터 PG15 기반), 저장은 RocksDB 기반 DocDB 태블릿별 Raft, HLC, 격리 수준 Snapshot·Serializable·Read Committed.\n\n## 5. 구조 비교와 비용\n| 항목 | Spanner | CockroachDB | TiDB | YugabyteDB |\n|---|---|---|---|---|\n| 분할 단위 | 태블릿 | 레인지(512MiB) | 리전(256MiB) | 태블릿 |\n| 복제 | Paxos | Raft | Raft(TiKV) | Raft |\n| 타임스탬프 | TrueTime | HLC + 최대 오차 | PD 중앙 TSO | HLC |\n| SQL 호환 | GoogleSQL·PostgreSQL 방언 | PostgreSQL 와이어 | MySQL | PostgreSQL(YSQL)·YCQL |\n| 트랜잭션 | 2PL+2PC, 커밋 대기 | 인텐트, 병렬 커밋 | Percolator 2PC(+TiFlash HTAP) | 잠정 레코드 + 상태 태블릿 |\n\n- 지연 하한: 쓰기 = 리더 왕복 + 과반 복제 왕복(+ 다중 분할이면 2PC). 리더는 쓰기 지역 가까이, 과반은 가까운 리전에.\n- 한계: 단일 노드보다 큰 지연, 40001 재시도, 단조 키 핫스팟, 운영 비용.\n\n## 6. 2024년 이후 동향\n- CockroachDB: 24.3부터 Core 폐지·Enterprise 단일 라이선스(2024-11-18), 연매출 1,000만 달러 미만 무료(텔레메트리 필수).\n- Amazon Aurora DSQL: 2024-12 프리뷰, 2025-05-27 GA. 서버리스·PostgreSQL 호환, 락 대신 OCC(커밋 시 충돌 검사, 40001 재시도).\n- PostgreSQL 호환(YugabyteDB, CockroachDB, Spanner, DSQL)이 사실상 표준 인터페이스로 수렴.\n\n> 기술사 포인트: \"분할 + 합의 복제 + 분산 트랜잭션 + 전역 타임스탬프\" 골격을 먼저 그리고, 타임스탬프 방식(TrueTime 커밋 대기 2ε / HLC 불확실 구간 재시작 / 중앙 TSO)을 표로 대비한 뒤 지연 하한(RTT·과반)과 도입 기준으로 맺는다.",
 "sum": "NewSQL(분산 SQL)은 키 범위 자동 분할, 분할별 Raft·Paxos 복제, MVCC 분산 트랜잭션으로 SQL·ACID와 수평 확장을 함께 제공한다. 전역 순서는 Spanner의 TrueTime 커밋 대기, CockroachDB·YugabyteDB의 HLC와 불확실 구간 재시작, TiDB의 중앙 TSO·Percolator로 정하며, 과반 복제와 2PC 때문에 단일 노드보다 지연이 크므로 규모·가용성 요구가 클 때 선택한다.",
 "essay": {
  "q": "NewSQL(분산 SQL) 데이터베이스에 대하여 가. 등장 배경과 공통 아키텍처 나. Spanner의 TrueTime·커밋 대기와 CockroachDB의 HLC 비교 다. 주요 제품(CockroachDB·TiDB·YugabyteDB) 비교와 도입 시 고려 사항을 설명하시오.",
  "intro": "NewSQL은 RDBMS의 SQL·ACID와 NoSQL의 수평 확장성을 결합해 애플리케이션 샤딩의 복잡도를 DB 내부로 흡수한 분산 SQL 데이터베이스다.",
  "body": [
   "배경: 단일 노드 한계, NoSQL의 ACID 포기, 애플리케이션 샤딩 부담 / 구조: 자동 분할·합의 복제·MVCC·분산 트랜잭션·무상태 SQL",
   "Spanner: TrueTime 구간, s ≥ TT.now().latest, TT.after(s)까지 커밋 대기(약 2ε), 외부 일관성",
   "CockroachDB: HLC, 최대 시계 오차(기본 500ms), 불확실 구간 재시작, 레인지별 Raft·리스홀더, 병렬 커밋",
   "TiDB: PD TSO·Percolator 2PC·TiFlash HTAP, YugabyteDB: YSQL(PostgreSQL 재사용)·DocDB, 지연·재시도·핫스팟·라이선스 고려"
  ],
  "concl": "분산 SQL은 리전 장애에도 RPO 0과 수평 확장이 필요한 업무에 적합하나, 지연 하한과 재시도 비용을 감수해야 하므로 데이터 배치(리더·과반 위치)와 키 설계를 함께 설계해야 한다.",
  "kw": [
   "NewSQL",
   "TrueTime",
   "커밋 대기",
   "외부 일관성",
   "HLC",
   "불확실 구간",
   "Raft",
   "Percolator",
   "TSO"
  ]
 },
 "rel": [
  "ad-distributed-tx",
  "ad-sharding",
  "ad-htap-trends"
 ]
}
);
