/* ==========================================================================
   BILL MATE — Reactive LocalStorage State Store & UI Feedback Helpers
   Every mutation saves to LocalStorage and notifies subscribers immediately
   so all screens stay in sync with ZERO page reloads.
   ========================================================================== */
(function (BM) {
  'use strict';

  var STORAGE_KEY = 'billmate_state_v3';
  var LEGACY_KEYS = ['billmate_state_v2', 'billmate_state_v1'];
  var DATA_KEYS = ['friends', 'bills', 'notifications', 'paymentMethods', 'settings'];

  function normalizeBill(bill) {
    if (!bill) return bill;
    if (typeof bill.initialPaymentPaid !== 'boolean') {
      var payer = (bill.participants || []).find(function (p) { return p.id === bill.payerId; });
      bill.initialPaymentPaid = Boolean(payer && payer.paid);
      bill.initialPaymentPaidAt = (payer && payer.paidAt) || null;
      bill.initialPaymentMethod = (payer && payer.paymentMethod) || (bill.initialPaymentPaid ? 'Transfer Bank' : null);
    }
    if (!Array.isArray(bill.participants)) bill.participants = [];
    bill.participants.forEach(function (p) {
      if (typeof p.isGuest !== 'boolean') p.isGuest = false;
      if (typeof p.paid !== 'boolean') p.paid = false;
    });
    return bill;
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.bills) && parsed.user) {
          parsed.bills.forEach(normalizeBill);
          return parsed;
        }
      }
      // Versi lama mencampur data semua akun dengan data contoh:
      // hanya akun yang didaftarkan sendiri yang dipindahkan.
      for (var i = 0; i < LEGACY_KEYS.length; i++) {
        var legacy = window.localStorage.getItem(LEGACY_KEYS[i]);
        if (!legacy) continue;
        var old = JSON.parse(legacy);
        var fresh = BM.createInitialState();
        fresh.hasSeenOnboarding = Boolean(old.hasSeenOnboarding);
        fresh.registeredAccounts = (old.registeredAccounts || []).filter(function (a) { return a.id !== 'u_adel'; });
        return fresh;
      }
    } catch (e) {
      // Mulai dari keadaan kosong
    }
    return BM.createInitialState();
  }

  var state = loadState();
  var listeners = [];

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Quota or privacy mode
    }
  }

  function emit(reason) {
    persist();
    listeners.slice().forEach(function (fn) {
      try { fn(state, reason || 'update'); } catch (err) { /* ignore listener errors */ }
    });
  }

  BM.store = {
    get: function () {
      return state;
    },
    subscribe: function (fn) {
      listeners.push(fn);
      return function () {
        listeners = listeners.filter(function (item) { return item !== fn; });
      };
    },
    save: function (reason) {
      emit(reason || 'save');
    },
    /** Simpan data akun sebelumnya, lalu muat data milik akun yang masuk */
    switchAccount: function (user) {
      if (state.user.id) {
        var current = {};
        DATA_KEYS.forEach(function (k) { current[k] = state[k]; });
        state.accountData[state.user.id] = current;
      }
      var next = state.accountData[user.id] || BM.createAccountData();
      DATA_KEYS.forEach(function (k) { state[k] = next[k]; });
      state.user = user;
      BM.draft = null;
    },
    clearAccountData: function () {
      Object.assign(state, BM.createAccountData());
      BM.draft = null;
      emit('reset');
    },
    getBill: function (billId) {
      return state.bills.find(function (b) { return b.id === billId; }) || null;
    },
    upsertBill: function (bill) {
      normalizeBill(bill);
      var idx = state.bills.findIndex(function (b) { return b.id === bill.id; });
      if (idx >= 0) {
        state.bills[idx] = bill;
      } else {
        state.bills.unshift(bill);
      }
      emit('bill_upsert');
    },
    deleteBill: function (billId) {
      state.bills = state.bills.filter(function (b) { return b.id !== billId; });
      state.notifications = state.notifications.filter(function (n) { return n.billId !== billId; });
      emit('bill_delete');
    },
    addNotification: function (payload) {
      state.notifications.unshift({
        id: BM.uid('n'),
        type: payload.type || 'group',
        title: payload.title || 'Pembaruan',
        message: payload.message || '',
        billId: payload.billId || null,
        read: false,
        createdAt: new Date().toISOString()
      });
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50);
      }
      emit('notification_add');
    },
    markNotificationRead: function (notifId) {
      var n = state.notifications.find(function (x) { return x.id === notifId; });
      if (n && !n.read) {
        n.read = true;
        emit('notification_read');
      }
    },
    markAllNotificationsRead: function () {
      state.notifications.forEach(function (n) { n.read = true; });
      emit('notification_read_all');
    },
    deleteNotification: function (notifId) {
      state.notifications = state.notifications.filter(function (n) { return n.id !== notifId; });
      emit('notification_delete');
    },
    unreadCount: function () {
      return state.notifications.filter(function (n) { return !n.read; }).length;
    },
    addFriend: function (friend) {
      var newFriend = {
        id: BM.uid('f'),
        name: friend.name.trim(),
        fullName: (friend.fullName || friend.name).trim(),
        phone: (friend.phone || '').trim(),
        email: (friend.email || '').trim(),
        isGuest: Boolean(friend.isGuest),
        color: BM.AVATAR_COLORS[state.friends.length % BM.AVATAR_COLORS.length]
      };
      state.friends.push(newFriend);
      emit('friend_add');
      return newFriend;
    },
    updateFriend: function (friendId, patch) {
      var f = state.friends.find(function (x) { return x.id === friendId; });
      if (f) {
        Object.assign(f, patch);
        emit('friend_update');
      }
    },
    deleteFriend: function (friendId) {
      state.friends = state.friends.filter(function (x) { return x.id !== friendId; });
      emit('friend_delete');
    },
    /** Toggle the Initial Payer's restaurant payment independently of reimbursements */
    toggleInitialPaymentPaid: function (billId, method) {
      var bill = BM.store.getBill(billId);
      if (!bill) return null;
      bill.initialPaymentPaid = !bill.initialPaymentPaid;
      bill.initialPaymentPaidAt = bill.initialPaymentPaid ? new Date().toISOString() : null;
      bill.initialPaymentMethod = bill.initialPaymentPaid ? (method || 'Transfer Bank') : null;

      var calc = BM.calculateBill(bill);
      var payerName = calc.initialPayer ? calc.initialPayer.name : 'Pembayar awal';
      if (bill.initialPaymentPaid) {
        BM.store.addNotification({
          type: 'payment',
          title: calc.isCompleted ? 'Patungan Selesai' : 'Pembayaran Awal Selesai',
          message: calc.isCompleted
            ? 'Pembayaran awal dan seluruh penggantian pada "' + bill.title + '" telah selesai.'
            : payerName + ' telah menyelesaikan pembayaran awal sebesar ' + BM.formatIDR(calc.grandTotal) + ' untuk "' + bill.title + '" via ' + bill.initialPaymentMethod + '.',
          billId: bill.id
        });
      } else {
        emit('initial_payment_toggle');
      }
      return { initialPaymentPaid: bill.initialPaymentPaid, isCompleted: calc.isCompleted };
    },
    /** Toggle reimbursement status for a NON-PAYER participant only */
    toggleParticipantPaid: function (billId, participantId, method) {
      var bill = BM.store.getBill(billId);
      if (!bill) return null;
      // Guard: initial payer is tracked via toggleInitialPaymentPaid, never self-reimbursement
      if (participantId === bill.payerId) return null;

      var participant = bill.participants.find(function (p) { return p.id === participantId; });
      if (!participant) return null;

      participant.paid = !participant.paid;
      participant.paidAt = participant.paid ? new Date().toISOString() : null;
      participant.paymentMethod = participant.paid ? (method || 'Transfer Bank') : null;

      var calc = BM.calculateBill(bill);
      if (participant.paid) {
        BM.store.addNotification({
          type: 'payment',
          title: calc.isCompleted ? 'Patungan Selesai' : 'Pembayaran Diterima',
          message: calc.isCompleted
            ? 'Semua pembayaran pada "' + bill.title + '" telah selesai.'
            : participant.name + ' telah melunasi bagiannya pada "' + bill.title + '" via ' + participant.paymentMethod + '.',
          billId: bill.id
        });
      } else {
        emit('participant_payment_toggle');
      }
      return { paid: participant.paid, isCompleted: calc.isCompleted, participant: participant };
    }
  };

  /* ------------------------------------------------------------------------
     Toast feedback helper
     ------------------------------------------------------------------------ */
  BM.toast = function (message, variant) {
    var root = document.getElementById('toast-root');
    if (!root) return;

    var el = document.createElement('div');
    var v = variant || 'info';
    var iconName = v === 'success' ? 'checkCircle' : v === 'error' ? 'alertCircle' : v === 'warning' ? 'alertTriangle' : 'info';
    el.className = 'toast toast--' + v;
    el.innerHTML = BM.icon(iconName, 17, 2.2) + '<span>' + BM.escapeHTML(message) + '</span>';
    root.appendChild(el);

    setTimeout(function () {
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 200);
    }, 2400);
  };

  /* ------------------------------------------------------------------------
     Bottom Sheet & Confirmation Dialog helpers
     ------------------------------------------------------------------------ */
  BM.closeOverlay = function () {
    var root = document.getElementById('overlay-root');
    if (root) root.innerHTML = '';
  };

  BM.openSheet = function (opts) {
    var root = document.getElementById('overlay-root');
    if (!root) return;
    root.innerHTML =
      '<div class="overlay-backdrop" data-overlay-backdrop="1">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + BM.escapeHTML(opts.title || '') + '">' +
          '<div class="sheet-handle"></div>' +
          '<div class="sheet-header">' +
            '<h2 class="sheet-title">' + BM.escapeHTML(opts.title || '') + '</h2>' +
            '<button type="button" class="icon-btn icon-btn--light icon-btn--sm" data-overlay-close="1" aria-label="Tutup">' +
              BM.icon('x', 16, 2.2) +
            '</button>' +
          '</div>' +
          '<div class="sheet-body" id="sheet-body">' + (opts.body || '') + '</div>' +
          (opts.footer ? '<div class="sheet-footer" id="sheet-footer">' + opts.footer + '</div>' : '') +
        '</div>' +
      '</div>';

    var backdrop = root.querySelector('[data-overlay-backdrop]');
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) BM.closeOverlay();
    });
    root.querySelectorAll('[data-overlay-close]').forEach(function (btn) {
      btn.addEventListener('click', BM.closeOverlay);
    });
    if (typeof opts.onMount === 'function') {
      opts.onMount(root);
    }
  };

  BM.confirmDialog = function (opts) {
    var root = document.getElementById('overlay-root');
    if (!root) return;
    var danger = opts.variant === 'danger';
    var iconBg = danger ? 'var(--error-bg)' : 'var(--mint-soft)';
    var iconColor = danger ? 'var(--error-text)' : 'var(--primary-teal)';
    var iconName = opts.icon || (danger ? 'alertTriangle' : 'info');

    root.innerHTML =
      '<div class="overlay-backdrop overlay-backdrop--center" data-overlay-backdrop="1">' +
        '<div class="dialog" role="alertdialog" aria-modal="true" aria-label="' + BM.escapeHTML(opts.title || '') + '">' +
          '<div class="dialog-icon" style="background:' + iconBg + ';color:' + iconColor + '">' +
            BM.icon(iconName, 22, 2) +
          '</div>' +
          '<h2 class="dialog-title">' + BM.escapeHTML(opts.title || 'Konfirmasi') + '</h2>' +
          '<p class="dialog-desc">' + BM.escapeHTML(opts.message || '') + '</p>' +
          '<div class="dialog-actions">' +
            '<button type="button" class="btn btn--outline btn--sm" data-overlay-close="1">' + BM.escapeHTML(opts.cancelText || 'Batal') + '</button>' +
            '<button type="button" class="btn ' + (danger ? 'btn--danger-solid' : 'btn--primary') + ' btn--sm" id="dialog-confirm-btn">' + BM.escapeHTML(opts.confirmText || 'Ya, Lanjutkan') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var backdrop = root.querySelector('[data-overlay-backdrop]');
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) BM.closeOverlay();
    });
    root.querySelectorAll('[data-overlay-close]').forEach(function (btn) {
      btn.addEventListener('click', BM.closeOverlay);
    });
    var confirmBtn = root.querySelector('#dialog-confirm-btn');
    confirmBtn.addEventListener('click', function () {
      BM.closeOverlay();
      if (typeof opts.onConfirm === 'function') opts.onConfirm();
    });
  };
})((window.BillMate = window.BillMate || {}));
