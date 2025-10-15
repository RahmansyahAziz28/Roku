// script.js

// Kunci yang akan disimpan di localStorage
const HAS_SUBMITTED_KEY = "userHasSubmitted";

// Fungsi untuk inisialisasi Firebase dan Firestore
function initializeFirebase() {
  try {
    // Asumsi 'firebaseConfig' tersedia dari config.js
    if (typeof firebaseConfig === "undefined") {
      console.error("Error: firebaseConfig is not defined. Check config.js.");
      return null;
    }

    // Inisialisasi Aplikasi Firebase
    const app = firebase.initializeApp(firebaseConfig);

    // Dapatkan instance Firestore
    return firebase.firestore();
  } catch (error) {
    console.error("Error initializing Firebase:", error);
    alert("Terjadi kesalahan saat menginisialisasi Firebase. Periksa konsol.");
    return null;
  }
}

// Inisialisasi Firebase Firestore
const db = initializeFirebase();

// Dapatkan referensi elemen HTML
const submitButton = document.getElementById("submitButton");
const usernameInput = document.getElementById("usernameInput");
const walletInput = document.getElementById("walletInput");
const checkbox = document.getElementById("likeRetweetCheck");

// --- Fungsi Notifikasi ---
function showNotification(message) {
  // Anda bisa mengganti ini dengan Toast atau UI yang lebih canggih,
  // tapi untuk saat ini kita gunakan alert sederhana.
  alert(message);
}

// --- Fungsi untuk menonaktifkan form setelah submit ---
function disableForm() {
  usernameInput.disabled = true;
  walletInput.disabled = true;
  checkbox.disabled = true;
  submitButton.disabled = true;
  submitButton.style.opacity = 0.5; // Beri indikasi visual
}

// --- Pengecekan localStorage saat halaman dimuat ---
function checkSubmissionStatus() {
  if (localStorage.getItem(HAS_SUBMITTED_KEY) === "true") {
    showNotification("Anda sudah melakukan submit sebelumnya. Terima kasih!");
    disableForm();
    return true;
  }
  return false;
}

// --- Fungsi Pengiriman Data ke Firebase ---
async function submitData() {
  const username = usernameInput.value.trim();
  const wallet = walletInput.value.trim();
  const isChecked = checkbox.checked;

  // 1. Validasi Input
  if (!username || !wallet) {
    showNotification("Harap isi semua kolom!");
    return;
  }

  if (!isChecked) {
    showNotification(
      "Anda harus menyukai dan me-retweet postingan untuk berpartisipasi."
    );
    return;
  }

  if (!db) {
    showNotification("Koneksi database gagal.");
    return;
  }

  // Nonaktifkan tombol untuk mencegah klik ganda
  submitButton.disabled = true;
  submitButton.style.opacity = 0.5;

  try {
    // 2. Kirim data ke Firestore
    await db.collection("participants").add({
      x_username: username,
      sol_wallet_address: wallet,
      like_retweet_confirmed: isChecked,
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    });

    // 3. Simpan status di localStorage
    localStorage.setItem(HAS_SUBMITTED_KEY, "true");

    // 4. Notifikasi Sukses
    showNotification(
      "✅ Data berhasil dikirimkan! Terima kasih telah berpartisipasi."
    );

    // 5. Nonaktifkan form
    disableForm();
  } catch (error) {
    console.error("Error writing document to Firebase: ", error);
    showNotification(
      `❌ Terjadi kesalahan saat mengirim data. Coba lagi. Detail: ${error.message}`
    );

    // Aktifkan kembali tombol jika gagal (kecuali kesalahan lokal storage)
    submitButton.disabled = false;
    submitButton.style.opacity = 1;
  }
}

// --- Event Listener ---
if (db) {
  // Cek status saat dokumen selesai dimuat
  document.addEventListener("DOMContentLoaded", () => {
    if (!checkSubmissionStatus()) {
      // Jika belum submit, aktifkan event listener
      submitButton.addEventListener("click", submitData);
    }
  });
} else {
  // Nonaktifkan form jika Firebase gagal inisialisasi
  disableForm();
}
