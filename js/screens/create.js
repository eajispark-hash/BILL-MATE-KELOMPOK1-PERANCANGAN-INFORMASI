/* ==========================================================================
   BILL MATE — E1. Create Split Bill Screen (Group Info & Flexible Participants)
   - Group creator does NOT automatically become initial payer (`payerId: null`).
   - Supports both existing friends AND manual guests without BILL MATE accounts.
   ========================================================================== */
(function (BM) {
  'use strict';

  var friendSearch = '';

  BM.startNewBillDraft = function () {
    var st = BM.store.get();
    BM.draft = {
      isNew: true,
      id: BM.uid('bill'),
      title: '',
      venue: '',
      category: 'makan',
      date: BM.todayISO(),
      // IMPORTANT: explicitly null so user MUST choose who pays first!
      payerId: null,
      initialPaymentPaid: false,
      initialPaymentPaidAt: null,
      initialPaymentMethod: null,
      taxPercent: Number(st.settings.defaultTaxPercent) || 0,
      servicePercent: Number(st.settings.defaultServicePercent) || 0,
      discountAmount: 0,
      notes: '',
      participants: [
        {
          id: st.user.id,
          name: st.user.name,
          phone: st.user.phone,
          color: st.user.color || '#003C40',
          isGuest: false,
          paid: false,
          paidAt: null,
          paymentMethod: null
        }
      ],
      items: []
    };
    friendSearch = '';
  };

  BM.loadBillIntoDraft = function (billId) {
    var bill = BM.store.getBill(billId);
    if (!bill) return false;
    BM.draft = JSON.parse(JSON.stringify(bill));
    BM.draft.isNew = false;
    friendSearch = '';
    return true;
  };

  function getDraft() {
    if (!BM.draft) BM.startNewBillDraft();
    return BM.draft;
  }

  BM.screens = BM.screens || {};

  BM.screens.create = {
    render: function () {
      var st = BM.store.get();
      var draft = getDraft();
      var categories = [
        { id: 'makan', label: 'Makan', icon: 'utensils' },
        { id: 'kopi', label: 'Kafe', icon: 'coffee' },
        { id: 'hiburan', label: 'Hiburan', icon: 'film' },
        { id: 'belanja', label: 'Belanja', icon: 'shoppingBag' },
        { id: 'transport', label: 'Transport', icon: 'car' }
      ];

      var selectedMap = {};
      draft.participants.forEach(function (p) { selectedMap[p.id] = true; });

      var q = friendSearch.trim().toLowerCase();
      var filteredFriends = st.friends.filter(function (f) {
        if (!q) return true;
        return f.name.toLowerCase().includes(q) || (f.fullName || '').toLowerCase().includes(q) || (f.phone || '').includes(q);
      });

      return (
        '<div class="screen">' +
          BM.ui.topbar({
            title: draft.isNew ? 'Buat Patungan' : 'Edit Grup Patungan',
            subtitle: 'Langkah 1 dari 4',
            back: draft.isNew ? 'home' : 'tracking:' + draft.id
          }) +
          BM.ui.stepBar(1) +

          '<div class="scroll-body stack-lg">' +
            '<section class="card stack">' +
              '<div class="field">' +
                '<label class="field-label" for="bill-title">Nama Grup Patungan</label>' +
                '<input class="input" id="bill-title" type="text" maxlength="60" placeholder="Contoh: Dinner Bareng Sabtu Malam" value="' + BM.escapeHTML(draft.title) + '" />' +
                '<span class="field-error" id="err-bill-title" hidden></span>' +
              '</div>' +

              '<div class="field-grid-2">' +
                '<div class="field">' +
                  '<label class="field-label" for="bill-date">Tanggal</label>' +
                  '<input class="input input--sm" id="bill-date" type="date" value="' + BM.escapeHTML(draft.date) + '" />' +
                '</div>' +
                '<div class="field">' +
                  '<label class="field-label" for="bill-venue">Tempat (Opsional)</label>' +
                  '<input class="input input--sm" id="bill-venue" type="text" maxlength="50" placeholder="Contoh: Warung Tekko" value="' + BM.escapeHTML(draft.venue) + '" />' +
                '</div>' +
              '</div>' +

              '<div class="field">' +
                '<span class="field-label">Kategori</span>' +
                '<div class="chip-row">' +
                  categories.map(function (c) {
                    var active = draft.category === c.id;
                    return (
                      '<button type="button" class="chip chip--sm' + (active ? ' is-selected' : '') + '" data-cat="' + c.id + '">' +
                        BM.icon(c.icon, 14, 2) +
                        '<span>' + c.label + '</span>' +
                      '</button>'
                    );
                  }).join('') +
                '</div>' +
              '</div>' +
            '</section>' +

            '<section class="card stack">' +
              '<div class="row-between">' +
                '<div>' +
                  '<h2 class="section-title">Peserta Grup (' + draft.participants.length + ')</h2>' +
                  '<p class="text-xs text-muted">Pilih teman atau tambah manual tanpa akun</p>' +
                '</div>' +
                '<button type="button" class="btn btn--secondary btn--xs" id="add-new-friend-btn">' +
                  BM.icon('userPlus', 14, 2) +
                  '<span>Simpan Teman</span>' +
                '</button>' +
              '</div>' +

              '<!-- Quick inline guest input (no BILL MATE account required!) -->' +
              '<div class="field">' +
                '<label class="field-label" for="quick-guest-name" style="font-size:12px">Tambah Peserta Tanpa Akun</label>' +
                '<div class="guest-add-row">' +
                  '<input class="input input--sm flex-1" id="quick-guest-name" type="text" maxlength="40" placeholder="Ketik nama teman (mis: Budi)" />' +
                  '<button type="button" class="btn btn--primary btn--sm" id="quick-guest-add-btn" style="flex-shrink:0">' +
                    BM.icon('plus', 15, 2.4) + '<span>Tambah</span>' +
                  '</button>' +
                '</div>' +
                '<span class="field-hint">Peserta tanpa akun tetap masuk perhitungan dan dapat dilacak manual.</span>' +
              '</div>' +

              '<div class="chip-row" id="selected-participants-wrap">' +
                draft.participants.map(function (p) {
                  return (
                    '<span class="participant-chip">' +
                      BM.ui.avatar(p.name, p.color, 'xs', false) +
                      '<span>' + BM.escapeHTML(p.name.split(' ')[0]) + (p.isGuest ? ' · Tamu' : '') + '</span>' +
                      '<button type="button" class="participant-chip-remove" data-remove-participant="' + BM.escapeHTML(p.id) + '" aria-label="Hapus ' + BM.escapeHTML(p.name) + '">' +
                        BM.icon('x', 12, 2.5) +
                      '</button>' +
                    '</span>'
                  );
                }).join('') +
              '</div>' +
              '<span class="field-error" id="err-participants" hidden></span>' +

              '<div class="divider" style="margin:2px 0"></div>' +

              '<div class="input-wrap">' +
                '<span class="input-icon">' + BM.icon('search', 16, 2) + '</span>' +
                '<input class="input input--sm input--icon-left" id="friend-search-input" type="search" placeholder="Cari teman dari daftar..." value="' + BM.escapeHTML(friendSearch) + '" />' +
              '</div>' +

              '<div class="stack-sm" id="friend-list">' +
                (!selectedMap[st.user.id]
                  ? '<button type="button" class="friend-row" data-toggle-self="1">' +
                      '<div class="friend-info">' +
                        BM.ui.avatar(st.user.name, st.user.color, 'sm', false) +
                        '<div style="min-width:0">' +
                          '<div class="friend-name">' + BM.escapeHTML(st.user.name) + ' <span class="guest-badge" style="background:var(--info-bg);color:var(--info-text)">Saya</span></div>' +
                          '<div class="friend-meta">' + BM.escapeHTML(st.user.phone || st.user.email) + '</div>' +
                        '</div>' +
                      '</div>' +
                      '<span class="check-circle">' + BM.icon('check', 13, 2.8) + '</span>' +
                    '</button>'
                  : '') +
                (filteredFriends.length > 0
                  ? filteredFriends.map(function (f) {
                      var selected = Boolean(selectedMap[f.id]);
                      return (
                        '<div class="friend-row' + (selected ? ' is-selected' : '') + '" data-friend-row="' + BM.escapeHTML(f.id) + '" role="checkbox" aria-checked="' + selected + '" tabindex="0">' +
                          '<div class="friend-info">' +
                            BM.ui.avatar(f.name, f.color, 'sm', false) +
                            '<div style="min-width:0">' +
                              '<div class="friend-name">' + BM.escapeHTML(f.name) + (f.isGuest ? '<span class="guest-badge">Tanpa Akun</span>' : '') + '</div>' +
                              '<div class="friend-meta">' + BM.escapeHTML(f.phone || f.fullName || 'Teman patungan') + '</div>' +
                            '</div>' +
                          '</div>' +
                          '<div class="row" style="gap:6px">' +
                            '<button type="button" class="icon-btn icon-btn--sm" data-edit-friend="' + BM.escapeHTML(f.id) + '" aria-label="Edit teman ' + BM.escapeHTML(f.name) + '" style="color:var(--text-muted)">' + BM.icon('edit', 14, 2) + '</button>' +
                            '<span class="check-circle">' + BM.icon('check', 13, 2.8) + '</span>' +
                          '</div>' +
                        '</div>'
                      );
                    }).join('')
                  : '<div class="text-center text-xs text-muted" style="padding:14px">Teman tidak ditemukan. Tambahkan langsung lewat kolom Tambah Peserta Tanpa Akun di atas.</div>') +
              '</div>' +
            '</section>' +
          '</div>' +

          '<div class="screen-footer">' +
            '<button type="button" class="btn btn--deep btn--block" id="create-next-btn">' +
              '<span>Pilih Pembayar Duluan</span>' +
              BM.icon('arrowRight', 18, 2.2) +
            '</button>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      var st = BM.store.get();
      var draft = getDraft();

      var titleInput = document.getElementById('bill-title');
      var dateInput = document.getElementById('bill-date');
      var venueInput = document.getElementById('bill-venue');
      var searchInput = document.getElementById('friend-search-input');
      var guestInput = document.getElementById('quick-guest-name');

      titleInput.addEventListener('input', function () {
        draft.title = titleInput.value;
      });
      dateInput.addEventListener('change', function () {
        draft.date = dateInput.value || BM.todayISO();
      });
      venueInput.addEventListener('input', function () {
        draft.venue = venueInput.value;
      });

      document.querySelectorAll('[data-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          draft.category = btn.getAttribute('data-cat');
          BM.render();
        });
      });

      var addQuickGuest = function () {
        var name = (guestInput.value || '').trim();
        if (name.length < 2) {
          BM.toast('Ketik nama peserta minimal 2 karakter.', 'error');
          guestInput.focus();
          return;
        }
        var exists = draft.participants.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
        if (exists) {
          BM.toast(name + ' sudah ada di dalam grup ini.', 'warning');
          return;
        }
        var color = BM.AVATAR_COLORS[draft.participants.length % BM.AVATAR_COLORS.length];
        draft.participants.push({
          id: BM.uid('g'),
          name: name,
          phone: '',
          color: color,
          isGuest: true,
          paid: false,
          paidAt: null,
          paymentMethod: null
        });
        BM.toast(name + ' ditambahkan tanpa akun', 'success');
        BM.render();
        var nextGuest = document.getElementById('quick-guest-name');
        if (nextGuest) nextGuest.focus();
      };

      document.getElementById('quick-guest-add-btn').addEventListener('click', addQuickGuest);
      guestInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          addQuickGuest();
        }
      });

      var toggleParticipant = function (person) {
        var idx = draft.participants.findIndex(function (p) { return p.id === person.id; });
        if (idx >= 0) {
          draft.participants.splice(idx, 1);
          draft.items.forEach(function (item) {
            item.assignedTo = (item.assignedTo || []).filter(function (pid) { return pid !== person.id; });
          });
          if (draft.payerId === person.id) {
            draft.payerId = null; // Force explicit re-selection if removed!
          }
        } else {
          draft.participants.push({
            id: person.id,
            name: person.name,
            phone: person.phone || '',
            color: person.color || '#006B70',
            isGuest: Boolean(person.isGuest),
            paid: false,
            paidAt: null,
            paymentMethod: null
          });
        }
        BM.render();
      };

      var selfBtn = document.querySelector('[data-toggle-self]');
      if (selfBtn) {
        selfBtn.addEventListener('click', function () { toggleParticipant(st.user); });
      }

      document.querySelectorAll('[data-friend-row]').forEach(function (row) {
        var handleToggle = function (e) {
          if (e.target.closest('[data-edit-friend]')) return;
          var fid = row.getAttribute('data-friend-row');
          var f = st.friends.find(function (x) { return x.id === fid; });
          if (f) toggleParticipant(f);
        };
        row.addEventListener('click', handleToggle);
        row.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggle(e);
          }
        });
      });

      document.querySelectorAll('[data-remove-participant]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-remove-participant');
          var p = draft.participants.find(function (x) { return x.id === pid; });
          if (p) toggleParticipant(p);
        });
      });

      document.querySelectorAll('[data-edit-friend]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var fid = btn.getAttribute('data-edit-friend');
          openFriendSheet(fid);
        });
      });

      searchInput.addEventListener('input', function () {
        friendSearch = searchInput.value;
        var pos = searchInput.selectionStart;
        BM.render();
        var next = document.getElementById('friend-search-input');
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (e) {}
        }
      });

      document.getElementById('add-new-friend-btn').addEventListener('click', function () {
        openFriendSheet(null);
      });

      document.getElementById('create-next-btn').addEventListener('click', function () {
        var titleErr = document.getElementById('err-bill-title');
        var pErr = document.getElementById('err-participants');
        var ok = true;

        draft.title = (titleInput.value || '').trim();
        if (draft.title.length < 2) {
          titleErr.textContent = 'Nama grup patungan wajib diisi (minimal 2 karakter).';
          titleErr.hidden = false;
          titleInput.classList.add('has-error');
          titleInput.focus();
          ok = false;
        } else {
          titleErr.hidden = true;
          titleInput.classList.remove('has-error');
        }

        if (draft.participants.length < 2) {
          pErr.textContent = 'Pilih minimal 2 peserta untuk membagi tagihan.';
          pErr.hidden = false;
          ok = false;
        } else {
          pErr.hidden = true;
        }

        if (!ok) return;
        BM.navigate('payer');
      });

      function openFriendSheet(friendId) {
        var existing = friendId ? st.friends.find(function (f) { return f.id === friendId; }) : null;
        BM.openSheet({
          title: existing ? 'Edit Data Teman' : 'Simpan Teman Baru',
          body:
            '<form id="friend-sheet-form" class="stack">' +
              '<div class="field">' +
                '<label class="field-label" for="fs-name">Nama Panggilan / Lengkap</label>' +
                '<input class="input" id="fs-name" type="text" placeholder="Contoh: Bagas Pratama" value="' + BM.escapeHTML(existing ? existing.name : '') + '" />' +
                '<span class="field-error" id="fs-err" hidden></span>' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label" for="fs-phone">Nomor WhatsApp (Opsional)</label>' +
                '<input class="input" id="fs-phone" type="tel" placeholder="0812-xxxx-xxxx" value="' + BM.escapeHTML(existing ? existing.phone : '') + '" />' +
              '</div>' +
              (existing
                ? '<button type="button" class="btn btn--danger btn--sm mt-2" id="fs-delete-btn">' +
                    BM.icon('trash', 15, 2) + '<span>Hapus dari Daftar Teman</span>' +
                  '</button>'
                : '') +
            '</form>',
          footer:
            '<button type="button" class="btn btn--outline flex-1" data-overlay-close="1">Batal</button>' +
            '<button type="button" class="btn btn--primary flex-1" id="fs-save-btn">' + (existing ? 'Simpan Perubahan' : 'Tambahkan') + '</button>',
          onMount: function () {
            var nameEl = document.getElementById('fs-name');
            var phoneEl = document.getElementById('fs-phone');
            var errEl = document.getElementById('fs-err');
            setTimeout(function () { nameEl.focus(); }, 60);

            document.getElementById('fs-save-btn').addEventListener('click', function () {
              var n = nameEl.value.trim();
              if (n.length < 2) {
                errEl.textContent = 'Nama teman minimal 2 karakter.';
                errEl.hidden = false;
                nameEl.classList.add('has-error');
                return;
              }
              if (existing) {
                var dp = draft.participants.find(function (p) { return p.id === existing.id; });
                if (dp) {
                  dp.name = n;
                  dp.phone = phoneEl.value.trim();
                }
                BM.store.updateFriend(existing.id, { name: n, fullName: n, phone: phoneEl.value.trim() });
                BM.closeOverlay();
                BM.toast('Data teman diperbarui', 'success');
              } else {
                var created = BM.store.addFriend({ name: n, phone: phoneEl.value.trim(), isGuest: true });
                draft.participants.push({
                  id: created.id,
                  name: created.name,
                  phone: created.phone,
                  color: created.color,
                  isGuest: true,
                  paid: false,
                  paidAt: null,
                  paymentMethod: null
                });
                BM.closeOverlay();
                BM.toast(created.name + ' disimpan & ditambahkan', 'success');
              }
              BM.render();
            });

            var delBtn = document.getElementById('fs-delete-btn');
            if (delBtn && existing) {
              delBtn.addEventListener('click', function () {
                BM.confirmDialog({
                  variant: 'danger',
                  title: 'Hapus Teman?',
                  message: 'Hapus ' + existing.name + ' dari daftar teman tersimpan? Riwayat tagihan lama tetap aman.',
                  confirmText: 'Ya, Hapus',
                  onConfirm: function () {
                    draft.participants = draft.participants.filter(function (p) { return p.id !== existing.id; });
                    if (draft.payerId === existing.id) draft.payerId = null;
                    BM.store.deleteFriend(existing.id);
                    BM.toast(existing.name + ' dihapus', 'info');
                  }
                });
              });
            }
          }
        });
      }
    }
  };
})((window.BillMate = window.BillMate || {}));
