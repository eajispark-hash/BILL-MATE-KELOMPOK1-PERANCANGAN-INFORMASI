/* ==========================================================================
   BILL MATE — G. Split Bill Calculation Screen (Step 4 of 4)
   Shows dedicated "Pembayaran Awal" card + exact proportional breakdown
   per participant (guaranteeing sum(shares) === grandTotal).
   ========================================================================== */
(function (BM) {
  'use strict';

  var expandedPerson = {};

  BM.screens = BM.screens || {};

  BM.screens.split = {
    render: function () {
      var draft = BM.draft;
      if (!draft) {
        BM.startNewBillDraft();
        draft = BM.draft;
      }
      var calc = BM.calculateBill(draft);
      var payer = calc.initialPayer;

      return (
        '<div class="screen">' +
          BM.ui.topbar({
            title: 'Pembagian Tagihan',
            subtitle: draft.title + ' · Langkah 4 dari 4',
            back: 'items',
            rightHTML:
              '<button type="button" class="icon-btn" data-nav="items" aria-label="Edit pesanan">' +
                BM.icon('edit', 18, 2) +
              '</button>'
          }) +
          BM.ui.stepBar(4) +

          '<div class="scroll-body stack-lg">' +
            '<!-- Dedicated Pembayaran Awal Card -->' +
            '<section class="initial-pay-card' + (draft.initialPaymentPaid ? ' initial-pay-card--paid' : '') + '" aria-label="Pembayaran Awal">' +
              '<div class="initial-pay-head">' +
                '<div class="initial-pay-title">' +
                  BM.icon('wallet', 16, 2.2) +
                  '<span>Pembayaran Awal</span>' +
                '</div>' +
                '<span class="badge ' + (draft.initialPaymentPaid ? 'badge--success' : 'badge--warning') + '">' +
                  (draft.initialPaymentPaid ? 'Sudah dibayar' : 'Menunggu pembayaran awal') +
                '</span>' +
              '</div>' +
              '<div class="initial-pay-grid">' +
                '<div>' +
                  '<div class="text-xs text-muted">Dibayar terlebih dahulu oleh</div>' +
                  '<div class="font-semibold" style="color:var(--deep-teal);font-size:14px;margin-top:2px">' +
                    BM.escapeHTML(payer ? payer.name : 'Belum dipilih') +
                    (payer && payer.isGuest ? '<span class="guest-badge">Tanpa Akun</span>' : '') +
                  '</div>' +
                '</div>' +
                '<button type="button" class="btn btn--secondary btn--xs" data-nav="payer">Ubah</button>' +
              '</div>' +
              '<div class="row-between" style="font-size:12.5px;padding-top:4px">' +
                '<span class="text-muted">Total pembayaran restoran</span>' +
                '<span class="font-heading font-bold tabular" style="font-size:16px;color:var(--deep-teal)">' + BM.formatIDR(calc.grandTotal) + '</span>' +
              '</div>' +
              '<div class="row-between" style="font-size:12px;color:var(--text-muted)">' +
                '<span>Bagian pribadi pembayar awal</span>' +
                '<span class="tabular font-semibold">' + BM.formatIDR(calc.payerPersonalShare) + '</span>' +
              '</div>' +
              '<div class="row-between" style="font-size:12px;color:var(--primary-teal)">' +
                '<span>Perlu diganti teman lain (' + calc.reimburseTotalCount + ' orang)</span>' +
                '<span class="tabular font-semibold">' + BM.formatIDR(calc.reimbursementTotal) + '</span>' +
              '</div>' +
            '</section>' +

            '<div class="verify-banner">' +
              BM.icon(calc.isBalanced ? 'shieldCheck' : 'alertTriangle', 18, 2.2) +
              '<div>' +
                '<strong>' + (calc.isBalanced ? 'Perhitungan Seimbang 100%' : 'Perlu Pemeriksaan') + '</strong>' +
                'Total bagian semua peserta (<span class="tabular font-semibold">' + BM.formatIDR(calc.sumParticipantTotals) + '</span>) sama persis dengan total transaksi akhir.' +
              '</div>' +
            '</div>' +

            '<section aria-label="Rincian per peserta">' +
              '<div class="section-header">' +
                '<h2 class="section-title">Kontribusi per Peserta (' + calc.participantCount + ')</h2>' +
                '<span class="text-xs text-muted">Ketuk untuk detail</span>' +
              '</div>' +

              '<div class="stack-sm">' +
                calc.breakdown.map(function (b) {
                  var isOpen = Boolean(expandedPerson[b.id]);
                  var badgeHTML = b.isInitialPayer
                    ? '<span class="badge badge--info" style="font-size:10px;padding:2px 7px;margin-top:2px">Pembayar Awal</span>'
                    : '<span class="badge ' + (b.paid ? 'badge--success' : 'badge--error') + '" style="font-size:10px;padding:2px 7px;margin-top:2px">' + (b.paid ? 'Sudah Bayar' : 'Belum Bayar') + '</span>';

                  return (
                    '<div class="person-card">' +
                      '<button type="button" class="person-card-head" data-toggle-person="' + BM.escapeHTML(b.id) + '" aria-expanded="' + isOpen + '">' +
                        '<div class="friend-info">' +
                          BM.ui.avatar(b.name, b.color, 'md', false) +
                          '<div style="min-width:0">' +
                            '<div class="friend-name">' +
                              BM.escapeHTML(b.name) +
                              (b.isGuest ? '<span class="guest-badge">Tanpa Akun</span>' : '') +
                            '</div>' +
                            '<div class="friend-meta">' +
                              b.items.length + ' pesanan &middot; ' +
                              (b.isInitialPayer ? 'Bagian pribadi (sudah ditalangi)' : (b.paid ? 'Sudah ganti' : 'Perlu ganti ke ' + (payer ? payer.name.split(' ')[0] : 'pembayar'))) +
                            '</div>' +
                          '</div>' +
                        '</div>' +
                        '<div class="row" style="gap:8px">' +
                          '<div class="person-card-amount">' +
                            '<div class="tabular">' + BM.formatIDR(b.total) + '</div>' +
                            badgeHTML +
                          '</div>' +
                          BM.icon(isOpen ? 'chevronUp' : 'chevronDown', 16, 2) +
                        '</div>' +
                      '</button>' +
                      (isOpen
                        ? '<div class="person-card-body">' +
                            (b.items.length > 0
                              ? b.items.map(function (it) {
                                  return (
                                    '<div class="breakdown-line">' +
                                      '<span>' + BM.escapeHTML(it.name) + ' &times;' + it.qty + (it.sharedWith > 1 ? ' <span class="text-muted">(1/' + it.sharedWith + ')</span>' : '') + '</span>' +
                                      '<span class="tabular font-semibold">' + BM.formatIDR(it.share) + '</span>' +
                                    '</div>'
                                  );
                                }).join('')
                              : '<div class="breakdown-line"><span class="text-muted">Tidak ada pesanan</span><span>Rp 0</span></div>') +
                            '<div class="divider" style="margin:6px 0 2px"></div>' +
                            '<div class="breakdown-line breakdown-line--sub"><span>Subtotal pesanan</span><span class="tabular">' + BM.formatIDR(b.subtotal) + '</span></div>' +
                            (b.discountShare > 0
                              ? '<div class="breakdown-line breakdown-line--sub"><span>Potongan diskon</span><span class="tabular" style="color:var(--success-text)">-' + BM.formatIDR(b.discountShare) + '</span></div>'
                              : '') +
                            (calc.taxAmount > 0
                              ? '<div class="breakdown-line breakdown-line--sub"><span>Pajak proporsional (' + calc.taxPercent + '%)</span><span class="tabular">' + BM.formatIDR(b.taxShare) + '</span></div>'
                              : '') +
                            (calc.serviceAmount > 0
                              ? '<div class="breakdown-line breakdown-line--sub"><span>Service charge (' + calc.servicePercent + '%)</span><span class="tabular">' + BM.formatIDR(b.serviceShare) + '</span></div>'
                              : '') +
                            '<div class="breakdown-line" style="font-weight:700;color:var(--deep-teal);padding-top:6px"><span>' + (b.isInitialPayer ? 'Bagian Pribadi' : 'Jumlah Penggantian') + '</span><span class="tabular">' + BM.formatIDR(b.total) + '</span></div>' +
                          '</div>'
                        : '') +
                    '</div>'
                  );
                }).join('') +
              '</div>' +
            '</section>' +
          '</div>' +

          '<div class="screen-footer">' +
            '<div class="footer-row">' +
              '<button type="button" class="btn btn--outline" data-nav="items">Ubah</button>' +
              '<button type="button" class="btn btn--primary flex-1" id="save-split-btn">' +
                '<span>' + (draft.isNew ? 'Simpan & Lacak Pembayaran' : 'Simpan Perubahan') + '</span>' +
                BM.icon('check', 18, 2.4) +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      var draft = BM.draft;
      if (!draft) return;

      document.querySelectorAll('[data-toggle-person]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-toggle-person');
          expandedPerson[id] = !expandedPerson[id];
          BM.render();
        });
      });

      document.getElementById('save-split-btn').addEventListener('click', function () {
        if (!draft.payerId) {
          BM.toast('Pilih pembayar awal terlebih dahulu.', 'error');
          BM.navigate('payer');
          return;
        }
        var billToSave = JSON.parse(JSON.stringify(draft));
        var isNew = Boolean(billToSave.isNew);
        delete billToSave.isNew;
        if (!billToSave.createdAt) billToSave.createdAt = new Date().toISOString();

        var payer = billToSave.participants.find(function (p) { return p.id === billToSave.payerId; });
        BM.store.upsertBill(billToSave);
        if (isNew) {
          BM.store.addNotification({
            type: 'group',
            title: 'Patungan Baru Dibuat',
            message: '"' + billToSave.title + '" dibuat dengan pembayar awal ' + (payer ? payer.name : '-') + '.',
            billId: billToSave.id
          });
          BM.toast('Patungan berhasil disimpan!', 'success');
        } else {
          BM.toast('Perubahan tagihan berhasil disimpan', 'success');
        }
        BM.draft = null;
        BM.navigate('tracking:' + billToSave.id, { replace: true });
      });
    }
  };
})((window.BillMate = window.BillMate || {}));
