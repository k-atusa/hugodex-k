/* Local Writing Studio Editor */
(function () {
  'use strict';

  var CALLOUT_ICONS = {
    theorem: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 22 20 2 20"></polygon></svg>',
    definition: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    proof: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="1"></rect></svg>',
    tip: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    warning: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
    note: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
  };

  var CALLOUT_TITLES_KO = {
    theorem: '정리',
    definition: '정의',
    proof: '증명',
    tip: '팁',
    warning: '주의',
    note: '참고'
  };

  var CALLOUT_TITLES_EN = {
    theorem: 'Theorem',
    definition: 'Definition',
    proof: 'Proof',
    tip: 'Tip',
    warning: 'Warning',
    note: 'Note'
  };

  var COPY_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
  var FOLDER_ICON = '<svg class="folder-svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>';
  var CHEVRON_ICON = '<svg class="chevron" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';

  var IMAGE_EXTS = /\.(jpg|jpeg|png|webp|gif|svg)$/i;

  var state = {
    posts: [],
    sidebarMode: 'posts', // 'posts' | 'categories' | 'tags'
    selectedTag: '',
    expandedFolders: {},  // folders default collapsed
    currentPost: {
      slug: '',
      folder: '',
      categoryFolder: '',
      filePath: '',
      lang: 'ko',
      existsOnDisk: false,
      frontmatter: {
        title: '',
        date: '',
        draft: false,
        categories: [],
        tags: [],
        description: '',
        math: true,
        mermaid: false,
        comments: true
      },
      content: '',
      files: [],
      dirty: false
    },
    layout: localStorage.getItem('hugodex_editor_layout') || 'both',
    wordWrap: localStorage.getItem('hugodex_editor_wrap') !== '0',
    showGutter: localStorage.getItem('hugodex_editor_gutter') !== '0',
    syncScroll: localStorage.getItem('hugodex_editor_sync') !== '0',
    inspectorOpen: localStorage.getItem('hugodex_editor_inspector') === '1',
    autoSaveTimer: null,
    previewTimer: null,
    gutterTimer: null,
    syncingFrom: null,
    confirmResolve: null,
    postSession: 0,
    editVersion: 0,
    mermaidRenderGen: 0
  };

  var el = {};
  var mirrorEl = null;

  function cacheElements() {
    var ids = [
      'sidebarToggleBtn', 'blogHomeLink', 'currentCategoryDisplay',
      'langSeg', 'langKoBtn', 'langEnBtn',
      'syncStatusDot', 'syncStatusText', 'savePostBtn',
      'inspectorToggleBtn', 'themeToggleBtn',
      'sidebarPane', 'postSearchInput', 'newPostBtn', 'sidebarTagBar', 'postList', 'sidebarCount',
      'formatBar', 'uploadImageBtn', 'imageFileInput', 'insertMenuBtn', 'insertMenu',
      'emptyCanvas', 'emptyNewPostBtn',
      'splitWorkspace', 'editorPane', 'postTitleInput', 'docMetaSummary',
      'editorSurface', 'lineGutter', 'markdownEditor',
      'splitDivider', 'previewPane', 'previewScroll', 'livePreview',
      'statusBar', 'cursorPos', 'wordCount', 'readTime',
      'gutterToggleBtn', 'wrapToggleBtn', 'syncScrollBtn',
      'inspectorPane', 'inspectorCloseBtn', 'visPublicBtn', 'visHiddenBtn',
      'postDateInput', 'deleteLangBtn',
      'postCategoryInput', 'categorySuggestions', 'postTagsInput', 'tagPreviewChips',
      'postDescInput', 'postMathCheck', 'postMermaidCheck', 'postCommentsCheck',
      'assetCount', 'drawerUploadBtn', 'assetsGrid', 'filePathDisplay', 'deletePostBtn',
      'newPostModal', 'newPostTitle', 'newPostSlug', 'newPostSlugHint', 'newPostCategory', 'newPostLang', 'newPostError', 'submitNewPostBtn',
      'confirmModal', 'confirmModalTitle', 'confirmMessage', 'confirmCloseBtn', 'confirmCancelBtn', 'confirmOkBtn',
      'toastBar'
    ];
    ids.forEach(function (id) { el[id] = document.getElementById(id); });
  }

  /* ── Init ───────────────────────────────────────────────── */
  function init() {
    cacheElements();
    applyLayout(state.layout);
    applyWrap(state.wordWrap);
    applyGutter(state.showGutter);
    applySyncScroll(state.syncScroll);
    applyInspector(state.inspectorOpen);
    bindEvents();
    bindShortcuts();
    setupDragDropAndPaste();
    setupSplitter();
    setupScrollSync();
    checkServerStatus();

    fetchPosts().then(function (posts) {
      var params = new URLSearchParams(window.location.search);
      var reqSlug = params.get('slug');
      var reqLang = params.get('lang') === 'en' ? 'en' : 'ko';

      if (reqSlug) {
        loadPost(reqSlug, reqLang);
      } else if (posts.length > 0) {
        loadPost(posts[0].slug, posts[0].lang || 'ko');
      } else {
        resetEditor();
      }
    });
  }

  function checkServerStatus() {
    fetch('/api/status')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (info) {
        if (info && info.has_build && el.blogHomeLink) {
          el.blogHomeLink.style.display = 'inline-flex';
        }
      })
      .catch(function () {});
  }

  /* ── Events ─────────────────────────────────────────────── */
  function bindEvents() {
    el.sidebarToggleBtn.addEventListener('click', function () {
      el.sidebarPane.classList.toggle('collapsed');
      scheduleGutter();
    });

    el.inspectorToggleBtn.addEventListener('click', function () {
      applyInspector(!state.inspectorOpen);
    });
    el.inspectorCloseBtn.addEventListener('click', function () {
      applyInspector(false);
    });
    el.docMetaSummary.addEventListener('click', function () {
      applyInspector(!state.inspectorOpen);
    });

    el.themeToggleBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      schedulePreview(0);
    });

    el.newPostBtn.addEventListener('click', openNewPostModal);
    el.emptyNewPostBtn.addEventListener('click', openNewPostModal);
    el.savePostBtn.addEventListener('click', function () { savePost(false); });
    el.deletePostBtn.addEventListener('click', function () { deletePost(state.currentPost.slug); });
    el.deleteLangBtn.addEventListener('click', deleteCurrentLanguage);

    el.visPublicBtn.addEventListener('click', function () { setVisibility(false); });
    el.visHiddenBtn.addEventListener('click', function () { setVisibility(true); });

    el.langKoBtn.addEventListener('click', function () { switchLanguage('ko'); });
    el.langEnBtn.addEventListener('click', function () { switchLanguage('en'); });

    el.postSearchInput.addEventListener('input', renderSidebar);
    document.querySelectorAll('.sidebar-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        state.sidebarMode = tab.getAttribute('data-mode') || 'posts';
        document.querySelectorAll('.sidebar-tab').forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderSidebar();
      });
    });

    // Metadata inputs
    el.postTitleInput.addEventListener('input', function () {
      state.currentPost.frontmatter.title = el.postTitleInput.value;
      markDirty();
      schedulePreview(120);
    });
    el.postCategoryInput.addEventListener('input', function () {
      var val = el.postCategoryInput.value.trim();
      state.currentPost.frontmatter.categories = val ? [val] : [];
      updateDocMetaSummary();
      markDirty();
    });
    el.postTagsInput.addEventListener('input', function () {
      state.currentPost.frontmatter.tags = parseTags(el.postTagsInput.value);
      renderTagPreviewChips();
      updateDocMetaSummary();
      markDirty();
    });
    el.postDateInput.addEventListener('input', function () {
      state.currentPost.frontmatter.date = el.postDateInput.value.trim();
      markDirty();
    });
    el.postDescInput.addEventListener('input', function () {
      state.currentPost.frontmatter.description = el.postDescInput.value;
      markDirty();
    });
    el.postMathCheck.addEventListener('change', function () {
      state.currentPost.frontmatter.math = el.postMathCheck.checked;
      markDirty();
      schedulePreview(0);
    });
    el.postMermaidCheck.addEventListener('change', function () {
      state.currentPost.frontmatter.mermaid = el.postMermaidCheck.checked;
      markDirty();
      schedulePreview(0);
    });
    el.postCommentsCheck.addEventListener('change', function () {
      state.currentPost.frontmatter.comments = el.postCommentsCheck.checked;
      markDirty();
    });

    // Uploads
    el.drawerUploadBtn.addEventListener('click', function () { el.imageFileInput.click(); });
    el.uploadImageBtn.addEventListener('click', function () { el.imageFileInput.click(); });
    el.imageFileInput.addEventListener('change', function (e) {
      if (e.target.files && e.target.files.length) {
        Array.prototype.forEach.call(e.target.files, uploadFile);
        el.imageFileInput.value = '';
      }
    });

    // Editor input & cursor
    el.markdownEditor.addEventListener('input', function () {
      state.currentPost.content = el.markdownEditor.value;
      markDirty();
      updateMetrics();
      scheduleGutter();
      schedulePreview(130);
    });
    el.markdownEditor.addEventListener('keydown', handleEditorKeydown);
    el.markdownEditor.addEventListener('click', updateCursorPos);
    el.markdownEditor.addEventListener('keyup', updateCursorPos);
    el.markdownEditor.addEventListener('scroll', function () {
      el.lineGutter.scrollTop = el.markdownEditor.scrollTop;
    });

    // Format bar
    el.formatBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.tb-btn');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      if (action) {
        e.preventDefault();
        handleToolbarAction(action);
      }
    });

    // Single Insert Popover
    el.insertMenuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !el.insertMenu.classList.contains('show');
      if (open) {
        var rect = el.insertMenuBtn.getBoundingClientRect();
        el.insertMenu.style.top = (rect.bottom + 6) + 'px';
        el.insertMenu.style.left = Math.max(8, Math.min(rect.right - 316, window.innerWidth - 324)) + 'px';
        el.insertMenu.classList.add('show');
        el.insertMenuBtn.setAttribute('aria-expanded', 'true');
      } else {
        closeInsertMenu();
      }
    });

    el.insertMenu.addEventListener('click', function (e) {
      var item = e.target.closest('.pop-item');
      if (!item) return;
      var kind = item.getAttribute('data-insert');
      var callout = item.getAttribute('data-callout');
      var lang = item.getAttribute('data-code-lang');
      closeInsertMenu();

      if (lang) {
        insertCodeBlock(lang);
      } else if (callout) {
        var titles = state.currentPost.lang === 'en' ? CALLOUT_TITLES_EN : CALLOUT_TITLES_KO;
        var body = state.currentPost.lang === 'en' ? 'Write content here.' : '내용을 입력하세요.';
        insertBlock('\n{{< callout type="' + callout + '" title="' + titles[callout] + '" >}}\n' + body + '\n{{< /callout >}}\n');
      } else if (kind === 'table') {
        insertBlock('\n| 항목 | 설명 | 비고 |\n| :--- | :--- | :--- |\n| A | 내용 | - |\n| B | 내용 | - |\n\n');
      } else if (kind === 'math') {
        if (!el.postMathCheck.checked) {
          el.postMathCheck.checked = true;
          state.currentPost.frontmatter.math = true;
        }
        insertBlock('\n$$\n\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}\n$$\n');
      } else if (kind === 'mermaid') {
        if (!el.postMermaidCheck.checked) {
          el.postMermaidCheck.checked = true;
          state.currentPost.frontmatter.mermaid = true;
        }
        insertBlock('\n```mermaid\ngraph TD\n    A[Start] --> B{Condition}\n    B -- Yes --> C[Branch A]\n    B -- No --> D[Branch B]\n```\n');
      } else if (kind === 'tabs') {
        insertBlock('\n{{< tabs >}}\n{{< tab name="Tab 1" >}}\n첫 번째 탭 내용\n{{< /tab >}}\n{{< tab name="Tab 2" >}}\n두 번째 탭 내용\n{{< /tab >}}\n{{< /tabs >}}\n');
      } else if (kind === 'svg') {
        insertBlock(
          '\n<svg viewBox="0 0 480 108" width="100%" xmlns="http://www.w3.org/2000/svg">\n' +
          '  <rect x="8" y="20" width="124" height="68" rx="10" fill="var(--bg-secondary, #f5f5f4)" stroke="var(--hairline-strong, rgba(24,24,27,0.16))" stroke-width="1"/>\n' +
          '  <text x="70" y="59" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-primary, #18181b)">Client</text>\n' +
          '  <line x1="138" y1="54" x2="174" y2="54" stroke="var(--text-muted, #71717a)" stroke-width="1.5" stroke-dasharray="4 4"/>\n' +
          '  <rect x="178" y="20" width="124" height="68" rx="10" fill="var(--info-soft, rgba(55,48,163,0.08))" stroke="var(--info, #3730a3)" stroke-width="1.25"/>\n' +
          '  <text x="240" y="59" text-anchor="middle" font-size="13" font-weight="600" fill="var(--info, #3730a3)">Server</text>\n' +
          '  <line x1="308" y1="54" x2="344" y2="54" stroke="var(--text-muted, #71717a)" stroke-width="1.5"/>\n' +
          '  <rect x="348" y="20" width="124" height="68" rx="10" fill="var(--bg-secondary, #f5f5f4)" stroke="var(--hairline-strong, rgba(24,24,27,0.16))" stroke-width="1"/>\n' +
          '  <text x="410" y="59" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text-primary, #18181b)">DB</text>\n' +
          '</svg>\n'
        );
      } else if (kind === 'widget') {
        var uid = 'w' + Math.floor(Math.random() * 10000);
        insertBlock(
          '\n<div class="interactive-widget">\n' +
          '  <div style="display:flex;gap:0.65rem;align-items:center;margin-bottom:0.65rem;">\n' +
          '    <label for="' + uid + 'Range" style="font-size:0.82rem;">Amplitude</label>\n' +
          '    <input type="range" id="' + uid + 'Range" min="10" max="90" value="45">\n' +
          '    <span id="' + uid + 'Val" style="font-family:monospace;font-weight:600;">45</span>\n' +
          '  </div>\n' +
          '  <canvas id="' + uid + 'Canvas" width="480" height="80" style="width:100%;max-width:480px;height:80px;background:#18181b;border-radius:8px;display:block;"></canvas>\n' +
          '  <script>\n' +
          '    (function(){\n' +
          '      var c = document.getElementById("' + uid + 'Canvas");\n' +
          '      if (!c) return;\n' +
          '      var ctx = c.getContext("2d");\n' +
          '      var r = document.getElementById("' + uid + 'Range");\n' +
          '      var v = document.getElementById("' + uid + 'Val");\n' +
          '      function draw(){\n' +
          '        var amp = Number(r.value);\n' +
          '        v.textContent = amp;\n' +
          '        ctx.clearRect(0,0,c.width,c.height);\n' +
          '        ctx.strokeStyle = "rgba(255,255,255,0.08)";\n' +
          '        ctx.lineWidth = 1;\n' +
          '        ctx.beginPath(); ctx.moveTo(0,40); ctx.lineTo(c.width,40); ctx.stroke();\n' +
          '        ctx.strokeStyle = "#60a5fa";\n' +
          '        ctx.lineWidth = 2;\n' +
          '        ctx.beginPath();\n' +
          '        for (var x=0; x<c.width; x++) {\n' +
          '          var y = 40 + Math.sin(x*0.045) * (amp*0.38);\n' +
          '          x === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);\n' +
          '        }\n' +
          '        ctx.stroke();\n' +
          '      }\n' +
          '      r.oninput = draw;\n' +
          '      draw();\n' +
          '    })();\n' +
          '  <\/script>\n' +
          '</div>\n'
        );
      }
    });

    // Layout mode buttons
    document.querySelectorAll('[data-layout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLayout(btn.getAttribute('data-layout'));
        scheduleGutter();
      });
    });

    // Status bar toggles
    el.gutterToggleBtn.addEventListener('click', function () { applyGutter(!state.showGutter); });
    el.wrapToggleBtn.addEventListener('click', function () { applyWrap(!state.wordWrap); });
    el.syncScrollBtn.addEventListener('click', function () { applySyncScroll(!state.syncScroll); });

    // Preview interactions (copy code & tabs)
    el.livePreview.addEventListener('click', function (e) {
      var copyBtn = e.target.closest('.copy-code-btn');
      if (copyBtn) {
        var block = copyBtn.closest('.code-block');
        var code = block ? block.querySelector('pre code') : null;
        if (!code || !navigator.clipboard) return;
        navigator.clipboard.writeText(code.textContent.replace(/\n$/, '')).then(function () {
          var span = copyBtn.querySelector('.copy-text');
          var orig = span ? span.textContent : '';
          if (span) span.textContent = '복사됨';
          copyBtn.classList.add('copied');
          setTimeout(function () {
            if (span) span.textContent = orig;
            copyBtn.classList.remove('copied');
          }, 1400);
        });
        return;
      }
      var tabBtn = e.target.closest('.tab-btn');
      if (tabBtn) {
        var container = tabBtn.closest('.tabs-container');
        if (!container) return;
        var idx = parseInt(tabBtn.getAttribute('data-tab-idx'), 10);
        container.querySelectorAll('.tab-btn').forEach(function (b, i) { b.classList.toggle('active', i === idx); });
        container.querySelectorAll('.tab-pane').forEach(function (p, i) { p.classList.toggle('active', i === idx); });
      }
    });

    document.addEventListener('click', function (e) {
      if (!el.insertMenu.contains(e.target) && !el.insertMenuBtn.contains(e.target)) {
        closeInsertMenu();
      }
    });
    window.addEventListener('resize', function () {
      closeInsertMenu();
      scheduleGutter();
    });

    // New post modal
    el.newPostTitle.addEventListener('input', function () {
      if (!el.newPostSlug.dataset.manual) {
        var auto = el.newPostTitle.value
          .toLowerCase()
          .replace(/[^a-z0-9\s-_]/g, '')
          .trim()
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-');
        if (auto) {
          el.newPostSlug.value = auto;
        }
      }
      updateNewPostPathHint();
    });
    el.newPostSlug.addEventListener('input', function () {
      el.newPostSlug.dataset.manual = el.newPostSlug.value ? '1' : '';
      updateNewPostPathHint();
    });
    el.newPostCategory.addEventListener('input', updateNewPostPathHint);
    el.submitNewPostBtn.addEventListener('click', submitNewPost);
    [el.newPostTitle, el.newPostSlug, el.newPostCategory].forEach(function (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          submitNewPost();
        }
      });
    });
    el.newPostModal.querySelectorAll('.modal-close-btn, .modal-cancel-btn').forEach(function (b) {
      b.addEventListener('click', function () { el.newPostModal.classList.remove('active'); });
    });
    el.newPostModal.addEventListener('click', function (e) {
      if (e.target === el.newPostModal) el.newPostModal.classList.remove('active');
    });

    // Confirm modal
    el.confirmCloseBtn.addEventListener('click', function () { resolveConfirm(false); });
    el.confirmCancelBtn.addEventListener('click', function () { resolveConfirm(false); });
    el.confirmOkBtn.addEventListener('click', function () { resolveConfirm(true); });
    el.confirmModal.addEventListener('click', function (e) {
      if (e.target === el.confirmModal) resolveConfirm(false);
    });

    window.addEventListener('beforeunload', function (e) {
      if (state.currentPost.dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  function closeInsertMenu() {
    el.insertMenu.classList.remove('show');
    el.insertMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function bindShortcuts() {
    window.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      var mod = e.metaKey || e.ctrlKey;
      var key = (e.key || '').toLowerCase();

      if (key === 'escape') {
        closeInsertMenu();
        el.newPostModal.classList.remove('active');
        resolveConfirm(false);
        return;
      }

      if (mod && e.shiftKey && key === 'b') {
        e.preventDefault();
        el.sidebarPane.classList.toggle('collapsed');
        scheduleGutter();
      } else if (mod && key === '.') {
        e.preventDefault();
        if (state.currentPost.slug) applyInspector(!state.inspectorOpen);
      } else if (mod && key === 's') {
        e.preventDefault();
        savePost(false);
      } else if (mod && key === '\\') {
        e.preventDefault();
        var order = ['both', 'editor', 'preview'];
        var next = order[(order.indexOf(state.layout) + 1) % order.length];
        applyLayout(next);
        scheduleGutter();
      } else if (document.activeElement === el.markdownEditor && mod && key === 'b') {
        e.preventDefault();
        handleToolbarAction('bold');
      } else if (document.activeElement === el.markdownEditor && mod && key === 'i') {
        e.preventDefault();
        handleToolbarAction('italic');
      } else if (document.activeElement === el.markdownEditor && mod && key === 'k') {
        e.preventDefault();
        handleToolbarAction('link');
      }
    });
  }

  function handleEditorKeydown(e) {
    if (e.isComposing) return;
    var area = el.markdownEditor;
    var start = area.selectionStart;
    var end = area.selectionEnd;
    var val = area.value;

    if (e.key === 'Tab') {
      e.preventDefault();
      var lineStart = val.lastIndexOf('\n', start - 1) + 1;
      var lineEnd = val.indexOf('\n', end);
      if (lineEnd === -1) lineEnd = val.length;

      if (start !== end || e.shiftKey) {
        var block = val.slice(lineStart, lineEnd);
        var lines = block.split('\n');
        var deltaStart = 0;
        var deltaTotal = 0;
        var out = lines.map(function (ln, idx) {
          if (e.shiftKey) {
            var rm = ln.match(/^( {1,2}|\t)/);
            if (rm) {
              var n = rm[0].length;
              if (idx === 0) deltaStart = -n;
              deltaTotal -= n;
              return ln.slice(n);
            }
            return ln;
          } else {
            if (idx === 0) deltaStart = 2;
            deltaTotal += 2;
            return '  ' + ln;
          }
        }).join('\n');
        replaceRange(lineStart, lineEnd, out, Math.max(lineStart, start + deltaStart), Math.max(lineStart, end + deltaTotal));
      } else {
        replaceRange(start, end, '  ', start + 2, start + 2);
      }
      return;
    }

    if (e.key === 'Enter' && start === end && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      var ls = val.lastIndexOf('\n', start - 1) + 1;
      var currentLine = val.slice(ls, start);
      var mList = currentLine.match(/^(\s*)([-*+] \[[ xX]\] |[-*+] |\d+\. |> )(.*)$/);
      if (mList) {
        var indent = mList[1];
        var marker = mList[2];
        var rest = mList[3];
        e.preventDefault();
        if (!rest.trim()) {
          replaceRange(ls, start, '', ls, ls);
        } else {
          var nextMarker = marker;
          if (/^\d+\. /.test(marker)) {
            nextMarker = (parseInt(marker, 10) + 1) + '. ';
          } else if (/^[-*+] \[[ xX]\] /.test(marker)) {
            nextMarker = marker.replace(/\[[xX]\]/, '[ ]');
          }
          var ins = '\n' + indent + nextMarker;
          replaceRange(start, end, ins, start + ins.length, start + ins.length);
        }
      }
    }
  }

  /* ── Layout / Panels ────────────────────────────────────── */
  function applyLayout(layout) {
    if (layout !== 'editor' && layout !== 'both' && layout !== 'preview') layout = 'both';
    state.layout = layout;
    el.splitWorkspace.setAttribute('data-layout', layout);
    document.querySelectorAll('[data-layout]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-layout') === layout);
    });
    localStorage.setItem('hugodex_editor_layout', layout);
  }

  function applyInspector(open) {
    state.inspectorOpen = Boolean(open && state.currentPost.slug);
    el.inspectorPane.classList.toggle('collapsed', !state.inspectorOpen);
    el.inspectorToggleBtn.classList.toggle('active', state.inspectorOpen);
    el.inspectorToggleBtn.setAttribute('aria-expanded', String(state.inspectorOpen));
    localStorage.setItem('hugodex_editor_inspector', state.inspectorOpen ? '1' : '0');
    if (state.inspectorOpen) renderAssets();
    scheduleGutter();
  }

  function applyWrap(wrap) {
    state.wordWrap = wrap;
    el.markdownEditor.setAttribute('wrap', wrap ? 'soft' : 'off');
    el.markdownEditor.classList.toggle('no-wrap', !wrap);
    el.wrapToggleBtn.classList.toggle('active', wrap);
    localStorage.setItem('hugodex_editor_wrap', wrap ? '1' : '0');
    scheduleGutter();
  }

  function applyGutter(show) {
    state.showGutter = show;
    el.lineGutter.classList.toggle('hidden', !show);
    el.gutterToggleBtn.classList.toggle('active', show);
    localStorage.setItem('hugodex_editor_gutter', show ? '1' : '0');
    scheduleGutter();
  }

  function applySyncScroll(on) {
    state.syncScroll = on;
    el.syncScrollBtn.classList.toggle('active', on);
    localStorage.setItem('hugodex_editor_sync', on ? '1' : '0');
  }

  function setupSplitter() {
    var dragging = false;
    el.splitDivider.addEventListener('pointerdown', function (e) {
      dragging = true;
      el.splitDivider.classList.add('dragging');
      el.splitDivider.setPointerCapture(e.pointerId);
      document.body.style.userSelect = 'none';
    });
    el.splitDivider.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var rect = el.splitWorkspace.getBoundingClientRect();
      var pct = ((e.clientX - rect.left) / rect.width) * 100;
      pct = Math.max(25, Math.min(75, pct));
      el.splitWorkspace.style.setProperty('--editor-basis', pct.toFixed(2) + '%');
      scheduleGutter();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      el.splitDivider.classList.remove('dragging');
      document.body.style.userSelect = '';
    }
    el.splitDivider.addEventListener('pointerup', endDrag);
    el.splitDivider.addEventListener('pointercancel', endDrag);
    el.splitDivider.addEventListener('dblclick', function () {
      el.splitWorkspace.style.setProperty('--editor-basis', '50%');
      scheduleGutter();
    });
  }

  function setupScrollSync() {
    el.markdownEditor.addEventListener('scroll', function () {
      if (!state.syncScroll || state.layout !== 'both' || state.syncingFrom === 'preview') return;
      state.syncingFrom = 'editor';
      var maxSrc = el.markdownEditor.scrollHeight - el.markdownEditor.clientHeight;
      var maxDst = el.previewScroll.scrollHeight - el.previewScroll.clientHeight;
      if (maxSrc > 0 && maxDst > 0) {
        el.previewScroll.scrollTop = (el.markdownEditor.scrollTop / maxSrc) * maxDst;
      }
      requestAnimationFrame(function () { state.syncingFrom = null; });
    });

    el.previewScroll.addEventListener('scroll', function () {
      if (!state.syncScroll || state.layout !== 'both' || state.syncingFrom === 'editor') return;
      state.syncingFrom = 'preview';
      var maxSrc = el.previewScroll.scrollHeight - el.previewScroll.clientHeight;
      var maxDst = el.markdownEditor.scrollHeight - el.markdownEditor.clientHeight;
      if (maxSrc > 0 && maxDst > 0) {
        el.markdownEditor.scrollTop = (el.previewScroll.scrollTop / maxSrc) * maxDst;
      }
      requestAnimationFrame(function () { state.syncingFrom = null; });
    });
  }

  /* ── Line Numbers & Metrics ─────────────────────────────── */
  function ensureMirror() {
    if (mirrorEl) return mirrorEl;
    mirrorEl = document.createElement('div');
    mirrorEl.style.position = 'fixed';
    mirrorEl.style.top = '-99999px';
    mirrorEl.style.left = '-99999px';
    mirrorEl.style.visibility = 'hidden';
    mirrorEl.style.pointerEvents = 'none';
    mirrorEl.style.whiteSpace = 'pre-wrap';
    mirrorEl.style.wordWrap = 'break-word';
    mirrorEl.style.overflowWrap = 'break-word';
    document.body.appendChild(mirrorEl);
    return mirrorEl;
  }

  function scheduleGutter() {
    if (!state.showGutter) return;
    clearTimeout(state.gutterTimer);
    state.gutterTimer = setTimeout(updateGutter, 20);
  }

  function updateGutter() {
    if (!state.showGutter) return;
    var area = el.markdownEditor;
    var lines = area.value.split('\n');
    if (!state.wordWrap) {
      var simple = [];
      for (var i = 1; i <= lines.length; i++) simple.push('<span class="ln-row">' + i + '</span>');
      el.lineGutter.innerHTML = simple.join('');
      el.lineGutter.scrollTop = area.scrollTop;
      return;
    }

    var cs = window.getComputedStyle(area);
    var innerW = area.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (innerW <= 0) return;

    var mirror = ensureMirror();
    mirror.style.width = innerW + 'px';
    mirror.style.fontFamily = cs.fontFamily;
    mirror.style.fontSize = cs.fontSize;
    mirror.style.lineHeight = cs.lineHeight;
    mirror.style.tabSize = cs.tabSize;
    mirror.style.letterSpacing = cs.letterSpacing;

    var html = '';
    for (var j = 0; j < lines.length; j++) {
      mirror.textContent = lines[j] || ' ';
      var h = mirror.offsetHeight;
      html += '<span class="ln-row" style="height:' + h + 'px">' + (j + 1) + '</span>';
    }
    el.lineGutter.innerHTML = html;
    el.lineGutter.scrollTop = area.scrollTop;
  }

  function updateCursorPos() {
    var area = el.markdownEditor;
    var before = area.value.slice(0, area.selectionStart);
    var lines = before.split('\n');
    el.cursorPos.textContent = 'Ln ' + lines.length + ', Col ' + (lines[lines.length - 1].length + 1);
  }

  function updateMetrics() {
    var text = el.markdownEditor.value;
    var chars = text.replace(/\s+/g, '').length;
    var words = text.trim() ? text.trim().split(/\s+/).length : 0;
    var mins = Math.max(1, Math.round(chars / 500));
    el.wordCount.textContent = words + '단어';
    el.readTime.textContent = mins + '분';
    updateCursorPos();
  }

  /* ── API Calls ──────────────────────────────────────────── */
  async function fetchPosts() {
    try {
      var res = await fetch('/api/posts');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      state.posts = Array.isArray(data) ? data : [];
      updateCategorySuggestions();
      renderSidebar();
      return state.posts;
    } catch (err) {
      el.postList.innerHTML = '<div class="empty-placeholder">서버에 연결할 수 없습니다.</div>';
      showToast('목록 로드 실패', 'error');
      return [];
    }
  }

  async function loadPost(slug, lang) {
    if (!slug) return;
    clearTimeout(state.autoSaveTimer);
    lang = lang === 'en' ? 'en' : 'ko';

    try {
      setSyncStatus('불러오는 중', 'synced');
      var res = await fetch('/api/posts/' + encodeURIComponent(slug) + '?lang=' + encodeURIComponent(lang));
      if (!res.ok) {
        if (res.status === 404 && lang === 'en') {
          var ok = await askConfirm('영문 버전 생성', '\'' + slug + '\'의 영문 파일(index.en.md)이 없습니다. 새로 작성할까요?', '작성');
          if (!ok) {
            updateLangUI(state.currentPost.lang);
            setSyncStatus(state.currentPost.dirty ? '미저장' : '저장됨', state.currentPost.dirty ? 'dirty' : 'synced');
            return;
          }
          state.currentPost.slug = slug;
          state.currentPost.lang = 'en';
          state.currentPost.existsOnDisk = false;
          state.currentPost.frontmatter = Object.assign({}, state.currentPost.frontmatter, {
            title: state.currentPost.frontmatter.title || slug
          });
          state.postSession++;
          state.editVersion++;
          state.currentPost.content = '';
          state.currentPost.dirty = true;
          populateForm();
          updateUrl(slug, 'en');
          setSyncStatus('미저장', 'dirty');
          schedulePreview(0);
          return;
        }
        throw new Error('HTTP ' + res.status);
      }

      var data = await res.json();
      var fm = data.frontmatter || {};
      var cat = getSingleCategory(fm);
      fm.categories = cat ? [cat] : [];

      state.postSession++;
      state.editVersion++;
      state.currentPost = {
        slug: slug,
        folder: data.folder || slug,
        categoryFolder: data.category_folder || '',
        filePath: data.file_path || ('content/posts/' + slug + '/' + (lang === 'en' ? 'index.en.md' : 'index.md')),
        lang: lang,
        existsOnDisk: true,
        frontmatter: {
          title: fm.title || '',
          date: fm.date || '',
          draft: Boolean(fm.draft),
          categories: fm.categories,
          tags: Array.isArray(fm.tags) ? fm.tags : (fm.tags ? [String(fm.tags)] : []),
          description: fm.description || '',
          math: fm.math !== false,
          mermaid: Boolean(fm.mermaid),
          comments: fm.comments !== false
        },
        content: data.content || '',
        files: Array.isArray(data.files) ? data.files : [],
        dirty: false
      };

      populateForm();
      updateUrl(slug, lang);
      renderSidebar();
      renderAssets();
      updateMetrics();
      updateGutter();
      schedulePreview(0);
      setSyncStatus('저장됨', 'synced');
    } catch (err) {
      showToast('불러오기 실패: ' + err.message, 'error');
      setSyncStatus('오류', 'error');
    }
  }

  async function savePost(isAuto) {
    if (!state.currentPost.slug) return false;
    clearTimeout(state.autoSaveTimer);
    syncStateFromForm();
    var targetSlug = state.currentPost.slug;
    var targetLang = state.currentPost.lang;
    var sentSession = state.postSession;
    var sentVersion = state.editVersion;
    setSyncStatus('저장 중', 'dirty');

    var payload = {
      frontmatter: state.currentPost.frontmatter,
      content: state.currentPost.content,
      lang: targetLang
    };

    try {
      var res = await fetch('/api/posts/' + encodeURIComponent(targetSlug), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        var txt = await res.text();
        throw new Error('HTTP ' + res.status + ' ' + txt);
      }
      var resData = await res.json().catch(function () { return {}; });
      var isSameSession = state.postSession === sentSession && state.currentPost.slug === targetSlug && state.currentPost.lang === targetLang;
      var isLatestEdit = isSameSession && state.editVersion === sentVersion;
      if (isSameSession) {
        state.currentPost.existsOnDisk = true;
        if (resData.folder) state.currentPost.folder = resData.folder;
        if (typeof resData.category_folder === 'string') state.currentPost.categoryFolder = resData.category_folder;
        if (resData.file_path) state.currentPost.filePath = resData.file_path;
        updateCategoryBreadcrumb();
        el.filePathDisplay.textContent = state.currentPost.filePath;
      }
      if (isLatestEdit) {
        state.currentPost.dirty = false;
        setSyncStatus(isAuto ? '자동 저장됨' : '저장됨', 'synced');
      }
      if (!isAuto) showToast(isSameSession ? '저장됨' : ('저장됨: ' + targetSlug), 'success');
      await fetchPosts();
      if (state.postSession === sentSession && state.currentPost.slug === targetSlug && state.currentPost.lang === targetLang) {
        updateLangUI(state.currentPost.lang);
        updateDeleteLangVisibility();
      }
      return true;
    } catch (err) {
      if (state.postSession === sentSession && state.currentPost.slug === targetSlug && state.currentPost.lang === targetLang && state.editVersion === sentVersion) {
        setSyncStatus('저장 실패', 'error');
      }
      showToast('저장 실패 (' + targetSlug + '): ' + err.message, 'error');
      return false;
    }
  }

  async function deletePost(slug) {
    if (!slug) return;
    var ok = await askConfirm('글 삭제', (state.currentPost.filePath ? state.currentPost.filePath.replace(/\/[^/]+$/, '/') : ('content/posts/' + slug + '/')) + ' 폴더와 모든 파일을 삭제합니다.', '삭제', true);
    if (!ok) return;
    clearTimeout(state.autoSaveTimer);
    try {
      var res = await fetch('/api/posts/' + encodeURIComponent(slug), { method: 'DELETE' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      showToast('삭제됨', 'success');
      resetEditor();
      var list = await fetchPosts();
      if (list.length > 0) await loadPost(list[0].slug, list[0].lang || 'ko');
    } catch (err) {
      showToast('삭제 실패: ' + err.message, 'error');
    }
  }

  async function deleteCurrentLanguage() {
    var slug = state.currentPost.slug;
    var lang = state.currentPost.lang;
    if (!slug) return;
    var fname = lang === 'en' ? 'index.en.md' : 'index.md';
    var ok = await askConfirm('언어 파일 삭제', fname + ' 파일을 삭제합니다.', '삭제', true);
    if (!ok) return;
    clearTimeout(state.autoSaveTimer);
    try {
      var res = await fetch('/api/posts/' + encodeURIComponent(slug) + '?lang=' + encodeURIComponent(lang), { method: 'DELETE' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      showToast(fname + ' 삭제됨', 'success');
      await fetchPosts();
      await loadPost(slug, lang === 'en' ? 'ko' : 'en');
    } catch (err) {
      showToast('삭제 실패: ' + err.message, 'error');
    }
  }

  async function uploadFile(file) {
    if (!state.currentPost.slug) {
      showToast('먼저 글을 선택하세요.', 'info');
      return;
    }
    var fd = new FormData();
    fd.append('file', file);
    try {
      var res = await fetch('/api/upload/' + encodeURIComponent(state.currentPost.slug), {
        method: 'POST',
        body: fd
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      var filename = data.filename || file.name;
      state.currentPost.files = data.files || state.currentPost.files;
      el.assetCount.textContent = String(state.currentPost.files.length);
      renderAssets();

      if (IMAGE_EXTS.test(filename)) {
        insertBlock('\n![' + filename.replace(/\.[^.]+$/, '') + '](' + filename + ')\n');
      } else {
        insertBlock('[' + filename + '](' + filename + ')');
      }
      showToast('업로드됨: ' + filename, 'success');
      fetchPosts();
    } catch (err) {
      showToast('업로드 실패: ' + err.message, 'error');
    }
  }

  async function deleteAsset(filename) {
    var slug = state.currentPost.slug;
    if (!slug) return;
    var ok = await askConfirm('파일 삭제', filename + ' 파일을 삭제합니다.', '삭제', true);
    if (!ok) return;
    try {
      var res = await fetch('/api/posts/' + encodeURIComponent(slug) + '/files/' + encodeURIComponent(filename), {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      state.currentPost.files = data.files || [];
      el.assetCount.textContent = String(state.currentPost.files.length);
      renderAssets();
      schedulePreview(0);
      fetchPosts();
      showToast('파일 삭제됨', 'success');
    } catch (err) {
      showToast('파일 삭제 실패', 'error');
    }
  }

  /* ── Form & State Sync ──────────────────────────────────── */
  function populateForm() {
    var cp = state.currentPost;
    var fm = cp.frontmatter;
    var hasSlug = Boolean(cp.slug);

    updateCategoryBreadcrumb();
    el.langSeg.style.display = hasSlug ? 'inline-flex' : 'none';
    el.savePostBtn.style.display = hasSlug ? 'inline-flex' : 'none';
    el.savePostBtn.classList.toggle('is-dirty', Boolean(cp.dirty));
    el.inspectorToggleBtn.style.display = hasSlug ? 'inline-flex' : 'none';
    el.formatBar.style.display = hasSlug ? 'flex' : 'none';
    el.splitWorkspace.style.display = hasSlug ? 'flex' : 'none';
    el.statusBar.style.display = hasSlug ? 'flex' : 'none';
    el.emptyCanvas.style.display = hasSlug ? 'none' : 'flex';

    if (!hasSlug) {
      el.inspectorPane.classList.add('collapsed');
      return;
    }

    el.inspectorPane.classList.toggle('collapsed', !state.inspectorOpen);
    el.inspectorToggleBtn.classList.toggle('active', state.inspectorOpen);
    el.filePathDisplay.textContent = cp.filePath || ('content/posts/' + (cp.folder || cp.slug) + '/' + (cp.lang === 'en' ? 'index.en.md' : 'index.md'));

    el.postTitleInput.value = fm.title || '';
    el.postCategoryInput.value = getSingleCategory(fm);
    el.postTagsInput.value = Array.isArray(fm.tags) ? fm.tags.join(', ') : '';
    el.postDateInput.value = fm.date || '';
    el.postDescInput.value = fm.description || '';
    el.postMathCheck.checked = fm.math !== false;
    el.postMermaidCheck.checked = Boolean(fm.mermaid);
    el.postCommentsCheck.checked = fm.comments !== false;
    el.markdownEditor.value = cp.content || '';
    el.assetCount.textContent = String(cp.files.length);

    updateVisibilityUI(Boolean(fm.draft));
    updateLangUI(cp.lang);
    updateDeleteLangVisibility();
    renderTagPreviewChips();
    updateDocMetaSummary();
  }

  function syncStateFromForm() {
    var fm = state.currentPost.frontmatter;
    fm.title = el.postTitleInput.value.trim() || state.currentPost.slug;
    var cat = el.postCategoryInput.value.trim();
    fm.categories = cat ? [cat] : [];
    fm.tags = parseTags(el.postTagsInput.value);
    fm.date = el.postDateInput.value.trim() || formatISODate(new Date());
    fm.description = el.postDescInput.value.trim();
    fm.math = el.postMathCheck.checked;
    fm.mermaid = el.postMermaidCheck.checked;
    if (el.postCommentsCheck.checked) {
      delete fm.comments;
    } else {
      fm.comments = false;
    }
    state.currentPost.content = el.markdownEditor.value;
  }

  function resetEditor() {
    clearTimeout(state.autoSaveTimer);
    state.postSession++;
    state.editVersion++;
    state.currentPost = {
      slug: '',
      folder: '',
      categoryFolder: '',
      filePath: '',
      lang: 'ko',
      existsOnDisk: false,
      frontmatter: { title: '', date: '', draft: false, categories: [], tags: [], description: '', math: true, mermaid: false, comments: true },
      content: '',
      files: [],
      dirty: false
    };
    populateForm();
    updateUrl('', '');
    updateMetrics();
    schedulePreview(0);
    setSyncStatus('', 'synced');
  }

  function markDirty() {
    if (!state.currentPost.slug) return;
    state.currentPost.dirty = true;
    state.editVersion++;
    setSyncStatus('저장', 'dirty');
    clearTimeout(state.autoSaveTimer);
    state.autoSaveTimer = setTimeout(function () {
      if (state.currentPost.slug && state.currentPost.dirty) {
        savePost(true);
      }
    }, 2500);
  }

  function setSyncStatus(text, kind) {
    var k = kind || 'synced';
    el.syncStatusText.textContent = text;
    el.syncStatusDot.className = 'status-dot ' + k;
    el.savePostBtn.classList.toggle('is-dirty', k === 'dirty');
    el.savePostBtn.classList.toggle('is-error', k === 'error');
  }

  function setVisibility(isDraft) {
    if (!state.currentPost.slug) return;
    if (Boolean(state.currentPost.frontmatter.draft) === isDraft) return;
    state.currentPost.frontmatter.draft = isDraft;
    updateVisibilityUI(isDraft);
    updateDocMetaSummary();
    markDirty();
  }

  function updateVisibilityUI(isDraft) {
    el.visPublicBtn.classList.toggle('active', !isDraft);
    el.visHiddenBtn.classList.toggle('active', isDraft);
  }

  function updateCategoryBreadcrumb() {
    if (!state.currentPost.slug) {
      el.currentCategoryDisplay.textContent = '';
      el.currentCategoryDisplay.title = '';
      return;
    }
    var cat = state.currentPost.categoryFolder || getSingleCategory(state.currentPost.frontmatter);
    el.currentCategoryDisplay.textContent = cat || '미분류';
    el.currentCategoryDisplay.title = state.currentPost.filePath || '';
  }

  function updateDocMetaSummary() {
    var fm = state.currentPost.frontmatter;
    var parts = [];
    var cat = getSingleCategory(fm);
    parts.push(cat || '미분류');
    if (Array.isArray(fm.tags) && fm.tags.length) {
      parts.push(fm.tags.slice(0, 3).map(function (t) { return '#' + t; }).join(' ') + (fm.tags.length > 3 ? ' +' + (fm.tags.length - 3) : ''));
    }
    if (fm.draft) parts.push('비공개');
    el.docMetaSummary.textContent = parts.join('  ·  ');
    updateCategoryBreadcrumb();
  }

  function renderTagPreviewChips() {
    var tags = state.currentPost.frontmatter.tags || [];
    el.tagPreviewChips.innerHTML = tags.map(function (t) {
      return '<span class="insp-tag-chip">#' + escapeHtml(t) + '</span>';
    }).join('');
  }

  function updateLangUI(lang) {
    el.langKoBtn.classList.toggle('active', lang !== 'en');
    el.langEnBtn.classList.toggle('active', lang === 'en');
    var post = state.posts.find(function (p) { return p.slug === state.currentPost.slug; });
    var langs = (post && Array.isArray(post.langs)) ? post.langs : [];
    var hasKo = langs.indexOf('ko') !== -1 || (state.currentPost.lang === 'ko' && state.currentPost.existsOnDisk);
    var hasEn = langs.indexOf('en') !== -1 || (state.currentPost.lang === 'en' && state.currentPost.existsOnDisk);
    el.langKoBtn.classList.toggle('missing', Boolean(state.currentPost.slug && !hasKo));
    el.langEnBtn.classList.toggle('missing', Boolean(state.currentPost.slug && !hasEn));
    el.langKoBtn.title = hasKo ? '한국어 (index.md)' : '한국어 파일 새로 작성';
    el.langEnBtn.title = hasEn ? 'English (index.en.md)' : '영문 파일 새로 작성';
  }

  function updateDeleteLangVisibility() {
    var post = state.posts.find(function (p) { return p.slug === state.currentPost.slug; });
    var hasBoth = post && Array.isArray(post.langs) && post.langs.length > 1;
    el.deleteLangBtn.style.display = hasBoth ? 'inline-block' : 'none';
  }

  async function switchLanguage(targetLang) {
    if (!state.currentPost.slug || state.currentPost.lang === targetLang) return;
    var originSlug = state.currentPost.slug;
    var originLang = state.currentPost.lang;
    var originSession = state.postSession;
    if (state.currentPost.dirty) {
      var saved = await savePost(true);
      if (!saved) return;
      if (state.postSession !== originSession || state.currentPost.slug !== originSlug || state.currentPost.lang !== originLang) return;
    }
    loadPost(originSlug, targetLang);
  }

  function updateUrl(slug, lang) {
    var url = new URL(window.location.href);
    if (slug) {
      url.searchParams.set('slug', slug);
      url.searchParams.set('lang', lang || 'ko');
    } else {
      url.searchParams.delete('slug');
      url.searchParams.delete('lang');
    }
    history.replaceState(null, '', url.toString());
  }

  /* ── Sidebar Rendering (Clean 2-line Index) ─────────────── */
  function updateCategorySuggestions() {
    var seen = {};
    state.posts.forEach(function (p) {
      if (p.category) seen[p.category] = true;
    });
    el.categorySuggestions.innerHTML = Object.keys(seen).sort(function (a, b) {
      return a.localeCompare(b, 'ko');
    }).map(function (c) {
      return '<option value="' + escapeAttr(c) + '"></option>';
    }).join('');
  }

  function renderSidebar() {
    var q = el.postSearchInput.value.trim().toLowerCase();
    var filtered = state.posts.filter(function (p) {
      if (!q) return true;
      var tags = Array.isArray(p.tags) ? p.tags.join(' ') : '';
      return (p.title || '').toLowerCase().indexOf(q) !== -1
        || (p.slug || '').toLowerCase().indexOf(q) !== -1
        || (p.category || '').toLowerCase().indexOf(q) !== -1
        || tags.toLowerCase().indexOf(q) !== -1;
    });

    el.sidebarCount.textContent = filtered.length + '편';

    if (state.sidebarMode === 'tags') {
      renderSidebarTags(filtered);
    } else if (state.sidebarMode === 'categories') {
      el.sidebarTagBar.style.display = 'none';
      renderSidebarFolders(filtered);
    } else {
      el.sidebarTagBar.style.display = 'none';
      renderSidebarFlat(filtered);
    }
  }

  function buildPostItemHtml(p) {
    var active = state.currentPost.slug === p.slug;
    var date = p.date ? p.date.slice(0, 10) : '';
    var hidden = Boolean(p.draft);
    var metaCat = state.sidebarMode !== 'categories' && p.category
      ? '<span class="item-cat">' + escapeHtml(p.category) + '</span>'
      : '';

    return '<div class="post-list-item' + (active ? ' active' : '') + '" data-slug="' + escapeAttr(p.slug) + '">' +
      '<div class="item-title-row">' +
        '<span class="item-title">' + escapeHtml(p.title || p.slug) + '</span>' +
        (hidden ? '<span class="item-hidden-dot" title="비공개"></span>' : '') +
      '</div>' +
      '<div class="item-meta">' +
        '<span class="item-date">' + escapeHtml(date) + '</span>' +
        metaCat +
      '</div>' +
    '</div>';
  }

  function bindPostItemClicks() {
    el.postList.querySelectorAll('.post-list-item').forEach(function (item) {
      item.addEventListener('click', async function () {
        var slug = item.getAttribute('data-slug');
        if (slug === state.currentPost.slug) return;
        if (state.currentPost.dirty) await savePost(true);
        var post = state.posts.find(function (p) { return p.slug === slug; });
        var targetLang = state.currentPost.lang;
        if (post && Array.isArray(post.langs) && post.langs.indexOf(targetLang) === -1) {
          targetLang = post.langs[0] || 'ko';
        }
        loadPost(slug, targetLang);
      });
    });
  }

  function renderSidebarFlat(list) {
    if (!list.length) {
      el.postList.innerHTML = '<div class="empty-placeholder">글이 없습니다.</div>';
      return;
    }
    el.postList.innerHTML = list.map(buildPostItemHtml).join('');
    bindPostItemClicks();
  }

  function renderSidebarFolders(list) {
    if (!list.length) {
      el.postList.innerHTML = '<div class="empty-placeholder">글이 없습니다.</div>';
      return;
    }
    var groups = {};
    list.forEach(function (p) {
      var key = p.category || '미분류';
      if (!groups[key]) groups[key] = [];
      groups[key].push(p);
    });
    var keys = Object.keys(groups).sort(function (a, b) {
      if (a === '미분류') return 1;
      if (b === '미분류') return -1;
      return a.localeCompare(b, 'ko');
    });
    el.postList.innerHTML = keys.map(function (k) {
      var open = Boolean(state.expandedFolders[k]);
      return '<div class="sb-folder-group' + (open ? ' is-open' : '') + '" data-folder="' + escapeAttr(k) + '">' +
        '<button type="button" class="sb-folder-btn" aria-expanded="' + String(open) + '">' +
          CHEVRON_ICON + FOLDER_ICON +
          '<span class="sb-folder-name">' + escapeHtml(k) + '</span>' +
          '<span class="sb-folder-count">' + groups[k].length + '</span>' +
        '</button>' +
        '<div class="sb-folder-items">' + groups[k].map(buildPostItemHtml).join('') + '</div>' +
      '</div>';
    }).join('');

    el.postList.querySelectorAll('.sb-folder-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var grp = btn.closest('.sb-folder-group');
        var name = grp.getAttribute('data-folder');
        var isOpen = grp.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(isOpen));
        state.expandedFolders[name] = isOpen;
      });
    });
    bindPostItemClicks();
  }

  function renderSidebarTags(list) {
    var counts = {};
    state.posts.forEach(function (p) {
      (Array.isArray(p.tags) ? p.tags : []).forEach(function (t) {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    // Fixed alphabetical (가나다순) order — no popularity sort
    var tags = Object.keys(counts).sort(function (a, b) {
      return a.localeCompare(b, 'ko');
    });
    if (state.selectedTag && !counts[state.selectedTag]) state.selectedTag = '';

    el.sidebarTagBar.style.display = tags.length ? 'flex' : 'none';
    el.sidebarTagBar.innerHTML =
      '<button type="button" class="sb-tag-pill' + (!state.selectedTag ? ' active' : '') + '" data-tag="">전체</button>' +
      tags.map(function (t) {
        return '<button type="button" class="sb-tag-pill' + (state.selectedTag === t ? ' active' : '') + '" data-tag="' + escapeAttr(t) + '">#' + escapeHtml(t) + '</button>';
      }).join('');

    el.sidebarTagBar.querySelectorAll('.sb-tag-pill').forEach(function (pill) {
      pill.addEventListener('click', function () {
        state.selectedTag = pill.getAttribute('data-tag') || '';
        renderSidebar();
      });
    });

    var shown = state.selectedTag
      ? list.filter(function (p) { return Array.isArray(p.tags) && p.tags.indexOf(state.selectedTag) !== -1; })
      : list;
    el.sidebarCount.textContent = shown.length + '편';
    renderSidebarFlat(shown);
  }

  /* ── Inspector Assets List ──────────────────────────────── */
  function renderAssets() {
    var files = state.currentPost.files || [];
    var slug = state.currentPost.slug;
    if (!slug || !files.length) {
      el.assetsGrid.innerHTML = '<span class="assets-hint">첨부된 파일이 없습니다.</span>';
      return;
    }
    el.assetsGrid.innerHTML = files.map(function (f) {
      var url = '/posts/' + encodeURIComponent(slug) + '/' + encodeURIComponent(f);
      var isImg = IMAGE_EXTS.test(f);
      var thumb = isImg
        ? '<img src="' + escapeAttr(url) + '" alt="" class="asset-thumb">'
        : '<div class="asset-thumb">' + escapeHtml((f.split('.').pop() || 'FILE').toUpperCase()) + '</div>';
      return '<div class="asset-row">' +
        thumb +
        '<div class="asset-info">' +
          '<div class="asset-name" title="' + escapeAttr(f) + '">' + escapeHtml(f) + '</div>' +
          '<div class="asset-actions">' +
            '<button type="button" class="asset-btn" data-insert-file="' + escapeAttr(f) + '">본문 삽입</button>' +
            '<button type="button" class="asset-btn del" data-delete-file="' + escapeAttr(f) + '">삭제</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    el.assetsGrid.querySelectorAll('[data-insert-file]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-insert-file');
        insertBlock(IMAGE_EXTS.test(f) ? ('\n![' + f.replace(/\.[^.]+$/, '') + '](' + f + ')\n') : ('[' + f + '](' + f + ')'));
      });
    });
    el.assetsGrid.querySelectorAll('[data-delete-file]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        deleteAsset(btn.getAttribute('data-delete-file'));
      });
    });
  }

  /* ── Text Manipulation ──────────────────────────────────── */
  function replaceRange(start, end, replacement, selStart, selEnd) {
    var area = el.markdownEditor;
    area.focus();
    area.setRangeText(replacement, start, end, 'end');
    area.setSelectionRange(selStart, selEnd);
    state.currentPost.content = area.value;
    markDirty();
    updateMetrics();
    scheduleGutter();
    schedulePreview(100);
  }

  function wrapSelection(prefix, suffix, placeholder) {
    var area = el.markdownEditor;
    var start = area.selectionStart;
    var end = area.selectionEnd;
    var selected = area.value.slice(start, end);
    var body = selected || placeholder;
    var text = prefix + body + suffix;
    replaceRange(start, end, text, start + prefix.length, start + prefix.length + body.length);
  }

  function insertBlock(text) {
    var area = el.markdownEditor;
    var start = area.selectionStart;
    var end = area.selectionEnd;
    replaceRange(start, end, text, start + text.length, start + text.length);
  }

  function insertCodeBlock(lang) {
    var area = el.markdownEditor;
    var start = area.selectionStart;
    var end = area.selectionEnd;
    var selected = area.value.slice(start, end);
    var open = (start > 0 && area.value[start - 1] !== '\n' ? '\n' : '') + '```' + (lang === 'text' ? '' : lang) + '\n';
    var text = open + selected + '\n```\n';
    var cursor = start + open.length;
    replaceRange(start, end, text, cursor, cursor + selected.length);
  }

  function prefixLines(prefix) {
    var area = el.markdownEditor;
    var val = area.value;
    var start = area.selectionStart;
    var end = area.selectionEnd;
    var lineStart = val.lastIndexOf('\n', start - 1) + 1;
    var lineEnd = val.indexOf('\n', end);
    if (lineEnd === -1) lineEnd = val.length;
    var lines = val.slice(lineStart, lineEnd).split('\n').map(function (ln, i) {
      return (typeof prefix === 'function' ? prefix(i) : prefix) + ln;
    }).join('\n');
    replaceRange(lineStart, lineEnd, lines, lineStart, lineStart + lines.length);
  }

  function handleToolbarAction(action) {
    switch (action) {
      case 'h2': prefixLines('## '); break;
      case 'h3': prefixLines('### '); break;
      case 'bold': wrapSelection('**', '**', '굵게'); break;
      case 'italic': wrapSelection('*', '*', '기울임'); break;
      case 'strike': wrapSelection('~~', '~~', '취소선'); break;
      case 'inline-code': wrapSelection('`', '`', 'code'); break;
      case 'quote': prefixLines('> '); break;
      case 'ul': prefixLines('- '); break;
      case 'ol': prefixLines(function (i) { return (i + 1) + '. '; }); break;
      case 'task': prefixLines('- [ ] '); break;
      case 'link': wrapSelection('[', '](https://)', '링크 텍스트'); break;
    }
  }

  /* ── Live Preview Renderer ──────────────────────────────── */
  function schedulePreview(delay) {
    clearTimeout(state.previewTimer);
    if (delay === 0) renderPreview();
    else state.previewTimer = setTimeout(renderPreview, delay);
  }

  function renderPreview() {
    var renderGen = ++state.mermaidRenderGen;
    var raw = el.markdownEditor.value;
    var title = el.postTitleInput.value.trim();
    var titleHtml = title ? '<h1 class="preview-doc-title">' + escapeHtml(title) + '</h1>' : '';

    if (!raw.trim()) {
      el.livePreview.innerHTML = titleHtml + '<p class="preview-placeholder">본문을 작성하면 여기에 미리보기가 표시됩니다.</p>';
      return;
    }

    var ctx = { tokens: [] };
    var bodyHtml = restoreTokens(parseBlocks(raw.replace(/\r\n/g, '\n'), ctx), ctx.tokens);
    el.livePreview.innerHTML = titleHtml + bodyHtml;

    // KaTeX
    if (el.postMathCheck.checked && typeof renderMathInElement === 'function') {
      try {
        renderMathInElement(el.livePreview, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\begin{equation}', right: '\\end{equation}', display: true },
            { left: '\\begin{align}', right: '\\end{align}', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false }
          ],
          throwOnError: false,
          errorColor: '#dc2626',
          macros: {
            '\\R': '\\mathbb{R}', '\\C': '\\mathbb{C}', '\\N': '\\mathbb{N}',
            '\\Z': '\\mathbb{Z}', '\\Q': '\\mathbb{Q}',
            '\\norm': '\\left\\lVert #1 \\right\\rVert',
            '\\abs': '\\left\\lvert #1 \\right\\rvert',
            '\\inner': '\\left\\langle #1, #2 \\right\\rangle'
          },
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'button']
        });
      } catch (err) {
        console.warn('KaTeX preview warning:', err);
      }
    }

    // Mermaid (neutral academic palette matching blog)
    var mermaidNodes = Array.prototype.slice.call(el.livePreview.querySelectorAll('.mermaid'));
    if (mermaidNodes.length && typeof mermaid !== 'undefined') {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      mermaid.initialize({
        startOnLoad: false,
        theme: 'base',
        securityLevel: 'loose',
        fontFamily: '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans KR", sans-serif',
        themeVariables: dark ? {
          background: 'transparent',
          primaryColor: '#222226',
          primaryBorderColor: '#52525b',
          primaryTextColor: '#f4f4f5',
          secondaryColor: '#1b1b1f',
          secondaryBorderColor: '#3f3f46',
          secondaryTextColor: '#d4d4d8',
          tertiaryColor: '#18181b',
          tertiaryBorderColor: '#3f3f46',
          tertiaryTextColor: '#a1a1aa',
          lineColor: '#71717a',
          textColor: '#e4e4e7',
          mainBkg: '#222226',
          nodeBorder: '#52525b',
          clusterBkg: '#18181b',
          clusterBorder: '#3f3f46',
          actorBkg: '#222226',
          actorBorder: '#52525b',
          actorTextColor: '#f4f4f5',
          actorLineColor: '#3f3f46',
          signalColor: '#a1a1aa',
          signalTextColor: '#f4f4f5',
          noteBkgColor: '#27272a',
          noteBorderColor: '#52525b',
          noteTextColor: '#e4e4e7'
        } : {
          background: 'transparent',
          primaryColor: '#f4f4f5',
          primaryBorderColor: '#a1a1aa',
          primaryTextColor: '#18181b',
          secondaryColor: '#fafafa',
          secondaryBorderColor: '#d4d4d8',
          secondaryTextColor: '#3f3f46',
          tertiaryColor: '#f4f4f5',
          tertiaryBorderColor: '#d4d4d8',
          tertiaryTextColor: '#52525b',
          lineColor: '#71717a',
          textColor: '#27272a',
          mainBkg: '#f4f4f5',
          nodeBorder: '#a1a1aa',
          clusterBkg: '#fafafa',
          clusterBorder: '#d4d4d8',
          actorBkg: '#f4f4f5',
          actorBorder: '#71717a',
          actorTextColor: '#18181b',
          actorLineColor: '#d4d4d8',
          signalColor: '#3f3f46',
          signalTextColor: '#18181b',
          noteBkgColor: '#f8fafc',
          noteBorderColor: '#cbd5e1',
          noteTextColor: '#334155'
        }
      });
      mermaidNodes.reduce(function (chain, node) {
        return chain.then(function () {
          if (renderGen !== state.mermaidRenderGen || !node.isConnected) return;
          var src = node.textContent;
          return mermaid.run({ nodes: [node] }).catch(function (err) {
            if (renderGen !== state.mermaidRenderGen || !node.isConnected) return;
            node.className = 'mermaid-error';
            node.textContent = 'Mermaid 구문 오류: ' + (err && err.message ? err.message : src);
          });
        });
      }, Promise.resolve());
    }

    // Re-execute inline interactive widget scripts
    el.livePreview.querySelectorAll('script').forEach(function (oldScript) {
      try {
        var ns = document.createElement('script');
        ns.textContent = oldScript.textContent;
        oldScript.parentNode.replaceChild(ns, oldScript);
      } catch (err) {
        console.warn('Widget script notice:', err);
      }
    });
  }

  function stashToken(html, tokens) {
    var id = '@@HT' + tokens.length + '@@';
    tokens.push(html);
    return id;
  }

  function restoreTokens(html, tokens) {
    var prev;
    var guard = 0;
    do {
      prev = html;
      html = html.replace(/@@HT(\d+)@@/g, function (_, idx) {
        return tokens[Number(idx)] !== undefined ? tokens[Number(idx)] : '';
      });
      guard++;
    } while (html !== prev && guard < 10);
    return html;
  }

  function renderCodeBlockHtml(lang, title, code) {
    var displayLang = lang || 'text';
    if (displayLang === 'mermaid') {
      return '<div class="mermaid-wrap"><pre class="mermaid">' + escapeHtml(code) + '</pre></div>';
    }
    if (displayLang === 'math' || displayLang === 'latex') {
      return '<div class="math-block">$$' + escapeHtml(code) + '$$</div>';
    }
    var highlighted = window.HugodexHighlight
      ? window.HugodexHighlight.highlight(code, displayLang)
      : escapeHtml(code);
    return '<div class="code-block" data-lang="' + escapeAttr(displayLang) + '">' +
      '<div class="code-header">' +
        '<div class="code-header-left">' +
          '<span class="code-lang">' + escapeHtml(displayLang) + '</span>' +
          (title ? '<span class="code-title">' + escapeHtml(title) + '</span>' : '') +
        '</div>' +
        '<button type="button" class="copy-code-btn">' + COPY_ICON + '<span class="copy-text">복사</span></button>' +
      '</div>' +
      '<div class="code-body"><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-' + escapeAttr(displayLang) + '">' + highlighted + '</code></pre></div></div>' +
    '</div>';
  }

  function parseFenceInfo(info) {
    var trimmed = info.trim();
    var langMatch = trimmed.match(/^([A-Za-z0-9_+-]+)/);
    var lang = langMatch ? langMatch[1].toLowerCase() : 'text';
    var titleMatch = trimmed.match(/title\s*=\s*"([^"]+)"/) || trimmed.match(/title\s*=\s*'([^']+)'/);
    return { lang: lang, title: titleMatch ? titleMatch[1] : '' };
  }

  function findBalancedDivEnd(lines, startIdx) {
    var depth = 0;
    for (var i = startIdx; i < lines.length; i++) {
      var opens = lines[i].match(/<div\b[^>]*>/gi);
      var closes = lines[i].match(/<\/div\s*>/gi);
      if (opens) depth += opens.length;
      if (closes) depth -= closes.length;
      if (depth <= 0) return i;
    }
    return lines.length - 1;
  }

  function parseBlocks(text, ctx) {
    var lines = text.split('\n');
    var out = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }

      // 1. Fenced code block
      var fence = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
      if (fence) {
        var fChar = fence[1][0];
        var fLen = fence[1].length;
        var info = parseFenceInfo(fence[2]);
        var codeLines = [];
        i++;
        var closeRe = new RegExp('^ {0,3}' + fChar + '{' + fLen + ',}\\s*$');
        while (i < lines.length && !closeRe.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        out.push(stashToken(renderCodeBlockHtml(info.lang, info.title, codeLines.join('\n')), ctx.tokens));
        continue;
      }

      // 2. Callout shortcode
      var calloutOpen = line.match(/^\s*\{\{<\s*callout\b([^>]*)>\}\}\s*$/i);
      if (calloutOpen) {
        var attrs = calloutOpen[1];
        var typeM = attrs.match(/type="([^"]+)"/) || attrs.match(/^\s*([a-zA-Z]+)/);
        var titleM = attrs.match(/title="([^"]+)"/) || attrs.match(/"([^"]+)"\s*$/);
        var cType = (typeM ? typeM[1] : 'note').toLowerCase();
        var defaultTitles = state.currentPost.lang === 'en' ? CALLOUT_TITLES_EN : CALLOUT_TITLES_KO;
        if (!defaultTitles[cType]) cType = 'note';
        var cTitle = titleM ? titleM[1] : defaultTitles[cType];
        var cLines = [];
        i++;
        while (i < lines.length && !/^\s*\{\{<\s*\/callout\s*>\}\}\s*$/i.test(lines[i])) {
          cLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        out.push(
          '<div class="callout callout--' + cType + '">' +
            '<div class="callout-header"><span class="callout-icon">' + CALLOUT_ICONS[cType] + '</span><span class="callout-title">' + escapeHtml(cTitle) + '</span></div>' +
            '<div class="callout-content">' + parseBlocks(cLines.join('\n'), ctx) + '</div>' +
          '</div>'
        );
        continue;
      }

      // 3. Tabs shortcode
      if (/^\s*\{\{<\s*tabs\s*>\}\}\s*$/i.test(line)) {
        var tLines = [];
        i++;
        while (i < lines.length && !/^\s*\{\{<\s*\/tabs\s*>\}\}\s*$/i.test(lines[i])) {
          tLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        var panes = [];
        var tabSrc = tLines.join('\n');
        var tabRe = /\{\{<\s*tab\s+(?:name="([^"]+)"|"([^"]+)"|([^\s>]+))\s*>\}\}([\s\S]*?)\{\{<\s*\/tab\s*>\}\}/gi;
        var tm;
        while ((tm = tabRe.exec(tabSrc)) !== null) {
          panes.push({ name: tm[1] || tm[2] || tm[3] || 'Tab', body: tm[4].trim() });
        }
        if (panes.length) {
          var navHtml = panes.map(function (p, idx) {
            return '<button type="button" class="tab-btn' + (idx === 0 ? ' active' : '') + '" data-tab-idx="' + idx + '">' + escapeHtml(p.name) + '</button>';
          }).join('');
          var panesHtml = panes.map(function (p, idx) {
            return '<div class="tab-pane' + (idx === 0 ? ' active' : '') + '">' + parseBlocks(p.body, ctx) + '</div>';
          }).join('');
          out.push('<div class="tabs-container"><div class="tabs-nav">' + navHtml + '</div><div class="tabs-content">' + panesHtml + '</div></div>');
        }
        continue;
      }

      // 4. Raw <svg> block
      if (/^\s*<svg\b/i.test(line)) {
        var svgLines = [line];
        if (!/<\/svg\s*>/i.test(line)) {
          i++;
          while (i < lines.length) {
            svgLines.push(lines[i]);
            if (/<\/svg\s*>/i.test(lines[i])) break;
            i++;
          }
        }
        i++;
        out.push(stashToken(svgLines.join('\n'), ctx.tokens));
        continue;
      }

      // 5. Raw <div class="interactive-widget">
      if (/^\s*<div\b[^>]*class="[^"]*interactive-widget[^"]*"/i.test(line)) {
        var endDiv = findBalancedDivEnd(lines, i);
        out.push(stashToken(lines.slice(i, endDiv + 1).join('\n'), ctx.tokens));
        i = endDiv + 1;
        continue;
      }

      // 6. Display math block
      if (/^\s*\$\$\s*$/.test(line) || /^\s*\\\[\s*$/.test(line)) {
        var isBracket = line.trim() === '\\[';
        var mLines = [line];
        i++;
        while (i < lines.length) {
          mLines.push(lines[i]);
          if (isBracket ? /^\s*\\\]\s*$/.test(lines[i]) : /^\s*\$\$\s*$/.test(lines[i])) {
            i++;
            break;
          }
          i++;
        }
        out.push(stashToken(escapeHtml(mLines.join('\n')), ctx.tokens));
        continue;
      }
      if (/^\s*\$\$.+\$\$\s*$/.test(line)) {
        out.push(stashToken(escapeHtml(line), ctx.tokens));
        i++;
        continue;
      }

      // 7. Headings
      var hMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (hMatch) {
        var level = hMatch[1].length;
        out.push('<h' + level + '>' + parseInline(hMatch[2], ctx) + '</h' + level + '>');
        i++;
        continue;
      }

      // 8. Horizontal rule
      if (/^\s*(?:---|\*\*\*|___)\s*$/.test(line)) {
        out.push('<hr>');
        i++;
        continue;
      }

      // 9. Blockquote
      if (/^\s*>\s?/.test(line)) {
        var bqLines = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          bqLines.push(lines[i].replace(/^\s*>\s?/, ''));
          i++;
        }
        out.push('<blockquote>' + parseBlocks(bqLines.join('\n'), ctx) + '</blockquote>');
        continue;
      }

      // 10. GFM Table
      if (line.indexOf('|') !== -1 && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])) {
        var headerCells = splitTableRow(line);
        var alignCells = splitTableRow(lines[i + 1]).map(function (c) {
          c = c.trim();
          if (c.charAt(0) === ':' && c.charAt(c.length - 1) === ':') return 'center';
          if (c.charAt(c.length - 1) === ':') return 'right';
          return 'left';
        });
        i += 2;
        var rowsHtml = '';
        while (i < lines.length && lines[i].trim() && lines[i].indexOf('|') !== -1) {
          var rowCells = splitTableRow(lines[i]);
          rowsHtml += '<tr>' + headerCells.map(function (_, ci) {
            var align = alignCells[ci] ? ' style="text-align:' + alignCells[ci] + '"' : '';
            return '<td' + align + '>' + parseInline(rowCells[ci] || '', ctx) + '</td>';
          }).join('') + '</tr>';
          i++;
        }
        var ths = headerCells.map(function (h, ci) {
          var align = alignCells[ci] ? ' style="text-align:' + alignCells[ci] + '"' : '';
          return '<th' + align + '>' + parseInline(h, ctx) + '</th>';
        }).join('');
        out.push('<table><thead><tr>' + ths + '</tr></thead><tbody>' + rowsHtml + '</tbody></table>');
        continue;
      }

      // 11. Lists
      if (/^\s*(?:[-*+]|\d+\.)\s+/.test(line)) {
        var isOrd = /^\s*\d+\.\s+/.test(line);
        var listRe = isOrd ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
        var items = [];
        while (i < lines.length && listRe.test(lines[i])) {
          var lm = lines[i].match(listRe);
          var content = lm[1];
          var taskM = !isOrd ? content.match(/^\[([ xX])\]\s+(.*)$/) : null;
          if (taskM) {
            var checked = taskM[1].toLowerCase() === 'x' ? ' checked' : '';
            items.push('<li class="task-item"><input type="checkbox" disabled' + checked + '>' + parseInline(taskM[2], ctx) + '</li>');
          } else {
            items.push('<li>' + parseInline(content, ctx) + '</li>');
          }
          i++;
        }
        var tag = isOrd ? 'ol' : 'ul';
        out.push('<' + tag + '>' + items.join('') + '</' + tag + '>');
        continue;
      }

      // 12. Paragraph
      var pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^ {0,3}(`{3,}|~{3,})/.test(lines[i]) &&
        !/^#{1,6}\s+/.test(lines[i]) &&
        !/^\s*(?:---|\*\*\*|___)\s*$/.test(lines[i]) &&
        !/^\s*>\s?/.test(lines[i]) &&
        !/^\s*(?:[-*+]|\d+\.)\s+/.test(lines[i]) &&
        !/^\s*\{\{</.test(lines[i]) &&
        !/^\s*\$\$/.test(lines[i]) &&
        !/^\s*<svg\b/i.test(lines[i]) &&
        !/^\s*<div\b[^>]*class="[^"]*interactive-widget/i.test(lines[i])
      ) {
        pLines.push(lines[i]);
        i++;
      }
      if (pLines.length) {
        out.push('<p>' + pLines.map(function (pl) { return parseInline(pl, ctx); }).join('<br>') + '</p>');
      }
    }

    return out.join('\n');
  }

  function splitTableRow(row) {
    var trimmed = row.trim();
    if (trimmed.charAt(0) === '|') trimmed = trimmed.slice(1);
    if (trimmed.charAt(trimmed.length - 1) === '|') trimmed = trimmed.slice(0, -1);
    return trimmed.split('|').map(function (c) { return c.trim(); });
  }

  function resolveAssetUrl(src) {
    if (!src || /^(https?:|data:|\/|#)/i.test(src)) return src;
    if (!state.currentPost.slug) return src;
    var clean = src.replace(/^\.\//, '');
    return '/posts/' + encodeURIComponent(state.currentPost.slug) + '/' + clean.split('/').map(encodeURIComponent).join('/');
  }

  function parseInline(str, ctx) {
    var s = str.replace(/`([^`]+)`/g, function (_, code) {
      return stashToken('<code>' + escapeHtml(code) + '</code>', ctx.tokens);
    });
    s = s.replace(/\\\((.+?)\\\)/g, function (m) {
      return stashToken(escapeHtml(m), ctx.tokens);
    });
    s = s.replace(/(^|[^\\\$])\$([^\$\n]+?)\$/g, function (_, pre, math) {
      return pre + stashToken('$' + escapeHtml(math) + '$', ctx.tokens);
    });
    s = escapeHtml(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, alt, url) {
      var rawUrl = url.replace(/&amp;/g, '&');
      return '<img src="' + escapeAttr(resolveAssetUrl(rawUrl)) + '" alt="' + alt + '" loading="lazy">';
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
      var rawUrl = url.replace(/&amp;/g, '&');
      var safeUrl = /^(https?:|mailto:|\/|#)/i.test(rawUrl) ? rawUrl : resolveAssetUrl(rawUrl);
      return '<a href="' + escapeAttr(safeUrl) + '" target="_blank" rel="noopener">' + label + '</a>';
    });
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return s;
  }

  /* ── Modals ─────────────────────────────────────────────── */
  function sanitizeCategoryDir(raw) {
    var cat = String(raw || '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '');
    if (!cat || cat === '.' || cat === '..') return '';
    return cat;
  }

  function updateNewPostPathHint() {
    var cat = sanitizeCategoryDir(el.newPostCategory.value);
    var slug = sanitizeSlug(el.newPostSlug.value) || '{slug}';
    el.newPostSlugHint.textContent = cat
      ? ('content/posts/' + cat + '/' + slug + '/')
      : ('content/posts/' + slug + '/');
  }

  function openNewPostModal() {
    el.newPostTitle.value = '';
    el.newPostSlug.value = '';
    el.newPostSlug.dataset.manual = '';
    el.newPostCategory.value = '';
    el.newPostLang.value = 'ko';
    el.newPostError.style.display = 'none';
    updateNewPostPathHint();
    el.newPostModal.classList.add('active');
    setTimeout(function () { el.newPostTitle.focus(); }, 60);
  }

  async function submitNewPost() {
    var title = el.newPostTitle.value.trim();
    var slug = sanitizeSlug(el.newPostSlug.value);
    var category = el.newPostCategory.value.trim();
    var lang = el.newPostLang.value || 'ko';

    if (!title) {
      el.newPostError.textContent = '제목을 입력하세요.';
      el.newPostError.style.display = 'block';
      el.newPostTitle.focus();
      return;
    }
    if (!slug) {
      el.newPostError.textContent = '슬러그를 영문, 숫자, 하이픈으로 입력하세요.';
      el.newPostError.style.display = 'block';
      el.newPostSlug.focus();
      return;
    }

    el.newPostError.style.display = 'none';
    var payload = {
      slug: slug,
      lang: lang,
      frontmatter: {
        title: title,
        date: formatISODate(new Date()),
        draft: false,
        categories: category ? [category] : [],
        tags: [],
        math: true,
        mermaid: false
      },
      content: '## 개요\n\n'
    };

    try {
      var res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        el.newPostError.textContent = data.error || ('생성 실패 (HTTP ' + res.status + ')');
        el.newPostError.style.display = 'block';
        return;
      }
      el.newPostModal.classList.remove('active');
      showToast('생성됨: ' + slug, 'success');
      await fetchPosts();
      await loadPost(slug, lang);
    } catch (err) {
      el.newPostError.textContent = err.message;
      el.newPostError.style.display = 'block';
    }
  }

  function askConfirm(title, message, okLabel, danger) {
    el.confirmModalTitle.textContent = title;
    el.confirmMessage.textContent = message;
    el.confirmOkBtn.textContent = okLabel || '확인';
    el.confirmOkBtn.className = 'btn ' + (danger ? 'btn-danger' : 'btn-primary');
    el.confirmModal.classList.add('active');
    return new Promise(function (resolve) { state.confirmResolve = resolve; });
  }

  function resolveConfirm(result) {
    if (!state.confirmResolve) return;
    el.confirmModal.classList.remove('active');
    var fn = state.confirmResolve;
    state.confirmResolve = null;
    fn(result);
  }

  /* ── Drag & Drop / Paste Upload ─────────────────────────── */
  function setupDragDropAndPaste() {
    el.editorPane.addEventListener('dragover', function (e) {
      e.preventDefault();
      el.editorPane.classList.add('drag-over');
    });
    el.editorPane.addEventListener('dragleave', function (e) {
      if (!el.editorPane.contains(e.relatedTarget)) el.editorPane.classList.remove('drag-over');
    });
    el.editorPane.addEventListener('drop', function (e) {
      e.preventDefault();
      el.editorPane.classList.remove('drag-over');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        Array.prototype.forEach.call(e.dataTransfer.files, uploadFile);
      }
    });
    el.markdownEditor.addEventListener('paste', function (e) {
      if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length) {
        var file = e.clipboardData.files[0];
        if (file.type && file.type.indexOf('image/') === 0) {
          e.preventDefault();
          uploadFile(file);
        }
      }
    });
  }

  /* ── Helpers ────────────────────────────────────────────── */
  function sanitizeSlug(raw) {
    return (raw || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  }

  function parseTags(str) {
    return str.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function getSingleCategory(fm) {
    if (!fm) return '';
    if (Array.isArray(fm.categories) && fm.categories.length) return String(fm.categories[0]).trim();
    if (typeof fm.categories === 'string' && fm.categories.trim()) return fm.categories.trim();
    if (typeof fm.category === 'string' && fm.category.trim()) return fm.category.trim();
    return '';
  }

  function formatISODate(d) {
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var off = -d.getTimezoneOffset();
    var sign = off >= 0 ? '+' : '-';
    var abs = Math.abs(off);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) +
      sign + pad(Math.floor(abs / 60)) + ':' + pad(abs % 60);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#039;');
  }

  function showToast(msg, type) {
    el.toastBar.textContent = msg;
    el.toastBar.className = 'toast-bar show ' + (type || 'info');
    clearTimeout(el.toastBar._timer);
    el.toastBar._timer = setTimeout(function () {
      el.toastBar.className = 'toast-bar';
    }, 2200);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
