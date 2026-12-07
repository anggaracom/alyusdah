// Membungkus <main id="page"> dengan sidebar + topbar. Halaman cukup memakai <body class="adm" data-active="..." data-title="...">.
(function(){
  const cs=document.currentScript;
  try{const l=document.createElement('link');l.rel='stylesheet';l.href=cs.src.replace(/js\/admin\.js.*$/,'css/admin-mobile.css');document.head.appendChild(l);}catch(e){}
  document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content='#0f6b46');
  const M=[['dashboard','Dashboard','bi-speedometer2'],['data-guru','Data Guru','bi-people'],['jadwal','Jadwal','bi-calendar-week'],['rekap','Rekap','bi-bar-chart-line'],['rekap-bulanan','Absensi Bulanan','bi-table'],['pengaturan','Pengaturan','bi-gear']];
  const b=document.body,act=b.dataset.active,ttl=b.dataset.title||'Admin',pg=document.getElementById('page');
  const nama=(sessionStorage.nama||'Admin'),ini=nama.trim().slice(0,1).toUpperCase()||'A';
  const w=document.createElement('div');
  w.innerHTML=`<aside class="sb" id="sb" aria-label="Menu utama"><div class="sb-brand"><i class="bi bi-layers-fill"></i>Absensi</div>
  <div class="sb-user"><div class="sb-ava">${ini}</div><div><b>${nama.replace(/[<>&]/g,'')}</b><small>Administrator</small></div></div>
  <ul class="sb-nav">${M.map(m=>`<li><a href="${m[0]}.html" class="${m[0]===act?'on':''}"${m[0]===act?' aria-current="page"':''}><span>${m[1]}</span><i class="bi ${m[2]}"></i></a></li>`).join('')}</ul>
  <div class="sb-foot"><button type="button" onclick="logout()"><i class="bi bi-box-arrow-right"></i>Keluar</button></div></aside><div class="sb-ov" id="ov"></div>
  <div class="mn"><header class="tp"><button class="tp-burger" id="bg" aria-label="Buka menu"><i class="bi bi-list"></i></button><h6 class="tp-title">${ttl}</h6><span class="tp-sp"></span>
  <div class="tp-who"><div class="sb-ava">${ini}</div><span>${nama.replace(/[<>&]/g,'')}</span></div><button class="tp-out" onclick="logout()" aria-label="Keluar"><i class="bi bi-power"></i></button></header><div class="pg" id="pgw"></div></div>`;
  const nodes=[...w.childNodes];nodes.reverse().forEach(n=>b.insertBefore(n,b.firstChild));
  document.getElementById('pgw').appendChild(pg);
  const sb=document.getElementById('sb'),t=v=>sb.classList.toggle('open',v);
  document.getElementById('bg').onclick=()=>t(!sb.classList.contains('open'));
  document.getElementById('ov').onclick=()=>t(false);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')t(false)});
  // ---- Tab bar bawah (mobile) ----
  const T=[['dashboard','Beranda','bi-house-door-fill'],['data-guru','Guru','bi-people-fill'],['jadwal','Jadwal','bi-calendar-week-fill'],['rekap','Rekap','bi-bar-chart-line-fill']];
  const lain=['rekap-bulanan','pengaturan'].includes(act);
  const nv=document.createElement('div');
  nv.innerHTML=`<nav class="mb-nav" aria-label="Menu bawah">${T.map(m=>`<a href="${m[0]}.html" class="${m[0]===act?'on':''}"><i class="bi ${m[2]}"></i>${m[1]}</a>`).join('')}<button type="button" id="mbMore" class="${lain?'on':''}"><i class="bi bi-grid-fill"></i>Lainnya</button></nav>
  <div class="mb-ov" id="mbOv"></div>
  <div class="mb-sheet" id="mbSh"><div class="grab"></div><div class="who"><div class="sb-ava">${ini}</div><div><b>${nama.replace(/[<>&]/g,'')}</b><small>Administrator</small></div></div>
  <a href="rekap-bulanan.html"><i class="bi bi-table"></i>Absensi Bulanan</a><a href="pengaturan.html"><i class="bi bi-gear-fill"></i>Pengaturan</a>
  <button type="button" class="lo" onclick="logout()"><i class="bi bi-box-arrow-right"></i>Keluar</button></div>`;
  [...nv.childNodes].forEach(n=>b.appendChild(n));
  const sh=document.getElementById('mbSh'),ov=document.getElementById('mbOv'),tg=v=>{sh.classList.toggle('open',v);ov.classList.toggle('open',v)};
  document.getElementById('mbMore').onclick=()=>tg(!sh.classList.contains('open'));ov.onclick=()=>tg(false);
})();
