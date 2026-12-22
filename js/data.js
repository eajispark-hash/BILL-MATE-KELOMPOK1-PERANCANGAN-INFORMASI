/* ==========================================================================
   BILL MATE — Data Awal (kosong per akun)
   ========================================================================== */
(function (BM) {
  'use strict';

  var AVATAR_COLORS = [
    '#006B70',
    '#1D5F66',
    '#2E7D6F',
    '#003C40',
    '#3B6E8C',
    '#5C6F73',
    '#2C7A7B',
    '#4A6B69'
  ];

  BM.AVATAR_COLORS = AVATAR_COLORS;

  /* Data milik satu akun. Akun baru selalu mulai dari nol. */
  BM.createAccountData = function () {
    return {
      friends: [],
      bills: [],
      notifications: [],
      paymentMethods: [],
      settings: {
        defaultTaxPercent: 10,
        defaultServicePercent: 5,
        autoReminderEnabled: true,
        soundFeedback: true,
        includePaymentInfoInReminder: true
      }
    };
  };

  BM.createInitialState = function () {
    return Object.assign(BM.createAccountData(), {
      user: { id: '', name: '', username: '', email: '', phone: '', color: '#003C40' },
      accountData: {},
      registeredAccounts: [],
      hasSeenOnboarding: false,
      isAuthenticated: false
    });
  };

  BM.FAQ_LIST = [
    {
      q: 'Apa itu fitur "Siapa yang Bayar Duluan?"?',
      a: 'Fitur ini memungkinkan Anda memilih siapa pun di dalam grup (tidak harus pembuat grup) untuk membayar seluruh tagihan ke restoran lebih dulu. Bagian pribadi pembayar awal dihitung terpisah dan tidak pernah ditagih ganda.'
    },
    {
      q: 'Bisakah menambahkan teman tanpa akun BILL MATE?',
      a: 'Ya. Saat membuat patungan, ketik nama teman langsung di kolom "Tambah Peserta Tanpa Akun" lalu tekan Tambah. Mereka tetap masuk pembagian tagihan dan status pembayarannya dapat dilacak manual.'
    },
    {
      q: 'Bagaimana cara kerja perhitungan pajak dan service charge?',
      a: 'Pajak dan biaya layanan dihitung dari subtotal setelah diskon, lalu dibagikan secara proporsional sesuai pesanan masing-masing peserta. Metode pembulatan sisa terbesar memastikan total semua peserta selalu sama persis dengan total akhir tagihan.'
    },
    {
      q: 'Apakah pembayaran benar-benar terhubung ke bank atau e-wallet?',
      a: 'Tidak. BILL MATE pada versi prototype ini mensimulasikan pencatatan pembayaran awal, pelunasan peserta, dan pengingat secara lokal tanpa memproses uang sungguhan.'
    },
    {
      q: 'Apakah data patungan hilang jika browser ditutup?',
      a: 'Tidak. Semua data grup, pesanan, pembayar awal, peserta tamu, status pembayaran, dan notifikasi disimpan otomatis menggunakan LocalStorage browser Anda.'
    }
  ];
})((window.BillMate = window.BillMate || {}));
