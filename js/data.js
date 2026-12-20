/* ==========================================================================
   BILL MATE — Realistic Indonesian Seed Data (v2 with Initial Payer model)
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

  BM.createSeedData = function () {
    var now = Date.now();
    var minsAgo = function (m) { return new Date(now - m * 60000).toISOString(); };
    var daysAgoISO = function (d) {
      var dt = new Date(now - d * 86400000);
      return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
    };

    var user = {
      id: 'u_adel',
      name: 'Adel Zalfa',
      username: 'adeliaazalfa',
      email: 'adel.zalfa@mahasiswa.ac.id',
      phone: '0812-8472-9103',
      color: '#003C40'
    };

    var friends = [
      { id: 'f_nadiva', name: 'Nadiva Junika', fullName: 'Nadiva Junika Syafa Nasution', phone: '0812-3456-7891', email: 'nadiva.j@mail.id', color: '#006B70', isGuest: false },
      { id: 'f_fatimah', name: 'Fatimah Kayyis', fullName: 'Fatimah Kayyis Nuzula', phone: '0813-9021-4452', email: 'fatimah.k@mail.id', color: '#2E7D6F', isGuest: false },
      { id: 'f_rizky', name: 'Rizky Adhittya', fullName: 'Rizky Adhittya', phone: '0857-2310-8841', email: 'rizky.a@mail.id', color: '#3B6E8C', isGuest: false },
      { id: 'f_gherell', name: 'M. Gherell', fullName: 'M. Gherell Santoso', phone: '0821-7745-1209', email: 'gherell.s@mail.id', color: '#1D5F66', isGuest: false },
      { id: 'f_abiyyu', name: 'Abiyyu Sadid', fullName: 'Abiyyu Sadid Anshori', phone: '0819-6632-5580', email: 'abiyyu.s@mail.id', color: '#4A6B69', isGuest: false },
      { id: 'f_dina', name: 'Dina Larasati', fullName: 'Dina Larasati Putri', phone: '0812-6102-3381', email: 'dina.l@mail.id', color: '#5C6F73', isGuest: false }
    ];

    var bills = [
      {
        id: 'bill_dinner',
        title: 'Dinner Bareng Kelompok 1',
        venue: 'Warung Tekko Kemang',
        category: 'makan',
        date: daysAgoISO(1),
        // Demonstrates non-creator initial payer!
        payerId: 'f_nadiva',
        initialPaymentPaid: true,
        initialPaymentPaidAt: minsAgo(1400),
        initialPaymentMethod: 'BCA',
        taxPercent: 10,
        servicePercent: 5,
        discountAmount: 0,
        notes: 'Nadiva membayar tagihan restoran terlebih dahulu menggunakan kartu debit BCA.',
        createdAt: minsAgo(1440),
        participants: [
          { id: 'u_adel', name: 'Adel Zalfa', phone: '0812-8472-9103', color: '#003C40', isGuest: false, paid: false, paidAt: null, paymentMethod: null },
          { id: 'f_nadiva', name: 'Nadiva Junika', phone: '0812-3456-7891', color: '#006B70', isGuest: false, paid: false, paidAt: null, paymentMethod: null },
          { id: 'f_fatimah', name: 'Fatimah Kayyis', phone: '0813-9021-4452', color: '#2E7D6F', isGuest: false, paid: true, paidAt: minsAgo(260), paymentMethod: 'GoPay' },
          { id: 'f_rizky', name: 'Rizky Adhittya', phone: '0857-2310-8841', color: '#3B6E8C', isGuest: false, paid: false, paidAt: null, paymentMethod: null },
          { id: 'f_gherell', name: 'M. Gherell', phone: '0821-7745-1209', color: '#1D5F66', isGuest: false, paid: false, paidAt: null, paymentMethod: null }
        ],
        items: [
          { id: 'i_d1', name: 'Iga Penyet Sambal Bawang', price: 52000, qty: 2, assignedTo: ['u_adel', 'f_rizky'] },
          { id: 'i_d2', name: 'Nasi Goreng Kampung', price: 38000, qty: 3, assignedTo: ['f_nadiva', 'f_fatimah', 'f_gherell'] },
          { id: 'i_d3', name: 'Es Teh Manis Jumbo', price: 12000, qty: 5, assignedTo: ['u_adel', 'f_nadiva', 'f_fatimah', 'f_rizky', 'f_gherell'] },
          { id: 'i_d4', name: 'Tahu Tempe Sharing', price: 24000, qty: 1, assignedTo: ['u_adel', 'f_nadiva', 'f_fatimah', 'f_rizky', 'f_gherell'] }
        ]
      },
      {
        id: 'bill_kopi',
        title: 'Ngopi Sore & Diskusi Wireframe',
        venue: 'Kopi Tuku Tebet',
        category: 'kopi',
        date: daysAgoISO(3),
        payerId: 'u_adel',
        initialPaymentPaid: false,
        initialPaymentPaidAt: null,
        initialPaymentMethod: null,
        taxPercent: 10,
        servicePercent: 0,
        discountAmount: 0,
        notes: 'Patungan kopi dan camilan saat sesi prototyping bersama teman tamu.',
        createdAt: minsAgo(4320),
        participants: [
          { id: 'u_adel', name: 'Adel Zalfa', phone: '0812-8472-9103', color: '#003C40', isGuest: false, paid: false, paidAt: null, paymentMethod: null },
          { id: 'f_nadiva', name: 'Nadiva Junika', phone: '0812-3456-7891', color: '#006B70', isGuest: false, paid: true, paidAt: minsAgo(3600), paymentMethod: 'QRIS' },
          { id: 'g_sari', name: 'Sari (Tamu)', phone: '', color: '#5C6F73', isGuest: true, paid: false, paidAt: null, paymentMethod: null }
        ],
        items: [
          { id: 'i_k1', name: 'Es Kopi Susu Tetangga', price: 23000, qty: 3, assignedTo: ['u_adel', 'f_nadiva', 'g_sari'] },
          { id: 'i_k2', name: 'Donat Kampung Isi 4', price: 32000, qty: 1, assignedTo: ['u_adel', 'f_nadiva', 'g_sari'] },
          { id: 'i_k3', name: 'Cokelat Hangat', price: 25000, qty: 1, assignedTo: ['g_sari'] }
        ]
      },
      {
        id: 'bill_cafe',
        title: 'Nongkrong Cafe Akhir Pekan',
        venue: 'Filosofi Kopi Melawai',
        category: 'kopi',
        date: daysAgoISO(12),
        payerId: 'u_adel',
        initialPaymentPaid: true,
        initialPaymentPaidAt: minsAgo(17200),
        initialPaymentMethod: 'QRIS',
        taxPercent: 10,
        servicePercent: 5,
        discountAmount: 10000,
        notes: 'Semua anggota sudah menyelesaikan penggantian.',
        createdAt: minsAgo(17280),
        participants: [
          { id: 'u_adel', name: 'Adel Zalfa', phone: '0812-8472-9103', color: '#003C40', isGuest: false, paid: false, paidAt: null, paymentMethod: null },
          { id: 'f_nadiva', name: 'Nadiva Junika', phone: '0812-3456-7891', color: '#006B70', isGuest: false, paid: true, paidAt: minsAgo(16800), paymentMethod: 'BCA' },
          { id: 'f_rizky', name: 'Rizky Adhittya', phone: '0857-2310-8841', color: '#3B6E8C', isGuest: false, paid: true, paidAt: minsAgo(16200), paymentMethod: 'OVO' },
          { id: 'f_dina', name: 'Dina Larasati', phone: '0812-6102-3381', color: '#5C6F73', isGuest: false, paid: true, paidAt: minsAgo(15900), paymentMethod: 'QRIS' }
        ],
        items: [
          { id: 'i_c1', name: 'Cafe Latte Hot', price: 36000, qty: 2, assignedTo: ['f_nadiva', 'f_dina'] },
          { id: 'i_c2', name: 'Americano Iced', price: 28000, qty: 2, assignedTo: ['u_adel', 'f_rizky'] },
          { id: 'i_c3', name: 'Pisang Goreng Keju', price: 34000, qty: 1, assignedTo: ['u_adel', 'f_nadiva', 'f_rizky', 'f_dina'] }
        ]
      },
      {
        id: 'bill_movie',
        title: 'Movie Night CGV',
        venue: 'CGV Grand Indonesia',
        category: 'hiburan',
        date: daysAgoISO(24),
        payerId: 'f_gherell',
        initialPaymentPaid: true,
        initialPaymentPaidAt: minsAgo(34500),
        initialPaymentMethod: 'GoPay',
        taxPercent: 0,
        servicePercent: 0,
        discountAmount: 0,
        notes: 'Tiket dan popcorn dibayar lebih dulu oleh M. Gherell.',
        createdAt: minsAgo(34560),
        participants: [
          { id: 'u_adel', name: 'Adel Zalfa', phone: '0812-8472-9103', color: '#003C40', isGuest: false, paid: true, paidAt: minsAgo(34000), paymentMethod: 'GoPay' },
          { id: 'f_gherell', name: 'M. Gherell', phone: '0821-7745-1209', color: '#1D5F66', isGuest: false, paid: false, paidAt: null, paymentMethod: null },
          { id: 'f_abiyyu', name: 'Abiyyu Sadid', phone: '0819-6632-5580', color: '#4A6B69', isGuest: false, paid: true, paidAt: minsAgo(33500), paymentMethod: 'DANA' }
        ],
        items: [
          { id: 'i_m1', name: 'Tiket Reguler 2D', price: 50000, qty: 3, assignedTo: ['u_adel', 'f_gherell', 'f_abiyyu'] },
          { id: 'i_m2', name: 'Popcorn Caramel Large', price: 60000, qty: 1, assignedTo: ['u_adel', 'f_gherell', 'f_abiyyu'] }
        ]
      }
    ];

    var notifications = [
      {
        id: 'n_1',
        type: 'reminder',
        title: 'Menunggu Penggantian',
        message: 'Adel, Rizky Adhittya, dan M. Gherell belum mengganti bagiannya ke Nadiva Junika pada Dinner Bareng Kelompok 1.',
        billId: 'bill_dinner',
        read: false,
        createdAt: minsAgo(18)
      },
      {
        id: 'n_2',
        type: 'payment',
        title: 'Pembayaran Diterima',
        message: 'Fatimah Kayyis telah melunasi bagiannya pada Dinner Bareng Kelompok 1 via GoPay.',
        billId: 'bill_dinner',
        read: false,
        createdAt: minsAgo(260)
      },
      {
        id: 'n_3',
        type: 'group',
        title: 'Pembayar Awal Dipilih',
        message: 'Nadiva Junika ditunjuk sebagai pembayar awal untuk Dinner Bareng Kelompok 1.',
        billId: 'bill_dinner',
        read: true,
        createdAt: minsAgo(1420)
      },
      {
        id: 'n_4',
        type: 'payment',
        title: 'Patungan Selesai',
        message: 'Semua peserta pada Nongkrong Cafe Akhir Pekan telah melunasi pembayarannya.',
        billId: 'bill_cafe',
        read: true,
        createdAt: minsAgo(15900)
      }
    ];

    var paymentMethods = [
      { id: 'pm_bca', bank: 'BCA', accountName: 'Adel Zalfa', accountNumber: '7420 8812 90', type: 'bank', isPrimary: true },
      { id: 'pm_gopay', bank: 'GoPay', accountName: 'Adel Zalfa', accountNumber: '0812-8472-9103', type: 'ewallet', isPrimary: false },
      { id: 'pm_qris', bank: 'QRIS Statis', accountName: 'Adel Zalfa', accountNumber: 'ID10250089412', type: 'qris', isPrimary: false }
    ];

    var settings = {
      defaultTaxPercent: 10,
      defaultServicePercent: 5,
      autoReminderEnabled: true,
      soundFeedback: true,
      includePaymentInfoInReminder: true
    };

    return {
      user: user,
      friends: friends,
      bills: bills,
      notifications: notifications,
      paymentMethods: paymentMethods,
      settings: settings,
      hasSeenOnboarding: false,
      isAuthenticated: false,
      registeredAccounts: [
        {
          id: 'u_adel',
          name: 'Adel Zalfa',
          username: 'adeliaazalfa',
          email: 'adel.zalfa@mahasiswa.ac.id',
          phone: '0812-8472-9103',
          password: 'password123',
          color: '#003C40'
        }
      ]
    };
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
