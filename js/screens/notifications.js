/* ==========================================================================
   BILL MATE — L. Notifications Screen
   ========================================================================== */
(function (BM) {
  'use strict';

  var filterType = 'all'; // 'all' | 'reminder' | 'payment' | 'group'

  BM.screens = BM.screens || {};

  BM.screens.notifications = {
    render: function () {
      var st = BM.store.get();
      var unread = BM.store.unreadCount();
      var list = st.notifications.filter(function (n) {
        if (filterType === 'all') return true;
        return n.type === filterType;
      });

      var iconMap = {
        reminder: 'bell',
        payment: 'checkCircle',
        group: 'users'
      };

      return (
        '<div class="screen">' +
          BM.ui.topbar({
            title: 'Notifikasi',
            subtitle: unread > 0 ? unread + ' belum dibaca' : 'Semua sudah dibaca',
            rightHTML: unread > 0
              ? '<button type="button" class="btn btn--mint btn--xs" id="notif-read-all">Baca Semua</button>'
              : ''
          }) +

          '<div class="scroll-body scroll-body--nav stack">' +
            '<div class="chip-row">' +
              [
                { id: 'all', label: 'Semua' },
                { id: 'reminder', label: 'Pengingat' },
                { id: 'payment', label: 'Pembayaran' },
                { id: 'group', label: 'Grup' }
              ].map(function (c) {
                return '<button type="button" class="chip chip--sm' + (filterType === c.id ? ' is-selected' : '') + '" data-notif-filter="' + c.id + '">' + c.label + '</button>';
              }).join('') +
            '</div>' +

            (list.length > 0
              ? '<div class="stack-sm">' +
                  list.map(function (n) {
                    var ico = iconMap[n.type] || 'info';
                    return (
                      '<div class="notif-item' + (!n.read ? ' is-unread' : '') + '" data-notif-open="' + BM.escapeHTML(n.id) + '" data-notif-bill="' + BM.escapeHTML(n.billId || '') + '" role="button" tabindex="0">' +
                        '<div class="notif-icon notif-icon--' + BM.escapeHTML(n.type || 'group') + '">' +
                          BM.icon(ico, 18, 2) +
                        '</div>' +
                        '<div class="notif-content">' +
                          '<div class="notif-title">' +
                            (!n.read ? '<span class="unread-pip"></span>' : '') +
                            '<span class="truncate">' + BM.escapeHTML(n.title) + '</span>' +
                          '</div>' +
                          '<p class="notif-msg">' + BM.escapeHTML(n.message) + '</p>' +
                          '<div class="row-between mt-1">' +
                            '<span class="notif-time" style="margin-top:0">' + BM.escapeHTML(BM.formatRelativeTime(n.createdAt)) + '</span>' +
                            '<button type="button" class="icon-btn icon-btn--sm" data-notif-del="' + BM.escapeHTML(n.id) + '" aria-label="Hapus notifikasi" style="width:26px;height:26px;color:var(--text-subtle)">' +
                              BM.icon('x', 13, 2.2) +
                            '</button>' +
                          '</div>' +
                        '</div>' +
                      '</div>'
                    );
                  }).join('') +
                '</div>'
              : BM.ui.emptyState(
                  'bell',
                  'Belum ada notifikasi',
                  'Pembaruan pembayaran, pengingat teman, dan aktivitas grup akan tampil di sini.'
                )) +
          '</div>' +
        '</div>'
      );
    },
    mount: function () {
      var readAll = document.getElementById('notif-read-all');
      if (readAll) {
        readAll.addEventListener('click', function () {
          BM.store.markAllNotificationsRead();
          BM.toast('Semua notifikasi ditandai dibaca', 'success');
          BM.render();
        });
      }

      document.querySelectorAll('[data-notif-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterType = btn.getAttribute('data-notif-filter');
          BM.render();
        });
      });

      document.querySelectorAll('[data-notif-del]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var id = btn.getAttribute('data-notif-del');
          BM.store.deleteNotification(id);
          BM.toast('Notifikasi dihapus', 'info');
          BM.render();
        });
      });

      document.querySelectorAll('[data-notif-open]').forEach(function (el) {
        el.addEventListener('click', function (e) {
          if (e.target.closest('[data-notif-del]')) return;
          var nid = el.getAttribute('data-notif-open');
          var billId = el.getAttribute('data-notif-bill');
          BM.store.markNotificationRead(nid);
          if (billId && BM.store.getBill(billId)) {
            BM.navigate('tracking:' + billId);
          } else {
            BM.render();
          }
        });
      });
    }
  };
})((window.BillMate = window.BillMate || {}));
