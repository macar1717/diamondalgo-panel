'use strict';
/* ====== AYAR: Mini App için açılan AYRI Apps Script dağıtımının adresi (…/exec) ====== */
var SUNUCU = 'https://script.google.com/macros/s/AKfycbzdRyNWluxS7mdhLVePfCmQp218StbFDmWW2VErcugWTuruoFFOgVwktMOAKgjsEoucSA/exec';
var SURUM = '1.5';

var tg = window.Telegram && window.Telegram.WebApp, INIT = tg ? tg.initData : '';
var S = { ben: null, acct: '', prod: '', tab: 'canli', h: null, rap: {}, donem: 'gun', rprod: '', olay: null, busy: false, poll: 0, onay: null, lotYeni: 0 };
var $ = function (id) { return document.getElementById(id); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function para(v, isaret) { var n = Number(v) || 0, t = Math.abs(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return (isaret ? (n > 0 ? '+' : (n < 0 ? '−' : '')) : (n < 0 ? '−' : '')) + t + ' $'; }
function yuzde(v) { var n = Number(v) || 0; return (n > 0 ? '+' : (n < 0 ? '−' : '')) + '%' + Math.abs(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function lotY(v) { return Number(v || 0).toFixed(2).replace('.', ','); }
function renk(v) { return v > 0.004 ? 'pos' : (v < -0.004 ? 'neg' : 'mut'); }
function once(s) { s = Math.max(0, Number(s) || 0); if (s < 60) return s + ' sn önce'; if (s < 3600) return Math.floor(s / 60) + ' dk önce'; if (s < 86400) return Math.floor(s / 3600) + ' sa önce'; return Math.floor(s / 86400) + ' gün önce'; }
function tarihKisa(ts) { return new Date(ts * 1000).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }); }
function saat(ts) { return new Date(ts * 1000).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }); }
function tarihTR(d) { var p = String(d).split('.'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : (p.length === 2 ? ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'][Number(p[1]) - 1] + ' ' + p[0] : d); }
function titre(t) { try { tg && tg.HapticFeedback && tg.HapticFeedback[t === 'ok' || t === 'err' ? 'notificationOccurred' : 'impactOccurred'](t === 'ok' ? 'success' : (t === 'err' ? 'error' : 'light')); } catch (e) {} }
function toast(m, bad) { var d = document.createElement('div'); d.className = 'toast'; d.style.color = bad ? 'var(--r2)' : 'var(--tx)'; d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3800); }
function dg(act, v, cls, metin, ek) { return '<button class="' + cls + '" data-act="' + act + '"' + (v !== undefined && v !== '' ? ' data-v="' + esc(v) + '"' : '') + (ek || '') + '>' + metin + '</button>'; }

function api(a, govde) {
  var b = Object.assign({ init: INIT, a: a }, govde || {});
  return fetch(SUNUCU + '?app=1', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b) })
    .then(function (r) { return r.json(); })
    .catch(function () { return { ok: false, err: 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.' }; });
}

/* ---------------- tıklamalar (tek dinleyici · satır içi kod yok) ---------------- */
var ACT = {
  prod: function (v) { S.prod = v; S.lotYeni = 0; ciz(); },
  rprod: function (v) { S.rprod = v; rapor(); },
  donem: function (v) { S.donem = v; titre(); rapor(); ciz(); },
  baslat: function () { komut('r'); },
  durdurSor: durdurSor, durdur: function () { kapatK(); komut('p'); },
  kapatSor: kapatSor, botAc: function () { kapatK(); botAc(); },
  lot: function (v) { lotAdim(Number(v)); }, lotSor: lotSor,
  bild: function (v, el) { bildirim(v, el); },
  pinKur: function () { pinKurAc(); }, pinDegis: pinDegisAc, unuttum: unuttumAc, kodIste: kodIste, kodTamam: kodTamam,
  tus: function (v) { tus(v); }, vazgec: function () { kapatK(); },
  destek: function () { ac(S.ben && S.ben.destek); }, video: function () { ac(S.ben && S.ben.video); },
  baglaAc: baglaAc, bagla: baglaGonder,
  onaylar: onaylarAc, geri: function () { S.onay = null; S.tab = 'canli'; try { history.replaceState(null, '', location.pathname); } catch (e) {} Array.prototype.forEach.call(document.querySelectorAll('nav button'), function (b) { b.classList.toggle('on', b.dataset.tab === 'canli'); }); benYukle(); },
  onayla: function (v) { onayKarar('onayla', v); }, reddet: function (v) { onayKarar('reddet', v); }, kaldirSor: kaldirSor, kaldir: function (v) { kapatK(); onayKarar('kaldir', v); },
  kapatApp: function () { try { tg.close(); } catch (e) {} }
};
document.addEventListener('click', function (e) {
  if (e.target.classList && e.target.classList.contains('ov')) { kapatK(); return; }
  var b = e.target.closest && e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  var f = ACT[b.getAttribute('data-act')];
  if (f) f(b.getAttribute('data-v') || '', b);
});

/* ---------------- başlangıç ---------------- */
function basla() {
  if (tg) { try { tg.ready(); tg.expand(); tg.setHeaderColor('#0B1118'); tg.setBackgroundColor('#070B10'); } catch (e) {} }
  if (!INIT) { $('ana').innerHTML = '<div class="empty">Bu sayfa Telegram içinde açılır.<br>DiamondALGO Panel botunda <b>Panel</b> düğmesine dokunun.</div>'; $('nav').hidden = true; return; }
  if (SUNUCU.indexOf('BURAYA') === 0) { $('ana').innerHTML = '<div class="empty">Sunucu adresi ayarlanmamış.</div>'; return; }
  $('nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) sekme(b.dataset.tab); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.acct && S.tab !== 'onay') yukle(true); });
  setInterval(function () { if (!document.hidden && S.acct && !S.busy && S.tab !== 'onay') yukle(true); }, 60000);
  benYukle();
}
function benYukle() {
  return api('ben').then(function (r) {
    if (!r.ok) { $('ana').innerHTML = '<div class="empty">' + esc(r.err) + '</div>' + (r.oturum ? '<div style="text-align:center">' + dg('kapatApp', '', 'link', 'Mini App\'i kapat') + '</div>' : ''); $('nav').hidden = true; return; }
    S.ben = r;
    if (r.admin && location.hash === '#onay') { onaylarAc(); return; }
    if (!r.hesaplar.length) { $('nav').hidden = true; $('selKutu').innerHTML = ''; $('ana').innerHTML = baglaEkran(); return; }
    $('nav').hidden = false;
    var son = ''; try { son = localStorage.getItem('da_acct') || ''; } catch (e) {}
    S.acct = r.hesaplar.some(function (h) { return h.acct === son; }) ? son : r.hesaplar[0].acct;
    secici(); yukle();
  });
}
function secici() {
  var L = S.ben.hesaplar;
  if (L.length < 2) { $('selKutu').innerHTML = ''; return; }
  $('selKutu').innerHTML = '<select id="hsel" aria-label="Hesap seç">' + L.map(function (h) {
    var ad = h.acct + (h.isim && S.ben.admin ? ' · ' + h.isim : '') + (h.robot.length ? ' · ' + h.robot.map(function (r) { return r.ad.split(' ')[0]; }).join(', ') : '');
    return '<option value="' + esc(h.acct) + '"' + (h.acct === S.acct ? ' selected' : '') + '>' + esc(ad) + '</option>';
  }).join('') + '</select>';
  $('hsel').onchange = function () { S.acct = this.value; S.prod = ''; S.h = null; S.rap = {}; S.olay = null; S.lotYeni = 0; try { localStorage.setItem('da_acct', S.acct); } catch (e) {} yukle(); };
}
function yukle(sessiz) {
  if (!sessiz) ciz();
  return api('hesap', { acct: S.acct }).then(function (r) {
    if (!r.ok) { if (!sessiz) $('ana').innerHTML = '<div class="empty">' + esc(r.err) + '</div>'; return; }
    S.h = r;
    if (!S.prod || !r.robotlar.some(function (x) { return x.prod === S.prod; })) S.prod = r.robotlar.length ? r.robotlar[0].prod : '';
    rozet(); if (S.tab !== 'onay') ciz();
  });
}
function sekme(t) {
  S.tab = t; titre();
  Array.prototype.forEach.call(document.querySelectorAll('nav button'), function (b) { b.classList.toggle('on', b.dataset.tab === t); });
  window.scrollTo(0, 0); ciz();
  if (t === 'rapor') rapor();
  if (t === 'uyari' && !S.olay) api('olaylar', { acct: S.acct }).then(function (r) { S.olay = r.ok ? r.olaylar : []; if (S.tab === 'uyari') ciz(); });
}
function robot() { return S.h && S.h.robotlar.filter(function (x) { return x.prod === S.prod; })[0]; }
function ciz() {
  var m = $('ana');
  if (S.tab === 'onay') { m.innerHTML = onayCiz(); return; }
  if (!S.h) { m.innerHTML = '<div class="card"><div class="skel"></div><div class="skel" style="margin-top:10px;width:60%"></div></div>'; return; }
  m.innerHTML = ({ canli: canli, rapor: raporCiz, uyari: uyari, hesap: hesapCiz })[S.tab]();
}
function robotChips() {
  var L = S.h.robotlar; if (L.length < 2) return '';
  return '<div class="chips">' + L.map(function (r) { return dg('prod', r.prod, 'chip' + (r.prod === S.prod ? ' on' : ''), esc(r.ad)); }).join('') + '</div>';
}

/* ---------------- hesap bağlama (onaylı) ---------------- */
function baglaForm() {
  return '<input class="code acct" id="baglaNo" inputmode="numeric" maxlength="16" placeholder="MT5 hesap numarası" aria-label="MT5 hesap numarası">' +
         dg('bagla', '', 'wide go', 'Bağlama isteği gönder', ' style="margin-top:10px"');
}
function bekleyenListe() {
  var L = (S.ben && S.ben.bekleyen) || [];
  return L.length ? '<div class="card"><div class="lbl" style="margin-bottom:6px">Onay bekleyen</div>' + L.map(function (a) { return '<div class="row" style="margin-top:6px"><span style="font-weight:700">MT5 ' + esc(a) + '</span><span class="pill amb">⏳ bekliyor</span></div>'; }).join('') + '</div>' : '';
}
function baglaEkran() {
  var h = '<div class="card" style="margin-top:8px"><div class="lbl">Hesabını bağla</div><p class="note" style="margin:8px 0 0">Robotunuzun çalıştığı MT5 hesap numarasını yazın. İsteğiniz DiamondALGO\'ya gider; onaylandığında hesabınız burada görünür ve bot sohbetinize haber gelir.</p>' + baglaForm() + '</div>';
  h += bekleyenListe();
  if (S.ben && S.ben.admin) h += dg('onaylar', '', 'wide warn', 'Onaylar' + (S.ben.onayBekleyen ? ' · ' + S.ben.onayBekleyen + ' bekliyor' : ''));
  return h + destekDugme();
}
function baglaAc() {
  titre();
  katman('<h3>Başka hesap bağla</h3><p>MT5 hesap numarasını yazın. DiamondALGO onaylayınca hesap seçici listesinde görünür.</p>' + baglaForm() + dg('vazgec', '', 'wide', 'Vazgeç'));
  setTimeout(function () { var e = $('baglaNo'); if (e) e.focus(); }, 200);
}
function baglaGonder() {
  var no = (($('baglaNo') || {}).value || '').replace(/\D/g, '');
  if (no.length < 4) { toast('MT5 hesap numarasını yazın', 1); return; }
  api('bagla', { acct: no }).then(function (r) {
    if (!r.ok) { titre('err'); toast(r.err, 1); return; }
    kapatK(); titre('ok'); toast(r.msg);
    api('ben').then(function (b) { if (!b.ok) return; S.ben = b; if (!b.hesaplar.length) $('ana').innerHTML = baglaEkran(); });
  });
}

/* ---------------- yönetici: onaylar ---------------- */
function onaylarAc() {
  S.tab = 'onay'; S.onay = null; $('nav').hidden = true; $('selKutu').innerHTML = ''; window.scrollTo(0, 0); ciz();
  api('onaylar').then(function (r) { S.onay = r; if (S.tab === 'onay') ciz(); });
}
function onayCiz() {
  var h = dg('geri', '', 'back', '‹ Panele dön'), r = S.onay;
  if (!r) return h + '<div class="card"><div class="skel"></div><div class="skel" style="margin-top:10px"></div></div>';
  if (!r.ok) return h + '<div class="empty">' + esc(r.err) + '</div>';
  h += '<div class="card"><div class="lbl" style="margin-bottom:8px">Bağlama istekleri · ' + r.bekleyen.length + '</div>' + (r.bekleyen.length ? r.bekleyen.map(function (x) {
    var v = x.acct + '_' + x.uid;
    return '<div class="req"><div class="row"><span class="big">MT5 ' + esc(x.acct) + '</span><span class="dim" style="font-size:12px">' + once(Math.floor(Date.now() / 1000) - x.ts) + '</span></div>' +
      '<div class="note" style="margin-top:4px">Lisans: <b style="color:var(--tx)">' + esc(x.isim || '—') + '</b><br>Telegram: <b style="color:var(--tx)">' + (x.kadi ? '@' + esc(x.kadi) : 'kullanıcı adı yok') + '</b> · kimlik ' + esc(x.uid) + ' · ad "' + esc(x.ad || '') + '"</div>' +
      (x.fark ? '<div class="note amb" style="margin-top:4px">⚠ Robotun bildirdiği Telegram bu kişi değil</div>' : '') +
      '<div class="note dim" style="margin-top:4px">Ad serbestçe yazılabilir, robot bilgisi imzasızdır. Onaylamadan önce müşteriyi bildiğiniz bir kanaldan doğrulayın.</div>' +
      '<div class="two" style="margin-top:10px">' + dg('reddet', v, 'wide', 'Reddet') + dg('onayla', v, 'wide go', 'Onayla') + '</div></div>';
  }).join('') : '<div class="note">Bekleyen istek yok.</div>') + '</div>';
  h += '<div class="card"><div class="lbl" style="margin-bottom:4px">Bağlı hesaplar · ' + r.bagli.length + '</div>' + (r.bagli.length ? r.bagli.map(function (x) {
    return '<div class="row" style="margin-top:8px"><span><b>' + esc(x.acct) + '</b> <span class="dim">· ' + esc(x.isim || '') + '</span><br><span class="note">' + esc(x.ad || '') + (x.kadi ? ' @' + esc(x.kadi) : '') + ' · ' + esc(x.uid) + '</span></span>' + dg('kaldirSor', x.acct + '_' + x.uid, 'link', 'Kaldır', ' style="color:var(--r2);border-color:var(--rl)"') + '</div>';
  }).join('') : '<div class="note" style="margin-top:6px">Henüz bağlı hesap yok.</div>') + '</div>';
  return h + '<div class="note" style="text-align:center">Onaylanan kişi o hesabın panelini görür ve Durdur verebilir. Onaydan sonraki 24 saat Başlat, Tümünü kapat, lot artışı ve bildirim kapatma kapalıdır; sonra Tümünü kapat ve lot PIN ister. Onayda robotun bildirdiği sohbete de bilgi gider.</div>';
}
function kaldirSor(v) {
  var p = v.split('_');
  katman('<h3>Bağ kaldırılsın mı?</h3><p>MT5 ' + esc(p[0]) + ' hesabı bu Telegram kullanıcısının Mini App\'inden kalkar. Robot ve Telegram bildirimleri etkilenmez.</p><div class="two">' + dg('vazgec', '', 'wide', 'Vazgeç') + dg('kaldir', v, 'wide bad', 'Kaldır') + '</div>');
}
function onayKarar(a, v) {
  var p = String(v).split('_');
  api(a, { acct: p[0], uid: p[1] }).then(function (r) {
    if (!r.ok) { titre('err'); toast(r.err, 1); return; }
    titre('ok'); toast(r.msg);
    api('onaylar').then(function (x) { S.onay = x; if (S.ben) S.ben.onayBekleyen = x.ok ? x.bekleyen.length : S.ben.onayBekleyen; if (S.tab === 'onay') ciz(); });
  });
}

/* ---------------- durum mantığı ---------------- */
function durum(r) {
  var k = S.h.son, d = r ? r.dur : 'yok', dur = d, G = (r && r.grafik) || [], f = G[0], nb = 0, ft = false;
  G.forEach(function (g) { nb += filtreBek(g).length; if (g.ft) ft = true; });
  if (G.length && (d === 'calisiyor' || d === 'sorun')) {               // filtre raporu gönderen EA (Titanium 5.5): robotun kendi bildirdiği durum
    var hepsiDur = G.every(function (g) { return g.w & 2; }), algo = G.some(function (g) { return g.w & 1; });
    var hepsiBek = G.every(function (g) { return filtreBek(g).length && !g.bo; });
    if (r.acil) dur = 'acil';
    else if (S.h.risk) dur = 'risk';
    else if (hepsiDur) dur = 'duraklatildi';
    else if (d === 'sorun' || algo) dur = 'sorun';
    else if (ft || hepsiBek) dur = 'bekliyor';
  } else if (d === 'calisiyor' || d === 'sorun') {
    if (r.acil) dur = 'acil';
    else if (S.h.risk) dur = 'risk';
    else if (d === 'calisiyor' && k) {                                   // son komut tahmini · ⚡ ve robot botu komutları kayıt bırakmaz
      var aktif = S.h.robotlar.filter(function (x) { return x.dur !== 'kapali' && x.dur !== 'yok'; }).length, eski = S.h.zaman - k.ts > 3 * 86400;
      if (k.c === 'p' || k.c === 'c') dur = (aktif > 1 || eski) ? 'belirsiz' : 'duraklatildi';
      else if (k.c === 'r' && aktif > 1 && !eski) dur = 'belirsiz';
    }
  }
  var T = {
    calisiyor:    { c: '#54E878', z: '#0D1D15', k: '#2E6846', i: 'rgba(84,232,120,.55)', t: 'ROBOT ÇALIŞIYOR', s: 'Yeni sepet için piyasa izleniyor' },
    duraklatildi: { c: '#F5B942', z: '#1B170C', k: '#6B5320', i: 'rgba(245,185,66,.45)', t: 'DURAKLATILDI', s: 'Yeni sepet açılmıyor · açık sepet yönetiliyor' },
    sorun:        { c: '#F5B942', z: '#1B170C', k: '#6B5320', i: 'rgba(245,185,66,.45)', t: 'SORUN VAR', s: '' },
    bekliyor:     { c: '#5AA9FF', z: '#0C1724', k: '#2A4E78', i: 'rgba(90,169,255,.45)', t: 'BEKLEMEDE', s: nb + ' koşul yeni sepeti bekletiyor' },
    belirsiz:     { c: '#8FB3D9', z: '#0F1722', k: '#2A3E55', i: 'rgba(143,179,217,.3)', t: 'DURUM BELİRSİZ', s: 'Son komut hesaptaki robotlardan yalnız birine ulaşmış olabilir ya da üzerinden uzun süre geçti' },
    acil:         { c: '#F5B942', z: '#1B170C', k: '#6B5320', i: 'rgba(245,185,66,.45)', t: 'ACİL BEKLEME', s: 'DiamondALGO yeni işlemleri geçici olarak durdurdu · açık sepet yönetiliyor' },
    risk:         { c: '#5AA9FF', z: '#0E1A2A', k: '#24476E', i: 'rgba(90,169,255,.4)', t: 'RİSK ONAYI BEKLENİYOR', s: 'Robot botundaki risk bildirimini onaylayın; robot onaydan sonra işlem açar' },
    yok:          { c: '#FF6B6B', z: '#1C0F11', k: '#5A2A2E', i: 'rgba(255,107,107,.35)', t: 'BAĞLANTI YOK', s: 'Robottan bir süredir haber gelmiyor' },
    kapali:       { c: '#8193A6', z: '#10151C', k: '#2A3746', i: 'rgba(129,147,166,.25)', t: 'ROBOT KAPALI', s: 'Robot grafikten kaldırılmış' }
  }[dur];
  T.dur = dur;
  if (dur === 'sorun') T.s = r.sorun.length ? r.sorun.map(function (x) { return x.t; }).join(' · ') : 'Algo Trading kapalı; robot işlem açamıyor';
  if (dur === 'bekliyor' && ft) T.s = 'Haber: tüm işlemler durdu · açık sepet de bu sırada yönetilmiyor';
  if (f && dur === 'duraklatildi') T.x = 'Robot duraklatıldı · BAŞLAT ile devam eder · son bağlantı ' + once(r.yas);
  else if (dur === 'bekliyor') T.x = filtreSure(G) + ' · son bağlantı ' + once(r.yas);
  else if (f && dur === 'calisiyor') {
    T.x = 'Son bağlantı ' + once(r.yas) + ' · ' + r.ad + ' ' + r.v;
    if (G.some(function (g) { return g.bo; })) T.s = 'Açık sepet yönetiliyor' + (nb ? ' · yeni sepet için ' + nb + ' koşul bekletiyor' : '');
    else if (nb) T.s = 'Grafiklerin bir kısmı bekliyor · ayrıntı aşağıda';
  }
  else if (dur === 'duraklatildi') T.x = (k.ts ? tarihKisa(k.ts) + ' duraklatıldı · ' : '') + 'Telegram\'dan /baslat dediyseniz burada görünmeyebilir';
  else if (dur === 'belirsiz') T.x = 'Robot botunda /durum yazın · son komut: ' + ({ p: 'Durdur', c: 'Tümünü kapat', r: 'Başlat' }[k.c] || '') + (k.ts ? ' · ' + tarihKisa(k.ts) : '');
  else if (dur === 'calisiyor') T.x = 'Son bağlantı ' + once(r.yas) + ' · ' + r.ad + ' ' + r.v + ' · Telegram\'dan /durdur dediyseniz burada görünmeyebilir';
  else if (dur === 'yok') T.x = 'Son haber ' + once(r ? r.yas : 0) + ' · bilgisayar ya da internet kapalı olabilir';
  else T.x = 'Son bağlantı ' + once(r ? r.yas : 0) + (r ? ' · ' + r.ad + ' ' + r.v : '');
  return T;
}
function heroSvg(T) {
  var hareket = T.dur === 'yok' || T.dur === 'kapali' ? '' : ' class="don"', nab = T.dur === 'yok' || T.dur === 'kapali' ? '' : ' class="nabiz"';
  return '<svg width="132" height="132" viewBox="0 0 200 200" fill="none" style="color:' + T.c + ';filter:drop-shadow(0 0 14px ' + T.i + ')" role="img" aria-label="' + T.t + '">' +
    '<circle cx="100" cy="100" r="92" stroke="currentColor" stroke-opacity=".18" stroke-width="1.5"/>' +
    '<circle' + hareket + ' cx="100" cy="100" r="80" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 14" stroke-linecap="round"/>' +
    '<circle' + nab + ' cx="100" cy="100" r="66" fill="currentColor" fill-opacity=".10" stroke="currentColor" stroke-opacity=".45"/>' +
    '<path d="M78 70h44l20 26-42 50-42-50z" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M58 96h84 M78 70l10 26 12-26 12 26 10-26 M88 96l12 50 12-50" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-opacity=".8"/></svg>';
}
function komutSatir() {
  var k = S.h.komut; if (!k || k.yas > 86400) return '';
  var cok = S.h.robotlar.length > 1, t = {
    kuyrukta:   '<span class="amb">⏳ ' + esc(k.ad) + ' kuyrukta</span> · robot en geç 5–10 dk içinde alır',
    ulasti:     '<span class="pos">✓ ' + esc(k.ad) + ' robota ulaştı</span> · ' + saat(k.ts) + ' komutu',
    baska:      '<span class="amb">' + esc(k.ad) + ' · durumu belirsiz</span> · sırada başka bir komut var',
    bilinmiyor: '<span class="amb">' + esc(k.ad) + ' · durumu belirsiz</span> · Uyarılar › Son olaylar\'a bakın',
    dustu:      '<span class="neg">' + esc(k.ad) + ' robota ulaşmadı</span> · 30 dk içinde alınmadı'
  }[k.durum] || '', ek = '';
  if (k.c === 'c' && k.durum !== 'kuyrukta' && k.yas < 7200) {          // kapattıktan sonra hesaptaki açık işlem (nabız · hesap geneli)
    var yeni = S.h.robotlar.filter(function (r) { return S.h.zaman - r.yas > k.ts + 20; }).sort(function (a, b) { return a.yas - b.yas; })[0];
    if (!yeni) ek = '<div class="note" style="margin-top:6px">Robot henüz yeniden bağlanmadı; açık işlem sayısı sonra görünür.</div>';
    else if (yeni.op) ek = '<div class="note" style="margin-top:6px"><span class="neg">Hesapta hâlâ ' + yeni.op + ' açık işlem var</span> (elle açılanlar ve diğer robotlarınki dahil). Tümünü kapat yalnız komutu alan robotun işlemlerini kapatır; piyasa kapalıysa hiçbiri kapanmaz.</div>' +
      dg('botAc', '', 'link', 'Robot botunda /kapat ›', ' style="margin-top:8px"');
    else ek = '<div class="note pos" style="margin-top:6px">Hesapta açık işlem kalmadı.</div>';
  } else if (cok && k.durum === 'ulasti') ek = '<div class="note" style="margin-top:6px">Bu hesapta ' + S.h.robotlar.length + ' robot var; komut yalnız birine ulaşmış olabilir. Diğerleri için robot botundaki komutları kullanın.</div>';
  return t ? '<div class="card note" style="text-align:center">' + t + ek + '</div>' : '';
}

/* ---------------- filtre raporu (filtre raporu gönderen EA: Titanium 5.5) ---------------- */
var FAD = ['MT5 Algo Trading', 'Duraklatma', 'Lisans', 'Yönetici beklemesi', 'Challenge koruması', 'Hesap koruması', 'Günlük kâr / zarar limiti',
  'Kâr kasası', 'Günün kârını koru', 'Ardışık zarar freni', 'Zarar sonrası bekleme', 'Piyasa çok sakin', 'Piyasa çok oynak', 'Piyasa yatay',
  'Haber filtresi', 'Seans (rollover)', 'Cuma kuralı', 'İşlem saatleri', 'Sunucu istek freni', 'Spread yüksek'];
var FKISA = ['Algo Trading', 'Duraklatma', 'Lisans', 'Yönetici', 'Challenge', 'Hesap koruması', 'Günlük limit', 'Kâr kasası', 'Günün kârı',
  'Zarar freni', 'Zarar sonrası', 'ATR alt sınırı', 'ATR üst sınırı', 'ADX', 'Haber', 'Seans', 'Cuma', 'İşlem saatleri', 'İstek freni', 'Spread'];
var FIKON = { haber: 'M4 5h13v14H6a2 2 0 0 1-2-2z M17 9h3v8a2 2 0 0 1-2 2 M8 9h5 M8 13h5', spread: 'M3 12h4 M17 12h4 M7 8l-4 4 4 4 M17 8l4 4-4 4',
  piyasa: 'M3 17l5-6 4 3 5-8 4 5', saat: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 7v5l3 2', dur: 'M9 6v12 M15 6v12',
  kalkan: 'M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6z', fis: 'M9 3v5 M15 3v5 M7 8h10v3a5 5 0 0 1-10 0z M12 16v5' };
function fIkon(i) { return FIKON[i === 14 ? 'haber' : (i === 19 ? 'spread' : (i >= 11 && i <= 13 ? 'piyasa' : ([10, 15, 16, 17].indexOf(i) >= 0 ? 'saat' : (i === 1 ? 'dur' : (i === 0 ? 'fis' : 'kalkan')))))]; }
function sayi(v, d) { return (Number(v) || 0).toLocaleString('tr-TR', { maximumFractionDigits: d || 0 }); }
function simdi() { return Math.floor(Date.now() / 1000); }
function gunAd(t) {
  var o = { timeZone: 'Europe/Istanbul' }, g = new Date(t * 1000).toLocaleDateString('tr-TR', o), b = new Date().toLocaleDateString('tr-TR', o), y = new Date(Date.now() + 86400000).toLocaleDateString('tr-TR', o);
  return g === b ? 'bugün' : (g === y ? 'yarın' : new Date(t * 1000).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: 'short' }));
}
function trGun(t) { return new Date(t * 1000).toLocaleDateString('en-US', { timeZone: 'Europe/Istanbul', weekday: 'short' }); }
function haftaSonu(u) { var g = trGun(u); return g === 'Sat' ? u + 2 * 86400 : (g === 'Sun' ? u + 86400 : u); }   // piyasa kapalı: pazartesi
function anYaz(u) { return (gunAd(u) === 'bugün' ? '' : gunAd(u) + ' ') + saat(u); }
function kalanYaz(u) {
  var s = u - simdi();
  if (s <= 60) return 'az sonra';
  var m = Math.ceil(s / 60);
  if (m < 60) return m + ' dk · ' + anYaz(u);
  if (s < 86400) return Math.floor(m / 60) + ' sa' + (m % 60 ? ' ' + (m % 60) + ' dk' : '') + ' · ' + anYaz(u);
  return anYaz(u);
}
function haberAd(f, t) { var x = f.n.filter(function (n) { return Math.abs(n.t - t) < 90; })[0]; return x ? (x.cur ? x.cur + ' · ' : '') + x.ad : ''; }
function filtreSatir(f, v) {
  var i = v.i, a = v.a, b = v.b, d = '', ay = '', kal = '';
  switch (i) {
    case 0: d = 'Algo Trading kapalı; robot işlem açamıyor'; ay = 'MT5 üst menüdeki Algo Trading düğmesi'; kal = 'açılınca'; break;
    case 1: d = 'Robot duraklatıldı; BAŞLAT ile devam eder'; ay = 'Panel, Telegram ya da Mini App'; kal = 'BAŞLAT ile'; break;
    case 2: d = ['', 'Lisans iptal edildi', 'Bu hesap için lisans yok', 'Lisans süresi doldu'][a] || 'Lisans sorunu'; ay = 'Lisans'; kal = 'destekle'; break;
    case 3: d = a === 1 ? 'Risk bildirimi onayı bekleniyor; robot botunda onaylayın' : 'DiamondALGO acil bekleme uyguladı'; ay = 'DiamondALGO yönetimi'; kal = a === 1 ? 'onaylayınca' : 'kaldırılınca'; break;
    case 4: d = ['Zarar limitine kalan alan yok (' + para(a) + ')', 'Kâr hedefi tamamlandı; robot durdu', 'Toplam zarar koruması: robot durdu', 'Günlük zarar koruması; firmanın gün sıfırlamasına kadar'][b] || ''; ay = 'Challenge modu'; kal = b === 3 ? 'gün sıfırlanınca' : ''; break;
    case 5: d = 'Hesabın günlük zarar limiti doldu; tüm DiamondALGO robotları yarına kadar durdu'; ay = 'Hesap koruması'; kal = 'yarın'; break;
    case 6: d = (b ? 'Günlük zarar limiti doldu' : 'Günlük kâr hedefine ulaşıldı') + ' · bugün ' + para(a, 1); ay = 'Günlük kâr hedefi / zarar limiti'; kal = 'yarın'; break;
    case 7: d = 'Haftalık kâr hedefi tamam; pazartesi 09:00\'a kadar kilitli'; ay = 'Kâr kasası'; kal = 'pazartesi'; break;
    case 8: d = 'Kutlama kartında "Bugünkü kârı koru" seçildi'; ay = 'Telegram kutlama kartı'; kal = 'yarın'; break;
    case 9: d = 'Üst üste ' + sayi(a) + ' zararlı sepet (sınır ' + sayi(b) + '); gün sonuna kadar yeni sepet yok'; ay = 'Ardışık zarar freni'; kal = 'yarın'; break;
    case 10: d = 'Zararlı sepetten sonra bekleniyor'; ay = sayi(b) + ' dk bekleme ayarı'; break;
    case 11: d = 'M15 ATR ' + sayi(a) + ' puan; en az ' + sayi(b) + ' puan isteniyor'; ay = 'Piyasa filtresi (ATR alt sınırı)'; kal = 'hareketlenince'; break;
    case 12: d = 'M15 ATR ' + sayi(a) + ' puan; en çok ' + sayi(b) + ' puana izin veriliyor'; ay = 'Piyasa filtresi (ATR üst sınırı)'; kal = 'sakinleşince'; break;
    case 13: d = 'M15 ADX ' + sayi(a) + '; en az ' + sayi(b) + ' isteniyor (yatay piyasa)'; ay = 'Piyasa filtresi (ADX)'; kal = 'trend oluşunca'; break;
    case 14: d = (haberAd(f, a) || 'Yüksek etkili haber') + (a ? ' · ' + saat(a) + (a <= simdi() ? ' açıklandı' : '') : ''); ay = 'Haberden ' + f.fb + ' dk önce / ' + f.fa + ' dk sonraya kadar yeni sepet yok'; break;
    case 15: d = 'Rollover aralığı; bu saatlerde yeni sepet açılmaz'; ay = 'Seans filtresi'; break;
    case 16: d = 'Cuma kapanış saati geçti'; ay = 'Cuma kuralı'; kal = 'pazartesi'; break;
    case 17: d = 'İşlem saatleri dışında'; ay = 'Yeni sepet başlangıç / bitiş saatleri'; break;
    case 18: d = 'Bugünkü sunucu isteği ' + sayi(a) + ' / ' + sayi(b) + ' doldu'; ay = 'Sunucu istek freni'; kal = 'yarın'; break;
    case 19: d = a > b ? 'Spread ' + sayi(a) + ' puan; en çok ' + sayi(b) + ' puan' : 'Spread normale döndü; 30 sn içinde açılır'; ay = 'Spread filtresi'; kal = a > b ? 'düşünce' : 'az sonra'; break;
  }
  var u = v.u;
  if (i === 14 && u) {                                                // üst üste binen haber pencereleri: bekleme bir sonrakine uzar
    f.n.slice().sort(function (x, y) { return x.t - y.t; }).forEach(function (n) { if (n.t - f.fb * 60 <= u && n.t + f.fa * 60 > u) u = n.t + f.fa * 60; });
  }
  if ((i === 15 || i === 17) && u) u = haftaSonu(u);
  var elle = [0, 1, 2, 3].indexOf(i) >= 0 || (i === 4 && (b === 1 || b === 2));
  return { i: i, ad: FAD[i] || ('Filtre ' + i), d: d, ay: ay, kal: u > 0 ? kalanYaz(u) : kal, u: u, elle: elle };
}
function filtreBek(f) {
  var L = [];
  for (var i = 0; i < 20; i++) if (f.w & (1 << i)) L.push(filtreSatir(f, f.v.filter(function (x) { return x.i === i; })[0] || { i: i, a: 0, b: 0, u: 0 }));
  return L;
}
function filtreSure(G) {
  var L = [];
  G.forEach(function (g) { filtreBek(g).forEach(function (x) { L.push(x); }); });
  if (!L.length) return '';
  var elle = L.filter(function (x) { return x.elle; });
  if (elle.length) return 'Müdahale gerekiyor: ' + elle.map(function (x) { return x.ad; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ');
  var zamanli = L.filter(function (x) { return x.u > 0; }), mx = 0;
  zamanli.forEach(function (x) { mx = Math.max(mx, x.u); });
  if (mx && mx <= simdi()) return 'Az sonra devam etmesi bekleniyor';
  if (zamanli.length === L.length) return 'En erken ' + anYaz(mx) + '\'de devam eder';
  return zamanli.length ? 'Bir kısmı ' + anYaz(mx) + '\'de biter; diğerleri koşul düzelince' : 'Koşullar düzelince kendiliğinden devam eder';
}
function filtreKart(r) {
  var G = r.grafik, cok = G.length > 1, h = '';
  G.forEach(function (f) {
    var L = filtreBek(f), et = cok ? ' · ' + esc(f.sy || '') + ' #' + esc(f.mg) : '';
    if (!L.length && !cok) return;
    h += '<div class="card" style="border-color:#2A4E78"><div class="row"><span class="lbl">' + (f.ft ? 'Haber: tüm işlemler durdu' : (f.bo ? 'Yeni sepet için bekleten' : 'Neden bekliyor')) + et + '</span>' +
      '<span class="pill ' + (L.length ? 'blu' : 'dim') + '">' + (L.length ? L.length + ' koşul' : 'bekleten yok') + '</span></div>' +
      L.map(function (x) {
        return '<div class="fr"><span class="fic"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + fIkon(x.i) + '"/></svg></span>' +
          '<div class="fb"><div class="row"><b>' + esc(x.ad) + '</b><span class="' + (x.elle ? 'amb' : 'blu') + ' fk">' + esc(x.kal) + '</span></div><div class="fd">' + esc(x.d) + '</div>' + (x.ay ? '<div class="fa">' + esc(x.ay) + '</div>' : '') + '</div></div>';
      }).join('') + (f.ft ? '<div class="note amb" style="margin-top:8px">Haber ayarı "tüm işlemleri durdur": haber süresince açık sepet de yönetilmez.</div>' : '') +
      '<div class="note" style="margin-top:8px">Robotun ' + once(f.yas) + ' bildirdiği durum; 5 dakikada bir yenilenir.</div></div>';
  });
  var fh = G.filter(function (g) { return g.n.length; })[0];
  if (fh) {
    var acik = !(fh.o & (1 << 14)) && (fh.fb > 0 || fh.fa > 0);
    h += '<div class="card"><div class="row"><span class="lbl">Yaklaşan haberler</span><span class="note">' + (acik ? 'yüksek etkili' : 'haber filtresi kapalı') + '</span></div>' + fh.n.map(function (n) {
      var b0 = n.t - fh.fb * 60, b1 = n.t + fh.fa * 60, su = acik && simdi() >= b0 && simdi() <= b1;
      return '<div class="hn"><div><div style="font-weight:700">' + saat(n.t) + '</div><div class="fa">' + esc(gunAd(n.t)) + '</div></div><div>' +
        (n.cur ? '<span class="cur">' + esc(n.cur) + '</span> ' : '') + '<span>' + esc(n.ad) + '</span>' +
        '<div class="fa ' + (su ? 'blu' : '') + '">' + (acik ? (su ? 'Şu an bekletiyor · ' : 'Bekleme ') + saat(b0) + '–' + saat(b1) : 'Bekleme yok') + '</div></div></div>';
    }).join('') + '</div>';
  }
  var f0 = G[0], T = [];
  for (var i = 0; i < 20; i++) {
    var m = 1 << i;
    if (i === 14 && f0.nd) T.push([FKISA[i], 'veri yok', 'var(--a)']);
    else if (f0.w & m) T.push([FKISA[i], 'bekletiyor', 'var(--b)']);
    else if (f0.k & m) T.push([FKISA[i], 'uygun', 'var(--g)']);
    else if (f0.o & m) T.push([FKISA[i], 'kapalı', 'var(--dim)']);
  }
  if (T.length) h += '<div class="card"><div class="lbl" style="margin-bottom:8px">Tüm filtreler' + (cok ? ' · ' + esc(f0.sy || '') + ' #' + esc(f0.mg) : '') + '</div><div class="fg">' + T.map(function (x) {
    return '<div class="fgi"><span class="dot" style="background:' + x[2] + ';margin:0"></span><span class="fgn">' + esc(x[0]) + '</span><span style="color:' + x[2] + '">' + x[1] + '</span></div>';
  }).join('') + '</div><div class="note" style="margin-top:8px">Mavi: şu an bekletiyor · yeşil: açık, uygun · gri: robot ayarlarında kapalı' + (f0.nd ? ' · turuncu: haber verisi alınamadı' : '') + '</div></div>';
  return h;
}

/* ---------------- CANLI ---------------- */
function canli() {
  var r = robot(), L = S.h.lisans;
  if (!r) return '<div class="empty">Bu hesapta henüz robot bağlantısı yok.<br>Robot çalışınca en geç 5 dakika içinde burada görünür.</div>';
  var T = durum(r), acik = T.dur !== 'kapali', bas = T.dur === 'duraklatildi', dur = acik && !bas;
  var h = robotChips();
  h += '<div class="card"><div class="row"><div><div class="lbl">MetaTrader 5' + (r.sv ? ' · <span lang="en">' + esc(r.sv) + '</span>' : '') + '</div><div class="big" style="margin-top:3px">' + esc(S.h.acct) + (r.nm ? ' <span class="mut" style="font-size:12px;font-weight:500">· ' + esc(r.nm) + '</span>' : '') + '</div></div>' +
       '<span class="pill ' + (T.dur === 'yok' ? 'amb' : 'blu') + '">' + (T.dur === 'yok' ? '🕐 Kuyruk' : (r.pg ? r.pg + ' ms' : 'Bağlı')) + '</span></div></div>';
  h += '<section class="hero" style="background:' + T.z + ';border-color:' + T.k + '">' + heroSvg(T) +
       '<div class="t" style="color:' + T.c + '">' + T.t + '</div><div class="s">' + esc(T.s) + '</div><div class="x">' + esc(T.x) + '</div></section>';
  h += '<div class="btns">' + dg('baslat', '', 'btn' + (bas ? ' go' : ''), '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>BAŞLAT', acik ? '' : ' disabled') +
       dg('durdurSor', '', 'btn' + (dur ? ' stop' : ''), '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>DURDUR', acik ? '' : ' disabled') + '</div>';
  h += dg('kapatSor', '', 'mini', '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>Tümünü kapat · PIN ister');
  if (S.h.kisit) h += '<div class="card note" style="border-color:var(--al)"><span class="amb">🔒 ' + esc(S.h.kisit.metin) + '</span></div>';
  h += komutSatir();
  if (r.grafik && r.grafik.length && r.dur !== 'yok' && r.dur !== 'kapali') h += filtreKart(r);
  h += '<div class="grid2">' +
       kpi('Varlık', para(r.eq), 'Bakiye ' + para(r.bal)) +
       kpi('Bugün', '<span class="' + renk(r.dpUsd) + '">' + para(r.dpUsd, 1) + '</span>', yuzde(r.dp) + ' · yaklaşık') +
       kpi('Bu hafta', '<span class="' + renk(r.hafta.usd) + '">' + para(r.hafta.usd, 1) + '</span>', yuzde(r.hafta.pct)) +
       kpi('Bu ay', '<span class="' + renk(r.ay.usd) + '">' + para(r.ay.usd, 1) + '</span>', yuzde(r.ay.pct)) + '</div>';
  h += '<div class="card g"><div class="row"><span class="lbl">Hesaptaki açık işlemler</span><span class="pill ' + (r.op ? 'blu' : 'dim') + '">' + r.op + ' işlem</span></div>' +
       '<div class="row"><span class="mut">Açık kâr / zarar</span><span class="big ' + renk(r.flUsd) + '">' + para(r.flUsd, 1) + ' <span style="font-size:12px">(' + yuzde(r.fl) + ')</span></span></div>' +
       '<div class="note" style="margin-top:8px">Elle açılanlar ve diğer robotlarınki dahil. Rakamlar robotun son bağlantısına göre (5 dakikada bir yenilenir).</div></div>';
  if (L) h += '<div class="card"><div class="row"><span class="lbl">Lisans</span><span class="' + (L.durum !== 'aktif' ? 'neg' : (L.gun !== null && L.gun <= 7 ? 'amb' : 'pos')) + '" style="font-weight:700">' + (L.durum === 'aktif' ? (L.gun !== null ? L.gun + ' gün kaldı' : 'Aktif') : (L.durum === 'bitti' ? 'Süresi doldu' : 'İptal')) + '</span></div></div>';
  h += dg('botAc', '', 'link', 'Hemen durdurmak için robot botunda /durdur ›', ' style="align-self:center"');
  return h;
}
function kpi(l, v, w) { return '<div class="kpi"><div class="lbl">' + l + '</div><div class="v">' + v + '</div><div class="w">' + w + '</div></div>'; }
function botAc() { ac(S.ben && S.ben.bot); }

/* ---------------- RAPORLAR ---------------- */
function rapor() {
  var k = S.acct + '|' + (S.rprod || S.prod) + '|' + S.donem;
  if (S.rap[k]) { ciz(); return; }
  api('rapor', { acct: S.acct, prod: S.rprod || S.prod, donem: S.donem }).then(function (r) { S.rap[k] = r; if (r.ok && !S.rprod) S.rprod = r.prod; if (S.tab === 'rapor') ciz(); });
}
function raporCiz() {
  var k = S.acct + '|' + (S.rprod || S.prod) + '|' + S.donem, r = S.rap[k];
  var seg = '<div class="seg">' + [['gun', 'Gün'], ['hafta', 'Hafta'], ['ay', 'Ay'], ['yil', 'Yıl']].map(function (x) { return dg('donem', x[0], S.donem === x[0] ? 'on' : '', x[1]); }).join('') + '</div>';
  if (!r) return seg + '<div class="card"><div class="skel"></div><div class="skel" style="margin-top:10px"></div></div>';
  if (!r.ok) return seg + '<div class="empty">' + esc(r.err) + '</div>';
  var ch = r.urunler.length > 1 ? '<div class="chips">' + r.urunler.map(function (u) { return dg('rprod', u.prod, 'chip' + (u.prod === r.prod ? ' on' : ''), esc(u.ad)); }).join('') + '</div>' : '';
  if (!r.dilim.length) return ch + seg + '<div class="empty">Henüz rapor kaydı yok.<br>Kayıtlar her gece 23:00\'te alınır.</div>';
  var o = r.ozet, mx = 0;
  r.dilim.forEach(function (x) { mx = Math.max(mx, Math.abs(x.usd)); });
  var bars = r.dilim.map(function (x) { var hgt = mx ? Math.max(3, Math.round(Math.abs(x.usd) / mx * 112)) : 3; return '<div title="' + esc(x.ad) + '" style="height:' + hgt + 'px;background:' + (x.usd >= 0 ? 'var(--g)' : 'var(--r)') + ';opacity:' + (x.usd >= 0 ? 1 : .85) + '"></div>'; }).join('');
  var top = 0, topP = 1; r.dilim.forEach(function (x) { top += x.usd; topP *= 1 + x.pct / 100; });
  var ad = { gun: 'Son ' + r.dilim.length + ' gün', hafta: 'Son ' + r.dilim.length + ' hafta', ay: 'Son ' + r.dilim.length + ' ay', yil: r.dilim.length + ' yıl' }[S.donem];
  var h = ch + seg;
  h += '<div class="card g"><div class="lbl">' + ad + '</div><div style="font-size:26px;font-weight:800;margin-top:4px" class="' + renk(top) + '">' + para(top, 1) + '</div>' +
       '<div class="mut" style="font-size:12.5px;margin-top:2px">' + yuzde((topP - 1) * 100) + ' · kârlı gün ' + o.kar + ' / ' + o.gun + ' (tüm kayıt)</div><div class="bars" style="margin-top:10px">' + bars + '</div>' +
       '<div class="row note" style="margin-top:6px"><span>' + esc(tarihTR(r.dilim[0].ad)) + '</span><span>' + esc(tarihTR(r.dilim[r.dilim.length - 1].ad)) + '</span></div></div>';
  h += '<div class="grid2">' + kpi('En iyi gün', '<span class="pos">' + (o.enIyi ? yuzde(o.enIyi.dp) : '—') + '</span>', o.enIyi ? esc(tarihTR(o.enIyi.d)) : '') +
       kpi('En kötü gün', '<span class="' + (o.enKotu && o.enKotu.dp < 0 ? 'neg' : 'mut') + '">' + (o.enKotu ? yuzde(o.enKotu.dp) : '—') + '</span>', o.enKotu ? esc(tarihTR(o.enKotu.d)) : '') +
       kpi('En derin açık zarar', '<span class="' + (o.enKotuAcik < 0 ? 'neg' : 'mut') + '">' + yuzde(o.enKotuAcik) + '</span>', 'gün içi, bakiyeye göre') +
       kpi('Toplam', '<span class="' + renk(o.usd) + '">' + para(o.usd, 1) + '</span>', yuzde(o.pct) + ' · ' + esc(tarihTR(o.ilk)) + '’den') + '</div>';
  h += '<div class="card"><table class="tbl"><tbody>' + r.dilim.slice().reverse().map(function (x) {
    return '<tr><td>' + esc(tarihTR(x.ad)) + (S.donem !== 'gun' ? ' <span class="dim">· ' + x.kar + '/' + x.gun + '</span>' : '') + '</td><td class="' + renk(x.pct) + '">' + yuzde(x.pct) + '</td><td class="' + renk(x.usd) + '" style="font-weight:700">' + para(x.usd, 1) + '</td></tr>';
  }).join('') + '</tbody></table><div class="note" style="margin-top:8px">Kayıtlar her gece 23:00\'te alınır. Dolar tutarları günlük yüzdeden hesaplanır, yaklaşıktır; para yatırma ve çekme sayılmaz.</div></div>';
  return h;
}

/* ---------------- UYARILAR ---------------- */
function uyariListe() {
  var L = [], H = S.h;
  H.robotlar.forEach(function (r) {
    if (r.dur === 'yok') L.push({ c: 'var(--r)', t: r.ad + ': bağlantı yok', x: 'Robottan ' + once(r.yas) + ' haber geldi. Bilgisayar, MT5 ve internet açık mı kontrol edin.' });
    if (r.dur === 'kapali') L.push({ c: 'var(--dim)', t: r.ad + ': robot kapalı', x: 'Robot grafikten kaldırılmış ya da MT5 kapatılmış.' });
    r.sorun.forEach(function (s) { L.push({ c: 'var(--a)', t: r.ad + ': ' + s.t, x: s.c }); });
    if (r.grafik && r.dur !== 'yok' && r.dur !== 'kapali') r.grafik.forEach(function (g) {
      var on = r.grafik.length > 1 ? r.ad + ' (' + (g.sy || '#' + g.mg) + '): ' : r.ad + ': ';
      filtreBek(g).forEach(function (x) { if (x.i !== 0 || !(r.dg & 1)) L.push({ c: x.i === 0 ? 'var(--a)' : 'var(--b)', t: on + x.ad, x: x.d + (x.kal ? ' · ' + x.kal : '') }); });
      if (g.nd) L.push({ c: 'var(--a)', t: on + 'haber verisi alınamadı', x: 'Haber filtresi şu an çalışmıyor; robot haber saatlerinde de yeni sepet açabilir. İnternet ve WebRequest izinlerini kontrol edin.' });
    });
    if (r.acil) L.push({ c: 'var(--a)', t: r.ad + ': acil bekleme', x: 'DiamondALGO yeni işlemleri geçici olarak durdurdu. Açık sepet yönetilmeye devam eder.' });
    if (r.ayarBekleyen) L.push({ c: 'var(--b)', t: r.ad + ': ' + r.ayarBekleyen + ' ayar bekliyor', x: 'Değişiklik açık sepet kapanınca ya da robot uygun olduğunda uygulanır.' });
    if (r.ayarRed) L.push({ c: 'var(--a)', t: r.ad + ': uygulanamayan ayar', x: r.ayarRed });
  });
  if (H.risk) L.push({ c: 'var(--b)', t: 'Risk onayı bekleniyor', x: 'Robot botundaki risk bildirimini onaylayın; robot onaydan sonra işlem açar.' });
  var li = H.lisans;
  if (li && li.durum !== 'aktif') L.push({ c: 'var(--r)', t: 'Lisans ' + (li.durum === 'bitti' ? 'süresi doldu' : 'iptal edildi'), x: 'Robot yeni işlem açmaz. Yenilemek için destekle görüşün.' });
  else if (li && li.gun !== null && li.gun <= 7) L.push({ c: 'var(--a)', t: 'Lisans ' + li.gun + ' gün sonra bitiyor', x: 'Kesinti olmaması için yenilemeyi unutmayın.' });
  return L;
}
function rozet() { var n = S.h ? uyariListe().length : 0, b = $('rozet'); b.hidden = !n; b.textContent = n; }
function uyari() {
  var L = uyariListe(), h = '';
  h += '<div class="card' + (L.length ? '' : ' g') + '"><div class="lbl" style="margin-bottom:10px">Şu anki durum</div>' + (L.length ? L.map(function (x) {
    return '<div class="issue"><span class="dot" style="background:' + x.c + '"></span><div><div style="font-weight:700">' + esc(x.t) + '</div><div class="note">' + esc(x.x) + '</div></div></div>';
  }).join('') : '<div class="issue"><span class="dot" style="background:var(--g)"></span><div><div style="font-weight:700">Sorun yok</div><div class="note">Robot bağlı, Algo Trading açık, teminat ve spread normal.</div></div></div>') + '</div>';
  h += '<div class="card"><div class="lbl" style="margin-bottom:6px">Son olaylar</div>' + (S.olay === null ? '<div class="skel"></div>' : (S.olay.length ? S.olay.map(function (e) {
    return '<div class="ev"><span class="dim">' + esc(e.t) + '</span><br>' + esc(e.x) + '</div>';
  }).join('') : '<div class="note">Kayıtlı olay yok.</div>')) + '</div>';
  return h;
}

/* ---------------- HESAP ---------------- */
function hesapCiz() {
  var H = S.h, L = H.lisans, r = robot(), h = '';
  if (S.ben.admin) h += dg('onaylar', '', 'wide warn', 'Onaylar' + (S.ben.onayBekleyen ? ' · ' + S.ben.onayBekleyen + ' bekliyor' : ' · hesap bağları'));
  if (L) {
    var p = L.gun === null ? 100 : Math.max(0, Math.min(100, L.gun / 365 * 100));
    h += '<div class="card"><div class="lbl">Lisans</div><div class="row" style="margin-top:8px"><span class="mut">Ürün</span><span style="font-weight:700" lang="en">' + esc(L.ad) + '</span></div>' +
         '<div class="row"><span class="mut">Durum</span><span class="' + (L.durum === 'aktif' ? 'pos' : 'neg') + '" style="font-weight:700">' + ({ aktif: 'Aktif', bitti: 'Süresi doldu', iptal: 'İptal' })[L.durum] + '</span></div>' +
         '<div class="row"><span class="mut">Bitiş</span><span style="font-weight:700">' + esc(L.bit ? tarihTR(L.bit) : '—') + (L.gun !== null && L.gun >= 0 ? ' · ' + L.gun + ' gün' : '') + '</span></div>' +
         '<div class="bar" style="margin-top:10px"><i style="width:' + p + '%;background:' + (L.gun !== null && L.gun <= 7 ? 'var(--a)' : 'var(--g)') + '"></i></div></div>';
  }
  h += '<div class="card"><div class="lbl">Hesap</div><div class="row" style="margin-top:8px"><span class="mut">MT5</span><span style="font-weight:700">' + esc(H.acct) + '</span></div>' +
       (r && r.sv ? '<div class="row"><span class="mut">Sunucu</span><span style="font-weight:700" lang="en">' + esc(r.sv) + '</span></div>' : '') +
       (r && r.nm ? '<div class="row"><span class="mut">Hesap adı</span><span style="font-weight:700">' + esc(r.nm) + '</span></div>' : '') +
       (S.ben.admin ? '' : '<div style="margin-top:10px">' + dg('baglaAc', '', 'link', '+ Başka hesap bağla') + '</div>') + '</div>';
  h += '<div class="card"><div class="lbl" style="margin-bottom:4px">Robotlar</div>' + H.robotlar.map(function (x) {
    var c = { calisiyor: 'pos', sorun: 'amb', yok: 'neg', kapali: 'dim' }[x.dur], t = { calisiyor: 'çalışıyor', sorun: 'sorun var', yok: 'bağlantı yok', kapali: 'kapalı' }[x.dur];
    return '<div class="row" style="margin-top:8px"><span><b lang="en">' + esc(x.ad) + '</b> <span class="dim">v' + esc(x.v) + '</span></span><span class="' + c + '" style="font-weight:700">● ' + t + '</span></div>';
  }).join('') + '</div>';
  if (r) { h += lotKart(r); h += bildirimKart(r); }
  h += '<div class="card"><div class="lbl" style="margin-bottom:8px">Güvenlik</div><div class="row"><span class="mut">Mini App PIN\'i</span><span class="' + (S.ben.pin ? 'pos' : 'amb') + '" style="font-weight:700">' + (S.ben.pin ? 'Ayarlı' : 'Ayarlanmadı') + '</span></div>' +
       '<div class="note" style="margin-top:6px">Tümünü kapat ve lot değişikliği PIN ister. Durdur ve başlat istemez. PIN ilk oluşturulduktan ya da sıfırlandıktan sonra güvenlik için 24 saat bazı işlemler kapalı kalır; ayrıntı o sırada ekranda görünür.</div>' +
       (S.ben.pin ? '<div class="two" style="margin-top:10px">' + dg('pinDegis', '', 'wide', 'PIN değiştir') + dg('unuttum', '', 'wide', 'PIN\'imi unuttum') + '</div>'
                  : dg('pinKur', '', 'wide go', 'PIN oluştur', ' style="margin-top:10px"')) + '</div>';
  h += destekDugme();
  h += '<div class="note" style="text-align:center;padding:6px 0">DiamondALGO Mini App ' + SURUM + ' · sunucu ' + esc((S.ben && S.ben.sv) || '') + '</div>';
  return h;
}
function lotKart(r) {
  var a = r.ayarlar || {}, h = '<div class="card"><div class="lbl">İlk lot · <span lang="en">' + esc(r.ad) + '</span></div>';
  if (!a.destek) return h + '<div class="note" style="margin-top:8px">Bu robot sürümü uzaktan ayarı desteklemiyor.</div></div>';
  if (!a.dokum) return h + '<div class="note" style="margin-top:8px">Robotun ayar bilgisi henüz gelmedi. Robot bağlandıktan birkaç dakika sonra burada görünür.</div></div>';
  if (!a.izin && !S.ben.admin) return h + '<div class="note" style="margin-top:8px">Şu an ' + lotY(a.lot) + ' · ilk lot değişikliği bu hesap için kapalı.</div></div>';
  if (!S.lotYeni) S.lotYeni = Math.min(a.tavan || 99, Math.max(a.min || 0.01, a.bekleyen || a.lot || 0.01));
  var kis = S.h.kisit ? ' · <span class="amb">lot artışı şu an kapalı</span>' : (a.artisBugun ? ' · bugünkü artış hakkı kullanıldı (azaltma serbest)' : '');
  return h + '<div class="step">' + dg('lot', '-1', '', '−', ' aria-label="Azalt"') + '<div id="lotV">' + lotY(S.lotYeni) + '</div>' + dg('lot', '1', '', '+', ' aria-label="Artır"') + '</div>' +
    '<div class="note" style="margin-top:8px">Robotta şu an ' + lotY(a.lot) + (a.bekleyen && a.bekleyen !== a.lot ? ' · bekleyen ' + lotY(a.bekleyen) : '') + ' · izin verilen ' + lotY(a.min) + ' – ' + lotY(a.tavan) + kis +
    (S.ben.admin ? '' : '<br>Üst sınır bakiyeye, robottaki lota (en fazla 2 katı) ve güvenlik sınırına göre hesaplanır; günde bir artış yapılabilir.') +
    ' Değişiklik en geç 5–10 dk içinde robota gider.</div>' + dg('lotSor', '', 'wide warn', 'Lotu kaydet · PIN ister', ' style="margin-top:10px"') + '</div>';
}
function bildirimKart(r) {
  var a = r.ayarlar || {}, h = '<div class="card"><div class="lbl">Telegram bildirimleri · <span lang="en">' + esc(r.ad) + '</span></div>';
  if (!a.destek) return h + '<div class="note" style="margin-top:8px">Bu robot sürümü uzaktan ayarı desteklemiyor; bildirimler robotun kendi ayarlarından değişir.</div></div>';
  if (!a.dokum || !a.bildirim.length) return h + '<div class="note" style="margin-top:8px">Robotun bildirim ayarları henüz gelmedi.</div></div>';
  return h + a.bildirim.map(function (b) {
    return '<div class="row" style="margin-top:10px"><span>' + esc(b.ad) + (b.kilit ? ' <span class="dim" style="font-size:11px">· DiamondALGO ayarı</span>' : '') + '</span>' +
      dg('bild', b.k, 'sw' + (b.v ? ' on' : ''), '', ' role="switch" aria-checked="' + (b.v ? 'true' : 'false') + '" aria-label="' + esc(b.ad) + '"' + (b.kilit ? ' disabled' : '')) + '</div>';
  }).join('') + '<div class="note" style="margin-top:10px">Değişiklik en geç 5–10 dk içinde robota gider. Hata ve lisans uyarıları buradan kapatılmaz.</div></div>';
}
function bildirim(k, el) {
  var r = robot(); if (!r || !r.ayarlar) return;
  var b = r.ayarlar.bildirim.filter(function (x) { return x.k === k; })[0]; if (!b) return;
  if (b.v && S.h.kisit) { cevap({ ok: false, gerek: 'bekle', err: S.h.kisit.metin }); return; }
  var yeni = b.v ? 0 : 1; titre(); el.disabled = true; el.classList.toggle('on', !!yeni);
  api('bildirim', { acct: S.acct, prod: S.prod, k: k, v: !!yeni }).then(function (x) {
    if (!x.ok) { if (x.gerek) cevap(x); else { titre('err'); toast(x.err, 1); } ciz(); return; }
    titre('ok'); toast(x.msg); if (x.ayarlar) r.ayarlar = x.ayarlar; else b.v = yeni; ciz();
  });
}
function destekDugme() {
  var b = S.ben || {};
  return '<div class="two">' + dg('destek', '', 'wide', 'Destek') + (b.video ? dg('video', '', 'wide', 'Kurulum videosu') : '') + '</div>';
}
function ac(u) { if (!u || !/^https:\/\//.test(u)) return; try { tg.openTelegramLink(u); } catch (e) { try { tg.openLink(u); } catch (x) {} } }
function lotAdim(d) {
  var r = robot(), a = (r && r.ayarlar) || {}, v = Math.round((Number(S.lotYeni) + d * 0.01) * 100) / 100;
  v = Math.max(a.min || 0.01, v); if (a.tavan) v = Math.min(a.tavan, v);
  S.lotYeni = v; titre(); var e = $('lotV'); if (e) e.textContent = lotY(v);
}

/* ---------------- sayfalar (onay, PIN) ---------------- */
function katman(html) { $('katman').innerHTML = html ? '<div class="ov"><div class="sheet"><div class="handle"></div>' + html + '</div></div>' : ''; }
function kapatK() { katman(''); P.on = null; }
var P = { on: null, pin: '' };
function tuslar() {
  return '<div class="dots">' + [0, 1, 2, 3].map(function (i) { return '<span class="' + (i < P.pin.length ? 'on' : '') + '"></span>'; }).join('') + '</div><div class="err" id="perr"></div><div class="keys">' +
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'sil', '0', 'x'].map(function (k) {
      if (k === 'x') return dg('vazgec', '', '', 'Vazgeç', ' aria-label="Vazgeç" style="font-size:14px"');
      return dg('tus', k, '', k === 'sil' ? '⌫' : k, ' aria-label="' + (k === 'sil' ? 'Sil' : k) + '"');
    }).join('') + '</div>';
}
function tus(k) {
  if (!P.on || (k !== 'sil' && !/^\d$/.test(k))) return;
  titre();
  if (k === 'sil') P.pin = P.pin.slice(0, -1); else if (P.pin.length < 4) P.pin += k;
  Array.prototype.forEach.call(document.querySelectorAll('.dots span'), function (s, i) { s.classList.toggle('on', i < P.pin.length); });
  if (P.pin.length === 4) { var p = P.pin, cb = P.on; P.on = null; setTimeout(function () { cb(p); }, 120); }
}
function perr(m, cb) { var e = $('perr'); if (e) e.textContent = m || ''; P.pin = ''; P.on = cb || null; Array.prototype.forEach.call(document.querySelectorAll('.dots span'), function (s) { s.classList.remove('on'); }); titre('err'); }
function pinSayfa(baslik, metin, cb) { P.pin = ''; P.on = cb; katman('<h3>' + baslik + '</h3><p>' + metin + '</p>' + tuslar()); }
function cevap(r, ok, tekrar) {
  if (r.ok) { kapatK(); titre('ok'); if (r.msg) toast(r.msg); if (ok) ok(r); return; }
  if (r.komut && S.h) { S.h.komut = r.komut; }
  if (r.oturum) { katman('<h3>Oturum yenilenmeli</h3><p>' + esc(r.err) + '</p>' + dg('kapatApp', '', 'wide go', 'Mini App\'i kapat')); titre('err'); return; }
  if (r.gerek === 'pinKur') { kapatK(); toast(r.err); pinKurAc(); return; }
  if (r.gerek === 'pin') { perr(r.err, tekrar); return; }
  if (r.gerek === 'kilit') { perr(r.err); setTimeout(kapatK, 2600); return; }
  if (r.gerek === 'bekle') { katman('<h3>Şu an kapalı</h3><p>' + esc(r.err) + '</p>' + dg('vazgec', '', 'wide', 'Tamam')); titre('err'); return; }
  kapatK(); titre('err'); toast(r.err || 'Hata', 1); if (S.tab === 'canli') ciz();
}
function komut(c) {
  S.busy = true;
  return api('komut', { acct: S.acct, c: c }).then(function (r) {
    S.busy = false;
    cevap(r, function (x) { S.h.komut = x.komut; ciz(); takip(); });
  });
}
function takip() { clearInterval(S.poll); var n = 0; S.poll = setInterval(function () { n++; yukle(true).then(function () { if (!S.h || !S.h.komut || S.h.komut.durum !== 'kuyrukta' || n > 30) clearInterval(S.poll); }); }, 20000); }
function durdurSor() {
  titre();
  katman('<h3>Robot durdurulsun mu?</h3><p>Yeni sepet açılmaz. Açık sepet hedefine ya da zarar sınırına kadar yönetilmeye devam eder. Komut robotun bir sonraki bağlantısında, en geç 5–10 dakikada uygulanır.</p>' +
    '<div class="two">' + dg('vazgec', '', 'wide', 'Vazgeç') + dg('durdur', '', 'wide warn', 'Durdur') + '</div>' + dg('botAc', '', 'link', 'Hemen durdurmak için robot botunda /durdur ›', ' style="align-self:center"'));
}
function kapatSor() {
  titre();
  if (S.h.kisit) { cevap({ ok: false, gerek: 'bekle', err: S.h.kisit.metin }); return; }
  if (!S.ben.pin) { pinKurAc(); return; }
  var gir = function (p) {
    api('komut', { acct: S.acct, c: 'c', pin: p }).then(function (r) { cevap(r, function (x) { S.h.komut = x.komut; ciz(); takip(); }, gir); });
  };
  pinSayfa('<span class="neg">Tüm işlemler kapatılsın mı?</span>', 'Açık işlemler ve bekleyen emirler kapanır, robot duraklatılır. Geri alınamaz. Onaylamak için PIN\'inizi girin.', gir);
}
function lotSor() {
  if (!S.ben.pin) { pinKurAc(); return; }
  var v = lotY(S.lotYeni), prod = S.prod, lot = S.lotYeni;
  var gir = function (p) {
    api('lot', { acct: S.acct, prod: prod, v: lot, pin: p }).then(function (r) { cevap(r, function (x) { var ro = robot(); if (ro && x.ayarlar) ro.ayarlar = x.ayarlar; ciz(); }, gir); });
  };
  pinSayfa('İlk lot ' + v + ' olsun mu?', 'Yeni sepetler bu lotla açılır. Açık sepet etkilenmez. Onaylamak için PIN\'inizi girin.', gir);
}
function pinKurAc() {
  pinSayfa('PIN oluşturun', 'Tümünü kapat ve lot değişikliği için 4 haneli bir PIN belirleyin. 1111 ya da 1234 gibi tahmini kolay olmasın.', function (p1) {
    pinSayfa('PIN\'i tekrar girin', 'Doğrulamak için aynı PIN\'i bir kez daha girin.', function (p2) {
      if (p1 !== p2) { perr('PIN\'ler aynı değil'); setTimeout(pinKurAc, 900); return; }
      api('pinKur', { pin: p1 }).then(function (r) { if (!r.ok && !r.oturum) { perr(r.err); setTimeout(pinKurAc, 1400); return; } cevap(r, function () { S.ben.pin = true; ciz(); }); });
    });
  });
}
function pinDegisAc() {
  pinSayfa('Mevcut PIN', 'Önce şu anki PIN\'inizi girin.', function (eski) {
    pinSayfa('Yeni PIN', '4 haneli yeni PIN\'inizi girin.', function (y1) {
      pinSayfa('Yeni PIN tekrar', 'Doğrulamak için yeniden girin.', function (y2) {
        if (y1 !== y2) { perr('PIN\'ler aynı değil'); setTimeout(kapatK, 1400); return; }
        api('pinDegis', { eski: eski, yeni: y1 }).then(function (r) { if (!r.ok && (r.gerek === 'pin' || r.gerek === 'kilit')) { kapatK(); toast(r.err, 1); return; } cevap(r); });
      });
    });
  });
}
function unuttumAc() {
  katman('<h3>PIN\'imi unuttum</h3><p>Panel botu sohbetinize 6 haneli bir sıfırlama kodu göndereceğiz. Kod 15 dakika geçerlidir; günde en fazla 3 kod istenebilir.</p><div class="two">' + dg('vazgec', '', 'wide', 'Vazgeç') + dg('kodIste', '', 'wide go', 'Kod gönder') + '</div>');
}
function kodIste() {
  api('pinUnuttum').then(function (r) {
    if (!r.ok) { kapatK(); toast(r.err, 1); return; }
    katman('<h3>Kodu girin</h3><p>Bot sohbetinize gelen 6 haneli kodu yazın.</p><input class="code" id="kod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" aria-label="Sıfırlama kodu"><div class="two">' + dg('vazgec', '', 'wide', 'Vazgeç') + dg('kodTamam', '', 'wide go', 'Devam') + '</div>');
    setTimeout(function () { var e = $('kod'); if (e) e.focus(); }, 200);
  });
}
function kodTamam() {
  var kod = ($('kod') || {}).value || '';
  if (!/^\d{6}$/.test(kod)) { toast('6 haneli kodu girin', 1); return; }
  pinSayfa('Yeni PIN', '4 haneli yeni PIN\'inizi girin.', function (y1) {
    pinSayfa('Yeni PIN tekrar', 'Doğrulamak için yeniden girin.', function (y2) {
      if (y1 !== y2) { perr('PIN\'ler aynı değil'); setTimeout(kapatK, 1400); return; }
      api('pinSifirla', { kod: kod, yeni: y1 }).then(function (r) { cevap(r, function () { S.ben.pin = true; ciz(); }); });
    });
  });
}
basla();
