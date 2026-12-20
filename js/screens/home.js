/* ==========================================================================
   BILL MATE — D. Home / Dashboard Screen
   ========================================================================== */
(function (BM) {
  'use strict';

  BM.screens = BM.screens || {};

  BM.screens.home = {
    render: function () {
      var st = BM.store.get();
      var firstName = (st.user.name || 'Teman').split(' ')[0];
      var unread = BM.store.unreadCount();

      var activeBills = [];
      var completedCount = 0;
      var totalRemaining = 0;
      var totalCollectedActive = 0;
      var unpaidPeopleCount = 0;

      st.bills.forEach(function (bill) {
        var c = BM.calculateBill(bill);
        if (c.isCompleted) {
          completedCount += 1;
        } else {
          activeBills.push({ bill: bill, calc: c });
          // Uses reimbursement amounts only (never double-counts initial payer's share!)
          totalRemaining += c.remainingAmount;
          totalCollectedActive += c.collectedAmount;
          unpaidPeopleCount += c.unpaidCount;
        }
      });

      var recentBills = st.bills.slice(0, 4);

      return (
        '<div class="screen">' +
          '<div class="scroll-body scroll-body--tight">' +
            '<header class="home-header">' +
              '<div class="home-header-top">' +
                '<div>' +
                  '<h1 class="home-greeting">Halo, ' + BM.escapeHTML(firstName) + '</h1>' +
                  '<p class="home-sub">Kelola tagihan patungan dengan praktis</p>' +
                '</div>' +
                '<div class="home-header-actions">' +
                  '<button type="button" class="icon-btn" data-nav="notifications" aria-label="Notifikasi">' +
                    BM.icon('bell', 20, 2) +
                    (unread > 0 ? '<span class="notif-dot"></span>' : '') +
                  '</button>' +
                  '<button type="button" data-nav="profile" aria-label="Profil saya">' +
                    BM.ui.avatar(st.user.name, '#75D9D0', 'sm', false, '#003C40', 'border:2px solid rgba(255,255,255,0.28)') +
                  '</button>' +
                '</div>' +
              '</div>' +

              '<div class="hero-summary">' +
                '<div class="hero-summary-top">' +
                  '<div>' +
                    '<div class="hero-label">Total Tagihan Belum Lunas</div>' +
                    '<div class="hero-amount tabular">' + BM.formatIDR(totalRemaining) + '</div>' +
                  '</div>' +
                  '<button type="button" class="icon-btn icon-btn--light icon-btn--sm" data-nav="history" aria-label="Lihat semua tagihan">' +
                    BM.icon('chevronRight', 18, 2.2) +
                  '</button>' +
                '</div>' +
                '<div class="hero-meta-grid">' +
                  '<div>' +
                    '<div class="hero-stat-label"><span class="dot dot--success"></span>Sudah Terkumpul</div>' +
                    '<div class="hero-stat-val tabular">' + BM.formatIDR(totalCollectedActive) + '</div>' +
                  '</div>' +
                  '<div>' +
                    '<div class="hero-stat-label"><span class="dot dot--warning"></span>Menunggu Bayar</div>' +
                    '<div class="hero-stat-val">' + unpaidPeopleCount + ' peserta</div>' +
                  '</div>' +
                '</div>' +
                '<button type="button" class="btn btn--primary btn--block mt-3" id="home-create-btn">' +
                  BM.icon('plus', 18, 2.4) +
                  '<span>Buat Patungan Baru</span>' +
                '</button>' +
              '</div>' +
            '</header>' +

            '<div style="padding:16px" class="stack-lg">' +
              '<section aria-label="Ringkasan status pembayaran">' +
                '<div class="status-strip">' +
                  '<div class="status-tile">' +
                    '<div class="status-tile-num tabular">' + activeBills.length + '</div>' +
                    '<div class="status-tile-label">Grup Aktif</div>' +
                  '</div>' +
                  '<div class="status-tile">' +
                    '<div class="status-tile-num tabular">' + completedCount + '</div>' +
                    '<div class="status-tile-label">Grup Selesai</div>' +
                  '</div>' +
                  '<div class="status-tile">' +
                    '<div class="status-tile-num tabular">' + st.friends.length + '</div>' +
                    '<div class="status-tile-label">Teman</div>' +
                  '</div>' +
                '</div>' +
              '</section>' +

              (activeBills.length > 0
                ? '<section class="card card--mint card--compact" aria-label="Perlu tindak lanjut">' +
                    '<div class="row-between">' +
                      '<div class="row" style="gap:10px;min-width:0">' +
                        '<span class="bill-cat-icon" style="background:#FFFFFF;width:36px;height:36px">' + BM.icon('bell', 17, 2) + '</span>' +
                        '<div style="min-width:0">' +
                          '<div class="text-sm font-semibold truncate">' + BM.escapeHTML(activeBills[0].bill.title) + '</div>' +
                          '<div class="text-xs text-muted">' + activeBills[0].calc.unpaidCount + ' teman belum membayar</div>' +
                        '</div>' +
                      '</div>' +
                      '<button type="button" class="btn btn--deep btn--xs" data-remind-bill="' + BM.escapeHTML(activeBills[0].bill.id) + '">' +
                        'Ingatkan' +
                      '</button>' +
                    '</div>' +
                  '</section>'
                : '') +

              '<section aria-label="Patungan terbaru">' +
                '<div class="section-header">' +
                  '<h2 class="section-title">Patungan Terbaru</h2>' +
                  '<button type="button" class="btn--ghost" data-nav="history">Lihat Semua</button>' +
                '</div>' +
                (recentBills.length > 0
                  ? '<div class="stack">' + recentBills.map(BM.ui.billCard).join('') + '</div>'
                  : BM.ui.emptyState(
                      'receipt',
                      'Belum ada tagihan patungan',
                      'Buat grup patungan pertamamu untuk menghitung dan melacak pembayaran dengan mudah.',
                      '<button type="button" class="btn btn--primary btn--sm" data-nav="create">' + BM.icon('plus', 16, 2.2) + '<span>Buat Patungan</span></button>'
                    )) +
              '</section>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      var createBtn = document.getElementById('home-create-btn');
      if (createBtn) {
        createBtn.addEventListener('click', function () {
          BM.startNewBillDraft();
          BM.navigate('create');
        });
      }
      document.querySelectorAll('[data-remind-bill]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-remind-bill');
          BM.openReminderSheet(id);
        });
      });
    }
  };
})((window.BillMate = window.BillMate || {}));
