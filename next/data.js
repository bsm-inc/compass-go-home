// 見本のデータ。実在の受講生の名前・数字・お客様の情報・Slackの本文は入れない。数字はすべてつくりもの。
window.SAMPLE = {
  me: 'メンバーS',
  team: 'チームA',
  members: ['メンバーS', 'メンバーA', 'メンバーB', 'メンバーD', 'メンバーF', 'メンバーH'],
  // 今週のシートを出した仲間（自分は記録から決まる）。金額はチームには出さない
  sheetDone: ['メンバーA', 'メンバーD', 'メンバーF'],

  // 講座・合宿・提出期限（見本の日程。今日から何日後か）。3期の日程が届いたら差し替える
  schedule: [
    { in: 3, kind: '提出', title: '課題：体験セッションの録画を1本（Slackで提出）' },
    { in: 4, kind: '講座', title: '第6回講座「決断を扱う」' },
    { in: 11, kind: '提出', title: '課題：チェックシート2枚（うち1枚は他者評価つき）' },
    { in: 18, kind: '合宿', title: '中間合宿（1泊2日）' },
    { in: 46, kind: '講座', title: '最終講義' }
  ],

  // 週の並び（見本）。cur が今週
  weeks: ['WEEK1', 'WEEK2', 'WEEK3', 'WEEK4', 'WEEK5'],
  cur: 4,
  // 期のゴール（見本の初期値）
  term: {
    finalQual: '自分の言葉で理想の未来を語れるコーチになる', finalQuant: '体験セッション10回・成約3人',
    earlyQual: '毎週1回はセールスの場に立つ', earlyQuant: '体験セッション4回',
    amount: 900000, deals: 3, trials: 10
  },
  // これまでの週（見本）。今週（WEEK5）は空で始まる
  pastWeeks: {
    WEEK1: { surface: '何から始めればいいか分からない', essence: '断られるのがこわくて声をかけられない', action: '知人3人に近況をきく連絡をする', ac: [1, 1, 0], did: '2人に連絡した', gain: '1人と話す日が決まった', amount: 0, deals: 0, trials: 0, done: true },
    WEEK2: { surface: '体験セッションに誘う言葉が出ない', essence: '自分のサービスに自信が持てていない', action: '体験セッションの案内文を1本つくり、2人に送る', ac: [1, 1, 1], did: '案内文をつくって2人に送った', gain: '体験セッション1回', amount: 0, deals: 0, trials: 1, done: true },
    WEEK3: { surface: '値段を言う前に話が終わる', essence: '値段を言うと嫌われると思っている', action: '値段を言う練習を仲間と2回する', ac: [1, 1, 1], did: '練習1回・体験セッション2回', gain: '1人が前向きに検討中', amount: 0, deals: 0, trials: 2, done: true },
    WEEK4: { surface: '決断の場面で待ってしまう', essence: '相手の可能性を相手以上に信じきれていない', action: '体験セッション2回で、決断の問いを必ず1つ入れる', ac: [1, 1, 1], did: '体験セッション2回', gain: '成約1人', amount: 300000, deals: 1, trials: 2, done: true }
  },

  // これまでのチェックシート（見本）。〇の数だけを持つ（中身は持たない）
  pastChecks: [
    { date: '3週前', selfPre: 6, selfDur: 5, otherDur: 4, gap: 3, one: '値段を言ったあと、5秒だまって待つ' },
    { date: '2週前', selfPre: 8, selfDur: 6, otherDur: 6, gap: 2, one: '最初の5分で「何のための時間か」を合意する' },
    { date: '先週', selfPre: 9, selfDur: 8, otherDur: 7, gap: 2, one: '決断の前に、不安を1つ言葉にしてもらう' }
  ],
  // 他者評価を返したときの見本の答え（自分の〇✕と少しずれる）
  otherSample: { s1: '〇', s2: '〇', s3: '✕', s4: '✕', s5: '〇', s6: '✕', s7: '〇', s8: '✕', s9: '〇', cx2: '〇', cx3: '〇', cx4: '✕', cx5: '〇' },
  // 仲間から頼まれた他者評価（見本）
  peerAsks: [{ from: 'メンバーB', date: '昨日', note: '実施中の13項目だけ見てほしい' }],
  peerSelf: { s1: '〇', s2: '〇', s3: '〇', s4: '✕', s5: '〇', s6: '✕', s7: '〇', s8: '✕', s9: '✕', cx2: '〇', cx3: '〇', cx4: '〇', cx5: '✕' },

  // Slackの動き（見本の数字。本文は持たない）。古い週 → 今週
  slack: { weeks: ['4週前', '3週前', '2週前', '先週', '今週'], post: [2, 3, 1, 4, 2], reply: [3, 5, 4, 6, 3], react: [8, 10, 7, 12, 6] },
  // オンクラスのレッスン一覧（レッスン名は見本）
  lessons: [
    ['l1', '第1回', 'GOAL設定とエフィカシー'], ['l2', '第2回', '場をつくる'], ['l3', '第3回', '理想の未来を描く'],
    ['l4', '第4回', '本質課題と認知の変容'], ['l5', '第5回', '解決策と値段の伝え方'], ['l6', '第6回', '決断を扱う'],
    ['l7', '第7回', '実行を完遂する'], ['l8', '第8回', 'コンテキストを整える']
  ],
  lessonsSeen: ['l1', 'l2', 'l3', 'l4'],

  // 「おかえり」で選ぶ止まった理由と、次の小さな1歩
  pauseReasons: ['忙しかった', 'こわかった', '体調や家のこと', '何をすればいいか分からない'],
  nextStepFor: {
    '忙しかった': '今週のシートの「表面課題」だけ1行書く',
    'こわかった': 'チェックシートを開いて、前回の「次に体現する1つ」を読むだけ',
    '体調や家のこと': '戻る日を決めるだけでOK（ゼロでも大丈夫）',
    '何をすればいいか分からない': 'オンクラスのレッスンを1本だけ見る'
  },

  // 運営の入口（見本）。1人1行。成績の数字は持たない
  staff: [
    { who: 'メンバーA', sheet: true, checks: 3, waiting: 0, slack: 9, seen: 6, lastOpen: 0 },
    { who: 'メンバーB', sheet: false, checks: 1, waiting: 1, slack: 2, seen: 3, lastOpen: 6 },
    { who: 'メンバーD', sheet: true, checks: 2, waiting: 1, slack: 11, seen: 5, lastOpen: 1 },
    { who: 'メンバーF', sheet: true, checks: 4, waiting: 0, slack: 14, seen: 8, lastOpen: 0 },
    { who: 'メンバーH', sheet: false, checks: 0, waiting: 0, slack: 0, seen: 1, lastOpen: 12 },
    { who: 'メンバーK', sheet: false, checks: 2, waiting: 0, slack: 5, seen: 4, lastOpen: 2 },
    { who: 'メンバーM', sheet: true, checks: 1, waiting: 2, slack: 3, seen: 2, lastOpen: 3 }
  ]
};
