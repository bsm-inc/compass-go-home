// GOALマネジメントシートの項目の定義（段1は NEXT 2期のシート「原本(最新)」の項目を仮に置く）。
// 新方式のシートが NEXT 運営から届いたら、このファイルだけ差し替える。画面（app.js）は この定義を読んで欄を並べる。
// 決まり：金額は本人と運営だけ（team:false）。チームの一覧には出さない。
window.GOAL_SCHEMA = {
  version: '2期の仮置き（2026-12-03）',
  rule: '日曜 23:59 までに、その週のシートを書く',
  // 期のゴール（期のはじめに1回決める。途中で直してもよい）
  term: [
    { key: 'finalQual', label: '個人GOAL（定性）', until: '最終講義まで', type: 'text', ph: '例：自分の言葉で理想の未来を語れるコーチになる' },
    { key: 'finalQuant', label: '個人GOAL（定量）', until: '最終講義まで', type: 'text', ph: '例：体験セッション10回・成約3人' },
    { key: 'earlyQual', label: '個人GOAL（定性）', until: '早期期間まで', type: 'text', ph: '例：毎週1回はセールスの場に立つ' },
    { key: 'earlyQuant', label: '個人GOAL（定量）', until: '早期期間まで', type: 'text', ph: '例：体験セッション4回' }
  ],
  // 数字のGOAL（期間中の合計で見る）
  numbers: [
    { key: 'amount', label: '金額', unit: '円', team: false },
    { key: 'deals', label: '成約人数', unit: '人', team: true },
    { key: 'trials', label: '体験セッション', unit: '回', team: true }
  ],
  // 毎週書くこと
  week: [
    { key: 'surface', label: '表面課題', type: 'area', ph: '今いちばん困っていること（見えている問題）' },
    { key: 'essence', label: '本質課題', type: 'area', ph: 'その奥で、GOALの実現を止めているもの' },
    { key: 'action', label: 'アクションプラン', type: 'area', ph: '今週やること（いつ・何を・何回）' },
    { key: 'did', label: '実行したアクション', type: 'area', ph: '実際にやったこと（振り返り）', review: true },
    { key: 'gain', label: '得られた成果', type: 'area', ph: '数字・気づき・相手の反応など（お客様の名前は書かない）', review: true }
  ],
  // アクションプランに添える3つの条件（シートの書き方の決まり）
  actionChecks: ['100%コントロール可能', '定量的', 'GOALに効果的'],
  // 前の週から引き継ぐ欄
  carry: ['surface', 'essence', 'action']
};
