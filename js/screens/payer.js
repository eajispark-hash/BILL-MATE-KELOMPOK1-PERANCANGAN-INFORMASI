/* ==========================================================================
   BILL MATE — E2. "Siapa yang Bayar Duluan?" (Select Initial Payer)
   Dedicated step between selecting participants and entering bill items.
   The group creator does NOT automatically become the initial payer!
   ========================================================================== */
(function (BM) {
  'use strict';

  BM.screens = BM.screens || {};

  BM.screens.payer = {
    render: function () {
      var st = BM.store.get();
      var draft = BM.draft;
      if (!draft || !Array.isArray(draft.participants) || draft.participants.length < 2) {
        BM.startNewBillDraft();
        draft = BM.draft;
      }

      var selectedPayerId = draft.payerId || null;

      return (
        '<div class="screen">' +
          BM.ui.topbar({
            title: 'Siapa yang Bayar Duluan?',
            subtitle: draft.title || 'Langkah 2 dari 4',
            back: 'create'
          }) +
          BM.ui.stepBar(2) +

          '<div class="scroll-body stack-lg">' +
            '<section class="card card--mint card--compact">' +
              '<div class="row" style="gap:10px;align-items:flex-start">' +
                '<span class="bill-cat-icon" style="background:#FFFFFF;width:36px;height:36px;flex-shrink:0">' + BM.icon('wallet', 18, 2) + '</span>' +
                '<div>' +
                  '<h2 class="font-heading font-semibold" style="font-size:14px;color:var(--deep-teal)">Siapa yang Bayar Duluan?</h2>' +
                  '<p class="text-xs" style="color:var(--text-body);margin-top:2px;line-height:1.45">Pilih teman yang akan membayar tagihan terlebih dahulu. Tidak harus kamu!</p>' +
                '</div>' +
              '</div>' +
            '</section>' +

            '<section aria-label="Pilih pembayar awal">' +
              '<div class="section-header">' +
                '<h3 class="section-title">' + BM.escapeHTML(draft.title || 'Peserta Grup') + '</h3>' +
                '<span class="text-xs text-muted">Pilih 1 orang</span>' +
              '</div>' +

              '<div class="stack-sm" role="radiogroup" aria-label="Pilih pembayar awal">' +
                draft.participants.map(function (p) {
                  var isSelected = selectedPayerId === p.id;
                  var isMe = p.id === st.user.id;
                  return (
                    '<button type="button" class="radio-card' + (isSelected ? ' is-selected' : '') + '" data-select-payer="' + BM.escapeHTML(p.id) + '" role="radio" aria-checked="' + isSelected + '">' +
                      '<div class="friend-info">' +
                        BM.ui.avatar(p.name, p.color, 'md', false) +
                        '<div style="min-width:0">' +
                          '<div class="friend-name">' +
                            BM.escapeHTML(p.name) +
                            (isMe ? '<span class="guest-badge" style="background:var(--info-bg);color:var(--info-text)">Saya</span>' : '') +
                            (p.isGuest ? '<span class="guest-badge">Tanpa Akun</span>' : '') +
                          '</div>' +
                          '<div class="friend-meta">' +
                            (isSelected
                              ? 'Membayar seluruh tagihan awal ke restoran'
                              : (p.phone ? BM.escapeHTML(p.phone) : (p.isGuest ? 'Peserta manual tanpa akun' : 'Peserta patungan'))) +
                          '</div>' +
                        '</div>' +
                      '</div>' +
                      '<span class="radio-circle" aria-hidden="true"></span>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
              '<span class="field-error mt-2" id="err-payer" hidden></span>' +
            '</section>' +

            '<section class="card card--compact" style="background:var(--surface-subtle)">' +
              '<div class="row" style="gap:8px;align-items:flex-start;font-size:12px;color:var(--text-body);line-height:1.5">' +
                BM.icon('info', 16, 2) +
                '<span>Bagian pribadi pembayar awal tetap dihitung sesuai pesanannya, namun <strong>tidak akan ditagih dua kali</strong> dan tidak masuk daftar pengingat teman yang belum bayar.</span>' +
              '</div>' +
            '</section>' +
          '</div>' +

          '<div class="screen-footer">' +
            '<button type="button" class="btn btn--deep btn--block" id="payer-save-btn"' + (selectedPayerId ? '' : ' disabled') + '>' +
              BM.icon('check', 18, 2.4) +
              '<span>Simpan Pilihan</span>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      var draft = BM.draft;
      if (!draft) return;

      document.querySelectorAll('[data-select-payer]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-select-payer');
          draft.payerId = pid;
          // Reset paid flags cleanly when changing initial payer inside draft
          draft.participants.forEach(function (p) {
            if (p.id === pid) {
              p.paid = false;
              p.paidAt = null;
              p.paymentMethod = null;
            }
          });
          BM.render();
        });
      });

      var saveBtn = document.getElementById('payer-save-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          var errEl = document.getElementById('err-payer');
          if (!draft.payerId) {
            if (errEl) {
              errEl.textContent = 'Pilih salah satu peserta yang akan membayar tagihan terlebih dahulu.';
              errEl.hidden = false;
            }
            return;
          }
          var chosen = draft.participants.find(function (p) { return p.id === draft.payerId; });
          if (chosen) {
            BM.toast(chosen.name.split(' ')[0] + ' dipilih sebagai pembayar awal', 'success');
          }
          BM.navigate('items');
        });
      }
    }
  };
})((window.BillMate = window.BillMate || {}));
