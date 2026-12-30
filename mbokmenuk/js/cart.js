// Keranjang: state + localStorage
const Keranjang = (() => {
  const KUNCI = 'mbokmenuk-keranjang';
  let isi = {};
  try { isi = JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) {}
  const pendengar = [];
  const simpan = () => {
    try { localStorage.setItem(KUNCI, JSON.stringify(isi)); } catch (e) {}
    pendengar.forEach(f => f());
  };
  const atur = (id, n) => {
    n = Math.min(2000, Math.floor(Number(n) || 0));
    if (n > 0) isi[id] = n; else delete isi[id];
    simpan();
  };
  return {
    atur,
    tambah: (id, n = 1) => atur(id, (isi[id] || 0) + n),
    daftar: menu => menu.filter(m => isi[m.id] && m.harga != null && m.tersedia).map(m => ({ ...m, jumlah: isi[m.id] })),
    saatUbah: f => pendengar.push(f)
  };
})();
