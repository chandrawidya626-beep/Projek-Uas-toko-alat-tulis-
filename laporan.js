/* ===== laporan.js : laporan penjualan, filter tanggal, cetak ===== */
document.addEventListener('DOMContentLoaded', function () {
  const dari = document.getElementById('dari'), sampai = document.getElementById('sampai');

  function tampil() {
    const err = document.getElementById('errTanggal');
    err.textContent = '';
    if (dari.value && sampai.value && dari.value > sampai.value) {
      err.textContent = 'Tanggal "Dari" tidak boleh lebih besar dari "Sampai".'; return;
    }
    // Filter transaksi berdasarkan tanggal (selection if)
    const list = getData(KEY_T).filter(t => {
      if (dari.value && t.tanggal < dari.value) return false;
      if (sampai.value && t.tanggal > sampai.value) return false;
      return true;
    });
    let html = '', income = 0, terjual = 0;
    list.forEach((t, i) => {
      income += t.total;
      t.items.forEach(x => { terjual += x.qty; });
      html += `<tr><td>${i + 1}</td><td>${t.id}</td><td>${t.tanggal} ${t.waktu}</td>
        <td>${t.items.map(x => esc(x.nama) + ' x' + x.qty).join(', ')}</td>
        <td class="num">${rupiah(t.total)}</td><td class="num">${rupiah(t.bayar)}</td><td class="num">${rupiah(t.kembali)}</td></tr>`;
    });
    document.getElementById('tbLaporan').innerHTML = html || '<tr><td colspan="7" class="empty">Tidak ada transaksi pada periode ini.</td></tr>';
    document.getElementById('lapTrx').textContent = list.length;
    document.getElementById('lapIncome').textContent = rupiah(income);
    document.getElementById('lapTerjual').textContent = terjual;
    document.getElementById('periode').textContent = 'Periode: ' + (dari.value || 'awal') + ' s/d ' + (sampai.value || 'sekarang');
  }

  dari.addEventListener('change', tampil);
  sampai.addEventListener('change', tampil);
  document.getElementById('btnReset').addEventListener('click', function () { dari.value = ''; sampai.value = ''; tampil(); });
  document.getElementById('btnCetak').addEventListener('click', function () { window.print(); });
  tampil();
});
