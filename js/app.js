/* ==========================================================================
   BILL MATE — Application Router & Real-Time Reactive Boot Controller
   Subscribes to BM.store so ANY data mutation immediately re-renders the
   active view and bottom nav badges without page reloads.
   ========================================================================== */
(function (BM) {
  'use strict';

  var currentRoute = 'splash';
  var currentParam = null;
  var BOTTOM_NAV_ROUTES = ['home', 'history', 'notifications', 'profile'];
  var renderScheduled = false;

  function parseRoute(routeStr) {
    var parts = String(routeStr || 'home').split(':');
    return { name: parts[0], param: parts.slice(1).join(':') || null };
  }

  BM.getCurrentRoute = function () {
    return currentRoute;
  };

  BM.navigate = function (routeStr) {
    var prev = BM.screens[currentRoute];
    if (prev && typeof prev.unmount === 'function') {
      prev.unmount();
    }
    var parsed = parseRoute(routeStr);
    if (!BM.screens[parsed.name]) {
      parsed.name = 'home';
      parsed.param = null;
    }
    currentRoute = parsed.name;
    currentParam = parsed.param;
    BM.closeOverlay();
    BM.render();
  };

  BM.render = function () {
    var screenRoot = document.getElementById('screen-root');
    var navRoot = document.getElementById('bottom-nav-root');
    if (!screenRoot || !navRoot) return;

    // Preserve active scroll position when updating same screen reactively
    var prevScroll = screenRoot.querySelector('.scroll-body');
    var scrollTop = prevScroll ? prevScroll.scrollTop : 0;

    var screen = BM.screens[currentRoute] || BM.screens.home;
    screenRoot.innerHTML = screen.render(currentParam);

    var showNav = BOTTOM_NAV_ROUTES.indexOf(currentRoute) >= 0;
    navRoot.innerHTML = showNav ? BM.ui.bottomNav(currentRoute) : '';

    if (typeof screen.mount === 'function') {
      screen.mount(currentParam);
    }

    var nextScroll = screenRoot.querySelector('.scroll-body');
    if (nextScroll && scrollTop > 0) {
      nextScroll.scrollTop = scrollTop;
    }
  };

  function scheduleReactiveRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    window.requestAnimationFrame(function () {
      renderScheduled = false;
      // Avoid disrupting active text typing inside form-based flows while typing
      var activeEl = document.activeElement;
      var isTypingInMain =
        activeEl &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') &&
        !activeEl.closest('#overlay-root');
      if (isTypingInMain && (currentRoute === 'create' || currentRoute === 'items' || currentRoute === 'auth')) {
        // Still keep bottom nav badge fresh
        var navRoot = document.getElementById('bottom-nav-root');
        if (navRoot && BOTTOM_NAV_ROUTES.indexOf(currentRoute) >= 0) {
          navRoot.innerHTML = BM.ui.bottomNav(currentRoute);
        }
        return;
      }
      BM.render();
    });
  }

  function bindGlobalEvents() {
    var appShell = document.getElementById('app-shell');

    appShell.addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        var target = navBtn.getAttribute('data-nav');
        if (
          target === 'create' &&
          currentRoute !== 'create' &&
          currentRoute !== 'payer' &&
          currentRoute !== 'items' &&
          currentRoute !== 'split'
        ) {
          BM.startNewBillDraft();
        }
        BM.navigate(target);
        return;
      }

      var backBtn = e.target.closest('[data-nav-back]');
      if (backBtn) {
        BM.navigate(backBtn.getAttribute('data-nav-back'));
        return;
      }

      var billCard = e.target.closest('[data-open-bill]');
      if (billCard) {
        var bid = billCard.getAttribute('data-open-bill');
        BM.navigate('tracking:' + bid);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') BM.closeOverlay();
    });

    // Desktop presenter controls
    var stage = document.getElementById('desktop-backdrop');
    var toggleBtn = document.getElementById('btn-view-mode');
    var quickHomeBtn = document.getElementById('btn-quick-home');

    var exitBtn = document.createElement('button');
    exitBtn.type = 'button';
    exitBtn.className = 'expand-exit-btn';
    exitBtn.innerHTML = BM.icon('sliders', 14, 2.2) + '<span>Mode Bingkai HP</span>';
    document.body.appendChild(exitBtn);

    if (toggleBtn && stage) {
      toggleBtn.addEventListener('click', function () {
        stage.classList.add('is-expanded');
      });
    }
    exitBtn.addEventListener('click', function () {
      if (stage) stage.classList.remove('is-expanded');
    });

    if (quickHomeBtn) {
      quickHomeBtn.addEventListener('click', function () {
        var st = BM.store.get();
        st.hasSeenOnboarding = true;
        st.isAuthenticated = true;
        BM.store.save('quick_home');
        BM.navigate('home');
      });
    }

    // Reactive cross-screen synchronization (zero page reloads!)
    BM.store.subscribe(function (_state, reason) {
      if (reason === 'save' && currentRoute === 'splash') return;
      scheduleReactiveRender();
    });
  }

  function boot() {
    bindGlobalEvents();
    BM.render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})((window.BillMate = window.BillMate || {}));
