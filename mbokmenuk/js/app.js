(async () => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const rp = n => 'Rp' + n.toLocaleString('id-ID');

  let menu, info;
  try {
    [menu, info] = window.DATA_TOKO ||
      await Promise.all(['data/menu.json', 'data/info.json'].map(u => fetch(u).then(r => { if (!r.ok) throw 0; return r.json(); })));
  } catch (e) {
    $('#grid-menu').textContent = 'Menu belum bisa dimuat. Jalankan lewat server web, atau chat WhatsApp 0888-2725-076.';
    return;
  }

  // Data toko: yang masih kosong tampil sebagai [ISI]
  $$('[data-info]').forEach(el => {
    const v = info[el.dataset.info];
    el.textContent = v || `[ISI: ${el.dataset.label}]`;
    el.classList.toggle('isi', !v);
  });
  if (info.petaEmbed) {
    const f = document.createElement('iframe');
    Object.assign(f, { src: info.petaEmbed, title: 'Peta lokasi Mbok Menuk', loading: 'lazy' });
    $('#peta').replaceChildren(f);
  } else if (info.petaArah) {
    const p = document.createElement('p'); p.textContent = info.alamat;
    $('#peta').replaceChildren(p);
  }
  if (info.petaArah) { $('#arah').href = info.petaArah; $('#arah').hidden = false; }
  if (info.layananAntar.length) { $('#layanan').textContent = 'Tersedia di ' + info.layananAntar.join(', '); $('#layanan').hidden = false; }
  if (info.testimoni.length) {
    info.testimoni.slice(0, 3).forEach(t => {
      const a = document.createElement('article');
      [['h3', t.nama], ['p', '★'.repeat(t.bintang)], ['p', t.komentar]].forEach(([tag, teks]) => {
        const e = document.createElement(tag); e.textContent = teks; a.append(e);
      });
      $('#grid-testi').append(a);
    });
    $('#testimoni').hidden = false;
  }
  if (info.kota) document.title = `Ayam Goreng Mbok Menuk | Ayam Goreng Rempah di ${info.kota}`;
  $('#tahun').textContent = new Date().getFullYear();

  const wa = teks => `https://wa.me/${info.whatsapp}?text=${encodeURIComponent(teks)}`;
  const cari = id => menu.find(m => m.id === id);

  let waktuNotif;
  const notif = teks => {
    $('#notif').textContent = teks;
    $('#notif').classList.add('tampil');
    clearTimeout(waktuNotif);
    waktuNotif = setTimeout(() => $('#notif').classList.remove('tampil'), 2000);
  };
  const tambah = (id, n = 1) => {
    Keranjang.tambah(id, n);
    notif(`${n > 1 ? n + ' box ' : ''}${cari(id).nama} masuk keranjang`);
  };

  // Menu
  function gambarMenu(kat) {
    $('#grid-menu').innerHTML = menu.filter(m => m.tersedia && (!kat || m.kategori === kat)).map(m => `
      <article class="kartu">
        <img class="${m.bulat ? 'bulat' : ''}" src="${m.gambar}" alt="${m.nama}" loading="lazy">
        <div class="kartu-atas"><h3>${m.nama}</h3><span class="harga">${m.harga != null ? rp(m.harga) : ''}</span></div>
        <p>${m.deskripsi}${m.pedas ? ' ' + '🌶'.repeat(m.pedas) : ''}</p>
        <div class="kartu-bawah">
          ${m.badge ? `<span class="lencana">${m.badge}</span>` : ''}
          ${m.harga != null
            ? `<button type="button" class="tambah" data-tambah="${m.id}" aria-label="Tambah ${m.nama}">+</button>`
            : `<a class="tanya" href="${wa(`Halo Mbok Menuk, berapa harga ${m.nama}?`)}" target="_blank" rel="noopener">Tanya harga</a>`}
        </div>
      </article>`).join('');
    $('#semua').hidden = !kat;
    $$('[data-kat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kat === kat));
  }
  gambarMenu();
  $('#grid-menu').addEventListener('click', e => { const b = e.target.closest('[data-tambah]'); if (b) tambah(b.dataset.tambah); });
  $$('[data-kat]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.kat === 'box') return $('#paket').scrollIntoView();
    gambarMenu(b.dataset.kat);
    $('#menu').scrollIntoView();
  }));
  $('#semua').addEventListener('click', () => gambarMenu());

  // Slider unggulan
  const unggulan = menu.filter(m => m.unggulan && m.tersedia).slice(0, 3);
  let ke = 0, henti = false;
  const geser = n => {
    ke = (n + unggulan.length) % unggulan.length;
    const m = unggulan[ke];
    $('#u-foto').src = m.gambar; $('#u-foto').alt = m.nama;
    $('#u-lencana').textContent = m.badge || 'FAVORIT';
    $('#u-nama').textContent = m.nama;
    $('#u-desk').textContent = m.deskripsi;
    $('#u-harga').textContent = rp(m.harga);
    $('#u-garis').innerHTML = unggulan.map((_, i) => `<i class="${i === ke ? 'aktif' : ''}"></i>`).join('');
  };
  if (unggulan.length) {
    geser(0);
    const u = $('#unggulan');
    ['pointerenter', 'focusin', 'touchstart'].forEach(ev => u.addEventListener(ev, () => henti = true, { passive: true }));
    ['pointerleave', 'focusout', 'touchend'].forEach(ev => u.addEventListener(ev, () => henti = false));
    $('#u-mundur').onclick = () => geser(ke - 1);
    $('#u-maju').onclick = () => geser(ke + 1);
    $('#u-tambah').onclick = () => tambah(unggulan[ke].id);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => henti || geser(ke + 1), 5000);
  } else $('#unggulan').hidden = true;

  // Nasi box
  const box = menu.filter(m => m.box && m.tersedia);
  $('#box-pilihan').innerHTML = box.map((m, i) => `<label><input type="radio" name="box" value="${m.id}" ${i ? '' : 'checked'}>${m.nama.replace('Nasi ', '')} ${rp(m.harga)}</label>`).join('');
  const jumlahBox = () => Math.max(0, Math.min(2000, Math.floor(+$('#box-jumlah').value || 0)));
  const totalBox = () => { $('#box-total').textContent = rp(cari($('[name=box]:checked').value).harga * jumlahBox()); };
  $('#form-box').addEventListener('input', totalBox);
  $$('[data-isi]').forEach(b => b.onclick = () => { $('#box-jumlah').value = b.dataset.isi; totalBox(); });
  $('#form-box').addEventListener('submit', e => { e.preventDefault(); if (jumlahBox()) tambah($('[name=box]:checked').value, jumlahBox()); });
  totalBox();

  // Keranjang dan pesan WhatsApp
  const teksPesan = () => {
    const d = Keranjang.daftar(menu), metode = $('[name=metode]:checked').value;
    const baris = d.map(m => `- ${m.jumlah}x ${m.nama} = ${rp(m.jumlah * m.harga)}`);
    const total = d.reduce((t, m) => t + m.jumlah * m.harga, 0);
    return ['Halo Mbok Menuk, saya mau pesan:', ...baris,
      `Total: ${rp(total)}${metode === 'Antar' ? ' (belum ongkir)' : ''}`, '',
      `Nama    : ${$('#nama').value.trim()}`,
      `Metode  : ${metode}`,
      metode === 'Antar' ? `Alamat  : ${$('#alamat').value.trim()}` : null,
      `Waktu   : ${$('#jadwal').value.trim() || $('#waktu').value}`,
      `Catatan : ${$('#catatan').value.trim() || '-'}`
    ].filter(x => x !== null).join('\n');
  };
  const periksa = () => {
    if (!Keranjang.daftar(menu).length) return 'Keranjang masih kosong. Pilih menu dulu, ya.';
    if (!$('#nama').value.trim()) { $('#nama').focus(); return 'Isi nama dulu, ya.'; }
    if ($('[name=metode]:checked').value === 'Antar' && !$('#alamat').value.trim()) { $('#alamat').focus(); return 'Isi alamat antar dulu, atau pilih Ambil sendiri.'; }
    return '';
  };
  const segarkanTautan = () => {
    $('#kirim').href = wa(teksPesan());
    const antar = $('[name=metode]:checked').value === 'Antar';
    $('#blok-alamat').hidden = !antar;
    $('#ket-total').textContent = antar ? 'Belum termasuk ongkir.' : 'Diambil sendiri.';
    $('#galat').textContent = ''; $('#teks-salin').hidden = true;
  };

  function gambarKeranjang() {
    const d = Keranjang.daftar(menu);
    const n = d.reduce((t, m) => t + m.jumlah, 0), total = d.reduce((t, m) => t + m.jumlah * m.harga, 0);
    $('#jumlah-atas').textContent = n;
    $('#total-atas').textContent = $('#total-laci').textContent = rp(total);
    $('[data-buka-keranjang]').setAttribute('aria-label', `Keranjang, ${n} item, ${rp(total)}`);
    $('#daftar').innerHTML = d.length ? d.map(m => `
      <li data-id="${m.id}">
        <span class="info">${m.nama}<small>${rp(m.harga)} × ${m.jumlah} = ${rp(m.harga * m.jumlah)}</small></span>
        <span class="qty">
          <button type="button" data-d="-1" aria-label="Kurangi ${m.nama}">−</button>
          <input type="number" min="0" max="2000" value="${m.jumlah}" aria-label="Jumlah ${m.nama}">
          <button type="button" data-d="1" aria-label="Tambah ${m.nama}">+</button>
        </span>
      </li>`).join('') : '<li>Keranjang masih kosong. Monggo pilih menunya.</li>';
    segarkanTautan();
  }
  $('#daftar').addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (b) Keranjang.tambah(b.closest('li').dataset.id, +b.dataset.d);
  });
  $('#daftar').addEventListener('change', e => Keranjang.atur(e.target.closest('li').dataset.id, e.target.value));
  Keranjang.saatUbah(gambarKeranjang);
  $('#form-pesan').addEventListener('input', segarkanTautan);
  $('#form-pesan').addEventListener('submit', e => e.preventDefault());
  $('#waktu').addEventListener('change', segarkanTautan);
  $('#kirim').addEventListener('click', e => {
    segarkanTautan();
    const g = periksa();
    if (g) { e.preventDefault(); $('#galat').textContent = g; }
  });
  $('#salin').addEventListener('click', async () => {
    const g = periksa(); if (g) return $('#galat').textContent = g;
    const teks = teksPesan();
    try { await navigator.clipboard.writeText(teks); notif(`Tersalin. Kirim ke ${info.whatsappTampil}`); }
    catch (e) { const t = $('#teks-salin'); t.value = teks; t.hidden = false; t.select(); }
  });
  gambarKeranjang();

  const laci = $('#laci');
  $('[data-buka-keranjang]').onclick = () => laci.showModal();
  $('#tutup').onclick = () => laci.close();
  laci.addEventListener('click', e => { if (e.target === laci) laci.close(); });

  // Header
  const kepala = $('#kepala'), ham = $('#hamburger');
  const gulir = () => { kepala.classList.toggle('padat', scrollY > 24); $('#wa-layang').classList.toggle('sembunyi', scrollY < 400); };
  addEventListener('scroll', gulir, { passive: true }); gulir();
  const bukaNav = b => { kepala.classList.toggle('buka', b); ham.setAttribute('aria-expanded', b); };
  ham.onclick = () => bukaNav(!kepala.classList.contains('buka'));
  $$('#nav a').forEach(a => a.addEventListener('click', () => bukaNav(false)));
})();
