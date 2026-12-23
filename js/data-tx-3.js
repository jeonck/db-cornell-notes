/* 데이터베이스 코넬 노트 데이터 (tx3) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "tx-recovery",
 "s": "tx",
 "area": "회복",
 "title": "장애 유형과 로그 기반 회복",
 "kw": [
  "트랜잭션·시스템·매체 장애",
  "WAL 규칙",
  "UNDO/REDO",
  "지연 갱신·즉시 갱신",
  "STEAL/NO-FORCE",
  "퍼지 체크포인트",
  "그림자 페이징",
  "synchronous_commit"
 ],
 "cues": [
  [
   "장애 유형 세 가지와 각각의 회복 수단은?",
   "① 트랜잭션 장애(논리 오류, 교착 상태 희생자, 사용자 ROLLBACK): 해당 트랜잭션만 로그를 역방향으로 읽어 UNDO. ② 시스템 장애(전원·OS·DBMS 다운, 주기억 장치 소실·디스크 보존): 재시작 회복으로 커밋된 트랜잭션은 REDO, 미완료 트랜잭션은 UNDO, 체크포인트로 검사 범위를 줄인다. ③ 매체 장애(디스크 손상): 백업을 복원한 뒤 보관(아카이브) 로그를 순방향 재적용(roll-forward)."
  ],
  [
   "로그 우선 기록(WAL) 규칙 두 가지와 각각이 보장하는 성질은?",
   "① 데이터 페이지를 디스크에 쓰기 전에 그 페이지 변경을 기술한 로그(UNDO 정보 포함)가 먼저 안정 저장소에 기록되어야 한다 → 원자성, STEAL 허용 조건. ② 커밋 완료를 알리기 전에 그 트랜잭션의 모든 로그와 커밋 레코드가 안정 저장소에 기록되어야 한다 → 지속성, NO-FORCE 허용 조건. 로그는 순차 쓰기이고 그룹 커밋으로 fsync를 묶을 수 있어 페이지 무작위 쓰기보다 훨씬 싸다."
  ],
  [
   "버퍼 정책 STEAL/NO-STEAL·FORCE/NO-FORCE 네 조합별로 UNDO·REDO 필요 여부는?",
   "STEAL(미커밋 페이지를 디스크로 내보낼 수 있음)이면 UNDO가, NO-FORCE(커밋 시 페이지를 강제 기록하지 않음)이면 REDO가 필요하다. NO-STEAL/FORCE는 둘 다 불필요하지만 버퍼가 미커밋 페이지로 꽉 차고 커밋마다 무작위 쓰기가 생겨 비현실적이다. STEAL/FORCE는 UNDO만, NO-STEAL/NO-FORCE는 REDO만(지연 갱신), STEAL/NO-FORCE는 둘 다 필요하지만 버퍼 자유도와 커밋 지연이 가장 좋아 대부분의 상용 DBMS가 택한다."
  ],
  [
   "지연 갱신과 즉시 갱신 회복 기법의 차이는?",
   "지연 갱신(deferred update)은 커밋 전까지 DB에 반영하지 않고 로그에만 쓰다가 커밋 후 반영하므로 NO-UNDO/REDO이고 로그에 새 값만 있으면 된다. 장애 시 미완료 트랜잭션의 로그는 무시한다. 즉시 갱신(immediate update)은 커밋 전에도 DB에 반영될 수 있어 UNDO/REDO가 모두 필요하며 로그에 이전 값과 새 값을 함께 기록한다. 지연 갱신은 큰 트랜잭션에서 버퍼(작업 공간) 압박이 크다."
  ],
  [
   "체크포인트 이후 시스템 장애가 났을 때 트랜잭션별 처리를 판정하는 방법은?",
   "체크포인트 레코드의 활성 트랜잭션 목록으로 UNDO 목록을 초기화하고, 체크포인트 이후 로그를 순방향으로 읽으며 <start>는 UNDO 목록에 추가, <commit>은 UNDO에서 REDO 목록으로 옮긴다. 결과: 체크포인트 전에 커밋한 트랜잭션은 무시, 이후 커밋한 트랜잭션은 REDO, 끝까지 커밋하지 못한 트랜잭션은 체크포인트 전에 시작했더라도 UNDO. 엄격한 스케줄에서는 UNDO(역방향)와 REDO(순방향)의 순서를 바꿔도 결과가 같다."
  ],
  [
   "일관(동기) 체크포인트와 퍼지 체크포인트의 차이, PostgreSQL에서의 모습은?",
   "일관 체크포인트는 새 갱신을 멈추고 모든 더티 페이지를 플러시한 뒤 기록하므로 회복 시작점이 명확하지만 처리 정지가 생긴다. 퍼지 체크포인트는 처리를 계속하면서 체크포인트 시작·끝 레코드에 활성 트랜잭션과 더티 페이지 목록을 남기고 플러시는 뒤에서 진행하며, 회복은 체크포인트 시작 시점(또는 최소 recLSN)부터 한다. PostgreSQL의 checkpointer는 checkpoint_completion_target 비율로 쓰기를 분산하고 pg_control에 REDO 시작점(redo_lsn)을 남긴다. checkpoint_timeout·max_wal_size가 회복 시간과 쓰기 부하를 맞바꾸는 손잡이다."
  ],
  [
   "그림자 페이징의 원리와 한계는?",
   "현재 페이지 테이블과 그림자 페이지 테이블 두 개를 두고, 트랜잭션은 변경할 페이지를 새 위치에 복사해 현재 테이블만 고친다. 커밋은 디스크의 루트 포인터를 새 테이블로 원자적으로 바꾸는 것이고, 장애 시에는 그림자 테이블이 그대로 남아 있어 UNDO·REDO가 필요 없다(NO-UNDO/NO-REDO). 한계: 데이터 단편화(클러스터링 붕괴), 커밋마다 페이지 테이블 기록 오버헤드, 가비지 수집, 동시 트랜잭션 지원이 어려워 결국 로그가 필요하다. 쓰기 시 복사(CoW) 파일 시스템·LMDB 같은 저장소가 같은 아이디어를 쓴다."
  ]
 ],
 "notes": "## 1. 장애 유형과 회복 수단\n| 유형 | 원인 | 잃는 것 | 회복 수단 |\n|---|---|---|---|\n| 트랜잭션 장애 | 무결성 위반, 교착 희생자, ROLLBACK | 그 트랜잭션의 작업 | 해당 트랜잭션 UNDO |\n| 시스템 장애 | 전원·커널 패닉·DBMS 크래시 | 주기억 장치(버퍼 풀) | 재시작 회복: 승자 REDO, 패자 UNDO |\n| 매체 장애 | 디스크·스토리지 손상, 파일 삭제 | 비휘발성 저장소 | 백업 복원 + 보관 로그 roll-forward |\n- 회복의 전제는 **안정 저장소**(stable storage: 이중화·원격 복제된 로그)다. 로그를 잃으면 어떤 알고리즘도 무력하다.\n\n## 2. 로그 레코드와 WAL 규칙\n- 레코드: <Ti start>, <Ti, X, 이전 값, 새 값>, <Ti commit>, <Ti abort>, <checkpoint L>. 이전 값은 UNDO용, 새 값은 REDO용이다.\n- WAL 규칙 ① 페이지보다 그 페이지의 로그가 먼저(원자성) ② 커밋 응답보다 커밋 레코드까지의 로그 flush가 먼저(지속성).\n- 그래서 로그 flush 위치가 커밋 지연을 결정한다. PostgreSQL synchronous_commit=off는 ②를 늦추는 대신(최대 wal_writer_delay의 약 3배 구간 유실 가능) 지연을 줄인다. DB 일관성은 깨지지 않고 최근 커밋만 사라질 수 있다.\n\n## 3. 버퍼 정책과 UNDO·REDO\n| 조합 | UNDO | REDO | 특징 |\n|---|---|---|---|\n| NO-STEAL / FORCE | 불필요 | 불필요 | 버퍼 고정·커밋 시 무작위 쓰기, 비현실적 |\n| STEAL / FORCE | 필요 | 불필요 | 커밋 지연 큼 |\n| NO-STEAL / NO-FORCE | 불필요 | 필요 | 지연 갱신, 큰 트랜잭션에 버퍼 부족 |\n| STEAL / NO-FORCE | 필요 | 필요 | 즉시 갱신, 성능 최상, 상용 DBMS 표준 |\n\n~~~python\nfrom itertools import product\n\ndef crash_disk(steal, force):\n    # T1: X 1→2 커밋, T2: Y 1→9 미커밋, 그 직후 장애 (최악의 경우를 가정)\n    disk = {'X': 1, 'Y': 1}\n    if force:              # FORCE: 커밋 시점에 T1이 고친 페이지를 디스크에 강제 기록\n        disk['X'] = 2\n    if steal:              # STEAL: 버퍼 교체로 미커밋 T2의 페이지가 디스크로 나감\n        disk['Y'] = 9\n    return disk            # NO-FORCE면 X=2가 버퍼에만 있다가 소실될 수 있음\n\ncorrect = {'X': 2, 'Y': 1}  # 원자성(T2 없음) + 지속성(T1 있음)\nfor steal, force in product([False, True], repeat=2):\n    d = crash_disk(steal, force)\n    undo, redo = d['Y'] != correct['Y'], d['X'] != correct['X']\n    assert undo == steal and redo == (not force)\n    name = ('STEAL' if steal else 'NO-STEAL') + '/' + ('FORCE' if force else 'NO-FORCE')\n    print(f'{name:17} 디스크={d} UNDO={\"O\" if undo else \"-\"} REDO={\"O\" if redo else \"-\"}')\n# → NO-STEAL/NO-FORCE 디스크={'X': 1, 'Y': 1} UNDO=- REDO=O\n# → NO-STEAL/FORCE    디스크={'X': 2, 'Y': 1} UNDO=- REDO=-\n# → STEAL/NO-FORCE    디스크={'X': 1, 'Y': 9} UNDO=O REDO=O\n# → STEAL/FORCE       디스크={'X': 2, 'Y': 9} UNDO=O REDO=-\n~~~\n\n## 4. 체크포인트와 REDO·UNDO 목록 판정\n- 체크포인트 전 커밋 → 무시, 이후 커밋 → REDO, 미완료 → UNDO. 아래는 즉시 갱신 로그로 판정하고 두 순서(UNDO→REDO, REDO→UNDO)와 지연 갱신의 결과가 같음을 검증한다.\n\n~~~python\nLOG = [('start', 'T1'), ('write', 'T1', 'A', 100, 150), ('start', 'T2'),\n       ('write', 'T2', 'B', 200, 250), ('commit', 'T1'),\n       ('checkpoint', ['T2']),                      # 일관 체크포인트: 더티 페이지 모두 기록됨\n       ('start', 'T3'), ('write', 'T3', 'C', 300, 350), ('write', 'T2', 'B', 250, 280),\n       ('commit', 'T2'), ('start', 'T4'), ('write', 'T4', 'A', 150, 120),\n       ('write', 'T3', 'D', 400, 444)]               # ← 여기서 시스템 장애\nDISK = {'A': 120, 'B': 250, 'C': 350, 'D': 400}     # STEAL/NO-FORCE: 일부만 디스크에 반영됨\n\nck = max(i for i, r in enumerate(LOG) if r[0] == 'checkpoint')\nundo, redo = set(LOG[ck][1]), set()                 # 체크포인트의 활성 목록으로 초기화\nfor r in LOG[ck + 1:]:\n    if r[0] == 'start':\n        undo.add(r[1])\n    elif r[0] == 'commit':\n        undo.discard(r[1]); redo.add(r[1])\nprint('UNDO =', sorted(undo), ' REDO =', sorted(redo))   # → UNDO = ['T3', 'T4']  REDO = ['T2']\n\ndef recover(disk, undo_first):\n    db = dict(disk)\n    def do_undo():                                  # 역방향: 이전 값 복원\n        for r in reversed(LOG):\n            if r[0] == 'write' and r[1] in undo:\n                db[r[2]] = r[3]\n    def do_redo():                                  # 체크포인트 이후 순방향: 새 값 재적용\n        for r in LOG[ck + 1:]:\n            if r[0] == 'write' and r[1] in redo:\n                db[r[2]] = r[4]\n    (do_undo(), do_redo()) if undo_first else (do_redo(), do_undo())\n    return db\n\na, b = recover(DISK, True), recover(DISK, False)\nprint('회복 후 =', a)        # → 회복 후 = {'A': 150, 'B': 280, 'C': 300, 'D': 400}\nassert a == b == {'A': 150, 'B': 280, 'C': 300, 'D': 400}\n# 지연 갱신(NO-UNDO/REDO): 미커밋 T3·T4는 디스크에 없으므로 REDO만\ndeferred = {'A': 150, 'B': 250, 'C': 300, 'D': 400}\nfor r in LOG[ck + 1:]:\n    if r[0] == 'write' and r[1] in redo:\n        deferred[r[2]] = r[4]\nassert deferred == a\n~~~\n\n## 5. 그림자 페이징과 비교\n| 항목 | 로그 기반(즉시 갱신) | 그림자 페이징 |\n|---|---|---|\n| 회복 | UNDO/REDO | 불필요(루트 포인터 원자 교체) |\n| 오버헤드 | 로그 쓰기 | 페이지 복사·단편화·GC |\n| 동시성 | 레코드 잠금과 결합 쉬움 | 다중 트랜잭션 어려움 |\n\n## 6. PostgreSQL WAL 관찰\n- pg_walinspect(contrib)로 트랜잭션별 WAL 레코드를 본다. 롤백한 T2에는 보상 레코드 없이 ABORT만 남는다. MVCC라 이전 버전이 힙에 그대로 있어 **물리적 UNDO가 필요 없기** 때문이다(회복은 사실상 REDO 전용).\n\n~~~sql\nCREATE EXTENSION pg_walinspect;\nCREATE TABLE acct (id int PRIMARY KEY, bal int);\nSELECT pg_current_wal_lsn() AS lsn0 \\gset\nBEGIN;\nINSERT INTO acct VALUES (1, 100), (2, 200);\nUPDATE acct SET bal = bal - 30 WHERE id = 1;\nSELECT pg_current_xact_id()::text::xid AS x1 \\gset\nCOMMIT;\nBEGIN;\nUPDATE acct SET bal = 0 WHERE id = 2;\nSELECT pg_current_xact_id()::text::xid AS x2 \\gset\nROLLBACK;                          -- ABORT 레코드는 flush를 기다리지 않음\nINSERT INTO acct VALUES (3, 0);    -- 이 커밋이 앞선 WAL까지 flush\nSELECT CASE xid WHEN :'x1' THEN 'T1' ELSE 'T2' END AS tx, resource_manager AS rmgr, record_type\nFROM pg_get_wal_records_info(:'lsn0', pg_current_wal_flush_lsn())\nWHERE xid IN (:'x1', :'x2') ORDER BY start_lsn;\n-- → T1 Heap INSERT+INIT / T1 Btree NEWROOT / T1 Btree INSERT_LEAF / T1 Heap INSERT\n-- → T1 Btree INSERT_LEAF / T1 Heap HOT_UPDATE / T1 Transaction COMMIT\n-- → T2 Heap HOT_UPDATE / T2 Transaction ABORT   (9행)\nSELECT redo_lsn <= checkpoint_lsn AS redo_first, checkpoint_lsn <= pg_current_wal_lsn() AS past\nFROM pg_control_checkpoint();      -- → t | t  (REDO 시작점 ≤ 체크포인트 레코드 ≤ 현재)\nSET synchronous_commit = off;      -- 이 세션의 커밋만 비동기 flush\nSHOW synchronous_commit;           -- → off\n~~~\n\n## 7. 실무 연결·한계\n- 크래시 회복 시간 ≈ 마지막 REDO 시작점 이후 WAL 양. checkpoint_timeout·max_wal_size를 키우면 쓰기(전체 페이지 기록 FPI 포함)는 줄고 회복은 길어진다.\n- full_page_writes는 체크포인트 후 첫 변경 때 페이지 전체를 WAL에 남겨 **부분 쓰기(torn page)** 를 막는다. 쿠버네티스에서는 WAL 볼륨의 fsync 지연이 곧 커밋 지연이다.\n- 견해: 회복 기법 선택은 \"버퍼 자유도(STEAL)와 커밋 지연(NO-FORCE)을 얻는 대가로 로그를 얼마나 정교하게 쓰는가\"의 문제이며, 현대 DBMS는 STEAL/NO-FORCE + WAL + 퍼지 체크포인트로 수렴했다.\n\n> 기술사 포인트: 장애 유형 표 → WAL 2규칙 → STEAL/FORCE 조합표 → 체크포인트 판정 예제(UNDO·REDO 목록) 순으로 쓰고, PostgreSQL의 REDO 전용 회복(MVCC)과 대비하면 차별화된다.",
 "sum": "회복은 장애 유형에 따라 트랜잭션 UNDO, 재시작 시 승자 REDO·패자 UNDO, 매체 장애 시 백업+로그 roll-forward로 나뉜다. WAL 두 규칙이 STEAL(UNDO 필요)과 NO-FORCE(REDO 필요)를 안전하게 만들고, 체크포인트가 검사 범위를 줄인다. 체크포인트 이전 커밋은 무시, 이후 커밋은 REDO, 미완료는 UNDO로 판정한다.",
 "essay": {
  "q": "데이터베이스 회복 기법에 대하여 가. 장애 유형과 WAL 규칙 나. 버퍼 관리 정책(STEAL/NO-STEAL, FORCE/NO-FORCE) 조합별 UNDO·REDO 필요성 다. 체크포인트 이후 장애 시 트랜잭션별 회복 처리 판정과 PostgreSQL 적용을 설명하시오.",
  "intro": "DBMS는 휘발성 버퍼와 비휘발성 디스크 사이의 시간차 때문에 원자성·지속성이 깨질 수 있어 로그 기반 회복이 필요하다.",
  "body": [
   "장애 유형(트랜잭션·시스템·매체)별 손실 범위와 회복 수단, 안정 저장소",
   "WAL 2규칙(페이지 전 로그, 커밋 전 로그 flush)과 그룹 커밋",
   "STEAL/FORCE 4조합표, 지연 갱신(NO-UNDO/REDO)·즉시 갱신(UNDO/REDO)·그림자 페이징 비교",
   "일관·퍼지 체크포인트와 UNDO/REDO 목록 판정 예제, PostgreSQL WAL·checkpoint·synchronous_commit"
  ],
  "concl": "STEAL/NO-FORCE와 WAL·퍼지 체크포인트 조합이 성능과 회복 가능성의 최적점이며, RTO 목표에 맞춰 체크포인트 주기를 설계해야 한다.",
  "kw": [
   "WAL",
   "UNDO",
   "REDO",
   "STEAL",
   "NO-FORCE",
   "체크포인트",
   "지연 갱신",
   "즉시 갱신",
   "그림자 페이징"
  ]
 },
 "rel": [
  "tx-aries",
  "tx-transaction",
  "tx-storage"
 ]
},
{
 "id": "tx-aries",
 "s": "tx",
 "area": "회복",
 "title": "ARIES 회복 알고리즘",
 "kw": [
  "WAL",
  "이력 반복",
  "LSN·pageLSN·prevLSN",
  "트랜잭션 테이블",
  "더티 페이지 테이블(recLSN)",
  "분석·REDO·UNDO",
  "보상 로그 레코드(CLR)",
  "undoNextLSN"
 ],
 "cues": [
  [
   "ARIES의 3대 원칙은?",
   "① WAL: 페이지보다 로그가 먼저 안정 저장소에 기록된다. ② REDO 시 이력 반복(repeating history): 재시작 시 장애 직전 상태를 승자·패자 구분 없이 그대로 재현한 뒤 패자만 되돌린다. ③ UNDO 중 변경 로깅: 되돌린 작업마다 보상 로그 레코드(CLR)를 남겨 회복 도중 다시 장애가 나도 같은 작업을 반복하지 않는다. 이 세 가지로 STEAL/NO-FORCE, 레코드 단위 잠금, 부분 롤백을 지원한다."
  ],
  [
   "LSN, pageLSN, prevLSN, undoNextLSN, recLSN, flushedLSN은 각각 무엇이고 어디에 쓰이나?",
   "LSN은 로그 레코드의 단조 증가 주소. pageLSN은 페이지에 마지막으로 반영된 로그의 LSN으로 REDO 여부 판정(pageLSN ≥ LSN이면 건너뜀)에 쓴다. prevLSN은 같은 트랜잭션의 이전 레코드를 가리켜 UNDO 체인을 만든다. undoNextLSN은 CLR에 있으며 다음에 되돌릴 레코드를 가리킨다. recLSN은 더티 페이지 테이블에서 그 페이지를 처음 더럽힌 LSN으로 REDO 시작점을 정한다. flushedLSN은 디스크까지 기록된 로그 위치로, 페이지를 쓰기 전 pageLSN ≤ flushedLSN을 확인해 WAL을 강제한다."
  ],
  [
   "분석 단계는 어디서 시작해 무엇을 만드는가?",
   "마지막 체크포인트 시작 레코드부터 로그 끝까지 순방향으로 읽는다. end_checkpoint에 저장된 트랜잭션 테이블(TT: 트랜잭션별 lastLSN·상태)과 더티 페이지 테이블(DPT: 페이지별 recLSN)을 출발점으로, 갱신 레코드마다 TT의 lastLSN을 고치고 DPT에 없는 페이지는 그 LSN을 recLSN으로 추가하며, END 레코드를 만나면 TT에서 뺀다. 결과는 패자 트랜잭션 집합, DPT, 그리고 REDO 시작점 RedoLSN = min(recLSN)이다."
  ],
  [
   "REDO 단계에서 로그 레코드를 건너뛰는 세 가지 조건은?",
   "RedoLSN부터 순방향으로 갱신 레코드와 CLR을 읽으며 ① 대상 페이지가 DPT에 없거나 ② 레코드 LSN < 그 페이지의 recLSN이면 이미 디스크에 반영된 것이므로 페이지를 읽지도 않고 건너뛴다. ③ 페이지를 읽어 pageLSN ≥ LSN이어도 건너뛴다. 그 외에는 변경을 다시 적용하고 pageLSN을 LSN으로 설정한다. REDO는 로그를 새로 쓰지 않으며, pageLSN 비교 덕분에 몇 번 반복해도 결과가 같다(멱등)."
  ],
  [
   "UNDO 단계는 어떻게 진행되는가?",
   "패자들의 lastLSN을 ToUndo 집합에 넣고 가장 큰 LSN부터 하나씩 처리하는 한 번의 역방향 패스다. 갱신 레코드면 이전 값으로 되돌리고 CLR(undoNextLSN = 그 레코드의 prevLSN)을 기록한 뒤 prevLSN을 ToUndo에 넣는다. CLR이면 되돌리지 않고 undoNextLSN만 넣는다. 다음 값이 없으면(체인 끝) 그 트랜잭션의 END를 기록한다. 여러 패자를 LSN 내림차순으로 섞어 처리해 로그를 한 번만 역주행한다."
  ],
  [
   "CLR 덕분에 회복 중 다시 장애가 나도 안전한(멱등) 이유는?",
   "① CLR은 REDO 전용이라 REDO 단계에서 pageLSN 비교로 한 번만 반영되고 결코 UNDO되지 않는다. ② CLR의 undoNextLSN이 이미 보상한 레코드를 건너뛰게 하므로 재시작 시 UNDO는 남은 부분부터 이어서 한다. ③ 따라서 갱신 하나당 CLR은 최대 하나이고 반복 장애에도 UNDO 작업량과 로그 양이 유한하다. 보상에 대한 보상이 생기지 않는 것이 핵심이다."
  ],
  [
   "ARIES가 이력 반복을 택한 이유와 실제 DBMS 적용은?",
   "패자의 변경까지 재현해야 페이지가 장애 직전과 똑같아져 논리적 UNDO(인덱스 분할로 레코드가 다른 페이지로 옮겨도 키로 찾아 되돌림), 레코드 수준 잠금, 부분 롤백(세이브포인트)이 가능하다. 1992년 ACM TODS 논문(Mohan 외)이 OS/2 EE Database Manager, DB2 등 IBM 제품에 적용되었다고 밝힌다. SQL Server도 ADR이 없을 때 ARIES의 분석·REDO·UNDO를 따르고, 2019부터 ADR(지속 버전 저장소·논리적 되돌리기)로 UNDO를 사실상 즉시화했다. PostgreSQL은 MVCC로 물리적 UNDO가 없는 REDO 전용 회복이다."
  ]
 ],
 "notes": "## 1. 개요와 3원칙\n- ARIES(Algorithms for Recovery and Isolation Exploiting Semantics, Mohan 외, ACM TODS 1992)는 STEAL/NO-FORCE 버퍼에서 레코드 단위 잠금·부분 롤백을 지원하는 WAL 기반 회복 알고리즘의 표준이다.\n- 3원칙: ① WAL ② REDO 시 이력 반복 ③ UNDO 중 변경 로깅(CLR).\n\n## 2. 자료구조\n| 이름 | 위치 | 역할 |\n|---|---|---|\n| LSN | 로그 레코드 | 단조 증가 주소 |\n| prevLSN | 로그 레코드 | 같은 트랜잭션의 이전 레코드 → UNDO 체인 |\n| pageLSN | 데이터 페이지 헤더 | 마지막 반영 LSN → REDO 판정 |\n| undoNextLSN | CLR | 다음에 되돌릴 레코드 |\n| lastLSN·상태 | 트랜잭션 테이블(TT) | 패자 판정, UNDO 시작점 |\n| recLSN | 더티 페이지 테이블(DPT) | 처음 더럽힌 LSN → REDO 시작점 |\n| flushedLSN | 메모리 | pageLSN ≤ flushedLSN일 때만 페이지 기록(WAL) |\n- 퍼지 체크포인트: begin_checkpoint → (처리 계속) → end_checkpoint에 TT·DPT 저장. 페이지 플러시를 강제하지 않으므로 체크포인트 비용이 작고, DPT의 recLSN이 REDO 시작점을 알려 준다.\n\n## 3. 세 단계\n| 단계 | 방향·범위 | 하는 일 | 결과 |\n|---|---|---|---|\n| 분석 | 체크포인트 시작 → 끝, 순방향 | TT·DPT 재구성 | 패자 집합, RedoLSN = min(recLSN) |\n| REDO | RedoLSN → 끝, 순방향 | 승자·패자·CLR 모두 재적용(로그 안 씀) | 장애 직전 상태 |\n| UNDO | 끝 → 패자 최소 LSN, 역방향 | 패자 갱신 보상 + CLR·END 기록 | 원자성 회복 |\n\n## 4. 단계별 추적과 회복 중 재장애\n- 시나리오: T1 커밋·종료, T2·T3 미완료. P2는 체크포인트 전에 플러시(DPT에 없음), P3은 20 이후 플러시 후 90에서 다시 더러워짐(recLSN=90), P1은 STEAL로 60이 디스크에 있음.\n- 뒤쪽 루프는 UNDO 중 k번째 로그를 쓴 직후 다시 장애를 내고(버퍼 페이지 일부만 디스크에 반영) 재회복해, 모든 k에서 결과가 같고 갱신마다 CLR이 정확히 하나임을 검증한다.\n\n~~~python\nimport random\nrandom.seed(7)\ndef R(lsn, typ, tx=None, **kw): return dict(lsn=lsn, type=typ, tx=tx, **kw)\nU = lambda l, x, prev, pg, b, a: R(l, 'update', x, prev=prev, page=pg, before=b, after=a)\nLOG0 = [U(10, 'T1', None, 'P5', 0, 5), U(15, 'T1', 10, 'P2', 0, 2), U(20, 'T2', None, 'P3', 0, 3),\n        R(30, 'begin_ckpt'), R(40, 'end_ckpt', tt={'T1': 15, 'T2': 20}, dpt={'P5': 10}),\n        R(50, 'commit', 'T1'), U(60, 'T3', None, 'P1', 0, 1), U(70, 'T2', 20, 'P5', 5, 7),\n        R(80, 'end', 'T1'), U(90, 'T2', 70, 'P3', 3, 9)]                 # ← 장애\nDISK0 = {'P1': (60, 1), 'P2': (15, 2), 'P3': (20, 3), 'P5': (0, 0)}    # 페이지 → (pageLSN, 값)\n\ndef recover(log, disk, crash_after=None, say=print):\n    n0, log, pg = len(log), list(log), dict(disk)\n    tt, dpt = {}, {}                   # ① 분석: 마지막 begin_ckpt부터 순방향\n    for r in log[max(i for i, r in enumerate(log) if r['type'] == 'begin_ckpt'):]:\n        if r['type'] == 'end_ckpt':\n            for x, l in r['tt'].items(): tt.setdefault(x, [l, 'U'])\n            for p, l in r['dpt'].items(): dpt.setdefault(p, l)\n        elif r['type'] == 'end': tt.pop(r['tx'], None)\n        elif r['tx']:\n            tt[r['tx']] = [r['lsn'], 'C' if r['type'] == 'commit' else 'U']\n            if 'page' in r: dpt.setdefault(r['page'], r['lsn'])\n    say(f'분석: TT={tt} DPT={dpt}')\n    for r in log:                      # ② REDO: min(recLSN)부터, 패자·CLR도 재적용(이력 반복)\n        if 'page' not in r or r['lsn'] < min(dpt.values()): continue\n        p, l = r['page'], r['lsn']\n        if p not in dpt: why = 'DPT에 없음 → 건너뜀'\n        elif l < dpt[p]: why = f'LSN<recLSN({dpt[p]}) → 건너뜀'\n        elif pg[p][0] >= l: why = f'pageLSN({pg[p][0]})≥LSN → 건너뜀'\n        else: pg[p] = (l, r['after']); why = 'REDO'\n        say(f'  REDO {l:>3} {r[\"type\"]:6} {p}: {why}')\n    last = {x: v[0] for x, v in tt.items() if v[1] == 'U'}     # ③ UNDO: 한 번의 역방향 패스\n    by, todo = {r['lsn']: r for r in log}, set(last.values())\n    while todo:\n        r = by[max(todo)]; todo.discard(r['lsn']); x, nxt = r['tx'], log[-1]['lsn'] + 10\n        if r['type'] == 'update':      # 보상 + CLR(undoNext = prevLSN)\n            log.append(R(nxt, 'clr', x, page=r['page'], after=r['before'], undo_next=r['prev'], comp=r['lsn']))\n            pg[r['page']] = (nxt, r['before']); un = r['prev']\n            say(f'  UNDO {r[\"lsn\"]:>3} → CLR {nxt} ({r[\"page\"]}={r[\"before\"]}, undoNext={un})')\n        else:                          # CLR은 다시 보상하지 않고 undoNext로 점프\n            un = r['undo_next']; say(f'  CLR {r[\"lsn\"]} 만남 → undoNext={un}로 점프')\n        if un is None:\n            log.append(R(log[-1]['lsn'] + 10, 'end', x)); say(f'  {x} 롤백 완료 → END')\n        else: todo.add(un)\n        if crash_after and len(log) - n0 >= crash_after: return log, pg   # 회복 중 재장애\n    return log, pg\n\nval = lambda pg: {p: v for p, (_, v) in sorted(pg.items())}\nEXPECT = {'P1': 0, 'P2': 2, 'P3': 0, 'P5': 5}          # 커밋된 T1의 효과만 남아야 함\nlog1, pg1 = recover(LOG0, DISK0)\nassert val(pg1) == EXPECT\nfor k in range(1, 6):\n    logk, buf = recover(LOG0, DISK0, crash_after=k, say=lambda s: None)\n    disk = {p: buf[p] if random.random() < 0.5 else DISK0[p] for p in DISK0}\n    show = lambda s: print('[k=2 재회복]' + s) if k == 2 and ('CLR' in s.upper() or '분석' in s) else None\n    logf, pgf = recover(logk, disk, say=show)\n    comps = sorted(r['comp'] for r in logf if r['type'] == 'clr')\n    assert val(pgf) == EXPECT and comps == [20, 60, 70, 90]             # 갱신마다 정확히 한 번 보상\nprint('k=1~5 재장애 모두 최종', EXPECT, 'CLR 중복 없음')\n# → 분석: TT={'T2': [90, 'U'], 'T3': [60, 'U']} DPT={'P5': 10, 'P1': 60, 'P3': 90}\n# →   REDO  10 update P5: REDO\n# →   REDO  15 update P2: DPT에 없음 → 건너뜀\n# →   REDO  20 update P3: LSN<recLSN(90) → 건너뜀\n# →   REDO  60 update P1: pageLSN(60)≥LSN → 건너뜀\n# →   REDO  70 update P5: REDO\n# →   REDO  90 update P3: REDO\n# →   UNDO  90 → CLR 100 (P3=3, undoNext=70)\n# →   UNDO  70 → CLR 110 (P5=5, undoNext=20)\n# →   UNDO  60 → CLR 120 (P1=0, undoNext=None)\n# →   T3 롤백 완료 → END\n# →   UNDO  20 → CLR 140 (P3=0, undoNext=None)\n# →   T2 롤백 완료 → END\n# → [k=2 재회복]분석: TT={'T2': [110, 'U'], 'T3': [60, 'U']} ...\n# → [k=2 재회복]  REDO 100 clr    P3: pageLSN(100)≥LSN → 건너뜀\n# → [k=2 재회복]  REDO 110 clr    P5: REDO\n# → [k=2 재회복]  CLR 110 만남 → undoNext=20로 점프\n# → [k=2 재회복]  UNDO  60 → CLR 120 (P1=0, undoNext=None)\n# → [k=2 재회복]  UNDO  20 → CLR 140 (P3=0, undoNext=None)\n# → k=1~5 재장애 모두 최종 {'P1': 0, 'P2': 2, 'P3': 0, 'P5': 5} CLR 중복 없음\n~~~\n\n## 5. PostgreSQL에서 pageLSN 보기\n- PostgreSQL 페이지 헤더의 pd_lsn이 pageLSN이다(값은 레코드의 끝 위치). pageinspect로 갱신 후 pageLSN이 그 WAL 레코드의 end_lsn과 같음을 확인한다.\n\n~~~sql\nCREATE EXTENSION pageinspect;\nCREATE EXTENSION pg_walinspect;\nCREATE TABLE t (id int, v text) WITH (fillfactor = 50);\nINSERT INTO t VALUES (1, 'a'), (2, 'b');\nSELECT pg_current_wal_insert_lsn() AS w0 \\gset\nBEGIN;\nUPDATE t SET v = 'B' WHERE id = 2;\nSELECT pg_current_xact_id()::text::xid AS x \\gset\nCOMMIT;\nSELECT lsn AS p FROM page_header(get_raw_page('t', 0)) \\gset\nSELECT record_type, end_lsn = :'p'::pg_lsn AS end_eq_pagelsn\nFROM pg_get_wal_records_info(:'w0', pg_current_wal_flush_lsn())\nWHERE xid = :'x' ORDER BY start_lsn;\n-- → HOT_UPDATE | t   /  COMMIT | f   (페이지에 마지막으로 반영된 레코드 = HOT_UPDATE)\n~~~\n\n## 6. 실제 DBMS와 최신 동향\n- DB2 계열: 논문 초록이 OS/2 EE Database Manager·DB2 등에 적용되었다고 밝힌다.\n- SQL Server: ADR이 없으면 ARIES 모델(분석·REDO·UNDO)을 따르며, 회복 시간이 가장 긴 활성 트랜잭션 크기에 비례한다. 2019(15.x)의 ADR은 지속 버전 저장소(PVS)·논리적 되돌리기·sLog로 회복과 롤백을 사실상 상수 시간으로 만들었다.\n- PostgreSQL: 이전 버전이 힙에 남는 MVCC라 UNDO 단계가 없다(REDO 전용, 롤백 = CLOG에 abort 표시). 대가는 VACUUM이다.\n- 견해: ARIES는 \"UNDO 비용을 회복 시간에서 떼어 내는\" 방향으로 진화 중이며, MVCC 버전 저장소가 그 열쇠다.\n\n> 기술사 포인트: 3원칙 → 자료구조 표(LSN 계열·TT·DPT) → 3단계 표 → TT·DPT 변화와 CLR 추적 → 재장애 멱등성(CLR은 REDO 전용, undoNextLSN) 순으로 쓰고, SQL Server ADR·PostgreSQL MVCC와 비교해 견해를 맺는다.",
 "sum": "ARIES는 WAL, REDO 시 이력 반복, UNDO 중 CLR 로깅의 3원칙으로 STEAL/NO-FORCE와 세밀 잠금을 지원한다. 분석 단계가 TT·DPT를 재구성해 패자와 RedoLSN을 정하고, REDO는 pageLSN·recLSN으로 멱등하게 장애 직전 상태를 재현하며, UNDO는 패자를 한 번의 역방향 패스로 보상한다. CLR은 REDO 전용이고 undoNextLSN으로 이미 보상한 작업을 건너뛰어 회복 중 재장애에도 안전하다.",
 "essay": {
  "q": "ARIES 회복 알고리즘에 대하여 가. 3대 원칙과 주요 자료구조(LSN·pageLSN·prevLSN·TT·DPT) 나. 분석·REDO·UNDO 단계별 동작을 예제로 설명 다. 보상 로그 레코드(CLR)가 회복 중 장애에도 멱등성을 보장하는 원리와 실제 DBMS 적용 동향을 설명하시오.",
  "intro": "STEAL/NO-FORCE 버퍼와 레코드 단위 잠금을 쓰는 DBMS는 페이지 상태가 트랜잭션 경계와 어긋나므로 정밀한 로그 기반 회복이 필요하며, 그 표준이 ARIES다.",
  "body": [
   "3원칙(WAL·이력 반복·UNDO 중 로깅)과 LSN 계열·TT·DPT·퍼지 체크포인트",
   "분석(TT·DPT·RedoLSN) → REDO(건너뛰기 3조건, pageLSN 갱신) → UNDO(ToUndo, CLR·END) 추적표",
   "CLR(REDO 전용, undoNextLSN)로 인한 재장애 멱등성과 유한한 UNDO 작업량",
   "DB2·SQL Server(ADR)·PostgreSQL(MVCC, REDO 전용) 비교"
  ],
  "concl": "ARIES는 회복 정확성의 기준점이고, 최근 DBMS는 버전 저장소로 UNDO를 회복 경로에서 분리해 RTO를 줄이는 방향으로 발전하고 있다.",
  "kw": [
   "WAL",
   "이력 반복",
   "pageLSN",
   "recLSN",
   "더티 페이지 테이블",
   "트랜잭션 테이블",
   "CLR",
   "undoNextLSN",
   "멱등"
  ]
 },
 "rel": [
  "tx-recovery",
  "tx-storage",
  "tx-mvcc"
 ]
},
{
 "id": "tx-backup",
 "s": "tx",
 "area": "회복",
 "title": "백업·복구 전략과 시점 복구",
 "kw": [
  "전체·증분·차등 백업",
  "논리·물리 백업",
  "RPO·RTO",
  "WAL 아카이빙",
  "시점 복구(PITR)",
  "3-2-1 규칙",
  "불변 백업",
  "DR 사이트"
 ],
 "cues": [
  [
   "전체·증분·차등 백업의 차이와 복원 체인은?",
   "전체는 모든 데이터를 복사해 복원이 단순하지만 크고 느리다. 증분은 직전 백업(전체 또는 증분) 이후 변경분만 담아 매일 백업량이 작지만 복원 시 전체 + 이후 모든 증분이 필요해 체인이 길고 하나만 깨져도 복원 불가다. 차등은 마지막 전체 이후 누적 변경분이라 날이 갈수록 커지지만 복원은 전체 + 최신 차등 두 개면 된다. 즉 백업 시간·공간(증분 유리)과 복원 단순성·신뢰성(차등 유리)을 맞바꾼다."
  ],
  [
   "논리 백업(pg_dump)과 물리 백업(pg_basebackup)의 차이는?",
   "논리 백업은 SQL·아카이브 형식으로 객체 정의와 데이터를 추출해 테이블 단위 선택 복원과 메이저 버전·아키텍처 간 이전이 가능하지만, 대용량에서 느리고 덤프 시점 스냅샷만 복원된다(PITR 불가). pg_dump는 단일 스냅샷으로 일관된 덤프를 만든다. 물리 백업은 데이터 디렉터리 파일을 블록 그대로 복사해 빠르고 WAL과 결합하면 PITR이 가능하지만 같은 메이저 버전·플랫폼에서만 복원되고 클러스터 전체 단위다."
  ],
  [
   "RPO와 RTO의 정의와 백업 주기 설계 방법은?",
   "RPO(복구 시점 목표)는 허용 가능한 최대 데이터 손실 시간, RTO(복구 시간 목표)는 서비스 복구까지 허용 시간이다. RPO는 백업·로그 전송 주기로 맞춘다: 일 1회 백업만이면 최악 약 24시간 손실, WAL 연속 아카이빙(archive_timeout 60초)이면 약 1분, 동기 복제면 0에 가깝다. RTO는 복원 데이터량÷처리량 + 로그 재적용 시간 + 전환 절차로 계산하며 체인 길이·대기 장비·자동화가 좌우한다. 업무 영향 분석(BIA)으로 등급별 목표를 정한다."
  ],
  [
   "PostgreSQL 시점 복구(PITR) 절차와 주의점은?",
   "① wal_level replica 이상 + archive_mode on + archive_command(또는 archive_library)로 WAL을 연속 보관 ② pg_basebackup 등으로 기본 백업 ③ 사고 시 기본 백업을 새 위치에 복원하고 restore_command와 recovery_target_time·name·lsn·xid 중 하나를 설정, recovery.signal 생성 후 기동 ④ 목표 지점까지 WAL을 재생하면 새 타임라인으로 운영 재개. 목표 시점은 기본 백업 종료 이후여야 하고, 기본 백업 시작부터 끊김 없는 WAL이 있어야 한다. archive_command는 성공 시에만 0을 반환해야 한다."
  ],
  [
   "3-2-1 규칙과 불변 백업이 랜섬웨어 대응에 중요한 이유는?",
   "3-2-1은 사본 3개, 서로 다른 매체 2종, 그중 1개는 원격(오프사이트)에 두는 규칙이다. 랜섬웨어는 운영 계정 권한으로 온라인 백업까지 암호화·삭제하므로, 보존 기간 동안 수정·삭제가 불가능한 불변(WORM) 저장소(예: 객체 잠금)나 오프라인(에어갭) 사본을 하나 더 두고 백업 계정을 운영 계정과 분리해야 한다. 업계에서는 불변·오프라인 1개와 복구 검증 오류 0을 더한 3-2-1-1-0으로 확장해 말하기도 한다."
  ],
  [
   "복구 훈련이 필요한 이유와 스토리지 스냅샷의 한계는?",
   "백업 성공 로그는 복원 가능성을 보장하지 않는다. 정기적으로 실제 복원·PITR을 수행해 RTO를 실측하고, 행 수·체크섬 비교, pg_verifybackup 같은 무결성 검사로 검증해야 한다. 스냅샷은 빠르고 싸지만 같은 스토리지·계정에 의존해 스토리지 장애나 계정 탈취에 함께 잃을 수 있고, 여러 볼륨을 동시에 찍지 않으면 크래시 일관성조차 깨질 수 있다. 다른 계정·리전으로 복사하고 WAL 아카이브와 결합해야 백업이 된다."
  ],
  [
   "원격 재해복구(DR) 사이트 등급(미러·핫·웜·콜드)을 비교하면?",
   "미러 사이트는 주 센터와 같은 설비를 두고 실시간 동기화(액티브-액티브 또는 동기 복제)해 RTO·RPO가 거의 0이지만 비용이 가장 크다. 핫 사이트는 같은 설비를 대기 상태로 두고 비동기 복제해 수 시간 내 전환한다. 웜 사이트는 주요 설비만 두고 백업 데이터를 주기적으로 받아 수일 단위로 복구한다. 콜드 사이트는 공간·전원만 확보해 장비 반입부터 시작하므로 가장 싸지만 수주 이상 걸린다(교재마다 수치 차이). 업무 등급별로 혼합한다."
  ]
 ],
 "notes": "## 1. 백업 유형\n| 구분 | 전체 | 증분 | 차등 |\n|---|---|---|---|\n| 담는 범위 | 전부 | 직전 백업 이후 변경 | 마지막 전체 이후 누적 변경 |\n| 백업 시간·공간 | 최대 | 최소 | 날마다 증가 |\n| 복원에 필요한 것 | 전체 1개 | 전체 + 모든 증분 | 전체 + 최신 차등 |\n| 체인 위험 | 없음 | 하나만 깨져도 실패 | 낮음 |\n- 논리(pg_dump: 객체·버전 간 이전, PITR 불가) ↔ 물리(pg_basebackup: 빠름·PITR 가능·같은 메이저 버전). 콜드 백업은 DB 정지 후 파일 복사, 핫 백업은 운영 중 복사(PostgreSQL은 backup_label과 백업 중 WAL로 일관성 확보).\n- PostgreSQL 17부터 pg_basebackup의 증분 백업(직전 백업의 backup_manifest 지정)과 합성 전체 백업을 만드는 pg_combinebackup이 생겼다. 서버의 WAL 요약(pg_wal/summaries)이 필요하고, 어떤 백업이 어떤 백업에 의존하는지는 직접 관리해야 한다.\n\n## 2. RPO·RTO와 주기 설계\n- RPO → \"얼마나 자주 데이터를 밖으로 내보내는가\"(백업·WAL 아카이브·복제), RTO → \"얼마나 빨리 되살리는가\"(복원량, 체인, 자동화, 대기 장비).\n\n~~~python\n# 주간 전체(일 01:00) + 매일 01:00 증분 또는 차등, 금요일 15:00 장애\nFULL, CHANGE, THROUGHPUT = 500, 25, 0.2     # GB, 하루 변경 GB(매일 다른 블록), 복원 GB/s(예: 200MB/s)\nDAYS = '일월화수목금토'\nP_BAD = 0.01                                # 백업 파일 하나가 손상되어 있을 확률(가정)\n\ndef sizes(kind):                            # 요일별 백업 크기\n    return [FULL] + [CHANGE if kind == '증분' else CHANGE * d for d in range(1, 7)]\n\nfor kind in ('증분', '차등'):\n    s = sizes(kind)\n    chain = [0] + (list(range(1, 6)) if kind == '증분' else [5])\n    gb = sum(s[d] for d in chain)\n    ok = (1 - P_BAD) ** len(chain)\n    print(f'{kind}: 주간 {sum(s)}GB, 체인 {\"+\".join(DAYS[d] for d in chain)}, '\n          f'복원 {gb}GB ≈ {gb / THROUGHPUT / 60:.0f}분, 복원 성공 확률 {ok:.1%}')\nassert sum(sizes('증분')) == 650 and sum(sizes('차등')) == 1025\nprint('RPO: 백업만 14시간(금 01:00 이후 유실) / WAL 아카이빙 archive_timeout=60s ≈ 1분 / 동기 복제 ≈ 0')\n# → 증분: 주간 650GB, 체인 일+월+화+수+목+금, 복원 625GB ≈ 52분, 복원 성공 확률 94.1%\n# → 차등: 주간 1025GB, 체인 일+금, 복원 625GB ≈ 52분, 복원 성공 확률 98.0%\n# → RPO: 백업만 14시간(금 01:00 이후 유실) / WAL 아카이빙 archive_timeout=60s ≈ 1분 / 동기 복제 ≈ 0\n~~~\n- 복원 바이트는 같아도 증분은 파일 수가 많아 실패 확률·절차가 늘어난다. 주간 백업 공간과 맞바꾸는 셈이다.\n\n## 3. WAL 아카이빙과 PITR\n- 기본 백업 + 끊김 없는 WAL 아카이브 = 기본 백업 이후 임의 시점으로 복구. 목표 시점은 기본 백업 종료 이후여야 하며, 복구가 끝나면 새 타임라인이 생긴다.\n\n~~~text\n# postgresql.conf (운영 서버) — 예시\nwal_level = replica\narchive_mode = on\narchive_command = 'test ! -f /archive/%f && cp %p /archive/%f'   # 성공 시에만 0, 덮어쓰기 금지\narchive_timeout = 60\n# 복구 서버: 기본 백업 복원 후\nrestore_command = 'cp /archive/%f %p'\nrecovery_target_time = '2026-12-23 14:59:00+09'                   # 또는 recovery_target_name·lsn·xid\n# + 데이터 디렉터리에 recovery.signal 파일 생성 후 기동\n~~~\n- 아카이브 용량은 WAL 생성량이 정한다. 아래는 1만 행 적재가 만든 WAL을 트랜잭션 단위로 잰다(접속 정보는 환경 변수로, 검사 서버는 아카이빙 꺼짐).\n\n~~~sql\nCREATE EXTENSION pg_walinspect;\nCREATE TABLE orders (id bigint PRIMARY KEY, amount int, note text);\nSELECT pg_current_wal_insert_lsn() AS s \\gset\nBEGIN;\nINSERT INTO orders SELECT g, g % 1000, repeat('x', 50) FROM generate_series(1, 10000) g;\nSELECT pg_current_xact_id()::text::xid AS x \\gset\nCOMMIT;\nSELECT count(*) AS wal_records, round(sum(record_length) / 1024.0 / 1024, 1) AS wal_mb\nFROM pg_get_wal_records_info(:'s', pg_current_wal_flush_lsn()) WHERE xid = :'x';\n-- → 예: 20029 | 1.8  (힙 1만 + 인덱스 1만 + 분할·커밋; 테이블 크기 약 1.2MB보다 WAL이 큼)\nSELECT file_name ~ '^[0-9A-F]{24}$' AS seg_name, file_offset < 16 * 1024 * 1024 AS in_seg\nFROM pg_walfile_name_offset(pg_current_wal_lsn());   -- → t | t  (16MB 세그먼트 파일이 아카이브 단위)\nSELECT name, setting FROM pg_settings WHERE name IN ('archive_mode', 'wal_level') ORDER BY name;\n-- → archive_mode | off  /  wal_level | replica\n~~~\n\n## 4. 복구 훈련: 논리 백업 왕복 검증\n~~~python\nimport os, subprocess, tempfile, psycopg\n\ndef fingerprint(cur):\n    cur.execute(\"SELECT count(*), md5(string_agg(id || ':' || amount, ',' ORDER BY id)) FROM orders\")\n    return cur.fetchone()\n\nwith psycopg.connect(autocommit=True) as conn, tempfile.TemporaryDirectory() as d:\n    cur = conn.cursor()\n    cur.execute(\"CREATE TABLE orders (id int PRIMARY KEY, amount int CHECK (amount >= 0))\")\n    cur.execute(\"INSERT INTO orders SELECT g, g * 7 % 1000 FROM generate_series(1, 5000) g\")\n    before = fingerprint(cur)\n    dump = os.path.join(d, 'orders.dump')\n    subprocess.run(['pg_dump', '-Fc', '-t', 'orders', '-f', dump], check=True)   # custom 형식\n    toc = subprocess.run(['pg_restore', '-l', dump], capture_output=True, text=True, check=True).stdout\n    print([' '.join(l.split()[3:-1]) for l in toc.splitlines() if l and not l.startswith(';')])\n    cur.execute(\"DROP TABLE orders\")                                              # 사고\n    subprocess.run(['pg_restore', '-d', os.environ['PGDATABASE'], dump], check=True)\n    after = fingerprint(cur)\n    print(before[0], after[0], before == after)\n    assert before == after\n# → ['TABLE public orders', 'TABLE DATA public orders', 'CONSTRAINT public orders orders_pkey']\n# → 5000 5000 True\n~~~\n\n## 5. DR 사이트 등급\n| 등급 | 설비·데이터 | RTO(교재 기준 대략) | 비용 |\n|---|---|---|---|\n| 미러 | 동일 설비, 실시간 동기화 | 거의 0 | 최고 |\n| 핫 | 동일 설비 대기, 비동기 복제 | 수 시간 | 높음 |\n| 웜 | 주요 설비, 주기적 백업 수신 | 수일 | 중간 |\n| 콜드 | 공간·전원만 | 수주 이상 | 최저 |\n\n## 6. 클라우드·쿠버네티스 연결\n- Amazon RDS: 자동 백업 보존 기간 1~35일, 트랜잭션 로그를 5분마다 S3에 올리고, 시점 복구는 원본을 바꾸지 않고 새 DB 인스턴스를 만든다.\n- CloudNativePG: 기존 클러스터를 제자리 복구하지 않고 백업(객체 저장소의 Barman Cloud 플러그인 또는 볼륨 스냅샷)에서 새 클러스터를 부트스트랩하며, PITR에는 WAL 아카이브와 targetTime·targetLSN 등 복구 목표가 필요하다.\n- 견해: 백업 전략의 단위는 \"파일\"이 아니라 \"복구 절차\"다. RPO는 WAL 아카이빙·복제로, RTO는 자동화된 복원 리허설로 증명하고, 불변 사본을 별도 계정에 두는 것까지가 설계 범위다.\n\n> 기술사 포인트: 백업 유형 비교표 → RPO·RTO 계산 예(주기·체인·복원 시간) → WAL 아카이빙+PITR 절차 → 3-2-1·불변 백업·복구 훈련 → DR 등급과 클라우드 연결 순으로 쓰고, 수치로 맞바꿈을 보여 주면 높은 점수를 받는다.",
 "sum": "백업은 전체·증분·차등(백업량과 복원 체인의 맞바꿈), 논리·물리(이식성과 PITR의 맞바꿈)로 나뉘며, RPO는 백업·WAL 전송 주기로, RTO는 복원량·체인·자동화로 설계한다. PostgreSQL은 기본 백업과 끊김 없는 WAL 아카이브로 시점 복구를 하고, 3-2-1·불변 백업과 정기 복구 훈련이 랜섬웨어와 백업 실패에 대한 실제 보증이다.",
 "essay": {
  "q": "데이터베이스 백업·복구 전략에 대하여 가. 전체·증분·차등 및 논리·물리 백업 비교 나. RPO·RTO를 고려한 백업 주기와 WAL 아카이빙 기반 시점 복구(PITR) 절차 다. 랜섬웨어에 대비한 3-2-1 규칙·불변 백업·복구 훈련과 DR 사이트 등급을 설명하시오.",
  "intro": "매체 장애·운영 실수·랜섬웨어는 재시작 회복으로 막을 수 없으므로, 업무별 RPO·RTO를 만족하는 백업·복구 체계가 필요하다.",
  "body": [
   "전체·증분·차등 비교(백업량, 복원 체인, 실패 확률), 논리(pg_dump)·물리(pg_basebackup)·콜드·핫 백업",
   "RPO·RTO 정의와 주기 계산, WAL 아카이빙·recovery_target·타임라인을 이용한 PITR 절차",
   "3-2-1 규칙, 불변(WORM)·오프라인 사본, 백업 계정 분리, 정기 복구 훈련과 무결성 검증",
   "DR 사이트(미러·핫·웜·콜드) 비교와 클라우드 자동 백업·쿠버네티스 오퍼레이터 연결"
  ],
  "concl": "백업은 복구로 증명될 때만 의미가 있으므로, 목표 RPO·RTO에서 역산한 자동화된 복구 절차와 불변 사본을 함께 설계해야 한다.",
  "kw": [
   "전체 백업",
   "증분",
   "차등",
   "RPO",
   "RTO",
   "PITR",
   "WAL 아카이빙",
   "3-2-1",
   "불변 백업"
  ]
 },
 "rel": [
  "tx-recovery",
  "ad-replication",
  "ad-dba-ops"
 ]
}
);
