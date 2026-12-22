/* ==========================================================================
   BILL MATE — M. Profile & Settings Screen
   ========================================================================== */
(function (BM) {
  'use strict';

  BM.screens = BM.screens || {};

  BM.screens.profile = {
    render: function () {
      var st = BM.store.get();
      var completedBills = st.bills.filter(function (b) { return BM.calculateBill(b).isCompleted; }).length;
      var activeBills = st.bills.length - completedBills;

      return (
        '<div class="screen">' +
          '<div class="scroll-body scroll-body--tight">' +
            '<header class="profile-hero">' +
              BM.ui.avatar(st.user.name, '#75D9D0', 'xl', false, '#003C40', 'border:3px solid rgba(255,255,255,0.28)') +
              '<h1 class="profile-name">' + BM.escapeHTML(st.user.name) + '</h1>' +
              '<p class="profile-handle">@' + BM.escapeHTML(st.user.username || 'pengguna') + ' &middot; ' + BM.escapeHTML(st.user.email) + '</p>' +
              '<button type="button" class="btn btn--mint btn--xs mt-2" id="prof-edit-btn">' +
                BM.icon('edit', 13, 2.2) + '<span>Edit Profil</span>' +
              '</button>' +
              '<div class="profile-stats">' +
                '<div class="profile-stat">' +
                  '<div class="profile-stat-val tabular">' + activeBills + '</div>' +
                  '<div class="profile-stat-label">Aktif</div>' +
                '</div>' +
                '<div class="profile-stat">' +
                  '<div class="profile-stat-val tabular">' + completedBills + '</div>' +
                  '<div class="profile-stat-label">Selesai</div>' +
                '</div>' +
                '<div class="profile-stat">' +
                  '<div class="profile-stat-val tabular">' + st.friends.length + '</div>' +
                  '<div class="profile-stat-label">Teman</div>' +
                '</div>' +
              '</div>' +
            '</header>' +

            '<div style="padding:16px" class="stack-lg">' +
              '<section class="menu-list">' +
                '<button type="button" class="menu-row" id="menu-payments">' +
                  '<div class="menu-row-left">' +
                    '<span class="menu-icon">' + BM.icon('creditCard', 18, 2) + '</span>' +
                    '<div>' +
                      '<div class="menu-title">Preferensi Pembayaran</div>' +
                      '<div class="menu-sub">' + st.paymentMethods.length + ' rekening / e-wallet tersimpan</div>' +
                    '</div>' +
                  '</div>' +
                  BM.icon('chevronRight', 18, 2) +
                '</button>' +

                '<button type="button" class="menu-row" id="menu-settings">' +
                  '<div class="menu-row-left">' +
                    '<span class="menu-icon">' + BM.icon('sliders', 18, 2) + '</span>' +
                    '<div>' +
                      '<div class="menu-title">Pengaturan Aplikasi</div>' +
                      '<div class="menu-sub">Pajak default ' + st.settings.defaultTaxPercent + '%, Service ' + st.settings.defaultServicePercent + '%</div>' +
                    '</div>' +
                  '</div>' +
                  BM.icon('chevronRight', 18, 2) +
                '</button>' +

                '<button type="button" class="menu-row" id="menu-friends">' +
                  '<div class="menu-row-left">' +
                    '<span class="menu-icon">' + BM.icon('users', 18, 2) + '</span>' +
                    '<div>' +
                      '<div class="menu-title">Daftar Teman Patungan</div>' +
                      '<div class="menu-sub">' + st.friends.length + ' kontak tersimpan</div>' +
                    '</div>' +
                  '</div>' +
                  BM.icon('chevronRight', 18, 2) +
                '</button>' +
              '</section>' +

              '<section class="menu-list">' +
                '<button type="button" class="menu-row" id="menu-faq">' +
                  '<div class="menu-row-left">' +
                    '<span class="menu-icon">' + BM.icon('helpCircle', 18, 2) + '</span>' +
                    '<div>' +
                      '<div class="menu-title">Bantuan &amp; FAQ</div>' +
                      '<div class="menu-sub">Panduan cara kerja patungan &amp; perhitungan</div>' +
                    '</div>' +
                  '</div>' +
                  BM.icon('chevronRight', 18, 2) +
                '</button>' +

                '<button type="button" class="menu-row" id="menu-about">' +
                  '<div class="menu-row-left">' +
                    '<span class="menu-icon">' + BM.icon('info', 18, 2) + '</span>' +
                    '<div>' +
                      '<div class="menu-title">Tentang BILL MATE</div>' +
                      '<div class="menu-sub">Versi 1.0 &middot; Kelompok 1 Perancangan Interaksi</div>' +
                    '</div>' +
                  '</div>' +
                  BM.icon('chevronRight', 18, 2) +
                '</button>' +
              '</section>' +

              '<button type="button" class="btn btn--danger btn--block" id="prof-logout-btn">' +
                BM.icon('logOut', 17, 2) +
                '<span>Keluar dari Akun</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      document.getElementById('prof-edit-btn').addEventListener('click', openEditProfileSheet);
      document.getElementById('menu-payments').addEventListener('click', openPaymentMethodsSheet);
      document.getElementById('menu-settings').addEventListener('click', openSettingsSheet);
      document.getElementById('menu-friends').addEventListener('click', openFriendsSheet);
      document.getElementById('menu-faq').addEventListener('click', openFaqSheet);
      document.getElementById('menu-about').addEventListener('click', openAboutSheet);

      document.getElementById('prof-logout-btn').addEventListener('click', function () {
        BM.confirmDialog({
          variant: 'danger',
          icon: 'logOut',
          title: 'Keluar dari Akun?',
          message: 'Data patungan Anda tetap tersimpan di perangkat ini dan dapat diakses kembali saat masuk.',
          confirmText: 'Ya, Keluar',
          onConfirm: function () {
            BM.store.get().isAuthenticated = false;
            BM.store.save();
            BM.toast('Anda telah keluar dari akun', 'info');
            BM.navigate('auth', { replace: true });
          }
        });
      });

      function openEditProfileSheet() {
        var u = BM.store.get().user;
        BM.openSheet({
          title: 'Edit Profil',
          body:
            '<div class="stack">' +
              '<div class="field">' +
                '<label class="field-label" for="ep-name">Nama Lengkap</label>' +
                '<input class="input" id="ep-name" type="text" value="' + BM.escapeHTML(u.name) + '" />' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label" for="ep-user">Username</label>' +
                '<input class="input" id="ep-user" type="text" value="' + BM.escapeHTML(u.username || '') + '" />' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label" for="ep-email">Email</label>' +
                '<input class="input" id="ep-email" type="email" value="' + BM.escapeHTML(u.email) + '" />' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label" for="ep-phone">Nomor WhatsApp</label>' +
                '<input class="input" id="ep-phone" type="tel" value="' + BM.escapeHTML(u.phone || '') + '" />' +
              '</div>' +
            '</div>',
          footer:
            '<button type="button" class="btn btn--outline flex-1" data-overlay-close="1">Batal</button>' +
            '<button type="button" class="btn btn--primary flex-1" id="ep-save">Simpan Profil</button>',
          onMount: function () {
            document.getElementById('ep-save').addEventListener('click', function () {
              var name = document.getElementById('ep-name').value.trim();
              var email = document.getElementById('ep-email').value.trim();
              if (name.length < 2) {
                BM.toast('Nama lengkap minimal 2 karakter.', 'error');
                return;
              }
              if (!email || !email.includes('@')) {
                BM.toast('Masukkan email yang valid.', 'error');
                return;
              }
              var st = BM.store.get();
              email = email.toLowerCase();
              var taken = st.registeredAccounts.some(function (a) {
                return a.id !== st.user.id && a.email.toLowerCase() === email;
              });
              if (taken) {
                BM.toast('Email sudah dipakai akun lain.', 'error');
                return;
              }
              st.user.name = name;
              st.user.username = document.getElementById('ep-user').value.trim().replace(/[^a-zA-Z0-9._]/g, '') || 'pengguna';
              st.user.email = email;
              st.user.phone = document.getElementById('ep-phone').value.trim();
              st.registeredAccounts.forEach(function (a) {
                if (a.id !== st.user.id) return;
                a.name = st.user.name;
                a.username = st.user.username;
                a.email = st.user.email;
                a.phone = st.user.phone;
              });
              BM.store.save();
              BM.closeOverlay();
              BM.toast('Profil berhasil diperbarui', 'success');
              BM.render();
            });
          }
        });
      }

      function openPaymentMethodsSheet() {
        var st = BM.store.get();
        var renderBody = function () {
          return (
            '<div class="stack">' +
              '<p class="text-xs text-muted">Rekening utama akan disertakan otomatis saat Anda mengirim pengingat pembayaran kepada teman.</p>' +
              '<div class="stack-sm">' +
                st.paymentMethods.map(function (pm) {
                  return (
                    '<div class="card card--compact row-between">' +
                      '<div style="min-width:0">' +
                        '<div class="row" style="gap:6px">' +
                          '<span class="font-semibold">' + BM.escapeHTML(pm.bank) + '</span>' +
                          (pm.isPrimary ? '<span class="badge badge--success" style="font-size:10px;padding:1px 6px">Utama</span>' : '') +
                        '</div>' +
                        '<div class="text-xs text-muted tabular mt-1">' + BM.escapeHTML(pm.accountNumber) + ' &middot; ' + BM.escapeHTML(pm.accountName) + '</div>' +
                      '</div>' +
                      '<div class="row" style="gap:4px">' +
                        (!pm.isPrimary
                          ? '<button type="button" class="btn btn--outline btn--xs" data-pm-primary="' + BM.escapeHTML(pm.id) + '">Utamakan</button>'
                          : '') +
                        (st.paymentMethods.length > 1
                          ? '<button type="button" class="icon-btn icon-btn--sm icon-btn--danger" data-pm-del="' + BM.escapeHTML(pm.id) + '" aria-label="Hapus rekening">' + BM.icon('trash', 13, 2) + '</button>'
                          : '') +
                      '</div>' +
                    '</div>'
                  );
                }).join('') +
              '</div>' +
              '<div class="divider"></div>' +
              '<div class="stack-sm">' +
                '<div class="field-label">Tambah Rekening / E-Wallet</div>' +
                '<div class="field-grid-2">' +
                  '<input class="input input--sm" id="pm-bank" placeholder="Bank / E-Wallet" />' +
                  '<input class="input input--sm tabular" id="pm-num" placeholder="Nomor rekening/HP" />' +
                '</div>' +
                '<button type="button" class="btn btn--secondary btn--sm" id="pm-add-btn">' + BM.icon('plus', 15, 2.2) + '<span>Tambah Metode</span></button>' +
              '</div>' +
            '</div>'
          );
        };

        var bind = function () {
          document.querySelectorAll('[data-pm-primary]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var id = btn.getAttribute('data-pm-primary');
              st.paymentMethods.forEach(function (m) { m.isPrimary = m.id === id; });
              BM.store.save();
              document.getElementById('sheet-body').innerHTML = renderBody();
              bind();
              BM.toast('Rekening utama diperbarui', 'success');
            });
          });
          document.querySelectorAll('[data-pm-del]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var id = btn.getAttribute('data-pm-del');
              st.paymentMethods = st.paymentMethods.filter(function (m) { return m.id !== id; });
              if (!st.paymentMethods.some(function (m) { return m.isPrimary; }) && st.paymentMethods[0]) {
                st.paymentMethods[0].isPrimary = true;
              }
              BM.store.save();
              document.getElementById('sheet-body').innerHTML = renderBody();
              bind();
              BM.toast('Metode pembayaran dihapus', 'info');
            });
          });
          document.getElementById('pm-add-btn').addEventListener('click', function () {
            var bank = document.getElementById('pm-bank').value.trim();
            var num = document.getElementById('pm-num').value.trim();
            if (!bank || !num) {
              BM.toast('Lengkapi nama bank/e-wallet dan nomor tujuan.', 'error');
              return;
            }
            st.paymentMethods.push({
              id: BM.uid('pm'),
              bank: bank,
              accountName: st.user.name,
              accountNumber: num,
              type: 'bank',
              isPrimary: false
            });
            BM.store.save();
            document.getElementById('sheet-body').innerHTML = renderBody();
            bind();
            BM.toast(bank + ' berhasil ditambahkan', 'success');
            BM.render();
          });
        };

        BM.openSheet({
          title: 'Preferensi Pembayaran',
          body: renderBody(),
          footer: '<button type="button" class="btn btn--primary btn--block" data-overlay-close="1">Selesai</button>',
          onMount: bind
        });
      }

      function openSettingsSheet() {
        var st = BM.store.get();
        var s = st.settings;
        BM.openSheet({
          title: 'Pengaturan Aplikasi',
          body:
            '<div class="stack">' +
              '<div class="field-grid-2">' +
                '<div class="field">' +
                  '<label class="field-label" for="set-tax">Pajak Default (%)</label>' +
                  '<input class="input input--sm tabular" id="set-tax" type="number" min="0" max="50" step="0.5" value="' + s.defaultTaxPercent + '" />' +
                '</div>' +
                '<div class="field">' +
                  '<label class="field-label" for="set-svc">Service Default (%)</label>' +
                  '<input class="input input--sm tabular" id="set-svc" type="number" min="0" max="30" step="0.5" value="' + s.defaultServicePercent + '" />' +
                '</div>' +
              '</div>' +

              '<div class="menu-list">' +
                '<div class="menu-row">' +
                  '<div><div class="menu-title">Sertakan Rekening di Pengingat</div><div class="menu-sub">Otomatis cantumkan nomor rekening utama</div></div>' +
                  '<button type="button" class="switch' + (s.includePaymentInfoInReminder ? ' is-on' : '') + '" id="sw-pm-info" role="switch" aria-checked="' + s.includePaymentInfoInReminder + '"></button>' +
                '</div>' +
                '<div class="menu-row">' +
                  '<div><div class="menu-title">Pengingat Pembayaran Otomatis</div><div class="menu-sub">Tandai tagihan belum lunas di beranda</div></div>' +
                  '<button type="button" class="switch' + (s.autoReminderEnabled ? ' is-on' : '') + '" id="sw-auto-rem" role="switch" aria-checked="' + s.autoReminderEnabled + '"></button>' +
                '</div>' +
              '</div>' +

              '<div class="divider"></div>' +
              '<button type="button" class="btn btn--danger btn--sm" id="set-clear-data">' +
                BM.icon('refresh', 15, 2) + '<span>Hapus Semua Data Akun Ini</span>' +
              '</button>' +
            '</div>',
          footer:
            '<button type="button" class="btn btn--outline flex-1" data-overlay-close="1">Batal</button>' +
            '<button type="button" class="btn btn--primary flex-1" id="set-save">Simpan Pengaturan</button>',
          onMount: function () {
            var swPm = document.getElementById('sw-pm-info');
            var swRem = document.getElementById('sw-auto-rem');
            var pmVal = s.includePaymentInfoInReminder;
            var remVal = s.autoReminderEnabled;

            swPm.addEventListener('click', function () {
              pmVal = !pmVal;
              swPm.classList.toggle('is-on', pmVal);
              swPm.setAttribute('aria-checked', String(pmVal));
            });
            swRem.addEventListener('click', function () {
              remVal = !remVal;
              swRem.classList.toggle('is-on', remVal);
              swRem.setAttribute('aria-checked', String(remVal));
            });

            document.getElementById('set-save').addEventListener('click', function () {
              s.defaultTaxPercent = Math.max(0, Math.min(50, parseFloat(document.getElementById('set-tax').value) || 0));
              s.defaultServicePercent = Math.max(0, Math.min(30, parseFloat(document.getElementById('set-svc').value) || 0));
              s.includePaymentInfoInReminder = pmVal;
              s.autoReminderEnabled = remVal;
              BM.store.save();
              BM.closeOverlay();
              BM.toast('Pengaturan berhasil disimpan', 'success');
              BM.render();
            });

            document.getElementById('set-clear-data').addEventListener('click', function () {
              BM.confirmDialog({
                variant: 'danger',
                title: 'Hapus Semua Data?',
                message: 'Semua patungan, teman, notifikasi, dan metode pembayaran di akun ini akan dihapus.',
                confirmText: 'Ya, Hapus',
                onConfirm: function () {
                  BM.store.clearAccountData();
                  BM.toast('Data akun telah dihapus', 'success');
                  BM.render();
                }
              });
            });
          }
        });
      }

      function openFriendsSheet() {
        var st = BM.store.get();
        BM.openSheet({
          title: 'Daftar Teman Patungan',
          body:
            '<div class="stack-sm">' +
              st.friends.map(function (f) {
                return (
                  '<div class="friend-row" style="cursor:default">' +
                    '<div class="friend-info">' +
                      BM.ui.avatar(f.name, f.color, 'sm', false) +
                      '<div style="min-width:0">' +
                        '<div class="friend-name">' + BM.escapeHTML(f.fullName || f.name) + '</div>' +
                        '<div class="friend-meta">' + BM.escapeHTML(f.phone || f.email || '-') + '</div>' +
                      '</div>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>',
          footer: '<button type="button" class="btn btn--primary btn--block" data-overlay-close="1">Tutup</button>'
        });
      }

      function openFaqSheet() {
        var openIdx = 0;
        var renderFaq = function () {
          return (
            '<div class="stack-sm">' +
              BM.FAQ_LIST.map(function (item, idx) {
                var isOpen = openIdx === idx;
                return (
                  '<div class="faq-item">' +
                    '<button type="button" class="faq-q" data-faq-idx="' + idx + '" aria-expanded="' + isOpen + '">' +
                      '<span>' + BM.escapeHTML(item.q) + '</span>' +
                      BM.icon(isOpen ? 'chevronUp' : 'chevronDown', 16, 2) +
                    '</button>' +
                    (isOpen ? '<div class="faq-a">' + BM.escapeHTML(item.a) + '</div>' : '') +
                  '</div>'
                );
              }).join('') +
            '</div>'
          );
        };
        var bind = function () {
          document.querySelectorAll('[data-faq-idx]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var i = parseInt(btn.getAttribute('data-faq-idx'), 10);
              openIdx = openIdx === i ? -1 : i;
              document.getElementById('sheet-body').innerHTML = renderFaq();
              bind();
            });
          });
        };
        BM.openSheet({
          title: 'Bantuan & FAQ',
          body: renderFaq(),
          footer: '<button type="button" class="btn btn--primary btn--block" data-overlay-close="1">Mengerti</button>',
          onMount: bind
        });
      }

      function openAboutSheet() {
        BM.openSheet({
          title: 'Tentang BILL MATE',
          body:
            '<div class="stack">' +
              '<div class="row" style="gap:12px">' +
                '<div style="width:48px;height:48px;border-radius:14px;background:var(--deep-teal);display:grid;place-items:center">' +
                  BM.ui.brandLogo(28, 'light') +
                '</div>' +
                '<div>' +
                  '<div class="font-heading font-bold" style="font-size:17px;color:var(--deep-teal)">BILL MATE v1.0</div>' +
                  '<div class="text-xs text-muted">Patungan Jadi Lebih Praktis</div>' +
                '</div>' +
              '</div>' +
              '<p class="text-sm" style="color:var(--text-body);line-height:1.6">Aplikasi pembagian tagihan (split bill) mobile-first yang dirancang berdasarkan pendekatan Design Thinking untuk menyelesaikan kendala perhitungan patungan manual, pesanan berbeda, serta pelacakan pembayaran.</p>' +
              '<div class="card card--mint card--compact">' +
                '<div class="text-xs font-semibold" style="color:var(--deep-teal);margin-bottom:6px">Kelompok 1 &middot; Perancangan Interaksi</div>' +
                '<ul style="list-style:none;display:grid;gap:4px;font-size:12.5px;color:var(--text-dark)">' +
                  '<li>01 &middot; Nadiva Junika Syafa Nasution</li>' +
                  '<li>02 &middot; Fatimah Kayyis Nuzula</li>' +
                  '<li>03 &middot; Rizky Adhittya</li>' +
                  '<li>04 &middot; M. Gherell Santoso</li>' +
                  '<li>05 &middot; Abiyyu Sadid Anshori</li>' +
                '</ul>' +
              '</div>' +
              '<p class="text-xs text-muted">Seluruh transaksi pembayaran pada aplikasi ini bersifat simulasi lokal menggunakan LocalStorage tanpa terhubung ke payment gateway nyata.</p>' +
            '</div>',
          footer: '<button type="button" class="btn btn--primary btn--block" data-overlay-close="1">Tutup</button>'
        });
      }
    }
  };
})((window.BillMate = window.BillMate || {}));
