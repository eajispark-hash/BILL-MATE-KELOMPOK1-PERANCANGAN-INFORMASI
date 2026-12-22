/* ==========================================================================
   BILL MATE — A. Splash Screen, B. Onboarding, C. Authentication
   ========================================================================== */
(function (BM) {
  'use strict';

  var onboardingIndex = 0;
  var authMode = 'login'; // 'login' | 'register'
  var showPassword = false;
  var showConfirmPassword = false;
  var splashTimer = null;
  var prefillEmail = '';

  var SLIDES = [
    {
      step: 'Langkah 1 dari 3',
      title: 'Bagi Tagihan Lebih Mudah!',
      desc: 'Atur patungan, hitung otomatis sesuai pesanan, dan lacak pembayaran teman dalam satu aplikasi yang rapi.',
      illustration:
        '<svg width="168" height="148" viewBox="0 0 168 148" fill="none" aria-hidden="true">' +
          '<rect x="18" y="26" width="132" height="96" rx="16" fill="#FFFFFF" stroke="#C2D7D5" stroke-width="2"/>' +
          '<rect x="34" y="44" width="60" height="10" rx="5" fill="#003C40"/>' +
          '<rect x="34" y="62" width="100" height="6" rx="3" fill="#DCE9E8"/>' +
          '<rect x="34" y="76" width="84" height="6" rx="3" fill="#DCE9E8"/>' +
          '<rect x="34" y="96" width="44" height="12" rx="6" fill="#E5F6F4"/>' +
          '<rect x="86" y="96" width="48" height="12" rx="6" fill="#006B70"/>' +
          '<circle cx="122" cy="48" r="14" fill="#75D9D0"/>' +
          '<path d="M116 48l4 4 8-8" stroke="#003C40" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>'
    },
    {
      step: 'Langkah 2 dari 3',
      title: 'Sesuaikan dengan Pesananmu.',
      desc: 'Masukkan menu masing-masing, atur jumlah dan pajak proporsional agar pembagian tagihan selalu akurat.',
      illustration:
        '<svg width="168" height="148" viewBox="0 0 168 148" fill="none" aria-hidden="true">' +
          '<rect x="24" y="20" width="76" height="108" rx="12" fill="#FFFFFF" stroke="#C2D7D5" stroke-width="2"/>' +
          '<rect x="36" y="36" width="40" height="7" rx="3.5" fill="#003C40"/>' +
          '<rect x="36" y="54" width="52" height="5" rx="2.5" fill="#DCE9E8"/>' +
          '<rect x="36" y="68" width="46" height="5" rx="2.5" fill="#DCE9E8"/>' +
          '<rect x="36" y="82" width="52" height="5" rx="2.5" fill="#DCE9E8"/>' +
          '<line x1="36" y1="98" x2="88" y2="98" stroke="#DCE9E8" stroke-width="1.5"/>' +
          '<rect x="36" y="106" width="24" height="8" rx="4" fill="#75D9D0"/>' +
          '<rect x="66" y="106" width="22" height="8" rx="4" fill="#006B70"/>' +
          '<rect x="86" y="58" width="58" height="70" rx="12" fill="#003C40"/>' +
          '<rect x="96" y="70" width="38" height="16" rx="5" fill="#E5F6F4"/>' +
          '<rect x="96" y="94" width="10" height="8" rx="2" fill="#75D9D0"/>' +
          '<rect x="110" y="94" width="10" height="8" rx="2" fill="rgba(255,255,255,0.4)"/>' +
          '<rect x="124" y="94" width="10" height="8" rx="2" fill="rgba(255,255,255,0.4)"/>' +
          '<rect x="96" y="106" width="10" height="8" rx="2" fill="rgba(255,255,255,0.4)"/>' +
          '<rect x="110" y="106" width="24" height="8" rx="2" fill="#35B98A"/>' +
        '</svg>'
    },
    {
      step: 'Langkah 3 dari 3',
      title: 'Ajak Teman, Lacak Pembayaran.',
      desc: 'Pantau siapa saja yang sudah lunas dan kirim pengingat ramah kepada teman yang belum membayar.',
      illustration:
        '<svg width="168" height="148" viewBox="0 0 168 148" fill="none" aria-hidden="true">' +
          '<rect x="44" y="16" width="80" height="116" rx="16" fill="#FFFFFF" stroke="#003C40" stroke-width="2.5"/>' +
          '<circle cx="84" cy="60" r="24" fill="#E5F6F4"/>' +
          '<circle cx="84" cy="60" r="24" stroke="#006B70" stroke-width="5" stroke-dasharray="112 40" stroke-linecap="round"/>' +
          '<path d="M75 60l6 6 12-13" stroke="#003C40" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="58" y="96" width="52" height="7" rx="3.5" fill="#003C40"/>' +
          '<rect x="66" y="108" width="36" height="6" rx="3" fill="#75D9D0"/>' +
          '<rect x="20" y="42" width="34" height="22" rx="11" fill="#35B98A"/>' +
          '<path d="M31 53l4 4 8-8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="114" y="84" width="34" height="22" rx="11" fill="#F2B65D"/>' +
          '<circle cx="131" cy="95" r="4" fill="#FFFFFF"/>' +
        '</svg>'
    }
  ];

  /* ------------------------------------------------------------------------
     A. Splash Screen
     ------------------------------------------------------------------------ */
  BM.screens = BM.screens || {};

  BM.screens.splash = {
    render: function () {
      return (
        '<div class="screen screen--dark">' +
          '<div class="splash">' +
            '<div style="height:20px"></div>' +
            '<div class="splash-center">' +
              '<div class="splash-logo-wrap">' + BM.ui.brandLogo(56, 'light') + '</div>' +
              '<div>' +
                '<h1 class="splash-title">BILL MATE</h1>' +
                '<p class="splash-tagline mt-2">Patungan Jadi Lebih Praktis</p>' +
              '</div>' +
            '</div>' +
            '<div class="splash-footer">' +
              '<div class="splash-progress" aria-hidden="true"><div class="splash-progress-bar"></div></div>' +
              '<button type="button" class="btn btn--mint splash-cta" id="splash-continue">' +
                '<span>Lanjutkan</span>' + BM.icon('arrowRight', 18, 2.2) +
              '</button>' +
              '<p class="splash-meta">Versi Prototype &middot; Kelompok 1 Perancangan Interaksi</p>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      if (splashTimer) clearTimeout(splashTimer);
      var proceed = function () {
        if (splashTimer) { clearTimeout(splashTimer); splashTimer = null; }
        var st = BM.store.get();
        if (st.isAuthenticated) {
          BM.navigate('home', { replace: true });
        } else if (st.hasSeenOnboarding) {
          BM.navigate('auth', { replace: true });
        } else {
          BM.navigate('onboarding', { replace: true });
        }
      };
      var btn = document.getElementById('splash-continue');
      if (btn) btn.addEventListener('click', proceed);
      splashTimer = setTimeout(proceed, 1800);
    },
    unmount: function () {
      if (splashTimer) { clearTimeout(splashTimer); splashTimer = null; }
    }
  };

  /* ------------------------------------------------------------------------
     B. Onboarding (3 Slides)
     ------------------------------------------------------------------------ */
  BM.screens.onboarding = {
    render: function () {
      var slide = SLIDES[onboardingIndex] || SLIDES[0];
      var isLast = onboardingIndex === SLIDES.length - 1;
      return (
        '<div class="screen screen--white">' +
          '<div class="onboarding">' +
            '<div class="onboarding-top">' +
              '<div class="onboarding-brand">' +
                BM.ui.brandLogo(24, 'dark') +
                '<span>BILL MATE</span>' +
              '</div>' +
              (!isLast
                ? '<button type="button" class="btn--ghost" id="ob-skip">Lewati</button>'
                : '<span style="width:44px"></span>') +
            '</div>' +
            '<div class="onboarding-body">' +
              '<div class="onboarding-illustration">' + slide.illustration + '</div>' +
              '<span class="onboarding-step-label">' + slide.step + '</span>' +
              '<h1 class="onboarding-title">' + BM.escapeHTML(slide.title) + '</h1>' +
              '<p class="onboarding-desc">' + BM.escapeHTML(slide.desc) + '</p>' +
            '</div>' +
            '<div>' +
              '<div class="onboarding-dots" role="tablist" aria-label="Slide onboarding">' +
                SLIDES.map(function (_, i) {
                  return '<button type="button" class="onboarding-dot' + (i === onboardingIndex ? ' is-active' : '') + '" data-ob-dot="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>';
                }).join('') +
              '</div>' +
              '<div class="row" style="gap:10px">' +
                (onboardingIndex > 0
                  ? '<button type="button" class="btn btn--outline" id="ob-prev" style="width:52px;padding:0" aria-label="Sebelumnya">' + BM.icon('arrowLeft', 18, 2.2) + '</button>'
                  : '') +
                '<button type="button" class="btn btn--deep flex-1" id="ob-next">' +
                  '<span>' + (isLast ? 'Mulai Sekarang' : 'Selanjutnya') + '</span>' +
                  BM.icon('arrowRight', 18, 2.2) +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      var finish = function () {
        BM.store.get().hasSeenOnboarding = true;
        BM.store.save();
        BM.navigate('auth', { replace: true });
      };
      var skip = document.getElementById('ob-skip');
      if (skip) skip.addEventListener('click', finish);
      var prev = document.getElementById('ob-prev');
      if (prev) prev.addEventListener('click', function () {
        onboardingIndex = Math.max(0, onboardingIndex - 1);
        BM.render();
      });
      var next = document.getElementById('ob-next');
      if (next) next.addEventListener('click', function () {
        if (onboardingIndex < SLIDES.length - 1) {
          onboardingIndex += 1;
          BM.render();
        } else {
          finish();
        }
      });
      document.querySelectorAll('[data-ob-dot]').forEach(function (dot) {
        dot.addEventListener('click', function () {
          onboardingIndex = parseInt(dot.getAttribute('data-ob-dot'), 10);
          BM.render();
        });
      });
    }
  };

  /* ------------------------------------------------------------------------
     C. Authentication (Login / Register)
     ------------------------------------------------------------------------ */
  /* Simulasi lokal: tidak ada email verifikasi */
  function openForgotSheet() {
    var field = function (id, label, type, value) {
      return '<div class="field"><label class="field-label" for="' + id + '">' + label + '</label>' +
        '<input class="input" id="' + id + '" type="' + type + '" value="' + BM.escapeHTML(value || '') + '" /></div>';
    };
    var typed = document.getElementById('auth-email').value.trim();
    BM.openSheet({
      title: 'Atur Ulang Kata Sandi',
      body: '<div class="stack">' +
        field('fp-email', 'Email terdaftar', 'email', typed) +
        field('fp-password', 'Kata sandi baru', 'password') +
        field('fp-confirm', 'Ulangi kata sandi baru', 'password') +
        '</div>',
      footer: '<button type="button" class="btn btn--primary flex-1" id="fp-save">Simpan Kata Sandi</button>',
      onMount: function () {
        document.getElementById('fp-save').addEventListener('click', function () {
          var email = document.getElementById('fp-email').value.trim().toLowerCase();
          var password = document.getElementById('fp-password').value;
          var account = BM.store.get().registeredAccounts.find(function (a) { return a.email.toLowerCase() === email; });
          if (!account) return BM.toast('Email belum terdaftar.', 'error');
          if (password.length < 6) return BM.toast('Kata sandi minimal 6 karakter.', 'error');
          if (password !== document.getElementById('fp-confirm').value) return BM.toast('Konfirmasi kata sandi tidak cocok.', 'error');
          account.password = password;
          prefillEmail = email;
          BM.closeOverlay();
          BM.store.save();
          BM.toast('Kata sandi diperbarui. Silakan masuk.', 'success');
        });
      }
    });
  }

  BM.screens.auth = {
    render: function () {
      var isLogin = authMode === 'login';
      return (
        '<div class="screen">' +
          '<div class="auth-hero">' +
            '<div class="auth-brand-row">' +
              BM.ui.brandLogo(30, 'light') +
              '<span style="font-family:var(--font-heading);font-weight:700;font-size:16px;letter-spacing:0.04em">BILL MATE</span>' +
            '</div>' +
            '<div>' +
              '<h1 class="auth-title">' + (isLogin ? 'Selamat Datang Kembali' : 'Buat Akun Baru') + '</h1>' +
              '<p class="auth-subtitle">' + (isLogin ? 'Masuk untuk mengelola tagihan patungan bersama teman.' : 'Mulai catat pesanan dan lacak pembayaran dengan rapi.') + '</p>' +
            '</div>' +
            '<div class="segmented segmented--dark">' +
              '<button type="button" class="seg-btn' + (isLogin ? ' is-active' : '') + '" data-auth-mode="login">Masuk</button>' +
              '<button type="button" class="seg-btn' + (!isLogin ? ' is-active' : '') + '" data-auth-mode="register">Daftar</button>' +
            '</div>' +
          '</div>' +
          '<div class="auth-body">' +
            '<form id="auth-form" class="card stack" novalidate>' +
              (!isLogin
                ? '<div class="field">' +
                    '<label class="field-label" for="auth-name">Nama Lengkap</label>' +
                    '<div class="input-wrap">' +
                      '<span class="input-icon">' + BM.icon('user', 17, 2) + '</span>' +
                      '<input class="input input--icon-left" id="auth-name" type="text" placeholder="Nama lengkap kamu" autocomplete="name" />' +
                    '</div>' +
                    '<span class="field-error" id="err-name" hidden></span>' +
                  '</div>' +
                  '<div class="field">' +
                    '<label class="field-label" for="auth-phone">Nomor WhatsApp</label>' +
                    '<div class="input-wrap">' +
                      '<span class="input-icon">' + BM.icon('phone', 17, 2) + '</span>' +
                      '<input class="input input--icon-left" id="auth-phone" type="tel" placeholder="0812-xxxx-xxxx" autocomplete="tel" />' +
                    '</div>' +
                    '<span class="field-error" id="err-phone" hidden></span>' +
                  '</div>'
                : '') +
              '<div class="field">' +
                '<label class="field-label" for="auth-email">Email</label>' +
                '<div class="input-wrap">' +
                  '<span class="input-icon">' + BM.icon('mail', 17, 2) + '</span>' +
                  '<input class="input input--icon-left" id="auth-email" type="email" placeholder="nama@email.com" value="' + (isLogin ? BM.escapeHTML(prefillEmail) : '') + '" autocomplete="' + (isLogin ? 'off' : 'email') + '" />' +
                '</div>' +
                '<span class="field-error" id="err-email" hidden></span>' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label" for="auth-password">Kata Sandi</label>' +
                '<div class="input-wrap">' +
                  '<span class="input-icon">' + BM.icon('lock', 17, 2) + '</span>' +
                  '<input class="input input--icon-left input--icon-right" id="auth-password" type="' + (showPassword ? 'text' : 'password') + '" placeholder="Minimal 6 karakter" autocomplete="' + (isLogin ? 'current-password' : 'new-password') + '" />' +
                  '<button type="button" class="input-action" id="toggle-pw" aria-label="' + (showPassword ? 'Sembunyikan sandi' : 'Lihat sandi') + '">' +
                    BM.icon(showPassword ? 'eyeOff' : 'eye', 17, 2) +
                  '</button>' +
                '</div>' +
                '<span class="field-error" id="err-password" hidden></span>' +
              '</div>' +
              (!isLogin
                ? '<div class="field">' +
                    '<label class="field-label" for="auth-confirm">Konfirmasi Kata Sandi</label>' +
                    '<div class="input-wrap">' +
                      '<span class="input-icon">' + BM.icon('lock', 17, 2) + '</span>' +
                      '<input class="input input--icon-left input--icon-right" id="auth-confirm" type="' + (showConfirmPassword ? 'text' : 'password') + '" placeholder="Ulangi kata sandi" autocomplete="new-password" />' +
                      '<button type="button" class="input-action" id="toggle-cpw" aria-label="Lihat konfirmasi sandi">' +
                        BM.icon(showConfirmPassword ? 'eyeOff' : 'eye', 17, 2) +
                      '</button>' +
                    '</div>' +
                    '<span class="field-error" id="err-confirm" hidden></span>' +
                  '</div>'
                : '') +
              (isLogin
                ? '<button type="button" class="btn--ghost" id="forgot-pw" style="align-self:flex-end">Lupa Kata Sandi?</button>'
                : '') +
              '<button type="submit" class="btn btn--primary btn--block mt-2" id="auth-submit">' +
                '<span>' + (isLogin ? 'Masuk ke BILL MATE' : 'Daftar') + '</span>' +
                BM.icon('arrowRight', 18, 2.2) +
              '</button>' +
            '</form>' +
            '<p class="text-center text-xs text-muted">' +
              'Simulasi autentikasi lokal. Tidak mengirim data ke server mana pun.' +
            '</p>' +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      document.querySelectorAll('[data-auth-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          authMode = btn.getAttribute('data-auth-mode');
          showPassword = false;
          showConfirmPassword = false;
          BM.render();
        });
      });

      var forgot = document.getElementById('forgot-pw');
      if (forgot) forgot.addEventListener('click', openForgotSheet);

      var togglePw = document.getElementById('toggle-pw');
      if (togglePw) {
        togglePw.addEventListener('click', function () {
          showPassword = !showPassword;
          var input = document.getElementById('auth-password');
          input.type = showPassword ? 'text' : 'password';
          togglePw.innerHTML = BM.icon(showPassword ? 'eyeOff' : 'eye', 17, 2);
        });
      }

      var toggleCpw = document.getElementById('toggle-cpw');
      if (toggleCpw) {
        toggleCpw.addEventListener('click', function () {
          showConfirmPassword = !showConfirmPassword;
          var input = document.getElementById('auth-confirm');
          input.type = showConfirmPassword ? 'text' : 'password';
          toggleCpw.innerHTML = BM.icon(showConfirmPassword ? 'eyeOff' : 'eye', 17, 2);
        });
      }

      var showErr = function (id, inputId, msg) {
        var errEl = document.getElementById(id);
        var inp = document.getElementById(inputId);
        if (errEl) {
          errEl.textContent = msg;
          errEl.hidden = !msg;
        }
        if (inp) {
          if (msg) inp.classList.add('has-error');
          else inp.classList.remove('has-error');
        }
      };

      var form = document.getElementById('auth-form');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var valid = true;
        var email = (document.getElementById('auth-email').value || '').trim().toLowerCase();
        var password = document.getElementById('auth-password').value || '';

        showErr('err-email', 'auth-email', '');
        showErr('err-password', 'auth-password', '');

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showErr('err-email', 'auth-email', 'Masukkan alamat email yang valid.');
          valid = false;
        }
        if (password.length < 6) {
          showErr('err-password', 'auth-password', 'Kata sandi minimal 6 karakter.');
          valid = false;
        }

        if (authMode === 'register') {
          var name = (document.getElementById('auth-name').value || '').trim();
          var phone = (document.getElementById('auth-phone').value || '').trim();
          var confirm = document.getElementById('auth-confirm').value || '';
          showErr('err-name', 'auth-name', '');
          showErr('err-phone', 'auth-phone', '');
          showErr('err-confirm', 'auth-confirm', '');

          if (name.length < 2) {
            showErr('err-name', 'auth-name', 'Nama lengkap wajib diisi.');
            valid = false;
          }
          if (phone.length < 9) {
            showErr('err-phone', 'auth-phone', 'Masukkan nomor WhatsApp yang valid.');
            valid = false;
          }
          if (confirm !== password) {
            showErr('err-confirm', 'auth-confirm', 'Konfirmasi kata sandi tidak cocok.');
            valid = false;
          }
          if (!valid) return;

          var st = BM.store.get();
          var exists = st.registeredAccounts.some(function (a) { return a.email.toLowerCase() === email; });
          if (exists) {
            showErr('err-email', 'auth-email', 'Email sudah terdaftar. Silakan masuk.');
            return;
          }

          var username = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'pengguna';
          var newUser = {
            id: BM.uid('u'),
            name: name,
            username: username,
            email: email,
            phone: phone,
            color: '#003C40'
          };
          st.registeredAccounts.push(Object.assign({}, newUser, { password: password }));
          var data = BM.createAccountData();
          data.notifications.push({
            id: BM.uid('n'),
            type: 'group',
            title: 'Selamat Datang di BILL MATE',
            message: 'Akun Anda berhasil dibuat. Yuk mulai buat patungan pertama bersama teman.',
            billId: null,
            read: false,
            createdAt: new Date().toISOString()
          });
          st.accountData[newUser.id] = data;
          st.hasSeenOnboarding = true;
          authMode = 'login';
          prefillEmail = email;
          showPassword = false;
          showConfirmPassword = false;
          BM.store.save();
          BM.render();
          BM.toast('Akun berhasil dibuat. Silakan masuk.', 'success');
          return;
        }

        if (!valid) return;
        var storeState = BM.store.get();
        var account = storeState.registeredAccounts.find(function (a) {
          return a.email.toLowerCase() === email && a.password === password;
        });

        if (!account) {
          // Friendly prototype fallback: check if email matches registered account with wrong password
          var emailMatch = storeState.registeredAccounts.some(function (a) { return a.email.toLowerCase() === email; });
          if (emailMatch) {
            showErr('err-password', 'auth-password', 'Kata sandi tidak sesuai.');
            return;
          }
          showErr('err-email', 'auth-email', 'Akun belum terdaftar. Silakan buka tab Daftar.');
          return;
        }

        BM.store.switchAccount({
          id: account.id,
          name: account.name,
          username: account.username,
          email: account.email,
          phone: account.phone,
          color: account.color || '#003C40'
        });
        storeState.isAuthenticated = true;
        prefillEmail = '';
        storeState.hasSeenOnboarding = true;
        BM.store.save();
        BM.toast('Berhasil masuk sebagai ' + account.name.split(' ')[0], 'success');
        BM.navigate('home', { replace: true });
      });
    }
  };
})((window.BillMate = window.BillMate || {}));
