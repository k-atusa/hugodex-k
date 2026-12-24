/* hugodex-k blog client scripts */

(function () {
  'use strict';

  function isKorean() {
    var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return lang.indexOf('ko') === 0;
  }

  /* 1. Theme toggle */
  function initThemeToggle() {
    var btn = document.getElementById('themeToggleBtn');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var html = document.documentElement;
      var current = html.getAttribute('data-theme') || 'light';
      var next = current === 'dark' ? 'light' : 'dark';

      html.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      reRenderMermaid(next);
      syncGiscusTheme(next);
    });
  }

  function syncGiscusTheme(theme) {
    var section = document.querySelector('.post-comments');
    if (!section) return;
    var lightTheme = section.getAttribute('data-giscus-light') || 'noborder_light';
    var darkTheme = section.getAttribute('data-giscus-dark') || 'noborder_dark';
    var giscusTheme = theme === 'dark' ? darkTheme : lightTheme;
    var script = document.querySelector('script[src="https://giscus.app/client.js"]');
    if (script) {
      script.setAttribute('data-theme', giscusTheme);
    }
    var iframe = document.querySelector('iframe.giscus-frame');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        { giscus: { setConfig: { theme: giscusTheme } } },
        'https://giscus.app'
      );
    }
    if (!window.__hugodexGiscusReady) {
      window.__hugodexGiscusThemeDirty = true;
    }
  }

  function reRenderMermaid(theme) {
    if (typeof mermaid === 'undefined') return;
    var nodes = document.querySelectorAll('.mermaid');
    if (!nodes.length) return;
    var cfg = typeof window.getHugodexMermaidConfig === 'function'
      ? window.getHugodexMermaidConfig(theme)
      : {
          startOnLoad: false,
          theme: theme === 'dark' ? 'dark' : 'neutral',
          securityLevel: 'loose',
          fontFamily: '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        };
    mermaid.initialize(cfg);
    nodes.forEach(function (el) {
      var src = el.getAttribute('data-mermaid-src');
      if (!src) return;
      el.removeAttribute('data-processed');
      el.textContent = src;
    });
    mermaid.run({ nodes: nodes }).catch(function (err) {
      console.warn('Mermaid render error:', err);
    });
  }

  /* 2. Language dropdown & mobile menu */
  function initDropdowns() {
    var langBtn = document.getElementById('langToggleBtn');
    var langMenu = document.getElementById('langMenu');
    var mobileBtn = document.getElementById('mobileMenuBtn');
    var headerNav = document.getElementById('headerNav');

    function closeMenus() {
      if (langMenu) {
        langMenu.classList.remove('show');
        if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
      }
      if (headerNav) {
        headerNav.classList.remove('show');
        if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
      }
    }

    if (langBtn && langMenu) {
      langBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = langMenu.classList.toggle('show');
        langBtn.setAttribute('aria-expanded', String(open));
        if (open && headerNav) {
          headerNav.classList.remove('show');
          if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    if (mobileBtn && headerNav) {
      mobileBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = headerNav.classList.toggle('show');
        mobileBtn.setAttribute('aria-expanded', String(open));
        if (open && langMenu) {
          langMenu.classList.remove('show');
          if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    document.addEventListener('click', function (e) {
      if (langMenu && !langMenu.contains(e.target) && e.target !== langBtn) {
        langMenu.classList.remove('show');
        if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
      }
      if (headerNav && !headerNav.contains(e.target) && e.target !== mobileBtn) {
        headerNav.classList.remove('show');
        if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenus();
    });
  }

  /* 3. Code copy button (supports lineNos=table, lineNos=inline, bare pre) */
  function extractCodeText(block) {
    if (!block) return '';
    var codeEl = block.querySelector('td.lntd:last-child code')
      || block.querySelector('pre code')
      || block.querySelector('pre');
    if (!codeEl) return '';

    var clone = codeEl.cloneNode(true);
    clone.querySelectorAll('.ln, .lnt').forEach(function (n) { n.remove(); });
    return (clone.textContent || '').replace(/\n$/, '');
  }

  function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  function initCodeCopyButtons() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.copy-code-btn');
      if (!btn) return;
      var block = btn.closest('.code-block');
      var text = extractCodeText(block);
      if (!text) return;

      var textSpan = btn.querySelector('.copy-text') || btn;
      var copyLabel = btn.getAttribute('data-copy-label') || textSpan.textContent;
      var copiedLabel = btn.getAttribute('data-copied-label') || (isKorean() ? '복사됨' : 'Copied');

      writeClipboard(text).then(function () {
        textSpan.textContent = copiedLabel;
        btn.classList.add('copied');
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(function () {
          textSpan.textContent = copyLabel;
          btn.classList.remove('copied');
        }, 1600);
      }).catch(function () {});
    });
  }

  /* 4. Infinite scroll (restores cache only on back/forward navigation) */
  function isBackForwardNavigation() {
    if (window.performance && typeof performance.getEntriesByType === 'function') {
      var nav = performance.getEntriesByType('navigation');
      if (nav && nav[0]) return nav[0].type === 'back_forward';
    }
    return false;
  }

  function initInfiniteScroll() {
    var stream = document.getElementById('postsStream');
    var trigger = document.getElementById('infiniteScrollTrigger');
    var loader = document.getElementById('infiniteScrollLoader');
    if (!stream) return;

    var keyBase = 'hugodex_scroll_' + window.location.pathname;
    var keyHtml = keyBase + '_html';
    var keyNext = keyBase + '_next';
    var keyPos = keyBase + '_pos';

    if (isBackForwardNavigation()) {
      var savedHtml = sessionStorage.getItem(keyHtml);
      var savedNext = sessionStorage.getItem(keyNext);
      var savedPos = sessionStorage.getItem(keyPos);
      if (savedHtml) {
        stream.innerHTML = savedHtml;
        if (trigger) {
          if (savedNext) {
            trigger.setAttribute('data-next-url', savedNext);
          } else {
            trigger.remove();
            trigger = null;
            if (loader) loader.remove();
          }
        }
        if (savedPos) {
          requestAnimationFrame(function () {
            window.scrollTo(0, parseInt(savedPos, 10) || 0);
          });
        }
      }
    } else {
      sessionStorage.removeItem(keyHtml);
      sessionStorage.removeItem(keyNext);
      sessionStorage.removeItem(keyPos);
    }

    if (!trigger) return;

    window.addEventListener('pagehide', function () {
      sessionStorage.setItem(keyPos, String(window.scrollY));
      sessionStorage.setItem(keyHtml, stream.innerHTML);
      sessionStorage.setItem(keyNext, trigger ? (trigger.getAttribute('data-next-url') || '') : '');
    });

    var loading = false;
    var onScrollFallback = null;

    function detachScrollFallback() {
      if (onScrollFallback) {
        window.removeEventListener('scroll', onScrollFallback);
        onScrollFallback = null;
      }
    }

    function loadNextPage() {
      if (loading || !trigger) return;
      var nextUrl = trigger.getAttribute('data-next-url');
      if (!nextUrl) {
        if (loader) loader.remove();
        trigger.remove();
        trigger = null;
        detachScrollFallback();
        return;
      }

      loading = true;
      if (loader) loader.style.display = 'block';

      fetch(nextUrl)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (html) {
          var parser = new DOMParser();
          var doc = parser.parseFromString(html, 'text/html');
          doc.querySelectorAll('#postsStream .post-card').forEach(function (card) {
            stream.appendChild(card);
          });

          var newTrigger = doc.getElementById('infiniteScrollTrigger');
          if (newTrigger && newTrigger.getAttribute('data-next-url')) {
            trigger.setAttribute('data-next-url', newTrigger.getAttribute('data-next-url'));
          } else {
            trigger.removeAttribute('data-next-url');
            trigger.remove();
            trigger = null;
            if (loader) loader.remove();
            detachScrollFallback();
          }
          loading = false;
          if (loader) loader.style.display = 'none';
        })
        .catch(function () {
          loading = false;
          if (loader) loader.style.display = 'none';
        });
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) loadNextPage();
      }, { rootMargin: '300px' });
      observer.observe(trigger);
    } else {
      onScrollFallback = function () {
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500) {
          loadNextPage();
        }
      };
      window.addEventListener('scroll', onScrollFallback, { passive: true });
    }
  }

  /* 5. Tabs shortcode */
  function initTabs() {
    document.querySelectorAll('.tabs-container').forEach(function (container) {
      if (container.getAttribute('data-tabs-ready') === '1') return;
      var panes = container.querySelectorAll(':scope > .tabs-content > .tab-pane, :scope > .tab-pane');
      if (!panes.length) return;
      container.setAttribute('data-tabs-ready', '1');

      var nav = document.createElement('div');
      nav.className = 'tabs-nav';
      nav.setAttribute('role', 'tablist');

      panes.forEach(function (pane, i) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tab-btn' + (i === 0 ? ' active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.textContent = pane.getAttribute('data-tab-name') || 'Tab ' + (i + 1);
        btn.addEventListener('click', function () {
          nav.querySelectorAll('.tab-btn').forEach(function (b) {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
          });
          panes.forEach(function (p) { p.classList.remove('active'); });
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');
          pane.classList.add('active');
        });
        nav.appendChild(btn);
        pane.classList.toggle('active', i === 0);
      });
      container.insertBefore(nav, container.firstChild);
    });
  }

  /* 6. Post list view switcher */
  function initViewSwitcher() {
    var switcher = document.getElementById('viewSwitcher');
    var stream = document.getElementById('postsStream');
    if (!stream) return;

    var storageKey = 'hugodex_view_mode';
    var savedMode = localStorage.getItem(storageKey) || 'list';

    function setViewMode(mode) {
      if (mode !== 'list' && mode !== 'large-block' && mode !== 'small-block') {
        mode = 'list';
      }
      stream.setAttribute('data-view', mode);
      document.documentElement.setAttribute('data-view-mode', mode);
      if (switcher) {
        switcher.querySelectorAll('.view-btn').forEach(function (btn) {
          var active = btn.getAttribute('data-view') === mode;
          btn.classList.toggle('active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
      }
      localStorage.setItem(storageKey, mode);
    }

    setViewMode(savedMode);

    if (switcher) {
      switcher.addEventListener('click', function (e) {
        var btn = e.target.closest('.view-btn');
        if (!btn) return;
        setViewMode(btn.getAttribute('data-view'));
      });
    }
  }

  /* 7. Category folder expand/collapse */
  function initFolders() {
    document.querySelectorAll('.folder-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.closest('.folder-group');
        if (!group) return;
        var open = group.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  }

  /* 8. Tag search on /tags/ (fixed alphabetical order) */
  function initTagFilter() {
    var searchInput = document.getElementById('tagSearchInput');
    var cloud = document.getElementById('tagCloud');
    var sectionsWrap = document.getElementById('tagSections');
    if (!searchInput || !cloud || !sectionsWrap) return;

    var pills = Array.prototype.slice.call(cloud.querySelectorAll('.tag-pill'));
    var sections = Array.prototype.slice.call(sectionsWrap.querySelectorAll('.tag-section'));

    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim().toLowerCase();
      pills.forEach(function (el) {
        var match = !q || (el.getAttribute('data-name') || '').indexOf(q) !== -1;
        el.style.display = match ? '' : 'none';
      });
      sections.forEach(function (el) {
        var match = !q || (el.getAttribute('data-name') || '').indexOf(q) !== -1;
        el.style.display = match ? '' : 'none';
      });
    });
  }

  /* 9. TOC active heading highlight */
  function initTocHighlight() {
    var tocLinks = document.querySelectorAll('.toc-sidebar a[href^="#"]');
    if (!tocLinks.length || !('IntersectionObserver' in window)) return;

    var linkMap = {};
    var headings = [];
    tocLinks.forEach(function (a) {
      var rawId = a.getAttribute('href').slice(1);
      var id = rawId;
      try {
        id = decodeURIComponent(rawId);
      } catch (err) {
        id = rawId;
      }
      var target = document.getElementById(id);
      if (target) {
        linkMap[id] = a;
        headings.push(target);
      }
    });
    if (!headings.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('active'); });
          var active = linkMap[entry.target.id];
          if (active) active.classList.add('active');
        }
      });
    }, { rootMargin: '-80px 0px -70% 0px' });

    headings.forEach(function (h) { observer.observe(h); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initDropdowns();
    initCodeCopyButtons();
    initViewSwitcher();
    initInfiniteScroll();
    initTabs();
    initFolders();
    initTagFilter();
    initTocHighlight();
  });
})();
