(()=>{
const shared=[
  [
    "会員情報",
    "ログイン中の会員名と会員番号を確認できます。「NiNAを見る」では、ニナファームカードを登録している方がカードのポイントを確認できます。"
  ],
  [
    "月度・所有ポジション数",
    "表示月度と所有ポジション数を確認できます。所有ポジション数とは、会員資格の有無にかかわらず、会員身分を持つ自分の本店・ブランチなどの合計数です。ブランチは本店の取得タイトルに応じて追加できる自分自身のポジションです。"
  ],
  [
    "ポジションの切り替え",
    "会員番号のタブを選び、確認したいポジションを切り替えます。"
  ],
  [
    "会員タイトル",
    "現在のタイトルと最高タイトルを確認できます。「実績を見る」から実績画面へ進み、月度や計算地位などを確認できます。"
  ],
  [
    "保有ポイント",
    "Lは左、Rは右のポイント表示です。詳細は実績画面で確認します。"
  ]
];
const mypage=document.querySelector('[data-overview="mypage"]')!==null;
const items=shared.map(item=>[...item]);
if(mypage){for(const i of [3,4])items[i][1]+=" マイページでは表示/非表示を切り替えられます。";}
items.push(...(mypage?[["NiNA","ニナファームカードを登録している方が、カードのポイント（NiNA）と有効期限を確認できます。表示/非表示の切り替えやclub NiNAへの移動もできます。"],["デジタル会員証","会員番号のバーコードとイベント受付用の二次元バーコードを表示できます。模様は読み取りできないダミーです。"],["登録情報の確認・変更","登録情報や各種手続きへの入口です。"],["定期購入の確認・変更","設定確認・変更や配送スケジュールへ進めます。"],["購入履歴","購入履歴やお気に入りへ進めます。"]]:[["次回定期購入のお届け","発送手続日、商品・数量・支払い方法を確認できます。「もっと見る」から配送スケジュールへ進めます。"],["お知らせ","NINASEARCHに掲載されている最新のお知らせが数件表示されます。お知らせ一覧へのリンクから、さらに確認できます。"],["NINA SEARCH","ログイン不要の公式サポートサイトです。最新情報・よくある質問、セミナーやイベントの確認・申込み、手続き書類やチラシのダウンロード、動画やメディア情報の閲覧、事務局へのお問い合わせができます。"],["CONTACT","お問い合わせへの入口です。"],["フッター","お問い合わせ、会員規約、個人情報の取り扱い、特定商取引法に基づく表記を確認できます。"]]));
const links={1:"https://kynkyo1102-lgtm.github.io/salon-order/guide-c-branch.html",3:"./eservice-organization-route.html?topic=title",4:"./eservice-organization-route.html?topic=points",[mypage?8:5]:"./eservice-walkthrough.html?topic=subscription"};
const d=document.getElementById("home-detail");document.querySelectorAll(".spot").forEach(b=>{const i=Number(b.dataset.n);b.removeAttribute("aria-pressed");b.setAttribute("aria-label",items[i][0]+"を拡大");b.onclick=()=>{document.getElementById("topic").textContent=items[i][0];document.getElementById("desc").textContent=items[i][1];const clone=b.cloneNode(true);clone.querySelector(".num")?.remove();const preview=document.getElementById("preview");preview.innerHTML="";const block=document.createElement("div");block.className="phone detail-phone";block.innerHTML=clone.innerHTML;preview.append(block);const a=document.getElementById("more");a.hidden=!links[i];if(links[i]){a.href=links[i];a.textContent=i===1?"ブランチの仕組みを見る ›":"詳しい操作を見る ›";}d.showModal()}});document.getElementById("close-detail").onclick=()=>d.close();d.addEventListener("click",e=>{if(e.target===d)d.close()});
})();