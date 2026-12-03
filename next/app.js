// NEXT GO! 段1の見本（2026-12-03 NEXT GO!-005）。保存はこの端末の中だけ（localStorage）。
// タブ：きょう・ゴール・チェック・うごき・マイ ＋ 運営の入口（?view=staff か #staff）。
// 守ること：受講生あての自動通知は入れない／お客様の情報は預からない／受講生の文をAIに送らない／順位を出さない。
(() => {
  const D = window.SAMPLE, G = window.GOAL_SCHEMA, C = window.CHECK_SCHEMA;
  const KEY = 'nextgo-v3';
  const PV_VER = (window.GO_PRIVACY || {}).ver || '2026-12-02';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const yen = n => (+n || 0).toLocaleString('ja-JP');
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const KEEP = ['agreed', 'term', 'weeks', 'checks', 'seen', 'backDay', 'reviewed', 'schedView'];
  const S = Object.assign({
    agreed: false, tab: 'today', term: Object.assign({}, D.term), weeks: {}, wk: D.cur, weekMode: 'edit',
    checks: [], cur: null, phase: 'pre', seen: D.lessonsSeen.slice(), welcome: false, reason: '', backDay: '',
    review: null, reviewed: 0, schedView: 'list', calOff: 0, calDay: null, toast: ''
  }, load(), { toast: '', cur: null, review: null, calOff: 0, calDay: null });
  if (S.agreed && window.GoPrivacy && !GoPrivacy.agreed()) S.agreed = false;
  const save = () => { try { const o = {}; KEEP.forEach(k => { o[k] = S[k]; }); localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
  const $ = id => document.getElementById(id);
  let STAFF = new URLSearchParams(location.search).get('view') === 'staff' || location.hash === '#staff';
  window.addEventListener('hashchange', () => { STAFF = new URLSearchParams(location.search).get('view') === 'staff' || location.hash === '#staff'; window.scrollTo(0, 0); draw(); });

  // ---- 週のシート ----
  const wkName = i => D.weeks[i];
  const emptyWeek = () => ({ surface: '', essence: '', action: '', ac: [0, 0, 0], did: '', gain: '', amount: '', deals: '', trials: '', done: false });
  function week(i) {
    const n = wkName(i);
    if (!S.weeks[n]) S.weeks[n] = JSON.parse(JSON.stringify(D.pastWeeks[n] || emptyWeek()));
    return S.weeks[n];
  }
  const total = k => D.weeks.reduce((a, _, i) => a + (+week(i)[k] || 0), 0);
  const curWeek = () => week(D.cur);
  // 次の日曜 23:59 までの残り
  function deadline() {
    const now = new Date(), end = new Date(now);
    end.setDate(now.getDate() + ((7 - now.getDay()) % 7)); end.setHours(23, 59, 0, 0);
    if (end < now) end.setDate(end.getDate() + 7);
    const h = Math.floor((end - now) / 3600000);
    return h >= 24 ? `あと${Math.floor(h / 24)}日と${h % 24}時間` : `あと${h}時間`;
  }

  // ---- チェックシート ----
  const allItems = () => C.phases.flatMap(p => p.groups.flatMap(g => g.items.map(it => ({ phase: p.key, key: it[0], title: it[1], desc: it[2] }))));
  const newCheck = () => ({ id: Date.now(), at: (d => `${d.getMonth() + 1}/${d.getDate()}`)(new Date()), vals: {}, after: Array(8).fill(''), req: 'none', to: 'メンバーD', done: false });
  const getCheck = () => S.checks.find(c => c.id === S.cur);
  const v = (c, k) => c.vals[k] || (c.vals[k] = {});
  function counts(c) {
    const r = { pre: 0, during: 0, otherDur: 0, gap: 0 };
    allItems().forEach(it => {
      const x = c.vals[it.key] || {};
      if (x.self === '〇') r[it.phase]++;
      if (it.phase === 'during' && x.other === '〇') r.otherDur++;
      if (x.self && x.other && x.self !== x.other) r.gap++;
    });
    return r;
  }
  function lastOne() {
    const mine = S.checks.filter(c => c.done && c.after[C.heroAfter]).slice(-1)[0];
    return mine ? mine.after[C.heroAfter] : D.pastChecks[D.pastChecks.length - 1].one;
  }
  const history = () => D.pastChecks.map(p => ({ date: p.date, self: p.selfPre + p.selfDur, other: p.otherDur, gap: p.gap }))
    .concat(S.checks.filter(c => c.done).map(c => { const r = counts(c); return { date: c.at, self: r.pre + r.during, other: r.otherDur, gap: r.gap }; }));

  // 調子のいい人：今週のシートを出していて、チェックも付けている
  const onRoll = () => curWeek().done && S.checks.some(c => c.done);

  const toast = () => S.toast ? `<div class="toast">${esc(S.toast)}</div>` : '';
  const TABS = [['today', 'きょう'], ['goal', 'ゴール'], ['check', 'チェック'], ['move', 'うごき'], ['my', 'マイ']];

  function consent() {
    return `<div class="c nv"><div class="s">はじめる前に</div><div class="big">書いたら、そのまま見えている。</div>
      <div class="s" style="margin-top:6px">NEXTの毎週のシートとチェックシートを、このアプリ1つで。比べる相手は先週までの自分です。順位は出しません。</div></div>
      <div class="c"><h3>見える範囲</h3>
      <label class="ck"><input type="checkbox" id="c1"><span>今週のシートを出したかどうかは、チームのみんなに見えます。金額は、自分と運営だけに見えます</span></label>
      <label class="ck"><input type="checkbox" id="c2"><span>チェックシートは、自分と、他者評価を頼んだ相手と、運営だけが読めます</span></label>
      <label class="ck"><input type="checkbox" id="c3"><span>お客様の名前や事情は書きません。アプリはお客様の情報を預かりません</span></label>
      <label class="ck"><input type="checkbox" id="c4"><span>つらい気持ちを書いたときは、運営がそっと連絡することがあります</span></label>
      <label class="ck"><input type="checkbox" id="c5"><span>利用規約と個人情報の扱い（株式会社COMPASS・版 ${esc(PV_VER)}）を読んで、同意します</span></label>
      <div class="s"><button type="button" class="lnk" data-gpv="terms">利用規約を読む</button>　<button type="button" class="lnk" data-gpv="policy">個人情報の扱いを読む</button></div>
      <button class="btn" data-agree disabled id="agree">わかった、はじめる</button></div>`;
  }

  // ---- きょう ----
  function todayOne() {
    const w = curWeek();
    if (!w.action) return ['今週のアクションを1行だけ書く', 'goal'];
    if (!S.checks.some(c => c.done)) return ['前回の「次に体現する1つ」を読んで、チェックシートを1枚開く', 'check'];
    if (!w.done) return ['今週のシートの振り返りを書いて出す', 'goal'];
    return ['仲間の他者評価を1つ引き受ける', 'check'];
  }
  function today() {
    if (S.welcome) return welcome();
    const w = curWeek(), [one, go] = todayOne();
    const stepped = new Set(D.sheetDone); if (w.done) stepped.add(D.me);
    const n = D.members.filter(m => stepped.has(m)).length;
    return `${toast()}
      <div class="c nv"><div class="s">今週のシートの締め切り（日曜 23:59）</div><div class="big">${w.done ? '今週のシート、出せました！' : esc(deadline())}</div>
        <div class="s" style="margin-top:4px">${w.done ? 'おつかれさま。来週の自分にバトンが渡りました' : 'アプリから通知は送りません。開いたときに見える残り時間です'}</div></div>
      <div class="c hero"><h3>今日の1つ <small>小さくてOK</small></h3><div class="one">${esc(one)}</div>
        <button class="btn" data-tab="${go}">やってみる</button></div>
      <div class="c"><h3>今週のゴールとアクション <small>${esc(wkName(D.cur))}</small></h3>
        <div class="kv"><span>期のGOAL</span><b>${esc(S.term.finalQuant || 'まだ')}</b></div>
        <div class="kv"><span>今週のアクション</span><b>${esc(w.action || 'まだ書いていません')}</b></div>
        <div class="kv"><span>次に体現する1つ</span><b>${esc(lastOne())}</b></div></div>
      <div class="c"><h3>これからの予定 <span class="seg2">${[['list', '一覧'], ['cal', 'カレンダー']].map(([k, l]) => `<button class="${S.schedView === k ? 'on' : ''}" data-sched="${k}">${l}</button>`).join('')}</span></h3>
        ${S.schedView === 'cal' ? calendar() : D.schedule.map(schedRow).join('')}
        <div class="s" style="margin-top:6px">見本の日程です。NEXT 3期の日程が届いたら差し替えます</div></div>
      <div class="c"><h3>${esc(D.team)}の今週 <small>シートを出した人</small></h3>
        <div class="dots">${D.members.map(m => `<div class="dot"><i class="${stepped.has(m) ? 'on' : ''}"></i>${esc(m.replace('メンバー', ''))}</div>`).join('')}</div>
        <div class="s" style="margin-top:6px">${n === D.members.length ? '全員点灯！チームで今週クリア 🎉' : `${n} / ${D.members.length}人。あと${D.members.length - n}人で全員点灯`}　金額は出しません</div></div>
      ${onRoll() ? `<div class="c"><h3>調子のいいあなたへ</h3><div class="s">仲間のチェックシートに他者評価を返すと、チームの力になります</div><button class="btn ghost" data-tab="check">他者評価を引き受ける</button></div>` : ''}
      <div class="c"><button class="btn ghost" data-welcome>（見本）しばらく止まっていた人の画面を見る</button></div>`;
  }
  const schedRow = e => `<div class="li"><span class="th ${e.kind === '提出' ? 'gold' : ''}">${esc(e.kind)}</span><div><b>${esc(e.title)}</b><span class="s">${dayLabel(e.in)}</span></div><span class="days">${e.in ? `あと<b>${e.in}</b>日` : '<b>今日</b>'}</span></div>`;
  const ymd = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  // 月のカレンダー（日曜はじまり）。予定のある日を押すと、その日の予定が下に出る
  function calendar() {
    const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + S.calOff, 1);
    const evs = {}; D.schedule.forEach(e => { const d = new Date(); d.setDate(d.getDate() + e.in); (evs[ymd(d)] = evs[ymd(d)] || []).push(e); });
    const start = new Date(first); start.setDate(1 - first.getDay());
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      if (i >= 35 && d.getMonth() !== first.getMonth()) break;
      const k = ymd(d), es = evs[k] || [], out = d.getMonth() !== first.getMonth();
      cells.push(`<button class="cd ${out ? 'out' : ''} ${k === ymd(now) ? 'today' : ''} ${S.calDay === k ? 'sel' : ''}" ${es.length ? `data-calday="${k}"` : 'disabled'}><span>${d.getDate()}</span>${es.map(e => `<i class="ev ${e.kind === '提出' ? 'k-sub' : e.kind === '合宿' ? 'k-camp' : 'k-lec'}">${esc(e.kind)}</i>`).join('')}</button>`);
    }
    const sel = S.calDay && evs[S.calDay];
    return `<div class="calbar"><button class="pick" data-calgo="-1" ${S.calOff > 0 ? '' : 'disabled'}>◀</button><b>${first.getFullYear()}年${first.getMonth() + 1}月</b><button class="pick" data-calgo="1" ${S.calOff < 2 ? '' : 'disabled'}>▶</button></div>
      <div class="cal">${'日月火水木金土'.split('').map(w => `<span class="wd">${w}</span>`).join('')}${cells.join('')}</div>
      <div class="legend" style="margin-top:6px"><span><i class="k-lec"></i>講座</span><span><i class="k-sub"></i>提出</span><span><i class="k-camp"></i>合宿</span></div>
      ${sel ? sel.map(schedRow).join('') : '<div class="s" style="margin-top:6px">色のついた日を押すと、中身が出ます</div>'}`;
  }
  function dayLabel(n) { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getMonth() + 1}/${d.getDate()}（${'日月火水木金土'[d.getDay()]}）`; }

  function welcome() {
    const r = S.reason;
    return `<div class="c welcome"><div class="s">おかえり</div><div class="big">戻ってきてくれて、うれしい</div>
      <div class="s" style="margin-top:4px">責める画面ではありません。いまの自分に合う1歩を1つだけ</div></div>
      <div class="c"><h3>止まっていた理由に近いのは？</h3><div class="chips">
      ${D.pauseReasons.map(x => `<button class="chip ${r === x ? 'on' : ''}" data-reason="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      ${r ? `<div class="q">次の1歩：<b>${esc(D.nextStepFor[r])}</b></div>` : ''}
      <div class="s" style="margin-top:6px">つらい気持ちを話したいときは、運営に直接どうぞ。アプリには書かなくて大丈夫です</div></div>
      <div class="c"><h3>お休みする</h3><div class="s">戻る日を決めておけます。チームには「お休み中」とだけ出ます</div>
      <div class="f4"><span class="s">戻る日</span><input id="back" type="date" value="${esc(S.backDay)}"></div>
      <div class="s">${S.backDay ? esc(S.backDay) + ' に戻る予定。それまでの約束はゼロでOK' : ''}</div></div>
      <button class="btn" data-welcome-done>きょうへ戻る</button>`;
  }

  // ---- ゴール（GOALマネジメントシート） ----
  function goal() {
    if (S.weekMode === 'row') return weekRow();
    const i = S.wk, w = week(i), name = wkName(i), prev = i > 0 ? week(i - 1) : null;
    const cum = k => total(k), tgt = k => +S.term[k] || 0;
    const rate = cum('trials') ? Math.round(cum('deals') / cum('trials') * 100) + '%' : '—';
    const gapTxt = (k, unit) => { const g = tgt(k) - cum(k); return g > 0 ? `あと${k === 'amount' ? yen(g) : g}${unit}` : '届きました 🎉'; };
    const emptyNow = !G.carry.some(k => w[k]);
    return `${toast()}
      <div class="c nv"><div class="s">期間中の累計（自動）</div>
        <div class="nums">${G.numbers.map(n => `<div><span class="s">${esc(n.label)}${n.team ? '' : ' 🔒'}</span><b>${n.key === 'amount' ? yen(cum(n.key)) : cum(n.key)}</b><span class="s">${esc(n.unit)}・${gapTxt(n.key, n.unit)}</span></div>`).join('')}</div>
        <div class="s" style="margin-top:6px">成約率（自動）：<b style="color:#fff">${rate}</b>　🔒＝自分と運営だけに見える</div></div>
      <div class="c"><h3>期のゴール <small>期のはじめに決める</small></h3>
        ${G.term.map(t => `<label class="fl"><span class="s">${esc(t.label)}<em>${esc(t.until)}</em></span><input data-term="${t.key}" value="${esc(S.term[t.key])}" placeholder="${esc(t.ph)}"></label>`).join('')}
        <div class="n3">${G.numbers.map(n => `<label class="fl"><span class="s">${esc(n.label)}のGOAL${n.team ? '' : ' 🔒'}</span><input data-term="${n.key}" inputmode="numeric" value="${esc(S.term[n.key])}"></label>`).join('')}</div></div>
      <div class="wkbar"><button class="pick" data-wk-go="-1" ${i ? '' : 'disabled'}>◀</button><b>${esc(name)}${i === D.cur ? '（今週）' : ''}</b><button class="pick" data-wk-go="1" ${i < D.weeks.length - 1 ? '' : 'disabled'}>▶</button>
        <button class="pick" data-weekmode="row">週を並べて見る</button></div>
      ${emptyNow && prev ? `<div class="c"><div class="s">先週の表面課題・本質課題・アクションを引き継げます</div><button class="btn ghost" data-carry>先週から引き継ぐ</button></div>` : ''}
      <div class="c"><h3>${esc(name)}のシート <small>${w.done ? '出した ✓' : G.rule}</small></h3>
        ${G.week.filter(f => !f.review).map(f => `<label class="fl"><span class="s">${esc(f.label)}</span><textarea data-wf="${f.key}" placeholder="${esc(f.ph)}">${esc(w[f.key])}</textarea></label>`).join('')}
        <div class="s">アクションの3つの条件</div><div class="chips">${G.actionChecks.map((t, k) => `<button class="chip ${w.ac[k] ? 'on' : ''}" data-ac="${k}">${w.ac[k] ? '✓ ' : ''}${esc(t)}</button>`).join('')}</div>
        <h3 style="margin-top:14px">振り返り</h3>
        ${G.week.filter(f => f.review).map(f => `<label class="fl"><span class="s">${esc(f.label)}</span><textarea data-wf="${f.key}" placeholder="${esc(f.ph)}">${esc(w[f.key])}</textarea></label>`).join('')}
        <div class="s">この週の実績</div>
        <div class="n3">${G.numbers.map(n => `<label class="fl"><span class="s">${esc(n.label)}${n.team ? '' : ' 🔒'}</span><input data-wf="${n.key}" inputmode="numeric" value="${esc(w[n.key])}" placeholder="0"></label>`).join('')}</div>
        <button class="btn" data-week-done ${w.done ? 'disabled' : ''}>${w.done ? '出しました ✓（直すとまた出せます）' : 'この週のシートを出す'}</button>
        ${!w.done && !w.action ? '<div class="s" style="margin-top:4px">全部そろってなくても出せます。アクションが1行あればOK</div>' : ''}</div>`;
  }
  function weekRow() {
    return `<div class="wkbar"><b>週を並べて見る</b><button class="pick" data-weekmode="edit">1週ずつ書く</button></div>
      <div class="row-scroll"><table class="wkt"><tr><th></th>${D.weeks.map(n => `<th>${esc(n)}</th>`).join('')}</tr>
      ${['surface', 'essence', 'action', 'did', 'gain'].map(k => `<tr><th>${esc(G.week.find(f => f.key === k).label)}</th>${D.weeks.map((_, i) => `<td>${esc(week(i)[k]) || '<span class="s">—</span>'}</td>`).join('')}</tr>`).join('')}
      ${G.numbers.map(n => `<tr><th>${esc(n.label)}</th>${D.weeks.map((_, i) => `<td class="num">${n.key === 'amount' ? yen(week(i)[n.key]) : (+week(i)[n.key] || 0)}</td>`).join('')}</tr>`).join('')}
      </table></div><div class="s" style="margin-top:8px">アクションと成果の流れを、1画面で。横にずらすと全部の週が見えます</div>`;
  }

  // ---- チェック（セールスのチェックシート） ----
  function check() {
    if (S.review) return review();
    const c = getCheck();
    if (!c) return checkList();
    return checkEdit(c);
  }
  function checkList() {
    const mine = S.checks.slice().reverse();
    return `${toast()}
      <div class="c nv"><div class="s">前回決めた「次に体現する1つ」</div><div class="big sm">${esc(lastOne())}</div>
        <button class="btn" data-check-new>セールスのあとに、新しい1枚を始める</button></div>
      <div class="c"><h3>このシートについて</h3><div class="s">${esc(C.purpose)} ✕が多くても大丈夫です。</div></div>
      <div class="c ${onRoll() ? 'gold-b' : ''}"><h3>仲間から頼まれた他者評価 <small>${D.peerAsks.length - (S.reviewed ? 1 : 0)}件</small></h3>
        ${S.reviewed ? '<div class="s">返しました。ありがとう！🎉</div>' : D.peerAsks.map(a => `<div class="li"><span class="th">他</span><div><b>${esc(a.from)}</b><span class="s">${esc(a.date)}・${esc(a.note)}</span></div><button class="pick" data-review>引き受ける</button></div>`).join('')}
        ${onRoll() ? '<div class="s" style="margin-top:6px">調子のいいあなたの目が、仲間の次の1歩になります</div>' : ''}</div>
      <div class="c"><h3>わたしのシート <small>${S.checks.length + D.pastChecks.length}枚</small></h3>
        ${mine.map(c => { const r = counts(c); return `<div class="li"><span class="th">${c.done ? '✓' : '…'}</span><div><b>${esc(c.at)}${c.done ? '' : '（書きかけ）'}</b><span class="s">〇 ${r.pre + r.during}／25・他者評価 ${reqLabel(c.req)}</span></div><button class="pick" data-check-open="${c.id}">開く</button></div>`; }).join('')}
        ${D.pastChecks.slice().reverse().map(p => `<div class="li"><span class="th">✓</span><div><b>${esc(p.date)}（見本）</b><span class="s">次に体現する1つ：${esc(p.one)}</span></div><span></span></div>`).join('')}</div>`;
  }
  const reqLabel = r => ({ none: 'まだ頼んでいない', asked: '頼んだ', arrived: '相手に届いた', returned: '返ってきた' }[r]);
  function itemCard(c, it, mode) {
    const x = c ? (c.vals[it.key] || {}) : {};
    const diff = C.diff(x.self, x.other), jd = C.judge(x.self, x.other);
    const ox = (k, val, attr) => `<div class="ox">${['〇', '✕'].map(s => `<button class="${val === s ? (s === '〇' ? 'o' : 'x') : ''}" ${attr}="${it.key}" data-val="${s}">${s}</button>`).join('')}</div>`;
    return `<div class="item"><div class="it-h"><div><b>${esc(it.title)}</b>${it.desc ? `<span class="s">${esc(it.desc)}</span>` : ''}</div>${ox('self', x.self, 'data-self')}</div>
      <details ${x.fact || x.reaction ? 'open' : ''}><summary>${esc(C.cols.fact.label)}・${esc(C.cols.reaction.label)}を書く</summary>
        <textarea data-cv="${it.key}|fact" placeholder="${esc(C.cols.fact.ph)}">${esc(x.fact)}</textarea>
        <textarea data-cv="${it.key}|reaction" placeholder="${esc(C.cols.reaction.ph)}">${esc(x.reaction)}</textarea></details>
      ${x.other ? `<div class="other"><span class="s">他者評価</span><b class="${x.other === '〇' ? 'g' : 'r'}">${x.other}</b>${x.reason ? `<span class="s">${esc(x.reason)}</span>` : ''}
        ${jd ? `<span class="tag ${jd === '認識ズレなし' ? 'ok' : 'warn'}">${esc(diff)}・${esc(jd)}</span>` : '<span class="tag">自己評価を付けると、ズレが出ます</span>'}</div>` : ''}</div>`;
  }
  function checkEdit(c) {
    const ph = S.phase, r = counts(c);
    const PH = [['pre', '実施前'], ['during', '実施中'], ['after', '実施後'], ['sum', 'まとめ']];
    let body = '';
    if (ph === 'pre' || ph === 'during') {
      const p = C.phases.find(x => x.key === ph);
      body = p.groups.map(g => `<div class="grp">${esc(g.label)}</div>` + g.items.map(it => itemCard(c, { key: it[0], title: it[1], desc: it[2] })).join('')).join('')
        + `<div class="s" style="margin:6px 2px">〇の数：自己評価 ${r[ph]}／${p.total}${ph === 'during' && c.req === 'returned' ? `・他者評価 ${r.otherDur}／13` : ''}</div>`;
    } else if (ph === 'after') {
      body = `<div class="c"><div class="s">8つの問いに沿って振り返ります。評価点ではなく、次回体現する具体的な行動をはっきりさせるのが目的です。</div></div>`
        + C.after.map((q, k) => `<div class="c ${k === C.heroAfter ? 'hero' : ''}"><h3>${esc(q)}${k === C.heroAfter ? ' <small>いちばん大事</small>' : ''}</h3><textarea data-after="${k}" placeholder="${k === C.heroAfter ? '次のセールスで、必ず体現する行動を1つ' : 'お客様の名前や事情は伏せて'}">${esc(c.after[k])}</textarea></div>`).join('');
    } else {
      const one = c.after[C.heroAfter];
      body = `<div class="c hero"><div class="s">次回、必ず体現する一つの行動</div><div class="one big-one">${one ? esc(one) : '<span class="s">「実施後」の7番に書くと、ここに出ます</span>'}</div>
          <div class="s" style="margin-top:6px">次の1枚を開くと、いちばん上にこれが出ます</div></div>
        <div class="c"><h3>今回の〇の数 <small>点数より、次の1つ</small></h3>
          <div class="kv"><span>実施前（自己）</span><b>${r.pre}／12</b></div><div class="kv"><span>実施中（自己）</span><b>${r.during}／13</b></div>
          ${c.req === 'returned' ? `<div class="kv"><span>実施中（他者）</span><b>${r.otherDur}／13</b></div><div class="kv"><span>自己と他者のズレ</span><b>${r.gap}項目</b></div>` : ''}
          <div class="s" style="margin-top:6px">✕は「次に伸びるところ」の印です</div></div>
        <button class="btn" data-check-done ${one ? '' : 'disabled'}>${c.done ? '保存しました ✓' : 'この1枚を終える'}</button>`;
    }
    return `${toast()}
      <div class="c pin"><span class="s">前回の「次に体現する1つ」</span><b>${esc(lastOneBefore(c))}</b></div>
      <div class="seg">${PH.map(([k, l]) => `<button class="${ph === k ? 'on' : ''}" data-phase="${k}">${l}</button>`).join('')}</div>
      ${ph !== 'sum' ? reqBox(c) : ''}
      ${body}
      <button class="btn ghost" data-check-close>一覧へ戻る（書いた分は残ります）</button>`;
  }
  function lastOneBefore(c) {
    const prev = S.checks.filter(x => x.done && x.id !== c.id && x.after[C.heroAfter]).slice(-1)[0];
    return prev ? prev.after[C.heroAfter] : D.pastChecks[D.pastChecks.length - 1].one;
  }
  function reqBox(c) {
    const st = ['asked', 'arrived', 'returned'], k = st.indexOf(c.req);
    return `<div class="c"><h3>他者評価 <small>仲間かメンターに頼む</small></h3>
      <div class="steps3">${['頼んだ', '届いた', '返ってきた'].map((l, i) => `<span class="${k >= i ? 'on' : ''}">${l}</span>`).join('<i>›</i>')}</div>
      ${c.req === 'none' ? `<div class="f4"><span class="s">相手</span><select id="req-to">${D.members.filter(m => m !== D.me).map(m => `<option ${c.to === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></div>
        <button class="btn ghost" data-req>${esc(c.to)}に頼む（アプリの中だけ）</button>`
      : c.req === 'returned' ? `<div class="s">${esc(c.to)}から返ってきました。実施中の項目に〇✕と理由が付いています</div>`
      : `<div class="s">${esc(c.to)}に${c.req === 'asked' ? '頼みました' : '届きました'}。返ってくるのを待っています</div><button class="pick" data-req-next>（見本）次へ進める</button>`}</div>`;
  }
  function review() {
    const R = S.review, items = C.phases.find(p => p.key === 'during').groups.flatMap(g => g.items);
    const ok = items.every(it => R.vals[it[0]]);
    return `<div class="c nv"><div class="s">他者評価（見本）</div><div class="big sm">${esc(D.peerAsks[0].from)}の実施中の13項目</div>
      <div class="s" style="margin-top:4px">左が本人の自己評価。あなたの〇✕と、理由を一言どうぞ</div></div>
      ${items.map(it => `<div class="item"><div class="it-h"><div><b>${esc(it[1])}</b><span class="s">本人：${esc(D.peerSelf[it[0]])}</span></div>
        <div class="ox">${['〇', '✕'].map(s => `<button class="${R.vals[it[0]] === s ? (s === '〇' ? 'o' : 'x') : ''}" data-rv="${it[0]}" data-val="${s}">${s}</button>`).join('')}</div></div>
        <input class="in" data-rv-reason="${it[0]}" value="${esc(R.reasons[it[0]] || '')}" placeholder="${esc(C.cols.reason.ph)}"></div>`).join('')}
      <button class="btn" data-review-send ${ok ? '' : 'disabled'}>返す</button><button class="btn ghost" data-review-cancel>やめる</button>`;
  }

  // ---- うごき ----
  function move() {
    const s = D.slack, mx = Math.max(...s.post.map((p, i) => p + s.reply[i] + s.react[i]));
    const last = s.post.length - 1, sum = i => s.post[i] + s.reply[i] + s.react[i];
    const avg = Math.round(s.post.slice(0, last).reduce((a, _, i) => a + sum(i), 0) / last);
    const seen = D.lessons.filter(l => S.seen.includes(l[0])).length;
    return `<div class="c"><h3>Slackの動き <span class="badge">見本の数字</span></h3>
        <div class="bars">${s.weeks.map((w, i) => `<div class="bar"><div class="stack" style="height:${Math.round(sum(i) / mx * 100)}%"><i class="sp" style="flex:${s.post[i]}"></i><i class="sr" style="flex:${s.reply[i]}"></i><i class="sk" style="flex:${s.react[i]}"></i></div><span>${esc(w)}</span><b>${sum(i)}</b></div>`).join('')}</div>
        <div class="legend"><span><i class="sp"></i>投稿 ${s.post[last]}</span><span><i class="sr"></i>返信 ${s.reply[last]}</span><span><i class="sk"></i>スタンプ ${s.react[last]}</span></div>
        <div class="s" style="margin-top:6px">${sum(last) >= avg ? 'いつもの自分と同じくらい、動けています' : `これまでの平均は ${avg}。スタンプ1つでも、仲間に届きます`}</div>
        <div class="s">数だけを出します。投稿の中身はアプリに入れません。本物の数の取り込みは段3（運営の判断のあと）</div></div>
      <div class="c"><h3>オンクラスのレッスン <small>${seen}／${D.lessons.length} 見た</small></h3>
        <div class="prog"><i style="width:${Math.round(seen / D.lessons.length * 100)}%"></i></div>
        ${D.lessons.map(l => { const on = S.seen.includes(l[0]); return `<div class="li"><span class="th ${on ? 'gold' : ''}">${on ? '✓' : esc(l[1].replace(/[第回]/g, ''))}</span><div><b>${esc(l[2])}</b><span class="s">${esc(l[1])}（見本のレッスン名）</span></div><button class="pick ${on ? 'on' : ''}" data-seen="${l[0]}">${on ? '見た ✓' : '見た'}</button></div>`; }).join('')}
        <div class="s" style="margin-top:6px">今は自分で「見た」を付ける形です。進み具合は順位にしません</div></div>`;
  }

  // ---- マイ ----
  function chart(h) {
    const W = 300, H = 140, n = h.length, bw = Math.min(36, (W - 20) / n - 10);
    const x = i => 20 + i * ((W - 20) / n) + 4, y = v => H - 20 - v / 25 * (H - 34);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="チェックシートの〇の数の推移">
      <line x1="16" x2="${W}" y1="${H - 20}" y2="${H - 20}" class="axis"/>
      ${h.map((d, i) => `<rect x="${x(i)}" y="${y(d.self)}" width="${bw}" height="${H - 20 - y(d.self)}" rx="4" class="b-self"/>
        <text x="${x(i) + bw / 2}" y="${y(d.self) - 4}" text-anchor="middle" class="t-v">${d.self}</text>
        <text x="${x(i) + bw / 2}" y="${H - 6}" text-anchor="middle" class="t-l">${esc(String(d.date).slice(0, 5))}</text>`).join('')}</svg>`;
  }
  function my() {
    const h = history(), a = h[h.length - 1], b = h[h.length - 2];
    const up = a && b ? a.self - b.self : 0;
    return `<div class="c nv"><div class="s">先週までの自分と比べる</div><div class="big">${up > 0 ? `〇が ${up} 増えた！` : up === 0 ? '前回と同じ〇の数。続けてるのが力' : '今回は✕で見つけた所が多い回'}</div>
        <div class="s" style="margin-top:4px">チェックシート ${h.length}枚・自己と他者のズレ ${a ? a.gap : 0}項目（前回 ${b ? b.gap : 0}）</div></div>
      <div class="c"><h3>〇の数の推移 <small>自己評価・25項目中</small></h3>${chart(h)}</div>
      <div class="c"><h3>自己と他者のズレ <small>小さくなるほど、自分が見えている</small></h3>
        ${h.map(d => `<div class="kv"><span>${esc(d.date)}</span><b>${d.other == null ? '—' : `${d.gap}項目`}</b></div>`).join('')}</div>
      <div class="c"><h3>わたしの記録 <small>いつでも見て、消せます</small></h3><div class="s">記録はあなたのものです。書き出す・消す・同意をやめるは、ここから</div>
        <button class="pick" data-mydata>私のデータ</button> <button class="pick" data-policy>個人情報の扱い</button></div>
      <div class="c"><a class="btn ghost" href="#staff">（見本）運営の入口を見る</a><div class="s" style="margin-top:6px">本番では運営だけが入れる別の入口にします</div></div>`;
  }

  // ---- 運営の入口（?view=staff） ----
  function staff() {
    const score = r => (r.sheet ? 0 : 3) + (r.lastOpen >= 7 ? 3 : r.lastOpen >= 3 ? 1 : 0) + (r.waiting ? 2 : 0) + (r.slack <= 2 ? 1 : 0);
    const why = r => [!r.sheet && '今週のシートまだ', r.lastOpen >= 7 && `${r.lastOpen}日ひらいていない`, r.waiting && `他者評価まち ${r.waiting}件`, r.slack <= 2 && 'Slackが静か'].filter(Boolean);
    const rows = D.staff.slice().sort((a, b) => score(b) - score(a));
    return `<div class="c warnbox">見本です。本番では、運営だけが入れる入口に分けます（受講生の画面からは入れません）。</div>
      <div class="c nv"><div class="s">運営の入口・${esc(wkName(D.cur))}</div><div class="big">声をかけるとよい順</div>
        <div class="s" style="margin-top:4px">成績の順ではありません。止まりかけの人が上に来ます</div></div>
      ${rows.map(r => { const w = why(r); return `<div class="c srow"><div class="sr-h"><b>${esc(r.who)}</b>${w.length ? w.map(t => `<span class="tag warn">${esc(t)}</span>`).join('') : '<span class="tag ok">順調</span>'}</div>
        <div class="sr-g"><div><span class="s">シート</span><b>${r.sheet ? '出した' : 'まだ'}</b></div><div><span class="s">チェック</span><b>${r.checks}枚</b></div>
        <div><span class="s">評価まち</span><b>${r.waiting}</b></div><div><span class="s">Slack</span><b>${r.slack}</b></div><div><span class="s">動画</span><b>${r.seen}/${D.lessons.length}</b></div></div></div>`; }).join('')}
      <div class="s" style="margin:4px 4px 12px">シートを配る・集める・週ごとに作り直す作業は要りません。数字はすべて見本です</div>
      <a class="btn ghost" href="#">受講生の画面へ</a>`;
  }

  const VIEWS = { today, goal, check, move, my };
  function draw() {
    $('who').textContent = STAFF ? '見本：運営' : '見本：' + D.me;
    if (STAFF) { $('view').innerHTML = staff(); $('tabs').innerHTML = ''; return; }
    if (S.agreed !== PV_VER) { $('view').innerHTML = consent(); $('tabs').innerHTML = ''; return; }
    $('view').innerHTML = VIEWS[S.tab]();
    $('tabs').innerHTML = TABS.map(([k, l]) => `<button class="${S.tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('');
  }
  const go = (tab) => { S.tab = tab; S.toast = ''; S.welcome = false; window.scrollTo(0, 0); draw(); };

  document.addEventListener('change', e => {
    const id = e.target.id;
    if (/^c[1-5]$/.test(id)) $('agree').disabled = !['c1', 'c2', 'c3', 'c4', 'c5'].every(x => $(x).checked);
    if (id === 'back') { S.backDay = e.target.value; save(); draw(); }
    if (id === 'req-to') { getCheck().to = e.target.value; save(); draw(); }
  });
  document.addEventListener('input', e => {
    const d = e.target.dataset;
    if (d.term) { S.term[d.term] = e.target.value; save(); }
    if (d.wf) { const w = week(S.wk); w[d.wf] = e.target.value; if (w.done) { w.done = false; const b = document.querySelector('[data-week-done]'); if (b) { b.disabled = false; b.textContent = 'この週のシートを出す'; } } save(); }
    if (d.cv) { const [k, f] = d.cv.split('|'); v(getCheck(), k)[f] = e.target.value; save(); }
    if (d.after !== undefined) { getCheck().after[+d.after] = e.target.value; save(); }
    if (d.rvReason) S.review.reasons[d.rvReason] = e.target.value;
  });
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s); let t;
    if (q('[data-agree]')) { S.agreed = PV_VER; if (window.GoPrivacy) GoPrivacy.record(); save(); draw(); return; }
    if (q('[data-policy]')) { if (window.GoPrivacy) GoPrivacy.policy(); return; }
    if (q('[data-mydata]')) { if (window.GoPrivacy) GoPrivacy.myData(); return; }
    if ((t = q('[data-tab]'))) { if (t.dataset.tab === 'check') { S.cur = null; } go(t.dataset.tab); return; }
    if ((t = q('[data-sched]'))) { S.schedView = t.dataset.sched; S.calDay = null; save(); draw(); return; }
    if ((t = q('[data-calgo]'))) { S.calOff = Math.max(0, Math.min(2, S.calOff + +t.dataset.calgo)); S.calDay = null; draw(); return; }
    if ((t = q('[data-calday]'))) { S.calDay = S.calDay === t.dataset.calday ? null : t.dataset.calday; draw(); return; }
    if (q('[data-welcome]')) { S.welcome = true; S.reason = ''; draw(); return; }
    if ((t = q('[data-reason]'))) { S.reason = t.dataset.reason; draw(); return; }
    if (q('[data-welcome-done]')) { S.welcome = false; draw(); return; }
    // ゴール
    if ((t = q('[data-wk-go]'))) { S.wk = Math.max(0, Math.min(D.weeks.length - 1, S.wk + +t.dataset.wkGo)); S.toast = ''; draw(); return; }
    if ((t = q('[data-weekmode]'))) { S.weekMode = t.dataset.weekmode; draw(); return; }
    if (q('[data-carry]')) { const p = week(S.wk - 1), w = week(S.wk); G.carry.forEach(k => { w[k] = p[k]; }); w.ac = p.ac.slice(); save(); S.toast = '先週から引き継ぎました。変わったところだけ直せばOK'; draw(); return; }
    if ((t = q('[data-ac]'))) { const w = week(S.wk), k = +t.dataset.ac; w.ac[k] = w.ac[k] ? 0 : 1; save(); draw(); return; }
    if (q('[data-week-done]')) { week(S.wk).done = true; save(); S.toast = S.wk === D.cur ? '今週のシート、出せました！チームの灯りが1つともりました' : '出しました'; draw(); return; }
    // チェック
    if (q('[data-check-new]')) { const c = newCheck(); S.checks.push(c); S.cur = c.id; S.phase = 'pre'; S.toast = ''; save(); draw(); window.scrollTo(0, 0); return; }
    if ((t = q('[data-check-open]'))) { S.cur = +t.dataset.checkOpen; S.phase = 'pre'; S.toast = ''; draw(); window.scrollTo(0, 0); return; }
    if (q('[data-check-close]')) { S.cur = null; S.toast = ''; draw(); window.scrollTo(0, 0); return; }
    if ((t = q('[data-phase]'))) { S.phase = t.dataset.phase; draw(); window.scrollTo(0, 0); return; }
    if ((t = q('[data-self]'))) { const x = v(getCheck(), t.dataset.self); x.self = x.self === t.dataset.val ? '' : t.dataset.val; save(); draw(); return; }
    if (q('[data-req]')) { getCheck().req = 'asked'; save(); S.toast = `${getCheck().to}に頼みました（見本なので実際には届きません）`; draw(); return; }
    if (q('[data-req-next]')) {
      const c = getCheck(); c.req = c.req === 'asked' ? 'arrived' : 'returned';
      if (c.req === 'returned') Object.keys(D.otherSample).forEach(k => { const x = v(c, k); x.other = D.otherSample[k]; x.reason = '（見本）行動事実と顧客反応から見ました'; });
      save(); S.toast = c.req === 'returned' ? '他者評価が返ってきました。ズレは「伸びしろの地図」です' : ''; draw(); return;
    }
    if (q('[data-check-done]')) { const c = getCheck(); c.done = true; save(); S.cur = null; S.toast = 'おつかれさま！次の1枚のいちばん上に、今日決めた1つが出ます'; draw(); window.scrollTo(0, 0); return; }
    if (q('[data-review]')) { S.review = { vals: {}, reasons: {} }; draw(); window.scrollTo(0, 0); return; }
    if ((t = q('[data-rv]'))) { S.review.vals[t.dataset.rv] = t.dataset.val; draw(); return; }
    if (q('[data-review-send]')) { S.review = null; S.reviewed = 1; save(); S.toast = `${D.peerAsks[0].from}に返しました（見本なので実際には届きません）。ありがとう！`; draw(); window.scrollTo(0, 0); return; }
    if (q('[data-review-cancel]')) { S.review = null; draw(); return; }
    // うごき
    if ((t = q('[data-seen]'))) { const k = t.dataset.seen, i = S.seen.indexOf(k); if (i >= 0) S.seen.splice(i, 1); else S.seen.push(k); save(); draw(); return; }
  });
  draw();
})();
