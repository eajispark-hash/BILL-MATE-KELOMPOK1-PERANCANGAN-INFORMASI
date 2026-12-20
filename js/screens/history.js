/* ==========================================================================
   BILL MATE — K. Transaction History Screen
   ========================================================================== */
(function (BM) {
  'use strict';

  var statusFilter = 'aktif'; // 'aktif' | 'selesai' | 'semua'
  var searchQuery = '';
  var sortBy = 'newest'; // 'newest' | 'highest' | 'lowest'

  BM.screens = BM.screens || {};

  BM.screens.history = {
    render: function () {
      var st = BM.store.get();
      var enriched = st.bills.map(function (b) {
        return { bill: b, calc: BM.calculateBill(b) };
      });

      var countActive = enriched.filter(function (x) { return !x.calc.isCompleted; }).length;
      var countDone = enriched.filter(function (x) { return x.calc.isCompleted; }).length;

      var q = searchQuery.trim().toLowerCase();
      var filtered = enriched.filter(function (x) {
        if (statusFilter === 'aktif' && x.calc.isCompleted) return false;
        if (statusFilter === 'selesai' && !x.calc.isCompleted) return false;
        if (!q) return true;
        var matchTitle = x.bill.title.toLowerCase().includes(q);
        var matchVenue = (x.bill.venue || '').toLowerCase().includes(q);
        var matchMember = x.bill.participants.some(function (p) { return p.name.toLowerCase().includes(q); });
        return matchTitle || matchVenue || matchMember;
      });

      filtered.sort(function (a, b) {
        if (sortBy === 'highest') return b.calc.grandTotal - a.calc.grandTotal;
        if (sortBy === 'lowest') return a.calc.grandTotal - b.calc.grandTotal;
        return (b.bill.date || '').localeCompare(a.bill.date || '') || (b.bill.createdAt || '').localeCompare(a.bill.createdAt || '');
      });

      return (
        '<div class="screen">' +
          BM.ui.topbar({
            title: 'Riwayat Patungan',
            subtitle: st.bills.length + ' total transaksi tersimpan',
            rightHTML:
              '<button type="button" class="icon-btn" id="hist-create-btn" aria-label="Buat patungan baru">' +
                BM.icon('plus', 20, 2.2) +
              '</button>'
          }) +

          '<div class="scroll-body scroll-body--nav stack">' +
            '<div class="segmented">' +
              '<button type="button" class="seg-btn' + (statusFilter === 'aktif' ? ' is-active' : '') + '" data-hist-tab="aktif">Aktif (' + countActive + ')</button>' +
              '<button type="button" class="seg-btn' + (statusFilter === 'selesai' ? ' is-active' : '') + '" data-hist-tab="selesai">Selesai (' + countDone + ')</button>' +
              '<button type="button" class="seg-btn' + (statusFilter === 'semua' ? ' is-active' : '') + '" data-hist-tab="semua">Semua (' + st.bills.length + ')</button>' +
            '</div>' +

            '<div class="row" style="gap:8px">' +
              '<div class="input-wrap flex-1">' +
                '<span class="input-icon">' + BM.icon('search', 16, 2) + '</span>' +
                '<input class="input input--sm input--icon-left" id="hist-search" type="search" placeholder="Cari grup, tempat, atau teman..." value="' + BM.escapeHTML(searchQuery) + '" />' +
              '</div>' +
              '<select class="select input--sm" id="hist-sort" style="width:118px;padding:0 8px" aria-label="Urutkan">' +
                '<option value="newest"' + (sortBy === 'newest' ? ' selected' : '') + '>Terbaru</option>' +
                '<option value="highest"' + (sortBy === 'highest' ? ' selected' : '') + '>Terbesar</option>' +
                '<option value="lowest"' + (sortBy === 'lowest' ? ' selected' : '') + '>Terkecil</option>' +
              '</select>' +
            '</div>' +

            (filtered.length > 0
              ? '<div class="stack">' +
                  filtered.map(function (x) {
                    return BM.ui.billCard(x.bill);
                  }).join('') +
                '</div>'
              : BM.ui.emptyState(
                  'history',
                  q ? 'Hasil pencarian kosong' : (statusFilter === 'aktif' ? 'Tidak ada tagihan aktif' : 'Belum ada riwayat selesai'),
                  q ? 'Coba kata kunci lain atau ubah filter tab.' : 'Semua transaksi patungan Anda akan muncul rapi di sini.',
                  '<button type="button" class="btn btn--primary btn--sm" id="hist-empty-cta">' + BM.icon('plus', 15, 2.2) + '<span>Buat Patungan Baru</span></button>'
                )) +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      document.querySelectorAll('[data-hist-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          statusFilter = btn.getAttribute('data-hist-tab');
          BM.render();
        });
      });

      var searchEl = document.getElementById('hist-search');
      if (searchEl) {
        searchEl.addEventListener('input', function () {
          searchQuery = searchEl.value;
          var pos = searchEl.selectionStart;
          BM.render();
          var next = document.getElementById('hist-search');
          if (next) {
            next.focus();
            try { next.setSelectionRange(pos, pos); } catch (e) {}
          }
        });
      }

      var sortEl = document.getElementById('hist-sort');
      if (sortEl) {
        sortEl.addEventListener('change', function () {
          sortBy = sortEl.value;
          BM.render();
        });
      }

      var goCreate = function () {
        BM.startNewBillDraft();
        BM.navigate('create');
      };
      var c1 = document.getElementById('hist-create-btn');
      var c2 = document.getElementById('hist-empty-cta');
      if (c1) c1.addEventListener('click', goCreate);
      if (c2) c2.addEventListener('click', goCreate);
    }
  };
})((window.BillMate = window.BillMate || {}));
