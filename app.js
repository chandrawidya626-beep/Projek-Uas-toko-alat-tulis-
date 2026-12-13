/* ===== app.js : data, fungsi bantu, layout (sidebar/navbar), dashboard ===== */
const KEY_P = 'atk_products';        // kunci LocalStorage untuk barang
const KEY_T = 'atk_transactions';    // kunci LocalStorage untuk transaksi
const GITHUB_URL = 'https://github.com/chandrawidya626-beep';
const GITHUB_NAME = 'chandrawidya626-beep';
const STOK_MIN = 10;                 // stok <= 10 dianggap menipis

// Data awal (Array of Object) -> dipakai saat pertama kali dibuka
const DATA_AWAL = [
  {id:'P001', nama:'Buku Tulis',  kategori:'Buku',        harga:5000, stok:50},
  {id:'P002', nama:'Pulpen',      kategori:'Alat Tulis',  harga:3000, stok:100},
  {id:'P003', nama:'Pensil',      kategori:'Alat Tulis',  harga:2000, stok:80},
  {id:'P004', nama:'Penghapus',   kategori:'Perlengkapan',harga:1500, stok:60},
  {id:'P005', nama:'Penggaris',   kategori:'Perlengkapan',harga:4000, stok:8},
  {id:'P006', nama:'Spidol',      kategori:'Alat Tulis',  harga:5000, stok:40},
  {id:'P007', nama:'Map Plastik', kategori:'Perlengkapan',harga:2500, stok:5},
  {id:'P008', nama:'Buku Gambar', kategori:'Buku',        harga:8000, stok:30},
  {id:'P009', nama:'Tip-X',       kategori:'Perlengkapan',harga:4000, stok:25},
  {id:'P010', nama:'Lem Kertas',  kategori:'Perlengkapan',harga:3500, stok:35}
];

// --- Fungsi LocalStorage ---
function getData(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; }
}
function setData(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function initData() {
  if (localStorage.getItem(KEY_P) === null) setData(KEY_P, DATA_AWAL);
  if (localStorage.getItem(KEY_T) === null) setData(KEY_T, []);
}

// --- Fungsi bantu ---
function rupiah(n) { return 'Rp' + Number(n).toLocaleString('id-ID'); }
function today() {   // tanggal lokal format YYYY-MM-DD
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function esc(s) {    // cegah HTML injection dari input user
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
// Notifikasi memakai jQuery (efek fadeIn / fadeOut)
function toast(msg, type) {
  $('#toast').stop(true, true).text(msg).attr('class', 'toast ' + (type || 'ok')).fadeIn(200).delay(2200).fadeOut(400);
}

// --- Membuat sidebar, navbar, footer lewat DOM Manipulation ---
function renderLayout(active) {
  const menu = [['index.html','📊','Dashboard'],['barang.html','📦','Data Barang'],['transaksi.html','🛒','Transaksi'],['laporan.html','📈','Laporan']];
  let links = '';
  menu.forEach(m => { links += `<a href="${m[0]}" class="${m[0] === active ? 'active' : ''}">${m[1]} ${m[2]}</a>`; });
  $('#sidebar').html(`<div class="brand">🖊️ ATK STORE</div><nav class="menu">${links}</nav>
    <div class="side-foot">Dibuat oleh<br><a href="${GITHUB_URL}" target="_blank" rel="noopener">github.com/${GITHUB_NAME}</a></div>`);
  $('#navbar').html(`<button id="menuBtn" class="btn btn-light" aria-label="Buka menu">☰</button>
    <h1>${document.body.dataset.title}</h1>
    <span class="muted">${new Date().toLocaleDateString('id-ID', {dateStyle:'full'})}</span><span class="avatar">A</span>`);
  $('#footer').html(`© 2026 ATK STORE MANAGEMENT · UAS Pemrograman Web 1 · Absen 5 · GitHub: <a href="${GITHUB_URL}" target="_blank" rel="noopener">${GITHUB_NAME}</a>`);
  $('body').append('<div id="toast" class="toast"></div>');
  // EventListener: buka/tutup sidebar di HP
  document.getElementById('menuBtn').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
}

// --- Dashboard: membaca data terbaru dari LocalStorage ---
function renderDashboard() {
  const produk = getData(KEY_P), trx = getData(KEY_T);
  let totalStok = 0, pendapatan = 0, terjual = 0, trxHariIni = 0, incomeHariIni = 0;
  const laku = {};
  produk.forEach(p => { totalStok += p.stok; });                       // looping stok
  trx.forEach(t => {
    pendapatan += t.total;
    if (t.tanggal === today()) { trxHariIni++; incomeHariIni += t.total; }
    t.items.forEach(i => { terjual += i.qty; laku[i.nama] = (laku[i.nama] || 0) + i.qty; });
  });
  $('#statProduk').text(produk.length);
  $('#statStok').text(totalStok);
  $('#statTrx').text(trx.length);
  $('#statIncome').text(rupiah(pendapatan));
  $('#sumHariIni').text(trxHariIni + ' transaksi · ' + rupiah(incomeHariIni));
  $('#sumTerjual').text(terjual + ' barang');

  // Produk stok menipis
  const tipis = produk.filter(p => p.stok <= STOK_MIN);
  let html = '';
  if (tipis.length === 0) html = '<tr><td colspan="3" class="empty">Semua stok aman.</td></tr>';
  tipis.forEach(p => { html += `<tr><td>${esc(p.nama)}</td><td>${esc(p.kategori)}</td><td><span class="badge low">${p.stok} tersisa</span></td></tr>`; });
  document.getElementById('tbStok').innerHTML = html;

  // Produk terlaris (5 teratas)
  const rank = Object.keys(laku).map(n => ({nama:n, qty:laku[n]})).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const max = rank.length ? rank[0].qty : 1;
  let bars = '';
  rank.forEach(r => { bars += `<div class="bar-row"><div>${esc(r.nama)} <span class="muted">· ${r.qty} terjual</span></div><div class="bar-track"><div class="bar-fill" style="width:${r.qty / max * 100}%"></div></div></div>`; });
  document.getElementById('terlaris').innerHTML = bars || '<p class="empty">Belum ada penjualan. Buat transaksi pertama di menu Transaksi.</p>';

  // 5 transaksi terakhir
  let rows = '';
  trx.slice(-5).reverse().forEach(t => { rows += `<tr><td>${t.id}</td><td>${t.tanggal}</td><td class="num">${rupiah(t.total)}</td></tr>`; });
  document.getElementById('trxTerakhir').innerHTML = rows || '<tr><td colspan="3" class="empty">Belum ada transaksi.</td></tr>';
}

// Jalankan saat halaman siap
document.addEventListener('DOMContentLoaded', function () {
  initData();
  renderLayout(document.body.dataset.page);
  if (document.body.dataset.page === 'index.html') renderDashboard();
});
