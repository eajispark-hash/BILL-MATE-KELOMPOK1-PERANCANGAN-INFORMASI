/* ==========================================================================
   BILL MATE — H. Payment Summary, I. Payment Tracking, J. Payment Reminder
   Clearly separates THREE distinct pieces of information:
   1. Pembayaran Awal (who paid the entire restaurant bill first & its status)
   2. Kontribusi per Peserta (each person's exact individual share)
   3. Progres Pengembalian (who has reimbursed the initial payer — NEVER
      double-counts the initial payer and NEVER reminds them to pay themselves!)
   ========================================================================== */
(function (BM) {
  'use strict';

  var trackingTab = 'all'; // 'all' | 'unpaid' | 'paid'

  BM.screens = BM.screens || {};

  BM.openReminderSheet = function (billId) {
    var bill = BM.store.getBill(billId);
    if (!bill) return;
    var calc = BM.calculateBill(bill);
    // IMPORTANT: ONLY non-payer unpaid participants! Never remind the initial payer!
    var unpaid = calc.reimbursers.filter(function (b) { return !b.paid; });
    if (unpaid.length === 0) {
      BM.toast('Semua teman sudah mengganti ke pembayar awal.', 'success');
      return;
    }

    var payerName = calc.initialPayer ? calc.initialPayer.name : 'pembayar awal';
    var st = BM.store.get();
    var primaryPm = st.paymentMethods.find(function (m) { return m.isPrimary; }) || st.paymentMethods[0];
    var selected = unpaid.map(function (u) { return u.id; });
    var channel = 'WhatsApp';

    var buildMessage = function () {
      var picked = unpaid.filter(function (u) { return selected.indexOf(u.id) >= 0; });
      var names = picked.map(function (u) { return u.name.split(' ')[0]; });
      var targetLine = names.length === 1 ? 'Halo ' + names[0] + ',' : 'Halo teman-teman (' + names.join(', ') + '),';
      var pmLine = (st.settings.includePaymentInfoInReminder && primaryPm && bill.payerId === st.user.id)
        ? '\n\nTransfer ke ' + primaryPm.bank + ' ' + primaryPm.accountNumber + ' a.n. ' + primaryPm.accountName + '.'
        : '\n\nSilakan transfer ke ' + payerName + ' ya.';
      var detailLines = picked
        .map(function (u) { return '- ' + u.name + ': ' + BM.formatIDR(u.total); })
        .join('\n');
      return targetLine + ' izin mengingatkan patungan "' + bill.title + '" (' + BM.formatDateID(bill.date) + ') yang ditalangi oleh ' + payerName + ':\n' + detailLines + pmLine + '\n\nTerima kasih! (via BILL MATE)';
    };

    var renderRows = function () {
      return unpaid.map(function (u) {
        var checked = selected.indexOf(u.id) >= 0;
        return (
          '<button type="button" class="friend-row' + (checked ? ' is-selected' : '') + '" data-rem-pick="' + BM.escapeHTML(u.id) + '">' +
            '<div class="friend-info">' +
              BM.ui.avatar(u.name, u.color, 'sm', false) +
              '<div style="min-width:0">' +
                '<div class="friend-name">' + BM.escapeHTML(u.name) + (u.isGuest ? '<span class="guest-badge">Tanpa Akun</span>' : '') + '</div>' +
                '<div class="friend-meta tabular">' + BM.formatIDR(u.total) + '</div>' +
              '</div>' +
            '</div>' +
            '<span class="check-circle">' + BM.icon('check', 13, 2.8) + '</span>' +
          '</button>'
        );
      }).join('');
    };

    BM.openSheet({
      title: 'Kirim Pengingat Pembayaran',
      body:
        '<div class="stack">' +
          '<div class="text-xs text-muted">Pembayar awal (<strong>' + BM.escapeHTML(payerName) + '</strong>) tidak dimasukkan ke daftar pengingat agar tidak ditagih dua kali.</div>' +
          '<div>' +
            '<div class="field-label mb-2"><span>Pilih Peserta Belum Bayar (' + unpaid.length + ')</span></div>' +
            '<div class="stack-sm" id="rem-list">' + renderRows() + '</div>' +
          '</div>' +
          '<div class="field">' +
            '<span class="field-label">Saluran Simulasi</span>' +
            '<div class="chip-row" id="rem-channels">' +
              ['WhatsApp', 'Notifikasi App', 'SMS'].map(function (ch) {
                return '<button type="button" class="chip chip--sm' + (ch === channel ? ' is-selected' : '') + '" data-rem-ch="' + ch + '">' + ch + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<div class="field-label"><span>Pesan Pengingat</span><button type="button" class="btn--ghost" id="rem-copy-btn" style="font-size:11.5px;padding:2px 4px">' + BM.icon('copy', 13, 2) + '<span>Salin</span></button></div>' +
            '<textarea class="textarea" id="rem-msg" rows="6">' + BM.escapeHTML(buildMessage()) + '</textarea>' +
          '</div>' +
        '</div>',
      footer:
        '<button type="button" class="btn btn--outline" data-overlay-close="1">Batal</button>' +
        '<button type="button" class="btn btn--deep flex-1" id="rem-send-btn">' +
          BM.icon('send', 16, 2) + '<span>Kirim Pengingat</span>' +
        '</button>',
      onMount: function (root) {
        var listEl = document.getElementById('rem-list');
        var msgEl = document.getElementById('rem-msg');
        var chWrap = document.getElementById('rem-channels');

        var bindList = function () {
          listEl.querySelectorAll('[data-rem-pick]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var id = btn.getAttribute('data-rem-pick');
              var idx = selected.indexOf(id);
              if (idx >= 0) selected.splice(idx, 1);
              else selected.push(id);
              listEl.innerHTML = renderRows();
              msgEl.value = buildMessage();
              bindList();
            });
          });
        };
        bindList();

        chWrap.querySelectorAll('[data-rem-ch]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            channel = btn.getAttribute('data-rem-ch');
            chWrap.querySelectorAll('[data-rem-ch]').forEach(function (b) {
              b.classList.toggle('is-selected', b.getAttribute('data-rem-ch') === channel);
            });
          });
        });

        root.querySelector('#rem-copy-btn').addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(msgEl.value).catch(function () {});
          }
          BM.toast('Pesan pengingat disalin', 'success');
        });

        root.querySelector('#rem-send-btn').addEventListener('click', function () {
          if (selected.length === 0) {
            BM.toast('Pilih minimal 1 peserta untuk diingatkan.', 'error');
            return;
          }
          var pickedNames = unpaid
            .filter(function (u) { return selected.indexOf(u.id) >= 0; })
            .map(function (u) { return u.name; });

          BM.store.addNotification({
            type: 'reminder',
            title: 'Pengingat Terkirim (' + channel + ')',
            message: 'Pengingat penggantian ke ' + payerName + ' untuk "' + bill.title + '" telah dikirim (simulasi) ke ' + pickedNames.join(', ') + '.',
            billId: bill.id
          });
          BM.closeOverlay();
          BM.toast('Pengingat dikirim ke ' + pickedNames.length + ' peserta via ' + channel, 'success');
        });
      }
    });
  };

  BM.screens.tracking = {
    render: function (billId) {
      var bill = BM.store.getBill(billId);
      if (!bill) {
        return (
          '<div class="screen">' +
            BM.ui.topbar({ title: 'Detail Patungan', back: 'home' }) +
            '<div class="scroll-body">' +
              BM.ui.emptyState('receipt', 'Patungan tidak ditemukan', 'Transaksi ini mungkin sudah dihapus.', '<button type="button" class="btn btn--primary btn--sm" data-nav="home">Kembali ke Beranda</button>') +
            '</div>' +
          '</div>'
        );
      }

      var calc = BM.calculateBill(bill);
      var payer = calc.initialPayer;
      var payerFirst = payer ? payer.name.split(' ')[0] : 'Pembayar';

      var filteredList = calc.breakdown.filter(function (b) {
        if (trackingTab === 'unpaid') return !b.isInitialPayer && !b.paid;
        if (trackingTab === 'paid') return b.isInitialPayer || b.paid;
        return true;
      });

      return (
        '<div class="screen">' +
          BM.ui.topbar({
            title: 'Status Pembayaran',
            subtitle: bill.title,
            back: 'home',
            rightHTML:
              '<button type="button" class="icon-btn" id="bill-edit-btn" aria-label="Edit patungan">' +
                BM.icon('edit', 18, 2) +
              '</button>' +
              '<button type="button" class="icon-btn" id="bill-delete-btn" aria-label="Hapus patungan">' +
                BM.icon('trash', 18, 2) +
              '</button>'
          }) +

          '<div class="scroll-body scroll-body--tight" style="padding-bottom:96px">' +
            '<!-- Section 3 Header: Reimbursement Progress Ring (excludes initial payer!) -->' +
            '<section class="tracking-hero">' +
              BM.ui.progressRing(
                calc.paidCount,
                calc.reimburseTotalCount,
                calc.reimburseTotalCount > 0 && calc.paidCount === calc.reimburseTotalCount
                  ? 'Semua Ganti'
                  : 'Teman Ganti'
              ) +
              '<div class="tracking-stats">' +
                '<div class="tracking-stat-card">' +
                  '<div class="tracking-stat-label">Sudah Diganti ke ' + BM.escapeHTML(payerFirst) + '</div>' +
                  '<div class="tracking-stat-val tracking-stat-val--mint tabular">' + BM.formatIDR(calc.collectedAmount) + '</div>' +
                '</div>' +
                '<div class="tracking-stat-card">' +
                  '<div class="tracking-stat-label">Sisa Perlu Diganti</div>' +
                  '<div class="tracking-stat-val tabular">' + BM.formatIDR(calc.remainingAmount) + '</div>' +
                '</div>' +
              '</div>' +
              '<div style="font-size:12px;color:rgba(255,255,255,0.75)">' +
                'Total Tagihan ' + BM.formatIDR(calc.grandTotal) + ' &middot; ' + BM.escapeHTML(BM.formatDateID(bill.date)) +
              '</div>' +
            '</section>' +

            '<div style="padding:16px" class="stack-lg">' +
              '<!-- 1. Dedicated Card: Pembayaran Awal -->' +
              '<section class="initial-pay-card' + (bill.initialPaymentPaid ? ' initial-pay-card--paid' : '') + '" aria-label="Pembayaran Awal">' +
                '<div class="initial-pay-head">' +
                  '<div class="initial-pay-title">' +
                    BM.icon('wallet', 16, 2.2) +
                    '<span>Pembayaran Awal</span>' +
                  '</div>' +
                  '<span class="badge ' + (bill.initialPaymentPaid ? 'badge--success' : 'badge--warning') + '">' +
                    (bill.initialPaymentPaid ? 'Sudah dibayar' : 'Menunggu pembayaran awal') +
                  '</span>' +
                '</div>' +
                '<div class="row-between" style="gap:10px">' +
                  '<div class="friend-info">' +
                    (payer ? BM.ui.avatar(payer.name, payer.color, 'sm', false) : '') +
                    '<div style="min-width:0">' +
                      '<div class="text-xs text-muted">Dibayar terlebih dahulu oleh</div>' +
                      '<div class="font-semibold truncate" style="color:var(--deep-teal);font-size:13.5px">' +
                        BM.escapeHTML(payer ? payer.name : 'Belum dipilih') +
                        (payer && payer.isGuest ? '<span class="guest-badge">Tanpa Akun</span>' : '') +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="text-right">' +
                    '<div class="text-xs text-muted">Total restoran</div>' +
                    '<div class="font-heading font-bold tabular" style="font-size:15px;color:var(--deep-teal)">' + BM.formatIDR(calc.grandTotal) + '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="row-between" style="padding-top:8px;border-top:1px solid var(--border);gap:8px">' +
                  '<div class="text-xs text-muted">' +
                    (bill.initialPaymentPaid
                      ? 'Lunas via <strong>' + BM.escapeHTML(bill.initialPaymentMethod || 'Transfer Bank') + '</strong>'
                      : 'Tandai jika ' + BM.escapeHTML(payerFirst) + ' sudah membayar tagihan restoran') +
                  '</div>' +
                  '<button type="button" class="btn ' + (bill.initialPaymentPaid ? 'btn--outline' : 'btn--primary') + ' btn--xs" id="toggle-initial-pay-btn">' +
                    BM.icon(bill.initialPaymentPaid ? 'check' : 'wallet', 13, 2.2) +
                    '<span>' + (bill.initialPaymentPaid ? 'Sudah Dibayar' : 'Tandai Dibayar') + '</span>' +
                  '</button>' +
                '</div>' +
              '</section>' +

              '<!-- 2. Kontribusi & Status Pembayaran per Peserta -->' +
              '<section aria-label="Kontribusi dan status pembayaran peserta">' +
                '<div class="section-header">' +
                  '<h2 class="section-title">Kontribusi &amp; Status Peserta</h2>' +
                  '<span class="text-xs text-muted">' + calc.paidCount + '/' + calc.reimburseTotalCount + ' sudah ganti</span>' +
                '</div>' +

                '<div class="segmented mb-3">' +
                  '<button type="button" class="seg-btn' + (trackingTab === 'all' ? ' is-active' : '') + '" data-track-tab="all">Semua (' + calc.participantCount + ')</button>' +
                  '<button type="button" class="seg-btn' + (trackingTab === 'unpaid' ? ' is-active' : '') + '" data-track-tab="unpaid">Belum Bayar (' + calc.unpaidCount + ')</button>' +
                  '<button type="button" class="seg-btn' + (trackingTab === 'paid' ? ' is-active' : '') + '" data-track-tab="paid">Lunas (' + (calc.paidCount + (payer ? 1 : 0)) + ')</button>' +
                '</div>' +

                (filteredList.length > 0
                  ? '<div class="stack-sm">' +
                      filteredList.map(function (b) {
                        var statusBadge = b.isInitialPayer
                          ? '<span class="badge badge--info" style="font-size:10px;padding:2px 7px">Pembayar Awal</span>'
                          : b.paid
                            ? '<span class="badge badge--success" style="font-size:10px;padding:2px 7px">Sudah Bayar</span>'
                            : '<span class="badge badge--error" style="font-size:10px;padding:2px 7px">Belum Bayar</span>';

                        var actionHTML = b.isInitialPayer
                          ? '<span class="text-xs" style="color:var(--primary-teal);font-weight:600;white-space:nowrap">Tidak perlu ganti</span>'
                          : '<button type="button" class="btn ' + (b.paid ? 'btn--secondary' : 'btn--primary') + ' btn--xs" data-toggle-paid="' + BM.escapeHTML(b.id) + '" data-paid-state="' + (b.paid ? '1' : '0') + '">' +
                              BM.icon(b.paid ? 'check' : 'wallet', 13, 2.2) +
                              '<span>' + (b.paid ? 'Sudah Bayar' : 'Tandai Lunas') + '</span>' +
                            '</button>';

                        return (
                          '<div class="card card--compact">' +
                            '<div class="row-between" style="gap:10px">' +
                              '<div class="friend-info">' +
                                BM.ui.avatar(b.name, b.color, 'md', false) +
                                '<div style="min-width:0">' +
                                  '<div class="friend-name">' +
                                    BM.escapeHTML(b.name) +
                                    (b.isGuest ? '<span class="guest-badge">Tanpa Akun</span>' : '') +
                                  '</div>' +
                                  '<div class="friend-meta tabular">' +
                                    BM.formatIDR(b.total) +
                                    (b.paid && b.paymentMethod && !b.isInitialPayer ? ' &middot; ' + BM.escapeHTML(b.paymentMethod) : '') +
                                  '</div>' +
                                '</div>' +
                              '</div>' +
                              actionHTML +
                            '</div>' +
                            '<div class="mt-2" style="padding-top:8px;border-top:1px solid var(--border);font-size:11.5px;color:var(--text-muted);display:flex;justify-content:space-between;align-items:center">' +
                              '<span>' +
                                (b.isInitialPayer
                                  ? 'Bagian pribadi dari total restoran'
                                  : (b.paid ? 'Sudah mengganti ke ' + BM.escapeHTML(payerFirst) : 'Perlu mengganti ke ' + BM.escapeHTML(payerFirst))) +
                              '</span>' +
                              statusBadge +
                            '</div>' +
                          '</div>'
                        );
                      }).join('') +
                    '</div>'
                  : BM.ui.emptyState(
                      'checkCircle',
                      trackingTab === 'unpaid' ? 'Semua teman sudah mengganti' : 'Belum ada data di tab ini',
                      trackingTab === 'unpaid' ? 'Tidak ada lagi pembayaran penggantian yang tertunda.' : 'Belum ada peserta yang sesuai dengan filter.'
                    )) +
              '</section>' +

              '<!-- 3. Ringkasan Tagihan Restoran -->' +
              '<section class="card">' +
                '<div class="section-header" style="margin-bottom:8px">' +
                  '<h2 class="section-title">Ringkasan Tagihan</h2>' +
                  '<button type="button" class="btn--ghost" id="view-items-detail">Lihat Rincian</button>' +
                '</div>' +
                '<div class="summary-row"><span>Subtotal (' + bill.items.length + ' item)</span><span class="tabular">' + BM.formatIDR(calc.subtotal) + '</span></div>' +
                (calc.discountAmount > 0 ? '<div class="summary-row"><span>Diskon</span><span class="tabular" style="color:var(--success-text)">-' + BM.formatIDR(calc.discountAmount) + '</span></div>' : '') +
                '<div class="summary-row"><span>Pajak (' + calc.taxPercent + '%)</span><span class="tabular">' + BM.formatIDR(calc.taxAmount) + '</span></div>' +
                '<div class="summary-row"><span>Service (' + calc.servicePercent + '%)</span><span class="tabular">' + BM.formatIDR(calc.serviceAmount) + '</span></div>' +
                '<div class="summary-row summary-row--total"><span>Total Restoran</span><span class="tabular">' + BM.formatIDR(calc.grandTotal) + '</span></div>' +
                '<div class="summary-row mt-2" style="font-size:12px;color:var(--text-muted)"><span>Bagian pribadi ' + BM.escapeHTML(payerFirst) + '</span><span class="tabular">' + BM.formatIDR(calc.payerPersonalShare) + '</span></div>' +
                '<div class="summary-row" style="font-size:12px;color:var(--primary-teal)"><span>Total penggantian teman lain</span><span class="tabular font-semibold">' + BM.formatIDR(calc.reimbursementTotal) + '</span></div>' +
                (bill.notes ? '<p class="text-xs text-muted mt-3">Catatan: ' + BM.escapeHTML(bill.notes) + '</p>' : '') +
              '</section>' +
            '</div>' +
          '</div>' +

          (calc.unpaidCount > 0
            ? '<div class="screen-footer">' +
                '<button type="button" class="btn btn--deep btn--block" id="open-reminder-btn">' +
                  BM.icon('send', 17, 2.2) +
                  '<span>Ingatkan Teman (' + calc.unpaidCount + ' Belum Bayar)</span>' +
                '</button>' +
              '</div>'
            : !bill.initialPaymentPaid
              ? '<div class="screen-footer">' +
                  '<button type="button" class="btn btn--primary btn--block" id="footer-initial-pay-btn">' +
                    BM.icon('wallet', 17, 2.2) +
                    '<span>Tandai Pembayaran Awal Selesai</span>' +
                  '</button>' +
                '</div>'
              : '<div class="screen-footer">' +
                  '<button type="button" class="btn btn--secondary btn--block" data-nav="history">' +
                    BM.icon('checkCircle', 17, 2.2) +
                    '<span>Selesai &middot; Lihat Riwayat</span>' +
                  '</button>' +
                '</div>') +
        '</div>'
      );
    },
    mount: function (billId) {
      var bill = BM.store.getBill(billId);
      if (!bill) return;

      document.querySelectorAll('[data-track-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          trackingTab = btn.getAttribute('data-track-tab');
          BM.render();
        });
      });

      document.getElementById('bill-edit-btn').addEventListener('click', function () {
        if (BM.loadBillIntoDraft(bill.id)) {
          BM.navigate('create');
        }
      });

      var viewItems = document.getElementById('view-items-detail');
      if (viewItems) {
        viewItems.addEventListener('click', function () {
          if (BM.loadBillIntoDraft(bill.id)) {
            BM.navigate('split');
          }
        });
      }

      document.getElementById('bill-delete-btn').addEventListener('click', function () {
        BM.confirmDialog({
          variant: 'danger',
          title: 'Hapus Patungan?',
          message: 'Yakin ingin menghapus "' + bill.title + '" secara permanen? Tindakan ini tidak dapat dibatalkan.',
          confirmText: 'Ya, Hapus',
          onConfirm: function () {
            BM.store.deleteBill(bill.id);
            BM.toast('Patungan berhasil dihapus', 'info');
            BM.navigate('history', { replace: true });
          }
        });
      });

      var handleInitialToggle = function () {
        if (bill.initialPaymentPaid) {
          BM.confirmDialog({
            title: 'Batalkan Status Pembayaran Awal?',
            message: 'Ubah status pembayaran awal restoran kembali menjadi "Menunggu pembayaran awal"?',
            confirmText: 'Ya, Ubah',
            onConfirm: function () {
              BM.store.toggleInitialPaymentPaid(bill.id);
              BM.toast('Status pembayaran awal diubah ke menunggu', 'info');
            }
          });
        } else {
          openInitialPaySheet(bill.id);
        }
      };

      var initBtn = document.getElementById('toggle-initial-pay-btn');
      var footerInitBtn = document.getElementById('footer-initial-pay-btn');
      if (initBtn) initBtn.addEventListener('click', handleInitialToggle);
      if (footerInitBtn) footerInitBtn.addEventListener('click', handleInitialToggle);

      document.querySelectorAll('[data-toggle-paid]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-toggle-paid');
          var isPaid = btn.getAttribute('data-paid-state') === '1';
          if (isPaid) {
            BM.confirmDialog({
              title: 'Ubah ke Belum Bayar?',
              message: 'Tandai peserta ini belum mengganti bagiannya ke pembayar awal?',
              confirmText: 'Ya, Ubah',
              onConfirm: function () {
                BM.store.toggleParticipantPaid(bill.id, pid);
                BM.toast('Status diubah menjadi Belum Bayar', 'info');
              }
            });
          } else {
            openMarkPaidSheet(bill.id, pid);
          }
        });
      });

      var remBtn = document.getElementById('open-reminder-btn');
      if (remBtn) {
        remBtn.addEventListener('click', function () {
          BM.openReminderSheet(bill.id);
        });
      }

      function openInitialPaySheet(bId) {
        var methods = ['QRIS', 'BCA', 'Mandiri', 'GoPay', 'Kartu Debit', 'Tunai'];
        var selectedMethod = 'BCA';
        var b = BM.store.getBill(bId);
        var calc = BM.calculateBill(b);
        var payer = calc.initialPayer;
        if (!payer) return;

        BM.openSheet({
          title: 'Konfirmasi Pembayaran Awal',
          body:
            '<div class="stack">' +
              '<div class="card card--mint card--compact row-between">' +
                '<div class="row" style="gap:10px">' +
                  BM.ui.avatar(payer.name, payer.color, 'md', false) +
                  '<div>' +
                    '<div class="font-semibold">' + BM.escapeHTML(payer.name) + '</div>' +
                    '<div class="text-xs text-muted">Total tagihan restoran</div>' +
                  '</div>' +
                '</div>' +
                '<div class="font-heading font-bold tabular" style="font-size:16px;color:var(--deep-teal)">' + BM.formatIDR(calc.grandTotal) + '</div>' +
              '</div>' +
              '<div class="field">' +
                '<span class="field-label">Metode Pembayaran ke Restoran</span>' +
                '<div class="chip-row" id="init-pm-wrap">' +
                  methods.map(function (m) {
                    return '<button type="button" class="chip' + (m === selectedMethod ? ' is-selected' : '') + '" data-init-pm="' + m + '">' + m + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</div>',
          footer:
            '<button type="button" class="btn btn--outline" data-overlay-close="1">Batal</button>' +
            '<button type="button" class="btn btn--success flex-1" id="confirm-init-paid-btn">' +
              BM.icon('check', 17, 2.5) + '<span>Tandai Sudah Dibayar</span>' +
            '</button>',
          onMount: function (root) {
            var wrap = document.getElementById('init-pm-wrap');
            wrap.querySelectorAll('[data-init-pm]').forEach(function (btn) {
              btn.addEventListener('click', function () {
                selectedMethod = btn.getAttribute('data-init-pm');
                wrap.querySelectorAll('[data-init-pm]').forEach(function (el) {
                  el.classList.toggle('is-selected', el.getAttribute('data-init-pm') === selectedMethod);
                });
              });
            });
            root.querySelector('#confirm-init-paid-btn').addEventListener('click', function () {
              BM.store.toggleInitialPaymentPaid(bId, selectedMethod);
              BM.closeOverlay();
              BM.toast('Pembayaran awal ditandai selesai via ' + selectedMethod, 'success');
            });
          }
        });
      }

      function openMarkPaidSheet(bId, pId) {
        var methods = ['QRIS', 'BCA', 'GoPay', 'OVO', 'DANA', 'Tunai'];
        var selectedMethod = 'QRIS';
        var b = BM.store.getBill(bId);
        var calc = BM.calculateBill(b);
        var person = calc.breakdown.find(function (x) { return x.id === pId; });
        var payerName = calc.initialPayer ? calc.initialPayer.name.split(' ')[0] : 'pembayar awal';
        if (!person) return;

        BM.openSheet({
          title: 'Konfirmasi Penggantian',
          body:
            '<div class="stack">' +
              '<div class="card card--mint card--compact row-between">' +
                '<div class="row" style="gap:10px">' +
                  BM.ui.avatar(person.name, person.color, 'md', false) +
                  '<div>' +
                    '<div class="font-semibold">' + BM.escapeHTML(person.name) + '</div>' +
                    '<div class="text-xs text-muted">Mengganti ke ' + BM.escapeHTML(payerName) + '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="font-heading font-bold tabular" style="font-size:16px;color:var(--deep-teal)">' + BM.formatIDR(person.total) + '</div>' +
              '</div>' +
              '<div class="field">' +
                '<span class="field-label">Metode Pembayaran (Simulasi)</span>' +
                '<div class="chip-row" id="pm-pick-wrap">' +
                  methods.map(function (m) {
                    return '<button type="button" class="chip' + (m === selectedMethod ? ' is-selected' : '') + '" data-pm-pick="' + m + '">' + m + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</div>',
          footer:
            '<button type="button" class="btn btn--outline" data-overlay-close="1">Batal</button>' +
            '<button type="button" class="btn btn--success flex-1" id="confirm-paid-btn">' +
              BM.icon('check', 17, 2.5) + '<span>Tandai Lunas</span>' +
            '</button>',
          onMount: function (root) {
            var wrap = document.getElementById('pm-pick-wrap');
            wrap.querySelectorAll('[data-pm-pick]').forEach(function (btn) {
              btn.addEventListener('click', function () {
                selectedMethod = btn.getAttribute('data-pm-pick');
                wrap.querySelectorAll('[data-pm-pick]').forEach(function (b) {
                  b.classList.toggle('is-selected', b.getAttribute('data-pm-pick') === selectedMethod);
                });
              });
            });

            root.querySelector('#confirm-paid-btn').addEventListener('click', function () {
              var res = BM.store.toggleParticipantPaid(bId, pId, selectedMethod);
              BM.closeOverlay();
              if (res && res.isCompleted) {
                BM.toast('Semua pembayaran selesai! Patungan lunas.', 'success');
              } else {
                BM.toast(person.name + ' ditandai sudah bayar via ' + selectedMethod, 'success');
              }
            });
          }
        });
      }
    }
  };
})((window.BillMate = window.BillMate || {}));
