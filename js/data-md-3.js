/* 데이터베이스 코넬 노트 데이터 (md3) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-func-dep",
 "s": "md",
 "area": "정규화",
 "title": "함수 종속성과 암스트롱 공리",
 "kw": [
  "함수 종속",
  "완전·부분·이행 종속",
  "암스트롱 공리",
  "건전성·완전성",
  "속성 폐포",
  "최소 커버",
  "후보키",
  "주요 속성"
 ],
 "cues": [
  [
   "함수 종속 X→Y의 정의와 \"FD는 인스턴스가 아니라 스키마의 제약\"이라는 말의 의미는?",
   "R의 모든 합법적 인스턴스에서 두 튜플이 X 값이 같으면 Y 값도 같을 때 X→Y(X가 결정자, Y가 종속자)라 한다. 업무 규칙에서 도출하는 의미 제약이라 현재 데이터가 만족한다고 증명되지 않고, 위반 튜플 한 쌍이면 반증된다. Y⊆X이면 자명한(trivial) FD다."
  ],
  [
   "완전·부분·이행 함수 종속의 정의와 정규형과의 관계는?",
   "① 완전 종속: X→Y이고 X의 어떤 진부분집합도 Y를 결정하지 못함 ② 부분 종속: 복합 키의 일부만으로 비주요 속성이 결정됨(2NF가 제거) ③ 이행 종속: X→Y, Y→Z이고 Y↛X일 때 X→Z(키→비키→비키, 3NF가 제거). BCNF는 더 나아가 모든 비자명 FD의 결정자가 초키일 것을 요구한다."
  ],
  [
   "암스트롱 공리 3개와 유도 규칙, 건전성·완전성의 의미는?",
   "공리: 반사(Y⊆X ⇒ X→Y), 첨가(X→Y ⇒ XZ→YZ), 이행(X→Y, Y→Z ⇒ X→Z). 유도 규칙: 합집합(X→Y, X→Z ⇒ X→YZ), 분해(X→YZ ⇒ X→Y), 의사이행(X→Y, WY→Z ⇒ WX→Z). 건전성은 공리로 유도한 FD가 모두 F에 함의됨(거짓을 만들지 않음), 완전성은 F가 함의하는 모든 FD(F⁺)를 공리만으로 유도할 수 있음을 뜻한다."
  ],
  [
   "속성 폐포 X⁺ 알고리즘과 세 가지 용도는?",
   "X⁺ := X로 시작해 좌변이 X⁺에 포함된 FD의 우변을 더하기를 변화가 없을 때까지 반복한다(단순 구현 O(|F|²) 수준, 카운터 기법으로 선형 시간 가능). 용도: ① 초키 판정(X⁺=R) ② FD 함의 판정(F⊨X→Y ⇔ Y⊆X⁺) ③ F⁺를 지수적으로 나열하지 않고 최소 커버·후보키·정규형 위반을 검사."
  ],
  [
   "최소 커버(정준 커버) 구하는 절차와 주의점은?",
   "① 우변을 단일 속성으로 분해 ② 각 FD 좌변의 무관 속성 제거(B를 빼도 (X−B)⁺에 우변이 들어가면 제거) ③ 나머지 FD로 유도되는 중복 FD 제거. 결과는 F와 동치(F⁺=Fc⁺)이며 3NF 합성 알고리즘의 입력이 된다. 처리 순서에 따라 결과가 달라질 수 있어 유일하지 않고, ②를 ③보다 먼저 해야 한다."
  ],
  [
   "후보키를 체계적으로 찾는 방법은?",
   "속성을 분류한다: 우변에 한 번도 나오지 않는 속성(좌변 전용·미등장)은 모든 후보키에 반드시 포함되고, 우변에만 나오는 속성은 어떤 후보키에도 없다. 필수 집합에 양쪽에 나오는 속성을 작은 조합부터 더하며 X⁺=R이고 이미 찾은 키를 포함하지 않는 것만 채택한다. 후보키 수는 최악 지수적이며, 후보키에 속한 속성(주요 속성)은 3NF 판정에 쓰인다."
  ]
 ],
 "notes": "## 1. 개념\n- 함수 종속(FD) X→Y: 릴레이션 R의 **모든 합법적 상태**에서 t1[X]=t2[X] ⇒ t1[Y]=t2[Y]. 정규화의 모든 판정(키, 2NF·3NF·BCNF 위반)은 FD 집합 F에서 출발한다.\n- FD는 데이터에서 \"발견\"하는 것이 아니라 업무 규칙에서 \"선언\"하는 것이다. 데이터는 FD를 반증할 수만 있다(아래 SQL).\n- F⁺(폐포): F가 논리적으로 함의하는 모든 FD의 집합. 크기가 지수적이라 직접 만들지 않고 **속성 폐포 X⁺** 로 필요한 질문만 답한다.\n\n## 2. 종속의 유형과 추론 규칙\n| 구분 | 정의 | 예(수강: 학번·과목→성적, 학번→이름, 학과→사무실) | 관련 정규형 |\n|---|---|---|---|\n| 자명 | Y⊆X | (학번,과목)→학번 | 항상 성립 |\n| 완전 | X의 진부분집합은 Y를 결정 못함 | (학번,과목)→성적 | 2NF 목표 |\n| 부분 | 키 일부→비주요 속성 | 학번→이름 (키가 학번·과목) | 2NF 위반 |\n| 이행 | X→Y→Z, Y↛X | 학번→학과→사무실 | 3NF 위반 |\n| 결정자 비초키 | X가 초키 아님 | 교수→과목 (과목이 주요 속성이어도) | BCNF 위반 |\n\n- 암스트롱 공리: **반사**(Y⊆X ⇒ X→Y), **첨가**(X→Y ⇒ XZ→YZ), **이행**(X→Y, Y→Z ⇒ X→Z).\n- 유도 규칙 증명 예(합집합): X→Y를 X로 첨가 → X→XY, X→Z를 Y로 첨가 → XY→YZ, 이행 → X→YZ.\n- 건전성(sound)과 완전성(complete)이 모두 성립하므로 \"F⊨X→Y ⇔ 공리로 유도 가능 ⇔ Y⊆X⁺\"가 된다.\n\n## 3. 속성 폐포·함의 판정·후보키\n~~~python\n# 속성 폐포 X⁺ · FD 함의 판정 · 후보키 탐색\nfrom itertools import combinations\n\ndef closure(X, F):\n    res = set(X)\n    while True:\n        new = res.union(*[r for l, r in F if l <= res])\n        if new == res:\n            return res\n        res = new\n\ndef fds(*ss):\n    return [tuple(map(frozenset, s.split('->'))) for s in ss]\n\ndef nm(x):\n    return ''.join(sorted(x))\n\n# 예 1 (Silberschatz): R(A,B,C,G,H,I)\nF1 = fds('A->BC', 'CG->HI', 'B->H')\nprint(nm(closure('A', F1)), nm(closure('AG', F1)))   # → ABCH ABCGHI (AG는 초키)\nprint('A→H 함의?', set('H') <= closure('A', F1))      # → True (A→B, B→H 이행)\nprint('C→H 함의?', set('H') <= closure('C', F1))      # → False\n\ndef candidate_keys(R, F):\n    left = set().union(*[l for l, r in F])\n    right = set().union(*[r for l, r in F])\n    must, never = R - right, right - left   # 우변 미등장 → 모든 키에 / 우변 전용 → 어떤 키에도 없음\n    maybe = sorted(R - must - never)\n    keys = []\n    for k in range(len(maybe) + 1):\n        for extra in combinations(maybe, k):\n            X = must | set(extra)\n            if not any(key <= X for key in keys) and closure(X, F) == R:\n                keys.append(frozenset(X))\n    return nm(must), sorted(map(nm, keys))\n\n# 예 2: R(A,B,C,D,E), F = {A→B, BC→E, ED→A}\nres = candidate_keys(set('ABCDE'), fds('A->B', 'BC->E', 'ED->A'))\nprint(res)   # → ('CD', ['ACD', 'BCD', 'CDE'])\nassert res[1] == ['ACD', 'BCD', 'CDE']\n# 모든 속성이 주요 속성 → 3NF는 만족, A→B의 A가 초키가 아니므로 BCNF는 위반\n~~~\n\n## 4. 최소 커버(정준 커버) 단계 추적\n~~~python\ndef closure(X, F):\n    res = set(X)\n    while True:\n        new = res.union(*[r for l, r in F if l <= res])\n        if new == res:\n            return res\n        res = new\n\ndef fmt(F):\n    return ', '.join(''.join(sorted(l)) + '→' + ''.join(sorted(r)) for l, r in F)\n\ndef minimal_cover(F):\n    G = list(dict.fromkeys((l, frozenset(a)) for l, r in F for a in sorted(r)))\n    print('① 우변 분해:', fmt(G))\n    for i, (l, r) in enumerate(G):\n        for b in sorted(l):\n            if len(l) > 1 and r <= closure(l - {b}, G):   # b는 무관 속성\n                l = l - {b}\n        G[i] = (l, r)\n    G = list(dict.fromkeys(G))\n    print('② 좌변 축소:', fmt(G))\n    for f in list(G):\n        rest = [g for g in G if g != f]\n        if f[1] <= closure(f[0], rest):                    # 나머지로 유도됨 → 중복\n            G = rest\n    print('③ 중복 제거:', fmt(G))\n    return G\n\nF = [tuple(map(frozenset, s.split('->'))) for s in ['A->BC', 'B->C', 'A->B', 'AB->C']]\nFc = minimal_cover(F)\n# → ① 우변 분해: A→B, A→C, B→C, AB→C\n# → ② 좌변 축소: A→B, A→C, B→C\n# → ③ 중복 제거: A→B, B→C\nequiv = all(r <= closure(l, Fc) for l, r in F) and all(r <= closure(l, F) for l, r in Fc)\nprint('F와 동치:', equiv)   # → True\nassert equiv and fmt(Fc) == 'A→B, B→C'\n~~~\n\n## 5. 데이터로 FD 반증하기, 키가 아닌 FD 강제하기\n~~~sql\nCREATE TABLE emp (emp_no int PRIMARY KEY, dept text, dept_loc text, zip text, city text);\nINSERT INTO emp VALUES (1, '개발', '판교', '13494', '성남'), (2, '개발', '판교', '13494', '성남'),\n  (3, '영업', '강남', '06236', '서울'), (4, '영업', '여의도', '07327', '서울');\nSELECT dept, count(DISTINCT dept_loc) FROM emp GROUP BY dept HAVING count(DISTINCT dept_loc) > 1;\n-- → 1행: (영업, 2) ⇒ dept→dept_loc 반증\nSELECT count(*) FROM (SELECT zip FROM emp GROUP BY zip HAVING count(DISTINCT city) > 1) v;\n-- → 0 ⇒ zip→city 위반 없음(증명은 아님)\nCREATE EXTENSION btree_gist;\nCREATE TABLE zip_rule (zip text, city text, EXCLUDE USING gist (zip WITH =, city WITH <>));\nINSERT INTO zip_rule VALUES ('13494', '성남'), ('13494', '성남');   -- 키가 아니라 중복은 허용\nINSERT INTO zip_rule VALUES ('13494', '용인');   -- ERROR: conflicting key value violates exclusion constraint\n~~~\n\n## 6. 실무 연결·한계\n- 운영 중인 테이블의 정규화 진단은 위 GROUP BY … HAVING count(DISTINCT)>1 질의로 \"FD 후보\"의 위반 건수를 세는 것에서 시작한다(데이터 품질 점검과 같은 원리).\n- 결정자가 키가 아닌 FD는 PRIMARY KEY·UNIQUE로 표현할 수 없다. PostgreSQL은 배제 제약(EXCLUDE, btree_gist)으로 강제할 수 있지만 GiST 인덱스 비용이 들어 보통은 분해(정규화)로 해결한다.\n- FD 자동 발견(TANE 등 데이터 프로파일링)은 \"우연히 성립하는 FD\"를 함께 찾으므로 업무 규칙 검토를 대신하지 못한다.\n\n> 기술사 포인트: \"정의 → 공리(건전·완전) → X⁺ 알고리즘 → 최소 커버 → 후보키\" 순으로 쓰고, 주어진 F에 대해 X⁺ 계산 과정을 표로 추적하면 정규화 문제의 전 단계 답안이 된다.",
 "sum": "함수 종속은 업무 규칙에서 선언하는 스키마 제약이며 데이터는 반증만 할 수 있다. 암스트롱 공리(반사·첨가·이행)는 건전하고 완전해 F⁺를 정확히 생성하지만, 실무 판정은 속성 폐포 X⁺로 초키·함의를 검사한다. 최소 커버(우변 분해→좌변 축소→중복 제거)와 후보키(우변 미등장 속성 필수 + 조합 탐색)가 정규화 알고리즘의 입력이다.",
 "essay": {
  "q": "함수 종속성에 대하여 가. 암스트롱 공리와 유도 규칙, 건전성·완전성 나. 속성 폐포 알고리즘과 활용 다. R(A,B,C,D,E), F={A→B, BC→E, ED→A}의 후보키 도출과 정규형 판정",
  "intro": "정규화는 FD 집합에서 출발하며, FD 추론을 형식화한 것이 암스트롱 공리이고 이를 효율적으로 계산하는 도구가 속성 폐포다.",
  "body": [
   "FD 정의(스키마 제약, 데이터는 반증만 가능)와 완전·부분·이행 종속, 자명 FD",
   "반사·첨가·이행 공리, 합집합·분해·의사이행 유도와 증명 예, 건전성·완전성 의미",
   "X⁺ 반복 알고리즘(선형 시간 기법)과 초키 판정·함의 판정·최소 커버(우변 분해→무관 속성 제거→중복 제거)",
   "속성 분류(CD 필수)와 조합 탐색으로 후보키 ACD·BCD·CDE, 모든 속성이 주요 속성이라 3NF이나 A→B로 BCNF 위반"
  ],
  "concl": "FD는 데이터 프로파일링으로 후보를 찾되 업무 규칙으로 확정해야 하며, 폐포 계산을 자동화해 설계 검토에 넣는 것이 실무적이다.",
  "kw": [
   "반사",
   "첨가",
   "이행",
   "건전성",
   "완전성",
   "속성 폐포",
   "최소 커버",
   "후보키",
   "주요 속성"
  ]
 },
 "rel": [
  "md-normalization",
  "md-higher-nf",
  "md-keys-integrity"
 ]
},
{
 "id": "md-normalization",
 "s": "md",
 "area": "정규화",
 "title": "정규화와 이상 현상: 1NF~BCNF",
 "kw": [
  "이상 현상",
  "1NF",
  "2NF",
  "3NF",
  "BCNF",
  "3NF 합성 알고리즘",
  "BCNF 분해",
  "종속성 보존"
 ],
 "cues": [
  [
   "삽입·삭제·갱신 이상이란 무엇이고 근본 원인은?",
   "① 삽입 이상: 원치 않는 다른 사실 없이는 새 사실을 넣을 수 없음(수강생 없는 학과 등록 불가) ② 삭제 이상: 한 사실을 지우면 다른 사실까지 사라짐 ③ 갱신 이상: 중복 저장된 사실 일부만 고쳐 불일치 발생. 원인은 결정자가 키가 아닌 FD 때문에 서로 다른 사실(엔터티)이 한 릴레이션에 섞여 중복 저장되는 것이다."
  ],
  [
   "1NF의 정의와 흔한 오해는?",
   "모든 속성의 도메인이 원자값이고 반복 그룹이 없는 상태. \"원자성\"은 절대적이지 않고 DBMS가 그 값의 내부를 질의·제약 대상으로 다루느냐로 판단한다. 전화번호 목록을 쉼표 문자열이나 배열로 두고 개별 번호를 검색·조인한다면 1NF 위반 효과가 생긴다. PostgreSQL 배열·jsonb는 허용되지만 키·참조 무결성을 걸 수 없다는 대가가 있다."
  ],
  [
   "2NF와 3NF의 정확한 정의는?",
   "2NF: 1NF이고 모든 비주요 속성이 각 후보키에 완전 종속(부분 종속 없음). 3NF: 모든 비자명 FD X→A에 대해 X가 초키이거나 A가 주요 속성(어떤 후보키의 일부)인 상태, 즉 비주요 속성의 이행 종속이 없음. 3NF는 2NF를 함의한다."
  ],
  [
   "3NF와 BCNF의 차이를 종속성 손실 사례로 설명하면?",
   "BCNF는 모든 비자명 FD의 결정자가 초키여야 하며 \"A가 주요 속성이면 예외\"라는 3NF 조항이 없다. 수강(학번, 과목, 교수), F={학번·과목→교수, 교수→과목}에서 후보키는 (학번,과목)·(학번,교수)로 과목이 주요 속성이라 3NF이지만 교수가 초키가 아니어서 BCNF 위반이다. (교수,과목)+(학번,교수)로 분해하면 BCNF가 되지만 학번·과목→교수는 한 테이블 제약으로 강제할 수 없어 종속성이 손실된다."
  ],
  [
   "3NF 합성 알고리즘과 BCNF 분해 알고리즘의 절차·보장 성질 비교는?",
   "3NF 합성: 최소 커버 → 좌변별로 X∪(우변) 스키마 생성 → 다른 스키마에 포함되는 것 제거 → 어느 것도 후보키를 포함하지 않으면 후보키 스키마 추가. 무손실 조인과 종속성 보존을 항상 보장한다. BCNF 분해: 위반 FD X→Y를 찾아 (X∪Y)와 (R−(Y−X))로 나누기를 반복. 무손실은 보장하지만 종속성 보존은 보장하지 못한다."
  ],
  [
   "정규화의 장단점과 어디까지 정규화할지 판단 기준은?",
   "장점: 중복 제거로 이상 현상 방지, 저장 공간 절감, 변경 시 한 곳만 수정, 제약을 키로 선언 가능. 단점: 조인 증가, 집계·조회 경로가 길어짐. 일반적으로 BCNF를 목표로 하되 종속성 손실이 생기면 3NF에서 멈추고 잔여 중복을 제약(UNIQUE·EXCLUDE)으로 관리한다. 성능 문제는 인덱스·뷰 등 대안 검토 후 반정규화로 선택적으로 푼다."
  ]
 ],
 "notes": "## 1. 이상 현상과 원인\n- 이상(anomaly)은 \"한 릴레이션에 두 종류 이상의 사실이 섞여 있다\"는 신호다. 결정자가 키가 아닌 FD(학번→학과, 학과→사무실)가 있으면 그 사실이 행마다 반복 저장된다.\n- 예제 스키마: 수강(학번 S, 이름 N, 학과 D, 학과사무실 O, 과목 C, 교수 P, 성적 G), F = {S→ND, D→O, SC→PG, P→C}(교수는 한 과목만 담당). 후보키: SC, SP.\n\n~~~sql\nCREATE TABLE enroll_flat (sno int, sname text, dept text, dept_office text,\n  course text, prof text, grade text, PRIMARY KEY (sno, course));\nINSERT INTO enroll_flat VALUES (1, '김', 'CS', 'E-301', 'DB', '박', 'A'), (1, '김', 'CS', 'E-301', 'OS', '최', 'B'),\n  (2, '이', 'CS', 'E-301', 'DB', '정', 'A'), (3, '조', 'EE', 'N-105', 'OS', '최', 'C');\n-- 갱신 이상: 사무실 이전을 한 행만 반영\nUPDATE enroll_flat SET dept_office = 'E-401' WHERE sno = 1 AND course = 'DB';\nSELECT dept, count(DISTINCT dept_office) FROM enroll_flat GROUP BY dept ORDER BY dept;\n-- → (CS, 2) (EE, 1): CS 사무실이 둘로 갈라짐\n-- 삭제 이상: 3번 학생의 유일한 수강 삭제 → 'EE 사무실 N-105' 사실도 소멸\nDELETE FROM enroll_flat WHERE sno = 3;\nSELECT count(*) FROM enroll_flat WHERE dept = 'EE';   -- → 0\n-- 삽입 이상: 수강생 없는 새 학과는 기본키 값이 없어 등록 불가\nINSERT INTO enroll_flat (dept, dept_office) VALUES ('ME', 'W-210');   -- ERROR: null value in column \"sno\"\n~~~\n\n## 2. 정규형 정의와 단계별 분해\n| 정규형 | 조건 | 수강 예제에서 제거하는 FD | 분해 결과 |\n|---|---|---|---|\n| 1NF | 원자값, 반복 그룹 없음 | 과목 목록 '{DB,OS}' → 행 분리 | 수강(S,N,D,O,C,P,G) |\n| 2NF | 비주요 속성의 부분 종속 없음 | S→NDO (키 SC의 일부) | 학생(S,N,D,O), 수강(S,C,P,G) |\n| 3NF | X→A면 X 초키 또는 A 주요 속성 | D→O (S→D→O 이행) | 학생(S,N,D), 학과(D,O) |\n| BCNF | 모든 결정자가 초키 | P→C (P는 초키 아님) | 담당(P,C), 수강(S,P,G) |\n\n- 3NF의 \"A가 주요 속성이면 허용\" 조항 때문에 수강(S,C,P,G)은 3NF다(C는 후보키 SC의 일부). BCNF로 가면 SC→P를 잃는다.\n\n## 3. 알고리즘으로 검증: BCNF 분해 vs 3NF 합성\n~~~python\nfrom itertools import combinations\nORDER = 'SNDOCPG'\n\ndef closure(X, F):\n    res = set(X)\n    while True:\n        new = res.union(*[r for l, r in F if l <= res])\n        if new == res:\n            return res\n        res = new\n\ndef nm(x):\n    return ''.join(a for a in ORDER if a in x)\n\nR = frozenset(ORDER)\nF = [tuple(map(frozenset, s.split('->'))) for s in ['S->ND', 'D->O', 'SC->PG', 'P->C']]\n\ndef violation(Ri):                       # 투영 FD 중 X→(X⁺∩Ri), X가 Ri의 초키 아님\n    for k in range(1, len(Ri)):\n        for X in map(frozenset, combinations(sorted(Ri, key=ORDER.index), k)):\n            Y = closure(X, F) & Ri\n            if Y != X and Y != Ri:\n                return X, Y\n\ndef bcnf(R):\n    out, todo = [], [R]\n    while todo:\n        Ri = todo.pop(0)\n        v = violation(Ri)\n        if not v:\n            out.append(Ri); continue\n        X, Y = v\n        print(f'  {nm(Ri)}: {nm(X)}→{nm(Y - X)} 위반 → {nm(Y)} + {nm(Ri - (Y - X))}')\n        todo += [Y, Ri - (Y - X)]\n    return out\n\ndef lost(parts):                         # 종속성 보존 판정(다항 시간)\n    out = []\n    for l, r in F:\n        Z = set(l)\n        while True:\n            old = set(Z)\n            for Ri in parts:\n                Z |= closure(Z & Ri, F) & Ri\n            if Z == old:\n                break\n        if not r <= Z:\n            out.append(nm(l) + '→' + nm(r - Z))\n    return out\n\nB = bcnf(R)\n# →   SNDOCPG: S→NDO 위반 → SNDO + SCPG\n# →   SNDO: D→O 위반 → DO + SND\n# →   SCPG: P→C 위반 → CP + SPG\nprint('BCNF:', [nm(x) for x in B], '잃은 FD:', lost(B))   # → ['DO', 'SND', 'CP', 'SPG'] 잃은 FD: ['SC→PG']\n\ngroups = {}                              # 3NF 합성(최소 커버 = 우변 분해한 F)\nfor l, r in F:\n    groups.setdefault(l, set(l)).update(r)\nS3 = [frozenset(g) for g in groups.values()]\nS3 = [x for x in S3 if not any(x < y for y in S3)]       # PC ⊂ SCPG 제거\nif not any(frozenset('SC') <= x for x in S3):\n    S3.append(frozenset('SC'))\nprint('3NF:', [nm(x) for x in S3], '잃은 FD:', lost(S3))  # → ['SND', 'DO', 'SCPG'] 잃은 FD: []\nassert lost(B) == ['SC→PG'] and lost(S3) == []\n~~~\n\n## 4. 잃은 종속성은 어디로 가는가\n~~~sql\n-- BCNF 분해: 각 테이블 제약은 통과하지만 (학번, 과목)→교수 위반이 조인 후에만 보임\nCREATE TABLE teaches (prof text PRIMARY KEY, course text NOT NULL);\nCREATE TABLE takes (sno int, prof text REFERENCES teaches, grade text, PRIMARY KEY (sno, prof));\nINSERT INTO teaches VALUES ('박', 'DB'), ('정', 'DB'), ('최', 'OS');\nINSERT INTO takes VALUES (1, '박', 'A'), (1, '정', 'B');\nSELECT t.sno, h.course, count(*) FROM takes t JOIN teaches h USING (prof)\nGROUP BY t.sno, h.course HAVING count(*) > 1;   -- → 1행: (1, DB, 2)\n-- 3NF 유지 + 제약: 두 후보키는 PK/UNIQUE, 교수→과목은 배제 제약\nCREATE EXTENSION btree_gist;\nCREATE TABLE takes3 (sno int, course text, prof text, grade text,\n  PRIMARY KEY (sno, course), UNIQUE (sno, prof), EXCLUDE USING gist (prof WITH =, course WITH <>));\nINSERT INTO takes3 VALUES (1, 'DB', '박', 'A'), (2, 'DB', '박', 'B');\nINSERT INTO takes3 VALUES (1, 'DB', '정', 'B');   -- ERROR: duplicate key value violates unique constraint \"takes3_pkey\"\nINSERT INTO takes3 VALUES (3, 'OS', '박', 'C');   -- ERROR: conflicting key value violates exclusion constraint\n~~~\n- 3NF 쪽은 '박→DB'를 행마다 중복 저장(잔여 중복)하지만 제약으로 일관성을 지킨다. BCNF 쪽은 중복이 없지만 SC→P를 트리거나 조인 검증으로 지켜야 한다.\n\n## 5. 실무 연결\n- 마이그레이션 도구(Flyway, Liquibase 등)로 스키마를 관리할 때 정규화 결정은 \"어떤 제약을 DB가 강제하고 어떤 것을 애플리케이션이 지키는가\"의 결정이다.\n- 마이크로서비스에서 서비스별 DB로 쪼개면 서비스 경계를 넘는 FD는 DB 제약으로 강제할 수 없다 — 사실상 의도된 종속성 손실이므로 이벤트·검증 배치를 설계한다.\n\n> 기술사 포인트: 정규화 문제는 ① FD와 후보키 제시 ② 정규형별 위반 FD와 분해 표 ③ 무손실·종속성 보존 검증 ④ BCNF와 3NF 중 선택 근거(종속성 손실 여부) 순서로 쓰면 채점 요소를 모두 덮는다.",
 "sum": "이상 현상은 결정자가 키가 아닌 FD로 서로 다른 사실이 한 릴레이션에 섞여 생긴다. 1NF(원자값)→2NF(부분 종속 제거)→3NF(이행 종속 제거, 주요 속성 예외)→BCNF(모든 결정자가 초키) 순으로 분해한다. 3NF 합성은 무손실·종속성 보존을 모두 보장하지만 BCNF 분해는 종속성을 잃을 수 있어, 잃으면 3NF에 멈추고 제약으로 관리한다.",
 "essay": {
  "q": "수강(학번, 이름, 학과, 학과사무실, 과목, 교수, 성적) 릴레이션에서 학번→이름·학과, 학과→학과사무실, (학번,과목)→교수·성적, 교수→과목이 성립할 때 가. 이상 현상 사례 나. 1NF~BCNF 단계별 분해 다. 3NF와 BCNF 중 선택과 근거",
  "intro": "정규화는 FD를 근거로 릴레이션을 하나의 사실만 담도록 분해해 이상 현상을 제거하는 설계 기법이다.",
  "body": [
   "삽입·삭제·갱신 이상 사례와 원인(비키 결정자에 의한 중복)",
   "후보키(학번,과목)·(학번,교수) 도출, 2NF(부분 종속 학번→이름·학과 제거), 3NF(이행 종속 학과→사무실 제거)",
   "BCNF: 교수→과목 위반 → (교수,과목)+(학번,교수,성적), (학번,과목)→교수 종속성 손실",
   "3NF 합성 알고리즘(무손실·보존 보장)과 BCNF 분해(무손실만 보장) 비교, 잔여 중복은 UNIQUE·배제 제약으로 관리"
  ],
  "concl": "종속성 손실이 업무상 중요하면 3NF에 멈추고 DB 제약으로 일관성을 강제하며, 그렇지 않으면 BCNF로 중복을 제거하는 것이 합리적이다.",
  "kw": [
   "삽입 이상",
   "갱신 이상",
   "부분 종속",
   "이행 종속",
   "주요 속성",
   "BCNF",
   "종속성 보존",
   "무손실 조인",
   "3NF 합성"
  ]
 },
 "rel": [
  "md-func-dep",
  "md-higher-nf",
  "md-denormalization"
 ]
},
{
 "id": "md-higher-nf",
 "s": "md",
 "area": "정규화",
 "title": "고차 정규형과 분해의 성질",
 "kw": [
  "다치 종속",
  "4NF",
  "조인 종속",
  "5NF(PJNF)",
  "DKNF",
  "6NF",
  "Chase 알고리즘",
  "종속성 보존"
 ],
 "cues": [
  [
   "다치 종속(MVD) X↠Y의 정의와 FD와의 관계는?",
   "R=XYZ에서 t1[X]=t2[X]인 두 튜플이 있으면 t3[X]=t1[X], t3[Y]=t1[Y], t3[Z]=t2[Z]인 t3도 존재해야 하는 제약. X 값마다 Y 집합과 Z 집합이 서로 독립이라 카티션 곱으로 저장됨을 뜻한다. 모든 FD는 MVD이고(X→Y ⇒ X↠Y), 상보 규칙(X↠Y ⇒ X↠R−X−Y)이 성립한다."
  ],
  [
   "4NF의 정의와 위반 예·분해 방법은?",
   "BCNF이고 모든 비자명 MVD X↠Y의 X가 초키인 상태. 강좌(과목, 교수, 교재)에서 과목↠교수|교재이면 교수 1명 추가 시 교재 수만큼 행을 넣어야 한다. (과목, 교수)+(과목, 교재)로 분해하면 공통 속성 과목이 MVD 좌변이라 무손실이며 삽입은 1행으로 끝난다."
  ],
  [
   "조인 종속(JD)과 5NF(PJNF)는? 실무에서 언제 등장하나?",
   "JD *(R1,…,Rn)은 R이 항상 R1⋈…⋈Rn과 같아야 한다는 제약으로, MVD는 n=2인 JD다. 5NF는 모든 비자명 JD가 후보키에 의해 함의되는 상태. 이진 분해로는 손실되고 3개 이상으로 분해해야 무손실인 순환 규칙(공급자가 부품을 공급하고 부품이 프로젝트에 쓰이고 공급자가 프로젝트에 납품하면 그 조합도 성립)에서 나타나며 실무에서는 드물다."
  ],
  [
   "무손실 조인 분해를 판정하는 방법 두 가지는?",
   "① 이진 분해 R1, R2는 R1∩R2→R1 또는 R1∩R2→R2가 F⁺에 있으면(공통 속성이 한쪽의 초키) 무손실 ② n개 분해는 Chase 표: 행=분해, 열=속성, Ri에 있는 속성은 a, 없으면 bᵢ로 채우고 FD를 적용해 기호를 같게 만든다. 모든 칸이 a인 행이 생기면 무손실이다(MVD도 행 추가 규칙으로 확장 가능)."
  ],
  [
   "종속성 보존 판정은 어떻게 하며 왜 F⁺ 투영을 직접 하지 않는가?",
   "보존은 (F₁∪…∪Fn)⁺ = F⁺(Fi는 F⁺의 Ri 투영)인지다. F⁺ 투영은 지수적이므로 F의 각 X→Y마다 Z:=X에서 시작해 각 Ri에 대해 Z := Z ∪ ((Z∩Ri)⁺∩Ri)를 변화가 없을 때까지 반복하고 Y⊆Z인지 본다(다항 시간). 보존되지 않으면 그 FD는 조인이나 트리거로만 검증할 수 있다."
  ],
  [
   "DKNF와 6NF의 의미와 실무적 쓰임은?",
   "DKNF(Fagin, 1981): 모든 제약이 도메인 제약과 키 제약의 논리적 귀결인 상태로, 삽입·삭제 이상이 없음이 증명되지만 달성 알고리즘이 없어 이론적 이상형이다. 6NF(Date·Darwen·Lorentzos): 비자명 JD가 전혀 없는 상태로 키+속성 1개 단위까지 분해한다. 속성마다 변경 주기가 다른 시간 데이터(유효 기간 이력)에 쓰이며 앵커 모델링·데이터 볼트 위성 테이블 설계와 닿아 있다."
  ]
 ],
 "notes": "## 1. 개념 지도\n| 정규형 | 다루는 제약 | 조건 | 제안 |\n|---|---|---|---|\n| BCNF | FD | 모든 결정자가 초키 | Boyce·Codd, 1974 |\n| 4NF | MVD | 모든 비자명 MVD의 좌변이 초키 | Fagin, 1977 |\n| 5NF(PJNF) | JD | 모든 비자명 JD가 후보키로 함의됨 | Fagin, 1979 |\n| DKNF | 모든 제약 | 제약이 도메인·키 제약의 귀결 | Fagin, 1981 |\n| 6NF | JD(시간 포함) | 비자명 JD가 전혀 없음 | Date·Darwen·Lorentzos, 2002 |\n\n- 포함 관계: 5NF ⊂ 4NF ⊂ BCNF ⊂ 3NF. FD는 MVD의 특수형, MVD는 이진 JD의 특수형이다.\n- 분해가 갖춰야 할 두 성질: **무손실 조인**(필수, 없으면 가짜 튜플이 생겨 정보가 틀림)과 **종속성 보존**(바람직, 없으면 제약 검사에 조인이 필요).\n\n## 2. MVD와 4NF\n- 강좌(과목, 교수, 교재): 과목마다 교수 집합과 교재 집합이 독립 → 과목↠교수 | 교재. 키는 세 속성 전체라 BCNF이지만 4NF 위반.\n\n~~~python\nfrom itertools import product\nR = ('course', 'prof', 'book')\nr = {(c, p, b) for c, ps, bs in [('DB', ['박', '정'], ['Silberschatz', 'Elmasri']),\n                                  ('OS', ['최'], ['Tanenbaum', 'Silberschatz'])]\n     for p, b in product(ps, bs)}\n\ndef holds_mvd(r, X, Y):     # t1[X]=t2[X] ⇒ (t1[X], t1[Y], t2[Z]) 가 r에 존재\n    ix = [R.index(a) for a in X]; iy = [R.index(a) for a in Y]\n    for t1 in r:\n        for t2 in r:\n            if all(t1[i] == t2[i] for i in ix):\n                t3 = tuple(t1[i] if i in ix or i in iy else t2[i] for i in range(len(R)))\n                if t3 not in r:\n                    return False, t3\n    return True, None\n\nprint(len(r), holds_mvd(r, ['course'], ['prof'])[0], holds_mvd(r, ['course'], ['book'])[0])\n# → 6 True True (상보 규칙)\ncp = {(c, p) for c, p, b in r}; cb = {(c, b) for c, p, b in r}\nassert {(c, p, b) for c, p in cp for c2, b in cb if c == c2} == r      # 4NF 분해는 무손실\nprint('저장 셀:', len(r) * 3, '→', len(cp) * 2 + len(cb) * 2)           # → 18 → 14\nok, miss = holds_mvd(r | {('DB', '한', 'Silberschatz')}, ['course'], ['prof'])\nprint('교수 추가를 1행만 하면:', ok, '빠진 튜플', miss)                   # → False 빠진 튜플 ('DB', '한', 'Elmasri')\n~~~\n\n## 3. JD와 5NF — 이진 분해로는 안 되는 경우\n~~~sql\nCREATE TABLE spj (s text, p text, j text, PRIMARY KEY (s, p, j));\nINSERT INTO spj VALUES ('S1','P1','J2'), ('S1','P2','J1'), ('S2','P1','J1'), ('S1','P1','J1');\nCREATE TABLE sp AS SELECT DISTINCT s, p FROM spj;\nCREATE TABLE pj AS SELECT DISTINCT p, j FROM spj;\nCREATE TABLE js AS SELECT DISTINCT j, s FROM spj;\nSELECT s, p, j FROM sp NATURAL JOIN pj EXCEPT SELECT * FROM spj;   -- → 1행: (S2, P1, J2) 가짜 튜플\nSELECT count(*) FROM (SELECT s, p, j FROM sp NATURAL JOIN pj NATURAL JOIN js\n  EXCEPT SELECT * FROM spj) x;                                       -- → 0 (3-way 분해는 무손실)\n-- 단일 테이블로 JD를 유지하는 비용: (S2,P2,J2) 한 행을 넣으면\nINSERT INTO spj VALUES ('S2','P2','J2');\nSELECT s, p, j FROM (SELECT DISTINCT s, p FROM spj) a NATURAL JOIN (SELECT DISTINCT p, j FROM spj) b\n  NATURAL JOIN (SELECT DISTINCT j, s FROM spj) c EXCEPT SELECT * FROM spj ORDER BY 1, 2, 3;\n-- → 3행: (S1,P2,J2) (S2,P1,J2) (S2,P2,J1) — 함께 넣어야 할 행(삽입 이상). 5NF 분해면 사실만 넣으면 됨\n~~~\n\n## 4. 무손실 조인 판정: Chase 표\n~~~python\ndef chase(R, parts, F, show=False):\n    T = [{A: 'a' if A in Ri else f'b{i}' for A in R} for i, Ri in enumerate(parts)]\n    changed = True\n    while changed:\n        changed = False\n        for X, Y in F:\n            for i in range(len(T)):\n                for j in range(i + 1, len(T)):\n                    if all(T[i][A] == T[j][A] for A in X):\n                        for A in Y:\n                            if T[i][A] != T[j][A]:\n                                keep = 'a' if 'a' in (T[i][A], T[j][A]) else min(T[i][A], T[j][A])\n                                old = {T[i][A], T[j][A]} - {keep}\n                                for row in T:          # 같은 기호는 표 전체에서 함께 치환\n                                    if row[A] in old:\n                                        row[A] = keep\n                                changed = True\n    for Ri, row in zip(parts, T if show else []):\n        print('  ', Ri.ljust(4), ' '.join(row[A].rjust(2) for A in R))\n    return any(all(v == 'a' for v in row.values()) for row in T)\n\nF = [tuple(s.split('->')) for s in ['A->C', 'B->C', 'C->D', 'DE->C', 'CE->A']]\nok1 = chase('ABCDE', ['AD', 'AB', 'BE', 'CDE', 'AE'], F, show=True)\n# →    AD    a b0  a  a b0\n# →    AB    a  a  a  a b1\n# →    BE    a  a  a  a  a      ← 전부 a인 행 등장\n# →    CDE   a b3  a  a  a\n# →    AE    a b4  a  a  a\nok2 = chase('ABCDE', ['ABC', 'CDE'], F)   # 공통 C, C⁺=CD → 어느 쪽의 초키도 아님\nprint(ok1, ok2)   # → True False\nassert ok1 and not ok2\n~~~\n- 종속성 보존은 별도 판정이다(정규화 주제의 lost() 함수: Z := Z ∪ ((Z∩Ri)⁺∩Ri) 반복). 무손실이면서 보존이 안 되는 분해(BCNF 사례)와 보존되지만 손실인 분해가 모두 존재한다.\n\n## 5. DKNF·6NF와 실무 연결\n- DKNF는 \"모든 제약 = 도메인 + 키\"인 이상형이라 달성 절차가 없다. 실무에서는 CHECK·도메인 타입(CREATE DOMAIN)·키로 표현 못 하는 제약 목록을 줄이는 방향으로 해석한다.\n- 6NF는 키+속성 하나 단위로 쪼개 속성별 유효 기간 이력을 독립 관리한다(예: 고객 주소와 등급이 각각 다른 시점에 바뀜). 데이터 볼트의 위성(satellite) 분리, 앵커 모델링이 같은 발상이며 조인 비용을 뷰로 숨긴다.\n- PostgreSQL에서 MVD·JD를 선언하는 문법은 없다. 4NF·5NF 위반은 설계 검토(독립적인 다대다 관계 두 개를 한 테이블에 넣었는가)로 찾는 것이 현실적이다.\n\n> 기술사 포인트: 고차 정규형 문제는 \"FD→MVD→JD로 일반화되는 제약의 계층\"과 \"무손실(필수)·종속성 보존(바람직)\" 두 성질을 축으로 쓰고, Chase 표나 가짜 튜플 예시를 그려 보이면 변별력이 생긴다.",
 "sum": "4NF는 독립적인 다치 종속을, 5NF(PJNF)는 3개 이상으로만 무손실 분해되는 조인 종속을 제거한다. 분해는 무손실 조인(이진 분해는 공통 속성이 한쪽 초키, 일반적으로는 Chase 표)을 반드시 만족해야 하고, 종속성 보존은 (Z∩Ri)⁺ 반복으로 다항 시간에 판정한다. DKNF는 이론적 이상형, 6NF는 속성별 시간 이력 관리에 쓰인다.",
 "essay": {
  "q": "고차 정규형과 분해의 성질에 대하여 가. 다치 종속과 4NF, 조인 종속과 5NF 나. 무손실 조인 분해 판정(Chase 알고리즘) 다. 종속성 보존 판정과 설계 시 우선순위",
  "intro": "BCNF로도 남는 중복은 FD가 아닌 다치·조인 종속에서 생기며, 분해의 정당성은 무손실 조인과 종속성 보존으로 평가한다.",
  "body": [
   "MVD 정의와 상보 규칙, 강좌(과목↠교수|교재) 4NF 위반과 분해, 삽입 행 수 비교",
   "JD와 5NF: 공급자·부품·프로젝트 순환 규칙, 이진 분해의 가짜 튜플과 3-way 무손실 분해",
   "무손실 판정: 이진 분해 공식(R1∩R2가 한쪽 초키)과 Chase 표(a/b 기호, FD 적용, 전부 a인 행)",
   "종속성 보존 판정 알고리즘((Z∩Ri)⁺∩Ri 반복), DKNF·6NF의 의미와 시간 데이터 활용"
  ],
  "concl": "무손실은 타협 불가, 종속성 보존은 제약 검사 비용과 맞바꿀 수 있으므로 실무에서는 BCNF/4NF를 기본으로 하고 보존 손실 시 3NF와 제약을 선택한다.",
  "kw": [
   "다치 종속",
   "4NF",
   "조인 종속",
   "5NF",
   "가짜 튜플",
   "Chase",
   "무손실 조인",
   "종속성 보존",
   "6NF"
  ]
 },
 "rel": [
  "md-normalization",
  "md-func-dep",
  "md-relational-algebra"
 ]
},
{
 "id": "md-denormalization",
 "s": "md",
 "area": "정규화",
 "title": "반정규화와 성능 설계",
 "kw": [
  "반정규화",
  "테이블 병합·분할",
  "중복 컬럼",
  "파생 컬럼",
  "통계 테이블",
  "머티리얼라이즈드 뷰",
  "생성 컬럼",
  "정합성 유지"
 ],
 "cues": [
  [
   "반정규화의 정의와 수행 절차 3단계는?",
   "정규화된 모델에 성능·단순화를 위해 의도적으로 중복·통합·분리를 도입하는 기법. 절차: ① 반정규화 대상 조사(범위 처리 빈도, 대량 범위 처리, 통계성 프로세스, 조인 테이블 수) ② 다른 방법 유도 검토(뷰, 클러스터링, 인덱스 조정, 애플리케이션·캐시) ③ 반정규화 적용(테이블·컬럼·관계). 대안으로 풀리면 반정규화하지 않는 것이 원칙이다."
  ],
  [
   "반정규화 기법을 테이블·컬럼·관계로 분류하면?",
   "① 테이블: 병합(1:1, 1:M, 슈퍼·서브타입), 분할(수직: 자주 쓰는 컬럼 분리, 수평: 행 범위 분리), 추가(중복·통계·이력·부분 테이블) ② 컬럼: 중복 컬럼, 파생 컬럼, 이력 테이블 컬럼 추가, PK에 의한 컬럼 추가(여러 의미를 담은 단일 PK의 일부 값을 일반 컬럼으로 중복), 응용 오작동 대비 컬럼 ③ 관계: 중복 관계 추가(여러 단계 조인 대신 직접 경로)."
  ],
  [
   "반정규화 전에 검토할 대안은?",
   "① 인덱스 조정(복합·커버링·부분 인덱스) ② 뷰(복잡성 은닉, 성능 자체는 원 질의와 같음) ③ 머티리얼라이즈드 뷰(결과 저장, 갱신 시점 관리) ④ 클러스터링·파티셔닝(물리 배치 개선) ⑤ 애플리케이션 캐시(Redis 등)·읽기 전용 복제본 ⑥ 질의 재작성·통계 갱신. 논리 모델을 건드리지 않고 해결되는지 먼저 본다."
  ],
  [
   "중복 데이터의 정합성을 유지하는 방법별 장단점은?",
   "① 트리거: 같은 트랜잭션에서 즉시 반영, 우회 불가에 가깝지만 숨은 로직·핫 로우 경합·대량 작업 성능 저하 ② 애플리케이션: 명시적이지만 모든 쓰기 경로가 지켜야 하고 누락 위험 ③ 배치: 쓰기 부하 없음, 대신 지연된 정합성과 불일치 탐지·보정 쿼리 필요. 행 내부 파생값은 생성 컬럼(GENERATED ALWAYS AS)이 가장 안전하다."
  ],
  [
   "통계 테이블과 머티리얼라이즈드 뷰의 차이, PostgreSQL MV 갱신의 특징은?",
   "통계 테이블은 직접 만든 테이블이라 트리거·배치로 증분 유지가 가능하지만 로직을 직접 관리해야 한다. MV는 정의 질의로 선언되며 PostgreSQL 코어는 REFRESH로 전체 재계산만 지원한다. REFRESH CONCURRENTLY는 읽기를 막지 않고 차분을 반영하지만 WHERE 없는 UNIQUE 인덱스가 필요하다. 즉시 증분 유지는 pg_ivm 같은 별도 확장의 영역이다."
  ],
  [
   "OLTP와 OLAP에서 정규화·반정규화 전략은 어떻게 다른가?",
   "OLTP는 짧은 쓰기 트랜잭션이 많아 3NF/BCNF로 이상 현상과 갱신 비용을 줄이고, 반정규화는 병목 조회에 한정한다. OLAP·DW는 읽기 위주라 스타 스키마(사실 테이블+반정규화된 차원), 집계 테이블, 와이드 테이블을 적극 쓰며, 칼럼 저장·압축이 중복의 공간 비용을 상쇄한다. 데이터 적재(ETL)가 단일 쓰기 경로라 정합성 관리도 쉽다."
  ]
 ],
 "notes": "## 1. 정의와 수행 절차\n- 반정규화(denormalization): 정규화로 얻은 무결성 일부를 **조회 성능·단순성과 맞바꾸는** 설계 결정. \"정규화를 안 한 것\"과 다르다 — 정규화된 모델을 기준선으로 두고 어떤 중복을 어떤 장치로 관리할지 명시한다.\n\n| 단계 | 내용 | 판단 근거 |\n|---|---|---|\n| ① 대상 조사 | 범위 처리 빈도, 대량 범위 처리, 통계성 프로세스, 조인 테이블 수 | 실행 계획, pg_stat_statements 상위 질의, SLO 위반 화면 |\n| ② 대안 검토 | 뷰, 클러스터링, 인덱스 조정, 애플리케이션·캐시, MV | 논리 모델 변경 없이 해결되는가 |\n| ③ 적용 | 테이블·컬럼·관계 반정규화 + 정합성 유지 장치 | 쓰기 비용·지연 허용치 |\n\n## 2. 기법 분류\n| 분류 | 기법 | 예 | 대가 |\n|---|---|---|---|\n| 테이블 병합 | 1:1, 1:M, 슈퍼·서브타입 | 주문+배송을 한 테이블로 | NULL 증가, 행 폭 증가 |\n| 테이블 분할 | 수직(컬럼), 수평(행) | 상품 상세 설명 분리, 연도별 분할 | 전체 조회 시 조인·UNION |\n| 테이블 추가 | 중복·통계·이력·부분 테이블 | 일별 매출 요약 | 갱신 경로 추가 |\n| 컬럼 | 중복·파생·이력 컬럼, PK에 의한 컬럼 추가, 오작동 대비 컬럼 | 주문 합계, 최신 여부 플래그 | 동기화 필요 |\n| 관계 | 중복 관계 추가 | 주문→고객 직접 FK(경유 조인 제거) | 경로 간 불일치 |\n\n## 3. 파생 컬럼과 중복 집계 컬럼의 유지\n~~~sql\nCREATE TABLE orders (order_id int PRIMARY KEY, customer text NOT NULL,\n  item_cnt int NOT NULL DEFAULT 0, total_amt numeric NOT NULL DEFAULT 0);   -- 반정규화 컬럼\nCREATE TABLE order_item (order_id int REFERENCES orders, line_no int, qty int NOT NULL, price numeric NOT NULL,\n  amt numeric GENERATED ALWAYS AS (qty * price) STORED,                      -- 파생 컬럼\n  PRIMARY KEY (order_id, line_no));\nCREATE FUNCTION sync_order() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN\n  IF TG_OP IN ('UPDATE', 'DELETE') THEN\n    UPDATE orders SET item_cnt = item_cnt - 1, total_amt = total_amt - OLD.amt WHERE order_id = OLD.order_id;\n  END IF;\n  IF TG_OP IN ('INSERT', 'UPDATE') THEN\n    UPDATE orders SET item_cnt = item_cnt + 1, total_amt = total_amt + NEW.amt WHERE order_id = NEW.order_id;\n  END IF;\n  RETURN NULL;\nEND $$;\nCREATE TRIGGER trg_sync AFTER INSERT OR UPDATE OR DELETE ON order_item FOR EACH ROW EXECUTE FUNCTION sync_order();\nINSERT INTO orders (order_id, customer) VALUES (1, 'kim'), (2, 'lee');\nINSERT INTO order_item (order_id, line_no, qty, price) VALUES (1, 1, 2, 1000), (1, 2, 1, 500), (2, 1, 3, 200);\nUPDATE order_item SET qty = 5 WHERE order_id = 1 AND line_no = 2;\nDELETE FROM order_item WHERE order_id = 2;\nSELECT order_id, item_cnt, total_amt FROM orders ORDER BY 1;   -- → (1, 2, 4500) (2, 0, 0)\nUPDATE order_item SET amt = 0 WHERE order_id = 1;   -- ERROR: column \"amt\" can only be updated to DEFAULT\n-- 트리거 우회(대량 적재 때 흔함) → 중복 값이 원천과 어긋남\nALTER TABLE order_item DISABLE TRIGGER trg_sync;\nINSERT INTO order_item (order_id, line_no, qty, price) VALUES (2, 1, 1, 700);\nALTER TABLE order_item ENABLE TRIGGER trg_sync;\n-- 배치 검증 쿼리: 원천 재계산과 비교(o.order_id가 PK라 o.total_amt를 GROUP BY 없이 쓸 수 있음 = 함수 종속)\nSELECT o.order_id, o.total_amt, coalesce(sum(i.amt), 0) AS actual\nFROM orders o LEFT JOIN order_item i USING (order_id)\nGROUP BY o.order_id HAVING o.total_amt <> coalesce(sum(i.amt), 0);   -- → 1행: (2, 0, 700)\n~~~\n- 생성 컬럼은 행 내부 파생값을 DB가 보장한다. PostgreSQL 16은 STORED만 지원하고, PostgreSQL 18(2025-09 릴리스)은 읽을 때 계산하는 VIRTUAL을 추가하고 기본값으로 바꿨다. MySQL은 VIRTUAL(기본)·STORED를 모두 지원한다.\n- 부모 집계 컬럼 트리거는 같은 주문의 동시 쓰기를 한 행에 직렬화(핫 로우)하고, 자식 행마다 부모 행의 새 버전을 만들어 MVCC 부담을 늘린다.\n\n## 4. 통계 테이블 대안: 머티리얼라이즈드 뷰\n~~~sql\nCREATE TABLE sales (id serial PRIMARY KEY, region text, amt int);\nINSERT INTO sales (region, amt) SELECT (ARRAY['seoul','busan','daegu'])[g % 3 + 1], g FROM generate_series(1, 30000) g;\nCREATE MATERIALIZED VIEW mv_region AS SELECT region, count(*) AS cnt, sum(amt) AS total FROM sales GROUP BY region;\nINSERT INTO sales (region, amt) VALUES ('seoul', 100);\nSELECT (SELECT cnt FROM mv_region WHERE region = 'seoul') AS mv, (SELECT count(*) FROM sales WHERE region = 'seoul') AS live;\n-- → (10000, 10001): 갱신 전까지 옛 값\nREFRESH MATERIALIZED VIEW CONCURRENTLY mv_region;   -- ERROR: cannot refresh materialized view \"public.mv_region\" concurrently\nCREATE UNIQUE INDEX ON mv_region (region);\nREFRESH MATERIALIZED VIEW CONCURRENTLY mv_region;   -- 읽기를 막지 않고 차분 반영\nSELECT cnt FROM mv_region WHERE region = 'seoul';   -- → 10001\n~~~\n- PostgreSQL 코어 MV는 정의 질의를 다시 실행하는 전체 재계산만 한다(CONCURRENTLY는 새 결과와 옛 결과의 차분만 적용해 읽기를 막지 않을 뿐 계산량은 그대로). 즉시 증분 유지가 필요하면 pg_ivm 같은 별도 확장(기반 테이블 AFTER 트리거로 같은 트랜잭션에서 반영)이나, 위 3절처럼 직접 유지하는 통계 테이블을 쓴다.\n- 갱신 주기 = 허용 가능한 지연(staleness)이다. 대시보드 5분 지연이 허용되면 MV + 주기적 REFRESH(pg_cron, 쿠버네티스 CronJob)가 트리거보다 단순하다.\n\n## 5. 정규화 vs 반정규화, OLTP vs OLAP\n| 관점 | 정규화 | 반정규화 |\n|---|---|---|\n| 목표 | 무결성, 갱신 단순화 | 조회 성능, 질의 단순화 |\n| 쓰기 비용 | 낮음(한 곳) | 높음(동기화) |\n| 읽기 비용 | 조인 증가 | 조인·집계 감소 |\n| 정합성 | 키·FK로 선언 | 트리거·앱·배치로 관리 |\n| 주 사용처 | OLTP(3NF/BCNF) | OLAP·DW(스타 스키마, 집계·와이드 테이블) |\n\n- 클라우드·쿠버네티스 운영 관점: 읽기 부하는 반정규화 전에 읽기 복제본·커넥션 풀·캐시로 흩을 수 있는지 먼저 본다. 반정규화 컬럼은 논리 복제·CDC로 하류에 전파되므로 원천과 파생 중 무엇이 기준(source of truth)인지 문서화한다. PostgreSQL 18은 생성 컬럼 값을 논리 복제로 보낼 수 있다(publish_generated_columns).\n\n> 기술사 포인트: \"대상 조사 → 대안 검토 → 적용 → 정합성 유지 장치 → 검증 쿼리\" 흐름으로 쓰고, 기법마다 맞바꾸는 비용(쓰기 증폭, 지연 정합성, 핫 로우)을 함께 적어야 '근거 있는 반정규화'로 채점된다.",
 "sum": "반정규화는 정규화된 모델을 기준으로 조회 성능을 위해 의도적 중복을 도입하는 결정이며, 대상 조사 → 대안(인덱스·뷰·MV·캐시) 검토 → 적용 순으로 한다. 테이블(병합·분할·추가)·컬럼(중복·파생)·관계 기법마다 쓰기 증폭과 정합성 비용이 따르므로 생성 컬럼·트리거·배치 검증 중 무엇으로 유지할지 함께 설계해야 한다. OLTP는 정규화 중심, OLAP는 스타 스키마·집계 테이블로 반정규화를 적극 쓴다.",
 "essay": {
  "q": "반정규화에 대하여 가. 정의와 수행 절차 나. 테이블·컬럼·관계 반정규화 기법 다. 중복 데이터의 정합성 유지 방안과 OLTP·OLAP별 적용 전략",
  "intro": "반정규화는 정규화로 확보한 무결성의 일부를 조회 성능과 맞바꾸는 의도적 설계로, 대안 검토와 정합성 유지 장치를 전제로 한다.",
  "body": [
   "정의와 절차: 대상 조사(범위 처리 빈도·대량 처리·통계성·조인 수) → 대안 검토(인덱스·뷰·클러스터링·MV·캐시) → 적용",
   "테이블 병합(1:1·1:M·슈퍼/서브타입)·분할(수직·수평)·추가(중복·통계·이력·부분), 컬럼(중복·파생·이력·PK 분리), 관계(중복 관계)",
   "정합성 유지: 생성 컬럼(GENERATED), 트리거(즉시·핫 로우), 애플리케이션(누락 위험), 배치(지연 정합성) + 불일치 검증 쿼리",
   "OLTP는 3NF/BCNF와 선택적 반정규화, OLAP는 스타 스키마·집계 테이블·MV, 정규화·반정규화 비교표"
  ],
  "concl": "반정규화는 측정된 병목에 한정해 적용하고, 기준 원천과 동기화 방식·검증 주기를 문서화해야 운영 중 무결성 부채가 되지 않는다.",
  "kw": [
   "대상 조사",
   "대안 검토",
   "테이블 분할",
   "중복 컬럼",
   "파생 컬럼",
   "통계 테이블",
   "트리거",
   "머티리얼라이즈드 뷰",
   "스타 스키마"
  ]
 },
 "rel": [
  "md-normalization",
  "tx-tuning",
  "ad-dw"
 ]
}
);
