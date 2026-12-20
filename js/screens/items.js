/* ==========================================================================
   BILL MATE — F. Add Bill / Itemized Expenses Screen
   ========================================================================== */
(function (BM) {
  'use strict';

  BM.screens = BM.screens || {};

  BM.screens.items = {
    render: function () {
      var draft = BM.draft;
      if (!draft) {
        BM.startNewBillDraft();
        draft = BM.draft;
      }
      var calc = BM.calculateBill(draft);
      var payerName = calc.initialPayer ? calc.initialPayer.name : 'Belum dipilih';

      return (
        '<div class="screen">' +
          BM.ui.topbar({
            title: 'Tambah Tagihan',
            subtitle: (draft.title || 'Patungan') + ' · Langkah 3 dari 4',
            back: 'payer'
          }) +
          BM.ui.stepBar(3) +

          '<div class="scroll-body stack-lg">' +
            '<section class="card card--compact stack-sm">' +
              '<div class="row-between">' +
                '<div class="row" style="gap:10px">' +
                  BM.ui.avatarStack(draft.participants, 4) +
                  '<div class="text-xs text-muted">' + draft.participants.length + ' peserta aktif</div>' +
                '</div>' +
                '<button type="button" class="btn--ghost" data-nav="create">Ubah Peserta</button>' +
              '</div>' +
              '<div class="row-between" style="padding-top:8px;border-top:1px solid var(--border)">' +
                '<div class="row" style="gap:6px;min-width:0">' +
                  BM.icon('wallet', 14, 2) +
                  '<span class="text-xs truncate">Pembayar Awal: <strong style="color:var(--deep-teal)">' + BM.escapeHTML(payerName) + '</strong></span>' +
                '</div>' +
                '<button type="button" class="btn--ghost" data-nav="payer" style="font-size:11.5px;padding:0">Ganti</button>' +
              '</div>' +
            '</section>' +

            '<section aria-label="Daftar pesanan">' +
              '<div class="section-header">' +
                '<h2 class="section-title">Daftar Pesanan (' + draft.items.length + ')</h2>' +
                '<button type="button" class="btn btn--secondary btn--xs" id="open-add-item-btn">' +
                  BM.icon('plus', 14, 2.4) + '<span>Tambah Item</span>' +
                '</button>' +
              '</div>' +

              (calc.unassignedItems.length > 0
                ? '<div class="card card--compact mb-3" style="background:var(--error-bg);border-color:rgba(232,121,121,0.4);color:var(--error-text);font-size:12px">' +
                    '<div class="row" style="gap:8px">' + BM.icon('alertCircle', 16, 2) +
                    '<span><strong>' + calc.unassignedItems.length + ' item belum memiliki pemesan.</strong> Ketuk item untuk memilih peserta.</span></div>' +
                  '</div>'
                : '') +

              (draft.items.length > 0
                ? '<div class="stack-sm">' +
                    draft.items.map(function (item) {
                      var lineTotal = (Math.round(Number(item.price) || 0)) * (Math.max(1, Number(item.qty) || 1));
                      var assigned = (item.assignedTo || []).filter(function (pid) {
                        return draft.participants.some(function (p) { return p.id === pid; });
                      });
                      var allAssigned = assigned.length === draft.participants.length && draft.participants.length > 0;
                      var hasWarn = assigned.length === 0;
                      var namesLabel = hasWarn
                        ? 'Belum ditugaskan ke siapa pun'
                        : allAssigned
                          ? 'Dibagi rata ke semua (' + assigned.length + ')'
                          : assigned.map(function (pid) {
                              var p = draft.participants.find(function (x) { return x.id === pid; });
                              return p ? p.name.split(' ')[0] : '';
                            }).filter(Boolean).join(', ');

                      return (
                        '<div class="item-card' + (hasWarn ? ' has-warning' : '') + '">' +
                          '<div class="item-top">' +
                            '<div style="min-width:0;flex:1">' +
                              '<div class="item-name">' + BM.escapeHTML(item.name) + '</div>' +
                              '<div class="item-price tabular">' + BM.formatIDR(item.price) + ' / item</div>' +
                            '</div>' +
                            '<div class="item-line-total tabular">' + BM.formatIDR(lineTotal) + '</div>' +
                          '</div>' +
                          '<div class="item-controls">' +
                            '<div class="qty-stepper" role="group" aria-label="Jumlah ' + BM.escapeHTML(item.name) + '">' +
                              '<button type="button" class="qty-btn" data-qty-dec="' + BM.escapeHTML(item.id) + '" aria-label="Kurangi">' + BM.icon('minus', 13, 2.5) + '</button>' +
                              '<span class="qty-val tabular">' + item.qty + '</span>' +
                              '<button type="button" class="qty-btn" data-qty-inc="' + BM.escapeHTML(item.id) + '" aria-label="Tambah">' + BM.icon('plus', 13, 2.5) + '</button>' +
                            '</div>' +
                            '<div class="row" style="gap:4px">' +
                              '<button type="button" class="btn btn--outline btn--xs" data-edit-item="' + BM.escapeHTML(item.id) + '">' +
                                BM.icon('edit', 12, 2.2) + '<span>Edit</span>' +
                              '</button>' +
                              '<button type="button" class="icon-btn icon-btn--sm icon-btn--danger" data-del-item="' + BM.escapeHTML(item.id) + '" aria-label="Hapus ' + BM.escapeHTML(item.name) + '">' +
                                BM.icon('trash', 14, 2) +
                              '</button>' +
                            '</div>' +
                          '</div>' +
                          '<button type="button" class="row-between" style="padding-top:8px;border-top:1px solid var(--border);font-size:11.5px;text-align:left;color:' + (hasWarn ? 'var(--error-text)' : 'var(--primary-teal)') + '" data-edit-item="' + BM.escapeHTML(item.id) + '">' +
                            '<span class="row" style="gap:6px;min-width:0">' + BM.icon('users', 13, 2) + '<span class="truncate font-semibold">' + BM.escapeHTML(namesLabel) + '</span></span>' +
                            '<span style="flex-shrink:0;font-weight:600">Atur</span>' +
                          '</button>' +
                        '</div>'
                      );
                    }).join('') +
                  '</div>'
                : BM.ui.emptyState(
                    'utensils',
                    'Belum ada pesanan',
                    'Tambahkan makanan, minuman, atau biaya lainnya lalu tentukan siapa yang memesan.',
                    '<button type="button" class="btn btn--primary btn--sm" id="empty-add-item-btn">' + BM.icon('plus', 16, 2.2) + '<span>Tambah Pesanan Pertama</span></button>'
                  )) +

              (draft.items.length > 0
                ? '<button type="button" class="btn btn--outline btn--block btn--sm mt-3" id="bottom-add-item-btn">' +
                    BM.icon('plus', 16, 2.2) + '<span>Tambah Pesanan Lainnya</span>' +
                  '</button>'
                : '') +
            '</section>' +

            '<section class="card stack">' +
              '<h2 class="section-title">Pajak, Layanan &amp; Diskon</h2>' +
              '<div class="field-grid-2">' +
                '<div class="field">' +
                  '<label class="field-label" for="bill-tax">Pajak / PB1 (%)</label>' +
                  '<input class="input input--sm tabular" id="bill-tax" type="number" min="0" max="50" step="0.5" value="' + draft.taxPercent + '" />' +
                '</div>' +
                '<div class="field">' +
                  '<label class="field-label" for="bill-service">Service Charge (%)</label>' +
                  '<input class="input input--sm tabular" id="bill-service" type="number" min="0" max="30" step="0.5" value="' + draft.servicePercent + '" />' +
                '</div>' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label" for="bill-discount">Diskon / Voucher (Rp)</label>' +
                '<div class="input-wrap">' +
                  '<span class="input-prefix">Rp</span>' +
                  '<input class="input input--sm input--prefix-left tabular" id="bill-discount" type="text" inputmode="numeric" placeholder="0" value="' + (draft.discountAmount > 0 ? BM.formatNumberID(draft.discountAmount) : '') + '" />' +
                '</div>' +
              '</div>' +

              '<div class="divider" style="margin:4px 0"></div>' +
              '<div id="items-live-summary">' + renderSummaryRows(calc) + '</div>' +
            '</section>' +
          '</div>' +

          '<div class="screen-footer">' +
            '<div class="row-between" style="font-size:12.5px">' +
              '<span class="text-muted">Total Akhir Tagihan</span>' +
              '<span class="font-heading font-bold tabular" id="items-footer-total" style="font-size:16px;color:var(--deep-teal)">' + BM.formatIDR(calc.grandTotal) + '</span>' +
            '</div>' +
            '<button type="button" class="btn btn--deep btn--block" id="items-next-btn">' +
              '<span>Hitung Pembagian</span>' +
              BM.icon('arrowRight', 18, 2.2) +
            '</button>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      var draft = BM.draft;
      if (!draft) return;

      var openAdd = function () { openItemSheet(null); };
      var btn1 = document.getElementById('open-add-item-btn');
      var btn2 = document.getElementById('empty-add-item-btn');
      var btn3 = document.getElementById('bottom-add-item-btn');
      if (btn1) btn1.addEventListener('click', openAdd);
      if (btn2) btn2.addEventListener('click', openAdd);
      if (btn3) btn3.addEventListener('click', openAdd);

      document.querySelectorAll('[data-qty-inc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-qty-inc');
          var item = draft.items.find(function (x) { return x.id === id; });
          if (item) {
            item.qty = Math.min(99, (Number(item.qty) || 1) + 1);
            BM.render();
          }
        });
      });

      document.querySelectorAll('[data-qty-dec]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-qty-dec');
          var item = draft.items.find(function (x) { return x.id === id; });
          if (item) {
            if (item.qty > 1) {
              item.qty -= 1;
              BM.render();
            } else {
              confirmDeleteItem(item);
            }
          }
        });
      });

      document.querySelectorAll('[data-edit-item]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-edit-item');
          openItemSheet(id);
        });
      });

      document.querySelectorAll('[data-del-item]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-item');
          var item = draft.items.find(function (x) { return x.id === id; });
          if (item) confirmDeleteItem(item);
        });
      });

      var updateTotalsLive = function () {
        var calc = BM.calculateBill(draft);
        var box = document.getElementById('items-live-summary');
        var foot = document.getElementById('items-footer-total');
        if (box) box.innerHTML = renderSummaryRows(calc);
        if (foot) foot.textContent = BM.formatIDR(calc.grandTotal);
      };

      var taxEl = document.getElementById('bill-tax');
      var svcEl = document.getElementById('bill-service');
      var discEl = document.getElementById('bill-discount');

      taxEl.addEventListener('input', function () {
        draft.taxPercent = Math.max(0, Math.min(50, parseFloat(taxEl.value) || 0));
        updateTotalsLive();
      });
      svcEl.addEventListener('input', function () {
        draft.servicePercent = Math.max(0, Math.min(30, parseFloat(svcEl.value) || 0));
        updateTotalsLive();
      });
      discEl.addEventListener('input', function () {
        var num = BM.parseIDRInput(discEl.value);
        draft.discountAmount = num;
        discEl.value = num > 0 ? BM.formatNumberID(num) : '';
        updateTotalsLive();
      });

      document.getElementById('items-next-btn').addEventListener('click', function () {
        if (draft.items.length === 0) {
          BM.toast('Tambahkan minimal 1 item pesanan terlebih dahulu.', 'error');
          return;
        }
        var calc = BM.calculateBill(draft);
        if (calc.unassignedItems.length > 0) {
          BM.toast('Pastikan semua pesanan sudah memiliki minimal 1 peserta.', 'error');
          return;
        }
        BM.navigate('split');
      });

      function confirmDeleteItem(item) {
        BM.confirmDialog({
          variant: 'danger',
          title: 'Hapus Item Pesanan?',
          message: 'Hapus "' + item.name + '" dari daftar tagihan ini?',
          confirmText: 'Ya, Hapus',
          onConfirm: function () {
            draft.items = draft.items.filter(function (x) { return x.id !== item.id; });
            BM.toast('Item dihapus', 'info');
            BM.render();
          }
        });
      }

      function openItemSheet(itemId) {
        var existing = itemId ? draft.items.find(function (x) { return x.id === itemId; }) : null;
        var selectedIds = existing
          ? existing.assignedTo.slice()
          : draft.participants.map(function (p) { return p.id; });

        var renderParticipantChips = function () {
          return draft.participants.map(function (p) {
            var active = selectedIds.indexOf(p.id) >= 0;
            return (
              '<button type="button" class="chip' + (active ? ' is-selected' : '') + '" data-sheet-assign="' + BM.escapeHTML(p.id) + '">' +
                (active ? BM.icon('check', 13, 2.5) : '') +
                '<span>' + BM.escapeHTML(p.name.split(' ')[0]) + '</span>' +
              '</button>'
            );
          }).join('');
        };

        BM.openSheet({
          title: existing ? 'Edit Item Pesanan' : 'Tambah Item Pesanan',
          body:
            '<div class="stack">' +
              '<div class="field">' +
                '<label class="field-label" for="it-name">Nama Makanan / Minuman</label>' +
                '<input class="input" id="it-name" type="text" placeholder="Contoh: Nasi Goreng Spesial" value="' + BM.escapeHTML(existing ? existing.name : '') + '" />' +
                '<span class="field-error" id="it-err-name" hidden></span>' +
              '</div>' +
              '<div class="field-grid-2">' +
                '<div class="field">' +
                  '<label class="field-label" for="it-price">Harga Satuan</label>' +
                  '<div class="input-wrap">' +
                    '<span class="input-prefix">Rp</span>' +
                    '<input class="input input--prefix-left tabular" id="it-price" type="text" inputmode="numeric" placeholder="35.000" value="' + (existing ? BM.formatNumberID(existing.price) : '') + '" />' +
                  '</div>' +
                  '<span class="field-error" id="it-err-price" hidden></span>' +
                '</div>' +
                '<div class="field">' +
                  '<label class="field-label" for="it-qty">Jumlah (Qty)</label>' +
                  '<input class="input tabular" id="it-qty" type="number" min="1" max="99" value="' + (existing ? existing.qty : 1) + '" />' +
                '</div>' +
              '</div>' +
              '<div class="field">' +
                '<div class="field-label">' +
                  '<span>Siapa yang memesan?</span>' +
                  '<button type="button" class="btn--ghost" id="it-select-all" style="font-size:11.5px;padding:0">Pilih Semua</button>' +
                '</div>' +
                '<div class="chip-row" id="it-assign-wrap">' + renderParticipantChips() + '</div>' +
                '<span class="field-hint">Jika lebih dari 1 orang dipilih, harga dibagi rata otomatis.</span>' +
                '<span class="field-error" id="it-err-assign" hidden></span>' +
              '</div>' +
            '</div>',
          footer:
            '<button type="button" class="btn btn--outline flex-1" data-overlay-close="1">Batal</button>' +
            '<button type="button" class="btn btn--primary flex-1" id="it-save-btn">' + (existing ? 'Simpan' : 'Tambahkan') + '</button>',
          onMount: function (root) {
            var nameEl = document.getElementById('it-name');
            var priceEl = document.getElementById('it-price');
            var qtyEl = document.getElementById('it-qty');
            var assignWrap = document.getElementById('it-assign-wrap');

            setTimeout(function () { nameEl.focus(); }, 60);

            priceEl.addEventListener('input', function () {
              var n = BM.parseIDRInput(priceEl.value);
              priceEl.value = n > 0 ? BM.formatNumberID(n) : '';
            });

            var bindAssignChips = function () {
              assignWrap.querySelectorAll('[data-sheet-assign]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                  var pid = btn.getAttribute('data-sheet-assign');
                  var idx = selectedIds.indexOf(pid);
                  if (idx >= 0) selectedIds.splice(idx, 1);
                  else selectedIds.push(pid);
                  assignWrap.innerHTML = renderParticipantChips();
                  bindAssignChips();
                });
              });
            };
            bindAssignChips();

            root.querySelector('#it-select-all').addEventListener('click', function () {
              if (selectedIds.length === draft.participants.length) {
                selectedIds = [];
              } else {
                selectedIds = draft.participants.map(function (p) { return p.id; });
              }
              assignWrap.innerHTML = renderParticipantChips();
              bindAssignChips();
            });

            root.querySelector('#it-save-btn').addEventListener('click', function () {
              var n = nameEl.value.trim();
              var p = BM.parseIDRInput(priceEl.value);
              var q = Math.max(1, parseInt(qtyEl.value, 10) || 1);

              var errN = document.getElementById('it-err-name');
              var errP = document.getElementById('it-err-price');
              var errA = document.getElementById('it-err-assign');
              errN.hidden = true; errP.hidden = true; errA.hidden = true;

              var ok = true;
              if (n.length < 1) {
                errN.textContent = 'Nama pesanan wajib diisi.';
                errN.hidden = false;
                nameEl.classList.add('has-error');
                ok = false;
              }
              if (p <= 0) {
                errP.textContent = 'Masukkan harga lebih dari Rp 0.';
                errP.hidden = false;
                priceEl.classList.add('has-error');
                ok = false;
              }
              if (selectedIds.length === 0) {
                errA.textContent = 'Pilih minimal 1 peserta.';
                errA.hidden = false;
                ok = false;
              }
              if (!ok) return;

              if (existing) {
                existing.name = n;
                existing.price = p;
                existing.qty = q;
                existing.assignedTo = selectedIds.slice();
                BM.toast('Pesanan diperbarui', 'success');
              } else {
                draft.items.push({
                  id: BM.uid('i'),
                  name: n,
                  price: p,
                  qty: q,
                  assignedTo: selectedIds.slice()
                });
                BM.toast(n + ' ditambahkan', 'success');
              }
              BM.closeOverlay();
              BM.render();
            });
          }
        });
      }
    }
  };

  function renderSummaryRows(calc) {
    return (
      '<div class="summary-row"><span>Subtotal Pesanan</span><span class="tabular font-semibold">' + BM.formatIDR(calc.subtotal) + '</span></div>' +
      (calc.discountAmount > 0
        ? '<div class="summary-row"><span>Diskon / Voucher</span><span class="tabular" style="color:var(--success-text)">-' + BM.formatIDR(calc.discountAmount) + '</span></div>'
        : '') +
      '<div class="summary-row"><span>Pajak (' + calc.taxPercent + '%)</span><span class="tabular">' + BM.formatIDR(calc.taxAmount) + '</span></div>' +
      '<div class="summary-row"><span>Service Charge (' + calc.servicePercent + '%)</span><span class="tabular">' + BM.formatIDR(calc.serviceAmount) + '</span></div>' +
      '<div class="summary-row summary-row--total"><span>Total Tagihan</span><span class="tabular">' + BM.formatIDR(calc.grandTotal) + '</span></div>'
    );
  }
})((window.BillMate = window.BillMate || {}));
