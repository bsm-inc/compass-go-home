/* COMPASS GO!シリーズ 共通：個人情報の同意と「私のデータ」（2026-11-28 COMPASS GO!-004）
   Cheers GO! の個人情報のしくみ（docs/privacy-1107.md）にそろえた、見本用の画面の部品。
   - 版つきの同意：GO_PRIVACY.ver を変えると、次に開いたときにもう一度だけ聞く
   - 同意しなくても見本は見られる（「今はやめておく」）。記録をためる機能だけ止める
   - 「個人情報の扱い」：3つの約束と、章ごとに開け閉めできる中身（文面の正本は 制作/個人情報の扱い/ の下書き）
   - 「私のデータ」：この端末の記録を JSON で保存／2段階の確認で消す（ブラウザの confirm は使わない）
   本物のサーバーにつなぐときは、同意・書き出し・消すをサーバー側でも強制する（Cheers GO! の中継と同じ形）。

   使い方（各アプリの index.html で、アプリの本体より前に読む）：
     window.GO_PRIVACY = {app: "NEXT GO!", ver: "2026-11-28", keys: ["nextgo-v2"], when: "start"} を書いてから go-privacy.js を読む
     （1枚のHTMLにまとめるとき、この説明にスクリプトの閉じタグを書くと途中で切れるので書かない）
   【2026-12-01】onLater（今はやめておく）と onExport（書き出しをサーバーから）の2つのつなぎ口を足した
   【2026-12-02】西田さんの答えで、事業者・窓口・期間を入れ、利用規約の要点の画面（GoPrivacy.terms()）を足した。文面の正本は 制作/規約と個人情報/
   アプリからは GoPrivacy.agreed()・GoPrivacy.ask()・GoPrivacy.policy()・GoPrivacy.myData() を呼ぶ。 */
(() => {
  const C = Object.assign({app: "GO!", ver: "2026-11-28", keys: [], when: "start", onAgree: null, onWipe: null, onLater: null, onExport: null,
    owner: "株式会社COMPASS", contact: "神戸市中央区磯辺通1丁目1番18号・代表取締役 西田優也／個人情報の管理責任者：西田優也／お問い合わせ：info@compass-jp.co.jp"}, window.GO_PRIVACY || {});
  const K = "go-pv:" + C.app;   // 同意の控え {ver, t}
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const rec = () => { try { return JSON.parse(ls(K) || "null"); } catch (e) { return null; } };
  const agreed = () => { const r = rec(); return !!(r && r.ver === C.ver); };

  const PROMISES = [["記録は、あなたのもの", "いつでも見て、書き出して、消せます"], ["お客さまの情報は預かりません", "お客さまの名前や事情は書きません"], ["自動で送りません", "LINEやSlackへ、アプリが勝手に送ることはしません"]];
  const SECTIONS = [
    ["ためるもの", "ニックネーム・役（受講生／コーチ／運営）・ペース・「みんなに1歩を見せる」かどうか・同意した版と日時／アプリでの動き（道のりのチェック・1歩・エールなど）／あなたが書いたひとこと。Boost のコーチは、担当の仮名・Day・日付・ひとことを書きます。不具合のボタンを押したときは、書いた内容と端末の種類・スクリーンショット"],
    ["ためないもの", "本名・メール・電話・LINEの名前／受講生のお客さまの名前・連絡先・事情／成約の金額・報酬／病気・宗教・政治・家族の事情など、とくに気をつける情報（要配慮個人情報）。書かないでください。入っていたら運営が消します"],
    ["使う目的", "あなたが先週の自分と比べて進めるため／受講生どうしがつながりやすく、助け合いやすくするため／担当コーチ・運営が、止まりかけに気づいてサポートの声をかけるため／アプリを良くするため（個人が分からない集計だけ。3人未満の集計は出しません）"],
    ["ほかの人に見えるもの", "受講生どうしで見えるのは、ニックネームと、あなたが「見せる」を選んだ1歩の種類だけ。本名・連絡先は見えません。運営はサポートのために使われ方の集計を見て、見るたびに記録を残します。法律で認められた場合を除き、同意なく第三者に渡しません。アプリが LINE・Slack へ自動で送ることはしません"],
    ["外の会社にお願いすること", "Google LLC（米国）：アプリの配信・記録の保存・不具合の台帳（当社の Google Workspace のアカウント）。米国には、日本の個人情報保護法にあたる、すべての分野をまとめた連邦法はありません（個人情報保護委員会の調査）。当社は Google との契約で、お願いした目的のためだけに扱い、安全に管理することを求めています。Chatwork株式会社（日本）：不具合の知らせ。AIにあなたの文を送る機能はありません"],
    ["外へ送られる情報", "アプリを開くと、画面を出すために Google（fonts.googleapis.com・fonts.gstatic.com・script.google.com）へ、端末の情報（IPアドレス・ブラウザの種類など）が送られます。広告や行動の追跡のためのクッキー・タグは使っていません"],
    ["残しておく期間", "先行テストの記録：テストの終わりから30日で消します／本番の記録・ひとこと：受講が終わってから1年／運営が見た記録：1年／不具合の報告：直してから90日／「すべて消す」を押したとき：すぐ消します（「だれかが記録を消した」という印だけ残ります）"],
    ["あなたができること", "見る・書き出す・直す・すべて消す・同意をやめる。マイの「私のデータ」からいつでもできます。当社が持っている情報の開示・訂正・利用停止などは、下の窓口へ"],
    ["万一、漏れたとき", "すぐにアプリを止め、影響する方へお知らせし、法律で決められたときは個人情報保護委員会へ報告します"],
    ["窓口", C.owner + "　" + C.contact]
  ];
  const TERMS = [
    ["使える人", "当社の講座の受講生・コーチ・運営スタッフで、招待の合言葉を受け取った方。合言葉は本人だけが使い、漏れたと思ったらすぐ運営へ"],
    ["料金", "無料です。通信の費用は、使う方の負担です"],
    ["先行テスト", "試しの版です。画面や機能は予告なく変わることがあり、テストの記録はテストの終わりに消すことがあります"],
    ["書いてはいけないこと", "お客さまの名前・連絡先・事情／病気・宗教・政治・家族の事情など、とくに配慮が要る情報／人を傷つける言葉・差別・嫌がらせ・なりすまし／アプリやほかの人の記録をこわしたり、のぞいたりすること／ほかの人の記録・ニックネーム・書いた文を、その人の了承なく外へ出すこと／法律や公序良俗に反すること"],
    ["自分の記録の発信", "自分の1歩や進み具合は、スクリーンショットを含めて、SNSなどで自由に発信できます。そのときは、ほかの人の名前や記録が写らないようにしてください"],
    ["書いたもの", "あなたが書いたものの権利は、あなたに残ります。当社はアプリを動かし良くするために使い、マーケティングに使うときは名前を伏せたうえで、別にあなたの了承を取ります"],
    ["AI", "いまのアプリは、あなたが書いた文をAIに送りません。入れるときは同意を取り直します"],
    ["やめるとき", "いつでもやめられます。マイの「私のデータ」から、書き出し・すべて消すができます。受講の契約が終わったときは、使えなくすることがあります"],
    ["責任", "当社は、アプリが中断なく動くことや不具合がないことは約束しません。当社の故意・重い過失の場合を除き、アプリを使ったことの損害の責任は負いません（消費者契約法で無効になる範囲は除きます）"],
    ["変更・法律", "大事な変更のときは、アプリでお知らせし同意を取り直します。日本の法律にしたがい、争いは神戸地方裁判所を第一審の専属的な合意管轄裁判所とします。講座の料金・返金・解約は受講規約で扱います"]
  ];

  let host = null;
  function sheet(html) {
    if (!host) {
      host = document.createElement("div"); host.className = "gpv-bg";
      host.innerHTML = '<div class="gpv" role="dialog" aria-modal="true" aria-label="個人情報の扱い"></div>';
      document.body.appendChild(host);
      host.addEventListener("click", e => { if (e.target === host && agreed()) close(); });
      const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    }
    host.firstChild.innerHTML = html; host.classList.add("on"); host.firstChild.scrollTop = 0;
  }
  function close() { if (host) host.classList.remove("on"); }

  function ask() {
    const r = rec(), re = r && r.ver !== C.ver;
    sheet(`<h2>${re ? "個人情報の扱いが新しくなりました" : "はじめに、3つだけ"}</h2>
      ${PROMISES.map(([b, s]) => `<div class="gpv-p"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}
      <button type="button" class="gpv-link" data-gpv="terms">利用規約を読む</button>　<button type="button" class="gpv-link" data-gpv="policy">個人情報の扱いをぜんぶ読む</button>
      <label class="gpv-ck"><input type="checkbox" id="gpvCk"><span>利用規約と個人情報の扱いを読んで、同意します（版 ${esc(C.ver)}）</span></label>
      <div class="gpv-acts"><button type="button" class="gpv-btn" data-gpv="agree" disabled id="gpvOk">同意してはじめる</button>
      <button type="button" class="gpv-btn ghost" data-gpv="later">今はやめておく（記録はためません）</button></div>
      <p class="gpv-mu">提供：${esc(C.owner)}。${C.askNote ? esc(C.askNote) : "この見本では、同意の印だけをこの端末に残します"}</p>`);
    const ck = document.getElementById("gpvCk"); ck.onchange = () => { document.getElementById("gpvOk").disabled = !ck.checked; };
  }
  function policy() {
    const r = rec();
    sheet(`<h2>個人情報の扱い</h2><p class="gpv-mu">${esc(C.app)}・版 ${esc(C.ver)}${agreed() ? "・" + esc(r.t.slice(0, 10)) + " に同意ずみ" : "・まだ同意していません"}</p>
      ${PROMISES.map(([b, s]) => `<div class="gpv-p"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}
      ${SECTIONS.map(([h, t]) => `<details class="gpv-d"><summary>${esc(h)}</summary><p>${esc(t).replace(/【(.*?)】/g, '<mark>【$1】</mark>')}</p></details>`).join("")}
      <div class="gpv-acts">${agreed() ? '<button type="button" class="gpv-btn ghost" data-gpv="revoke">同意をやめる</button>' : '<button type="button" class="gpv-btn" data-gpv="ask">同意する</button>'}
      <button type="button" class="gpv-btn ghost" data-gpv="close">とじる</button></div>
      <button type="button" class="gpv-link" data-gpv="terms">利用規約を読む</button>
      <p class="gpv-mu">株式会社COMPASS・版 ${esc(C.ver)}</p>`);
  }
  function terms() {
    sheet(`<h2>利用規約（要点）</h2><p class="gpv-mu">${esc(C.app)}・版 ${esc(C.ver)}・株式会社COMPASS</p>
      ${TERMS.map(([h, t]) => `<details class="gpv-d"><summary>${esc(h)}</summary><p>${esc(t)}</p></details>`).join("")}
      <div class="gpv-acts">${agreed() ? "" : '<button type="button" class="gpv-btn" data-gpv="ask">同意の画面へもどる</button>'}
      <button type="button" class="gpv-btn ghost" data-gpv="policy">個人情報の扱い</button>
      <button type="button" class="gpv-btn ghost" data-gpv="close">とじる</button></div>
      <p class="gpv-mu">お問い合わせ：info@compass-jp.co.jp</p>`);
  }
  function myData(step) {
    if (step === 2) return sheet(`<h2>完全に消しますか？</h2><p>この端末の${esc(C.app)}の記録と、同意の印を消します。<b>元に戻せません。</b></p>
      <label class="gpv-ck"><span>確かめのため「消す」と入れてください</span></label><input class="gpv-in" id="gpvWord" autocomplete="off" placeholder="消す">
      <div class="gpv-acts"><button type="button" class="gpv-btn danger" data-gpv="wipe" disabled id="gpvWipe">完全に消す</button><button type="button" class="gpv-btn ghost" data-gpv="mydata">やめる</button></div>`),
      void (document.getElementById("gpvWord").oninput = e => { document.getElementById("gpvWipe").disabled = e.target.value.trim() !== "消す"; });
    if (step === 1) return sheet(`<h2>私のデータを消す</h2><p>消えるもの：この端末にためた記録（${C.keys.length ? "1歩・練習・ふり返り・設定など" : "記録"}）と同意の印。ほかの端末に残っている記録は、その端末で消してください。</p>
      <label class="gpv-ck"><input type="checkbox" id="gpvSure"><span>元に戻せないことが分かりました</span></label>
      <div class="gpv-acts"><button type="button" class="gpv-btn danger" data-gpv="wipe2" disabled id="gpvNext">次へ</button><button type="button" class="gpv-btn ghost" data-gpv="mydata">やめる</button></div>`),
      void (document.getElementById("gpvSure").onchange = e => { document.getElementById("gpvNext").disabled = !e.target.checked; });
    sheet(`<h2>私のデータ</h2><p class="gpv-mu">記録はあなたのものです。いつでも見て、書き出して、消せます</p>
      <div class="gpv-acts"><button type="button" class="gpv-btn" data-gpv="export">書き出す（JSONで保存）</button>
      <button type="button" class="gpv-btn ghost" data-gpv="policy">個人情報の扱い</button>
      <button type="button" class="gpv-btn danger ghost" data-gpv="wipe1">すべて消す</button>
      <button type="button" class="gpv-btn ghost" data-gpv="close">とじる</button></div>`);
  }
  function exportData() {
    const o = {app: C.app, at: new Date().toISOString(), consent: rec(), device: {}};
    C.keys.forEach(k => { const v = ls(k); if (v != null) { try { o.device[k] = JSON.parse(v); } catch (e) { o.device[k] = v; } } });
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], {type: "application/json"}));
    a.download = C.app.replace(/[^A-Za-z]/g, "").toLowerCase() + "-my-data-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-gpv]"); if (!b) return;
    const a = b.dataset.gpv;
    if (a === "agree") { ls(K, JSON.stringify({ver: C.ver, t: new Date().toISOString()})); close(); if (C.onAgree) C.onAgree(); }
    else if (a === "later") { close(); if (C.onLater) C.onLater(); }
    else if (a === "close") close();
    else if (a === "policy") policy();
    else if (a === "terms") terms();
    else if (a === "ask") ask();
    else if (a === "revoke") { ls(K, null); policy(); }
    else if (a === "mydata") myData();
    else if (a === "export") (C.onExport || exportData)();
    else if (a === "wipe1") myData(1);
    else if (a === "wipe2") myData(2);
    else if (a === "wipe") { C.keys.forEach(k => ls(k, null)); ls(K, null); close(); if (C.onWipe) C.onWipe(); else location.reload(); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && host && host.classList.contains("on") && agreed()) close(); });


  const CSS = `.gpv-bg{position:fixed;inset:0;z-index:9000;background:rgba(10,16,32,.55);display:none;align-items:flex-end;justify-content:center}
.gpv-bg.on{display:flex}
.gpv{--gpv-bg:#fff;--gpv-fg:#14203a;--gpv-mu:#5b6478;--gpv-line:#e3e7ef;--gpv-acc:#f2b705;--gpv-acc-fg:#14203a;--gpv-danger:#c62f2f;--gpv-mark:#fff3b0;
  background:var(--gpv-bg);color:var(--gpv-fg);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 16px calc(20px + env(safe-area-inset-bottom,0px));font:15px/1.7 "Noto Sans JP",system-ui,sans-serif;box-sizing:border-box}
@media (prefers-color-scheme:dark){.gpv{--gpv-bg:#141c30;--gpv-fg:#eef2fb;--gpv-mu:#a9b3c9;--gpv-line:#2a3550;--gpv-mark:#5a4a00}}
:root[data-theme="dark"] .gpv{--gpv-bg:#141c30;--gpv-fg:#eef2fb;--gpv-mu:#a9b3c9;--gpv-line:#2a3550;--gpv-mark:#5a4a00}
:root[data-theme="light"] .gpv{--gpv-bg:#fff;--gpv-fg:#14203a;--gpv-mu:#5b6478;--gpv-line:#e3e7ef;--gpv-mark:#fff3b0}
@media (min-width:960px){.gpv-bg{align-items:center}.gpv{border-radius:20px}}
.gpv h2{font-size:20px;margin:0 0 10px}.gpv p{margin:8px 0}
.gpv-p{margin:12px 0}.gpv-p b{display:block;font-size:15px}.gpv-p span,.gpv-mu{color:var(--gpv-mu);font-size:13px}
.gpv-link{background:none;border:0;color:inherit;text-decoration:underline;padding:6px 0;font:inherit;font-size:14px;cursor:pointer}
.gpv-ck{display:flex;gap:8px;align-items:flex-start;margin:12px 0;font-size:14px}.gpv-ck input{width:20px;height:20px;margin-top:2px}
.gpv-in{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--gpv-line);border-radius:10px;background:transparent;color:inherit;font:inherit}
.gpv-acts{display:flex;flex-direction:column;gap:8px;margin-top:14px}
.gpv-btn{min-height:46px;border-radius:12px;border:0;background:var(--gpv-acc);color:var(--gpv-acc-fg);font:inherit;font-weight:700;cursor:pointer}
.gpv-btn:disabled{opacity:.45;cursor:not-allowed}
.gpv-btn.ghost{background:transparent;color:var(--gpv-fg);border:1px solid var(--gpv-line);font-weight:500}
.gpv-btn.danger{background:var(--gpv-danger);color:#fff}.gpv-btn.danger.ghost{background:transparent;color:var(--gpv-danger);border-color:var(--gpv-danger)}
.gpv-d{border-top:1px solid var(--gpv-line);padding:8px 0}.gpv-d summary{cursor:pointer;font-weight:700}.gpv-d p{color:var(--gpv-mu);font-size:14px}
.gpv mark{background:var(--gpv-mark);color:inherit;padding:0 2px}`;
  window.GoPrivacy = {agreed, ask, policy, terms, myData, ver: C.ver,
    record: () => ls(K, JSON.stringify({ver: C.ver, t: new Date().toISOString()})), forget: () => ls(K, null)};
  if (C.when === "start" && !agreed()) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ask); else ask(); }
})();
