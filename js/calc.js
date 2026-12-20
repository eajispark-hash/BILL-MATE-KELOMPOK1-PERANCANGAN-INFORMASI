/* ==========================================================================
   BILL MATE — Exact Integer Rupiah Split Calculation Engine
   Uses Hamilton / Largest Remainder apportionment so sum(shares) === total
   ALWAYS, down to Rp 1.

   Initial Payer ("Pembayar Awal") Accounting Rules (Zero Double Counting):
   - The selected payer pays the entire restaurant bill (`grandTotal`).
   - That payer's own personal share (`payerShare`) is still calculated normally.
   - Only NON-PAYER participants owe reimbursements to the initial payer.
   - Initial payer status is tracked via `initialPaymentPaid` separately from
     individual participant reimbursements (`paid`).
   - A bill is `isCompleted` only when `initialPaymentPaid === true` AND every
     non-payer participant has reimbursed their share.
   ========================================================================== */
(function (BM) {
  'use strict';

  function apportion(amount, weights) {
    var n = weights.length;
    if (n === 0) return [];
    var totalWeight = 0;
    for (var i = 0; i < n; i++) {
      totalWeight += Math.max(0, weights[i]);
    }
    var result = new Array(n).fill(0);
    if (amount === 0) return result;

    var useEqual = totalWeight <= 0;
    var denom = useEqual ? n : totalWeight;

    var quotas = [];
    var sumFloor = 0;
    for (var j = 0; j < n; j++) {
      var w = useEqual ? 1 : Math.max(0, weights[j]);
      var exact = (amount * w) / denom;
      var floored = Math.floor(exact);
      result[j] = floored;
      sumFloor += floored;
      quotas.push({ index: j, rem: exact - floored, weight: w });
    }

    var remainder = amount - sumFloor;
    quotas.sort(function (a, b) {
      if (b.rem !== a.rem) return b.rem - a.rem;
      if (b.weight !== a.weight) return b.weight - a.weight;
      return a.index - b.index;
    });

    for (var k = 0; k < remainder; k++) {
      result[quotas[k % n].index] += 1;
    }
    return result;
  }

  BM.calculateBill = function (bill) {
    var participants = Array.isArray(bill && bill.participants) ? bill.participants : [];
    var items = Array.isArray(bill && bill.items) ? bill.items : [];
    var taxPercent = Math.max(0, Number(bill && bill.taxPercent) || 0);
    var servicePercent = Math.max(0, Number(bill && bill.servicePercent) || 0);
    var discountAmount = Math.max(0, Math.round(Number(bill && bill.discountAmount) || 0));
    var payerId = bill && bill.payerId ? bill.payerId : null;
    var initialPaymentPaid = Boolean(bill && bill.initialPaymentPaid);

    var pIndex = {};
    var breakdown = participants.map(function (p, idx) {
      pIndex[p.id] = idx;
      var isPayer = Boolean(payerId && p.id === payerId);
      return {
        id: p.id,
        name: p.name,
        phone: p.phone || '',
        color: p.color || '#006B70',
        isGuest: Boolean(p.isGuest),
        isInitialPayer: isPayer,
        paid: Boolean(p.paid),
        paidAt: p.paidAt || null,
        paymentMethod: p.paymentMethod || null,
        items: [],
        subtotal: 0,
        discountShare: 0,
        taxShare: 0,
        serviceShare: 0,
        total: 0
      };
    });

    var subtotal = 0;
    var unassignedItems = [];

    items.forEach(function (item) {
      var unitPrice = Math.max(0, Math.round(Number(item.price) || 0));
      var qty = Math.max(1, Math.round(Number(item.qty) || 1));
      var lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      var validIds = (Array.isArray(item.assignedTo) ? item.assignedTo : []).filter(function (pid) {
        return Object.prototype.hasOwnProperty.call(pIndex, pid);
      });

      if (validIds.length === 0) {
        unassignedItems.push(item.id);
        return;
      }

      var equalWeights = validIds.map(function () { return 1; });
      var shares = apportion(lineTotal, equalWeights);

      validIds.forEach(function (pid, idx) {
        var b = breakdown[pIndex[pid]];
        b.subtotal += shares[idx];
        b.items.push({
          id: item.id,
          name: item.name,
          unitPrice: unitPrice,
          qty: qty,
          sharedWith: validIds.length,
          share: shares[idx],
          lineTotal: lineTotal
        });
      });
    });

    var effectiveDiscount = Math.min(discountAmount, subtotal);
    var taxableBase = Math.max(0, subtotal - effectiveDiscount);
    var taxAmount = Math.round((taxableBase * taxPercent) / 100);
    var serviceAmount = Math.round((taxableBase * servicePercent) / 100);
    var grandTotal = Math.max(0, taxableBase + taxAmount + serviceAmount);

    var weights = breakdown.map(function (b) { return b.subtotal; });
    var totalAssignedSubtotal = weights.reduce(function (acc, v) { return acc + v; }, 0);

    if (breakdown.length > 0 && totalAssignedSubtotal > 0) {
      var discountShares = apportion(effectiveDiscount, weights);
      var taxShares = apportion(taxAmount, weights);
      var serviceShares = apportion(serviceAmount, weights);

      for (var i = 0; i < breakdown.length; i++) {
        breakdown[i].discountShare = discountShares[i];
        breakdown[i].taxShare = taxShares[i];
        breakdown[i].serviceShare = serviceShares[i];
        breakdown[i].total = Math.max(
          0,
          breakdown[i].subtotal - breakdown[i].discountShare + breakdown[i].taxShare + breakdown[i].serviceShare
        );
      }
    }

    var sumParticipantTotals = breakdown.reduce(function (acc, b) { return acc + b.total; }, 0);

    // Separate Initial Payer from Reimbursement Tracking (ZERO double counting!)
    var initialPayer = payerId && Object.prototype.hasOwnProperty.call(pIndex, payerId)
      ? breakdown[pIndex[payerId]]
      : null;
    var payerPersonalShare = initialPayer ? initialPayer.total : 0;

    var reimbursers = breakdown.filter(function (b) { return !b.isInitialPayer; });
    var paidCount = 0;
    var unpaidCount = 0;
    var reimbursementTotal = 0;
    var collectedAmount = 0;
    var remainingAmount = 0;

    reimbursers.forEach(function (b) {
      reimbursementTotal += b.total;
      if (b.paid) {
        paidCount += 1;
        collectedAmount += b.total;
      } else {
        unpaidCount += 1;
        remainingAmount += b.total;
      }
    });

    // Total settled includes payer's personal share only if initial bill is paid
    var totalSettled = (initialPaymentPaid ? payerPersonalShare : 0) + collectedAmount;
    var totalUnsettled = (initialPaymentPaid ? 0 : payerPersonalShare) + remainingAmount;

    var isBalanced = unassignedItems.length === 0 && sumParticipantTotals === grandTotal;
    var allReimbursed = reimbursers.length > 0 ? paidCount === reimbursers.length : true;
    var isCompleted =
      breakdown.length > 0 &&
      grandTotal > 0 &&
      unassignedItems.length === 0 &&
      initialPaymentPaid &&
      allReimbursed;

    // Progress percentage reflects reimbursement progress among non-payers
    var progressPercent = reimbursers.length > 0
      ? Math.round((paidCount / reimbursers.length) * 100)
      : (initialPaymentPaid ? 100 : 0);

    return {
      subtotal: subtotal,
      discountAmount: effectiveDiscount,
      taxPercent: taxPercent,
      taxAmount: taxAmount,
      servicePercent: servicePercent,
      serviceAmount: serviceAmount,
      grandTotal: grandTotal,
      sumParticipantTotals: sumParticipantTotals,
      isBalanced: isBalanced,
      unassignedItems: unassignedItems,
      breakdown: breakdown,

      // Initial payer info
      initialPayer: initialPayer,
      initialPaymentPaid: initialPaymentPaid,
      payerPersonalShare: payerPersonalShare,

      // Non-payer reimbursement tracking (never double-counts initial payer!)
      reimbursers: reimbursers,
      reimburseTotalCount: reimbursers.length,
      paidCount: paidCount,
      unpaidCount: unpaidCount,
      participantCount: breakdown.length,
      reimbursementTotal: reimbursementTotal,
      collectedAmount: collectedAmount,
      remainingAmount: remainingAmount,
      totalSettled: totalSettled,
      totalUnsettled: totalUnsettled,
      progressPercent: progressPercent,
      isCompleted: isCompleted
    };
  };

  BM.formatIDR = function (amount) {
    var num = Math.round(Number(amount) || 0);
    var abs = Math.abs(num);
    var formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (num < 0 ? '-Rp ' : 'Rp ') + formatted;
  };

  BM.formatNumberID = function (num) {
    var n = Math.round(Number(num) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  BM.parseIDRInput = function (value) {
    var cleaned = String(value || '').replace(/[^\d]/g, '');
    return cleaned ? parseInt(cleaned, 10) : 0;
  };

  BM.formatDateID = function (isoDate) {
    if (!isoDate) return '-';
    var parts = String(isoDate).split('T')[0].split('-');
    if (parts.length !== 3) return isoDate;
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var year = parts[0];
    var month = months[Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1))];
    var day = parseInt(parts[2], 10);
    return day + ' ' + month + ' ' + year;
  };

  BM.formatRelativeTime = function (isoTimestamp) {
    if (!isoTimestamp) return 'Baru saja';
    var diffMs = Date.now() - new Date(isoTimestamp).getTime();
    var mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Baru saja';
    if (mins < 60) return mins + ' menit lalu';
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + ' jam lalu';
    var days = Math.floor(hrs / 24);
    if (days < 7) return days + ' hari lalu';
    return BM.formatDateID(isoTimestamp);
  };

  BM.todayISO = function () {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  };

  BM.getInitials = function (name) {
    var parts = String(name || 'BM').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'BM';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  BM.escapeHTML = function (str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  BM.uid = function (prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  };

  BM.apportion = apportion;
})((window.BillMate = window.BillMate || {}));
