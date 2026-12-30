/* 按访客所在国家，把网页上的美元价格换成当地价格（用户 2026-12-30 定）。由主聊天维护。
   网页里照旧写美元，这里只在显示时替换：美国访客、查不到价格、或者程序没运行，看到的就是美元。
   国家由 Cloudflare 告诉（/cdn-cgi/trace），价格向 Paddle 查，含税，和付款页一样；在这台设备上记 6 小时。
   只有看到价格的网页才去查。价格编号可以公开，见项目文档“开发/Paddle正式账号价格.md”。API 每次调用的单价（$0.003 等）不换，只标成 US$。 */
(function(){
var ID={one:'pri_01mavvbqr9epzf2ds67qtyk9jp',pro_month:'pri_01mavv4crdbnh6f88yp5cz2ey2',pro_year:'pri_01mavv4xvjfe5ptk6c6smw35f8',lang_month:'pri_01mavvcp3s7rx5rz4spajzx3dq',lang_year:'pri_01mavvcwnp95k78fjqm3ednsqe',pack:'pri_01mavvc5x3w4dekwy3yb5zgxb2',
'HSK 3':'pri_01mavv931z7q77bsmkk2zysa4q','HSK 4':'pri_01mavv97cabfzt0dkfj2btkv8y','HSK 5':'pri_01mavv9bve8gxrfz9v30tx5swq','HSK 6':'pri_01mavv9fmd18vk579mm9esb1dg','$8.99':'pri_01mavv9mdaak5xqcsc8kpp82sy',SIELE:'pri_01mavv9rsqz1xw62hwgay9fsjp',IELTS:'pri_01mavv8z46gnhxwceakda65f7z','$10.99':'pri_01mavva6bkx5vd38bs44jx27qy',TOEFL:'pri_01mavv6syjcp43m1ywvqba60g7','TCF Canada':'pri_01mavva1e18wb5hwwzaj2pcm27','TEF Canada':'pri_01mavv9x04xgd5cmevj7s2vq2w'},
USD={'1.99':'one','12.99':'pro_month','69.99':'pro_year','5.83':'eq','5.90':'lang_month','34.99':'lang_year','4.99':'pack'},
NOTE={zh:'已按你所在的地区换算，含税；以结账页面为准。',en:'Shown in your local currency, including any tax. The checkout page shows the final amount.',ja:'お住まいの地域の通貨で、税込みで表示しています。最終金額は決済画面に表示されます。',es:'Precios en tu moneda local, con impuestos incluidos; el importe final se muestra al pagar.',de:'Preise in deiner Landeswährung inkl. Steuern; der Endbetrag wird an der Kasse angezeigt.',fr:'Prix dans votre devise, taxes comprises ; le montant final s’affiche à la page de paiement.',id:'Harga dalam mata uang lokalmu, termasuk pajak; jumlah akhir ditampilkan di halaman pembayaran.',ko:'현지 통화로 표시한 가격이며 세금이 포함되어 있습니다. 최종 금액은 결제 페이지에 표시됩니다.',my:'ဈေးနှုန်းများကို သင့်ဒေသငွေကြေးဖြင့် အခွန်အပါအဝင် ပြထားပါတယ်။ နောက်ဆုံးပမာဏကို ငွေပေးချေမည့် စာမျက်နှာတွင် ပြပါမယ်။',pt:'Preços na sua moeda local, com impostos incluídos; o valor final aparece na página de pagamento.',ru:'Цены в вашей валюте, с учётом налогов; итоговая сумма показывается на странице оплаты.',th:'ราคาเป็นสกุลเงินของคุณ รวมภาษีแล้ว ยอดสุดท้ายจะแสดงในหน้าชำระเงิน',vi:'Giá theo tiền tệ nơi bạn ở, đã gồm thuế; số tiền cuối cùng hiển thị ở trang thanh toán.','zh-TW':'已依你所在的地區換算，含稅；以結帳頁面為準。'},
KEEP='pp_price',P=null,asked=false,done=new WeakMap(),home=document.querySelector('[data-page="pricing"]');
function roots(){return home?[home]:[].slice.call(document.querySelectorAll('main,article,.guide,body')).slice(0,1)}
function per12(raw,s){                                       /* 年付折成每月：照 Paddle 的写法排版，只换数字 */
  var m=s.match(/\d[\d.,\s\u00a0\u202f]*\d|\d/);if(!m)return s;
  var n=m[0],t=n.replace(/\D/g,''),d=/[.,]\d\d$/.test(n)?n.charAt(n.length-3):'',g=d===','?'.':',',v=String(Math.round(Number(raw)/12)),i;
  if(d){v=('000'+v).slice(-Math.max(3,v.length));i=v.slice(0,-2);v=i.replace(/\B(?=(\d{3})+$)/g,g)+d+v.slice(-2)}else v=v.replace(/\B(?=(\d{3})+$)/g,g);
  return s.replace(n,v)}
function paint(){
  if(!P)return;
  roots().forEach(function(r){
    var w=document.createTreeWalker(r,4),x,todo=[];
    while((x=w.nextNode()))if(x.data.indexOf('$')>=0&&done.get(x)!==x.data&&!/^(SCRIPT|STYLE)$/.test(x.parentNode.nodeName))todo.push(x);
    todo.forEach(function(x){
      var li=x.parentNode.closest('#exams li'),k=li&&li.querySelector('span').textContent;
      var v=x.data.replace(/\$(\d+\.\d\d)(?![\d])/g,function(a,n){return (li?P[k]||P[a]:P[USD[n]])||a}).replace(/(^|[^A-Z])\$(0\.0\d\d)/g,'$1US$$$2');
      done.set(x,v);if(v!==x.data)x.data=v});
    var note=r.querySelector('[data-t="prNote"]'),s=document.getElementById('lsw');
    if(note)note.textContent=NOTE[s&&s.value]||NOTE.en});
}
function hide(on){roots().forEach(function(r){[].forEach.call(r.querySelectorAll('.pp b,#exams li b'),function(b){b.style.visibility=on?'hidden':''})})}
function j(r){if(!r.ok)throw 0;return r.json()}
function load(){
  if(asked)return;asked=true;
  fetch('/cdn-cgi/trace').then(function(r){return r.text()}).then(function(t){
    var c=(t.match(/^loc=([A-Z]{2})$/m)||[])[1],o;if(!c||c==='US'||c==='XX')return;
    try{o=JSON.parse(localStorage.getItem(KEEP)||'null')}catch(e){}
    if(o&&o.c===c&&Date.now()-o.at<216e5){P=o.p;paint();return}
    hide(true);var end=setTimeout(function(){hide(false)},2500);     /* 等价格时先不显示大数字，最多 2.5 秒，免得先闪一下美元 */
    return fetch('https://ppapi.ai-pc.top/api/billing/ticket/config').then(j).then(function(x){
      return fetch('https://api.paddle.com/pricing-preview',{method:'POST',headers:{'Content-Type':'application/json','Paddle-Clienttoken':x.token},body:JSON.stringify({items:Object.keys(ID).map(function(k){return{price_id:ID[k],quantity:1}}),address:{country_code:c}})})}).then(j).then(function(x){
      var d=x.data,u=d.currency_code,p={},back={};Object.keys(ID).forEach(function(k){back[ID[k]]=k});
      d.details.line_items.forEach(function(i){var k=back[i.price.id],f=i.formatted_totals.total,w=function(s){return u!=='USD'&&s.charAt(0)==='$'?u+' '+s:s};p[k]=w(f);if(k==='pro_year')p.eq=w(per12(i.totals.total,f))});
      P=p;try{localStorage.setItem(KEEP,JSON.stringify({c:c,at:Date.now(),p:p}))}catch(e){}
      paint()}).then(function(){clearTimeout(end);hide(false)},function(){clearTimeout(end);hide(false)});
  }).catch(function(){})}
window.ppPrices=paint;                                       /* 换语言、换月付年付后重画 */
function see(){if(!home||!home.hidden)load()}
addEventListener('hashchange',function(){setTimeout(see,0)});see();
})();
