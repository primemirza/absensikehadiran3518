// Shared Indonesian date/time formatting helpers.

const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jum'at", "Sabtu"];
const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function pad2(value) {
  return ('0' + value).slice(-2);
}

function formatTanggalIndonesia(date) {
  return "Hari " + NAMA_HARI[date.getDay()] + " Tanggal " + date.getDate() + " " + NAMA_BULAN[date.getMonth()] + " " + date.getFullYear();
}

function formatJam(date) {
  return date.getHours() + ":" + pad2(date.getMinutes()) + ":" + pad2(date.getSeconds());
}

// Parses a Google Form timestamp formatted as "dd/mm/yyyy hh:mm:ss".
function parseTimestamp(timestamp) {
  const day = timestamp.substr(0, 2);
  const month = timestamp.substr(3, 2);
  const year = timestamp.substr(6, 4);
  const time = timestamp.substr(10, 10);
  return new Date(month + "/" + day + "/" + year + " " + time);
}
