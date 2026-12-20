/* ==========================================================================
   BILL MATE — Reusable UI Components
   ========================================================================== */
(function (BM) {
  'use strict';

  BM.ui = {};

  /** Brand logo faithfully inspired by the two-pill diagonal mark */
  BM.ui.brandLogo = function (size, mode) {
    var s = size || 32;
    var leftColor = '#75D9D0';
    var rightColor = mode === 'dark' ? '#006B70' : '#FFFFFF';
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
        '<rect x="6" y="18" width="14" height="27" rx="7" transform="rotate(-38 6 18)" fill="' + leftColor + '" />' +
        '<rect x="22" y="16" width="14" height="27" rx="7" transform="rotate(-38 22 16)" fill="' + rightColor + '" />' +
      '</svg>'
    );
  };

  BM.ui.avatar = function (name, color, size, ring, textColor, extraStyle) {
    var s = size || 'md';
    var cls = 'avatar avatar--' + s + (ring ? ' avatar--ring' : '');
    var bg = color || '#006B70';
    var style = 'background:' + BM.escapeHTML(bg) + (textColor ? ';color:' + BM.escapeHTML(textColor) : '') + (extraStyle ? ';' + extraStyle : '');
    return (
      '<span class="' + cls + '" style="' + style + '" title="' + BM.escapeHTML(name || '') + '">' +
        BM.escapeHTML(BM.getInitials(name)) +
      '</span>'
    );
  };

  BM.ui.avatarStack = function (participants, max) {
    var list = Array.isArray(participants) ? participants : [];
    var limit = max || 4;
    var shown = list.slice(0, limit);
    var extra = list.length - shown.length;
    var html = '<div class="avatar-stack">';
    shown.forEach(function (p) {
      html += BM.ui.avatar(p.name, p.color, 'xs', true);
    });
    if (extra > 0) {
      html += '<span class="avatar-more">+' + extra + '</span>';
    }
    html += '</div>';
    return html;
  };

  BM.ui.statusBadge = function (calc) {
    if (calc.participantCount === 0 || calc.grandTotal === 0) {
      return '<span class="badge badge--neutral">Draf</span>';
    }
    if (calc.isCompleted) {
      return '<span class="badge badge--success">' + BM.icon('check', 11, 2.5) + 'Selesai</span>';
    }
    if (!calc.initialPaymentPaid) {
      return '<span class="badge badge--warning">Menunggu Awal</span>';
    }
    return '<span class="badge badge--info">' + calc.paidCount + '/' + calc.reimburseTotalCount + ' Ganti</span>';
  };

  BM.ui.topbar = function (opts) {
    var surface = opts.variant === 'surface';
    var backBtn = opts.back
      ? '<button type="button" class="icon-btn" data-nav-back="' + BM.escapeHTML(opts.back) + '" aria-label="Kembali">' + BM.icon('arrowLeft', 20, 2) + '</button>'
      : '';
    var subtitle = opts.subtitle
      ? '<div class="topbar-subtitle">' + BM.escapeHTML(opts.subtitle) + '</div>'
      : '';
    return (
      '<header class="topbar' + (surface ? ' topbar--surface' : '') + '">' +
        '<div class="topbar-left">' +
          backBtn +
          '<div style="min-width:0">' +
            '<div class="topbar-title">' + BM.escapeHTML(opts.title || '') + '</div>' +
            subtitle +
          '</div>' +
        '</div>' +
        (opts.rightHTML ? '<div class="row">' + opts.rightHTML + '</div>' : '') +
      '</header>'
    );
  };

  BM.ui.stepBar = function (activeStep) {
    var steps = [
      { num: 1, label: 'Peserta' },
      { num: 2, label: 'Pembayar' },
      { num: 3, label: 'Pesanan' },
      { num: 4, label: 'Hasil' }
    ];
    return (
      '<div class="step-bar step-bar--4" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + activeStep + '">' +
        steps.map(function (st) {
          var isActive = st.num === activeStep;
          var isDone = st.num < activeStep;
          return (
            '<div class="step-pill' + (isActive ? ' is-active' : '') + (isDone ? ' is-done' : '') + '">' +
              '<span class="step-num">' + (isDone ? BM.icon('check', 10, 2.8) : st.num) + '</span>' +
              '<span class="truncate">' + st.label + '</span>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  };

  BM.ui.progressRing = function (paidCount, totalCount, caption) {
    var r = 54;
    var c = 2 * Math.PI * r;
    var ratio = totalCount > 0 ? Math.min(1, paidCount / totalCount) : 1;
    var offset = c * (1 - ratio);
    var strokeColor = ratio >= 1 ? '#35B98A' : '#75D9D0';
    return (
      '<div class="ring-wrap">' +
        '<svg width="132" height="132" viewBox="0 0 132 132" style="transform:rotate(-90deg)">' +
          '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="10" />' +
          '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="' + strokeColor + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '" style="transition:stroke-dashoffset 450ms cubic-bezier(0.22,1,0.36,1)" />' +
        '</svg>' +
        '<div class="ring-label">' +
          '<span class="ring-fraction tabular">' + paidCount + '/' + totalCount + '</span>' +
          '<span class="ring-caption">' + BM.escapeHTML(caption || (ratio >= 1 && totalCount > 0 ? 'Semua Lunas' : 'Sudah Ganti')) + '</span>' +
        '</div>' +
      '</div>'
    );
  };

  BM.ui.billCard = function (bill) {
    var calc = BM.calculateBill(bill);
    var catIcon = BM.categoryIconName(bill.category);
    var payerFirst = calc.initialPayer ? calc.initialPayer.name.split(' ')[0] : 'Belum dipilih';
    return (
      '<button type="button" class="bill-card" data-open-bill="' + BM.escapeHTML(bill.id) + '">' +
        '<div class="bill-card-top">' +
          '<div class="bill-card-left">' +
            '<div class="bill-cat-icon">' + BM.icon(catIcon, 19, 2) + '</div>' +
            '<div style="min-width:0">' +
              '<div class="bill-card-title">' + BM.escapeHTML(bill.title) + '</div>' +
              '<div class="bill-card-meta">' + BM.escapeHTML(BM.formatDateID(bill.date)) + ' &middot; ' + calc.participantCount + ' peserta &middot; Awal: ' + BM.escapeHTML(payerFirst) + '</div>' +
            '</div>' +
          '</div>' +
          BM.ui.statusBadge(calc) +
        '</div>' +
        '<div class="progress-track">' +
          '<div class="progress-fill' + (calc.isCompleted ? '' : ' progress-fill--partial') + '" style="width:' + calc.progressPercent + '%"></div>' +
        '</div>' +
        '<div class="bill-card-bottom">' +
          BM.ui.avatarStack(bill.participants, 4) +
          '<div class="text-right">' +
            '<div class="bill-card-amount tabular">' + BM.formatIDR(calc.grandTotal) + '</div>' +
            (calc.isCompleted
              ? '<div class="text-xs" style="color:var(--success-text);font-weight:600">Lunas seluruhnya</div>'
              : calc.remainingAmount > 0
                ? '<div class="text-xs text-muted tabular">Sisa ganti ' + BM.formatIDR(calc.remainingAmount) + '</div>'
                : '<div class="text-xs" style="color:var(--warning-text);font-weight:600">Menunggu bayar awal</div>') +
          '</div>' +
        '</div>' +
      '</button>'
    );
  };

  BM.ui.emptyState = function (iconName, title, desc, actionHTML) {
    return (
      '<div class="empty-state">' +
        '<div class="empty-icon">' + BM.icon(iconName, 24, 1.9) + '</div>' +
        '<div class="empty-title">' + BM.escapeHTML(title) + '</div>' +
        '<p class="empty-desc">' + BM.escapeHTML(desc) + '</p>' +
        (actionHTML ? '<div class="mt-2">' + actionHTML + '</div>' : '') +
      '</div>'
    );
  };

  BM.ui.bottomNav = function (activeRoute) {
    var unread = BM.store.unreadCount();
    var items = [
      { id: 'home', label: 'Beranda', icon: 'home' },
      { id: 'history', label: 'Riwayat', icon: 'history' },
      { id: 'create', label: 'Patungan', icon: 'plus', center: true },
      { id: 'notifications', label: 'Notifikasi', icon: 'bell', badge: unread },
      { id: 'profile', label: 'Profil', icon: 'user' }
    ];

    return (
      '<nav class="bottom-nav" aria-label="Navigasi utama">' +
        items.map(function (item) {
          if (item.center) {
            return (
              '<button type="button" class="nav-center" data-nav="' + item.id + '" aria-label="Buat patungan baru">' +
                '<span class="nav-center-btn">' + BM.icon('plus', 23, 2.4) + '</span>' +
                '<span>' + item.label + '</span>' +
              '</button>'
            );
          }
          var active = activeRoute === item.id;
          return (
            '<button type="button" class="nav-item' + (active ? ' is-active' : '') + '" data-nav="' + item.id + '"' + (active ? ' aria-current="page"' : '') + '>' +
              BM.icon(item.icon, 20, active ? 2.2 : 1.9) +
              (item.badge > 0 ? '<span class="nav-badge">' + (item.badge > 9 ? '9+' : item.badge) + '</span>' : '') +
              '<span>' + item.label + '</span>' +
            '</button>'
          );
        }).join('') +
      '</nav>'
    );
  };
})((window.BillMate = window.BillMate || {}));
