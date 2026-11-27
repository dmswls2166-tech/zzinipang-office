/* 찌니팡 비서실 — app.js */
(function () {
  'use strict';

  var LS_KEY = 'zzinipang-office.v1';
  var DB_NODE = 'zzinipang-office';
  var DAY = 86400000;

  var CHANNELS = [
    { id: 'jiphwi', name: '지휘실', icon: '🎯' },
    { id: 'blog', name: '블로그·체험단', icon: '📝' },
    { id: 'biz', name: '수익사업 기획', icon: '🚀' }
  ];

  var TRACKS = [
    { id: 'blog', name: '📝 네이버 블로그' },
    { id: 'coupang', name: '🛍️ 쿠팡 체험단' },
    { id: 'biz', name: '🚀 온라인 판매·수익사업' }
  ];

  var MEMO_CATS = [
    { id: 'all', name: '전체' },
    { id: 'blog', name: '블로그' },
    { id: 'coupang', name: '쿠팡' },
    { id: 'sell', name: '온라인판매' },
    { id: 'idea', name: '아이디어' }
  ];

  var CAT_NAME = { blog: '블로그', coupang: '쿠팡', sell: '온라인판매', idea: '아이디어' };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function same(a, b) {
    try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; }
  }

  /* ---------------- state ---------------- */

  function ts(str) { return new Date(str).getTime(); }

  var SEED_TS = ts('2026-11-27T17:20:00+09:00');

  function blank() {
    return {
      version: 1,
      messages: { jiphwi: [], blog: [], biz: [] },
      tasks: [],
      memos: [],
      roster: [],
      metrics: {
        rank: 95017,
        score: 50771,
        reviews: 119,
        drafts: 18,
        asOf: '2026-11-27'
      },
      settings: { dbUrl: '' },
      ui: { tab: 'meeting', channel: 'jiphwi', memoFilter: 'all' }
    };
  }

  function seedState() {
    var s = blank();

    s.roster = [{
      id: 'sarang',
      name: '사랑이',
      emoji: 'ㅂ',
      role: '블로그 원고 · 쿠팡 리뷰 · 일정 · 수익사업 리서치',
      status: 'online',
      updatedAt: SEED_TS
    }];

    s.messages.jiphwi = [{
      id: 'seed-jiphwi-1',
      author: '사랑이',
      role: 'assistant',
      ts: SEED_TS,
      text: '안녕하세요 은진 님, 사랑이입니다.\n2026년 11월 27일 금요일, 지금 상황 정리해 두었어요.\n\n📝 블로그 \u2018찌니팡월드\u2019 — 임시저장 18건. 오늘 정리한 홈플러스 대구 점포(남대구·성서·수성·칠곡) 임시휴업 소식 글도 그 안에 들어 있습니다.\n🛍️ 쿠팡 — 95,017등 · 50,771점 · 작성 리뷰 119건. 8/30 배송 5건이 11/30 마감, D-3이에요.\n\n오늘은 ① 홈플러스 글 확인하고 발행하기 ② 8/30 배송분 3건 초안 검토해서 등록하기, 이 순서를 추천합니다. 작업실에 할 일로 올려 두었어요.'
    }];

    s.messages.blog = [{
      id: 'seed-blog-1',
      author: '사랑이',
      role: 'assistant',
      ts: SEED_TS + 60000,
      text: '이번 주 블로그 쪽은 두 갈래예요.\n\n① 발행 후보 — 홈플러스 대구 휴업 소식(임시저장 완료), 대구교육박물관 정보성 글\n② 임시저장 18건 중 상시 유입 키워드(\u2018대구 아이랑 갈만한곳\u2019)에 맞는 글부터 3건 골라 발행\n\n체험단은 8/30 배송 5건(흙대파·느타리버섯·무·소고기 국거리·오징어볶음 양념)이 11/30 마감입니다. 950자 구조로 초안 준비되어 있어요.'
    }];

    s.messages.biz = [{
      id: 'seed-biz-1',
      author: '사랑이',
      role: 'assistant',
      ts: SEED_TS + 120000,
      text: '수익사업 트랙은 아직 방향만 잡아 둔 상태예요. 온라인 판매로 묶을 수 있는 후보는 세 가지로 보고 있습니다.\n\n① 블로그·인스타 사진 보정 노하우를 묶은 디지털 상품\n② 아이랑 갈 만한 곳 정보를 지역 광고로 연결\n③ 웨딩·스냅 경력 기반의 사진 보정 외주\n\n어느 쪽부터 볼까요? 정해 주시면 아이템 조사부터 시작하겠습니다.'
    }];

    s.tasks = [
      { id: 'seed-t1', track: 'blog', title: '홈플러스 대구 휴업 소식 글 확인 후 발행 (임시저장 18건 중)', done: false, due: '2026-11-27', createdAt: SEED_TS, updatedAt: SEED_TS },
      { id: 'seed-t2', track: 'blog', title: '임시저장 18건 중 이번 주 발행 3건 고르기', done: false, due: null, createdAt: SEED_TS, updatedAt: SEED_TS },
      { id: 'seed-t3', track: 'coupang', title: '08/30 배송분 5건 리뷰 등록', done: false, due: '2026-11-30', createdAt: SEED_TS, updatedAt: SEED_TS },
      { id: 'seed-t4', track: 'coupang', title: '흙대파·느타리버섯·무 950자 초안 검토 후 등록', done: false, due: '2026-11-30', createdAt: SEED_TS, updatedAt: SEED_TS },
      { id: 'seed-t5', track: 'biz', title: '온라인 판매 아이템·스토어 방향 정하기', done: false, due: null, createdAt: SEED_TS, updatedAt: SEED_TS },
      { id: 'seed-t6', track: 'blog', title: '대구교육박물관 정보성 글 임시저장 완료', done: true, due: null, createdAt: SEED_TS - 8 * DAY, updatedAt: SEED_TS - 8 * DAY, doneAt: SEED_TS - 8 * DAY }
    ];

    s.memos = [
      {
        id: 'seed-m1', cat: 'coupang', pinned: true, createdAt: SEED_TS, updatedAt: SEED_TS,
        text: '쿠팡 리뷰 구조 — [구매이유] / [장점] / [솔직한 단점 및 꿀팁]\n공백 포함 950자 이상(930~1,050자). 체험단은 최상단에 공정위 고지 문구 필수.\n마감은 배송일 + 3개월(달력 기준) — 08/30 배송분은 11/30까지.'
      },
      {
        id: 'seed-m2', cat: 'blog', pinned: true, createdAt: SEED_TS, updatedAt: SEED_TS,
        text: '찌니팡 스타일 — 인사 \u2018안녕하세요 찌니입니다!💛\u2019, 짧은 줄바꿈·친근한 구어체·⭐ 총평, 숫자 소제목(1. 2. 3.), 사진 6~8장.\n제목·본문에서 연도·일회성 표현은 빼고 \u2018대구 아이랑 갈만한곳\u2019 상시 키워드로.'
      }
    ];

    return s;
  }

  function normalize(raw) {
    var b = blank();
    if (!raw || typeof raw !== 'object') return seedState();
    var s = blank();
    s.messages = Object.assign(b.messages, (raw.messages && typeof raw.messages === 'object') ? raw.messages : {});
    CHANNELS.forEach(function (c) { if (!Array.isArray(s.messages[c.id])) s.messages[c.id] = []; });
    s.tasks = Array.isArray(raw.tasks) ? raw.tasks : [];
    s.memos = Array.isArray(raw.memos) ? raw.memos : [];
    s.roster = Array.isArray(raw.roster) ? raw.roster : [];
    s.metrics = Object.assign(b.metrics, (raw.metrics && typeof raw.metrics === 'object') ? raw.metrics : {});
    s.settings = Object.assign(b.settings, (raw.settings && typeof raw.settings === 'object') ? raw.settings : {});
    s.ui = Object.assign(b.ui, (raw.ui && typeof raw.ui === 'object') ? raw.ui : {});
    if (!s.roster.length) s.roster = seedState().roster;
    return s;
  }

  var state = (function () {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return seedState();
      return normalize(JSON.parse(raw));
    } catch (e) {
      return seedState();
    }
  })();

  var saveTimer = null;
  function saveLocal() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
    }, 120);
  }

  /* ---------------- formatting ---------------- */

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function fmtTime(t) {
    var d = new Date(t);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function dayKey(t) {
    var d = new Date(t);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  function fmtDay(t) {
    var d = new Date(t);
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEK[d.getDay()] + '요일';
  }

  function fmtShortDate(t) {
    var d = new Date(t);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }

  function dday(due) {
    if (!due) return null;
    var d = new Date(due + 'T00:00:00+09:00');
    if (isNaN(d.getTime())) return null;
    var today = new Date();
    var a = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    var b = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    return Math.round((b - a) / DAY);
  }

  function ddayLabel(due) {
    var n = dday(due);
    if (n === null) return null;
    if (n === 0) return 'D-day';
    if (n > 0) return 'D-' + n;
    return 'D+' + Math.abs(n);
  }

  function mentionize(text) {
    return esc(text).replace(/(^|[\s(])(@[^\s@,()]+)/g, function (m, p1, p2) {
      return p1 + '<span class="mention">' + p2 + '</span>';
    });
  }

  /* ---------------- rendering ---------------- */

  function renderAll() {
    renderTabs();
    renderChannels();
    renderChat();
    renderMentions();
    renderTaskSelect();
    renderTasks();
    renderAssistants();
    renderMetrics();
    renderFilters();
    renderMemoSelect();
    renderNotes();
    renderInviteFields();
    syncComposerButton();
    updatePill();
  }

  function renderTabs() {
    $$('#tabs .tab').forEach(function (btn) {
      var on = btn.dataset.tab === state.ui.tab;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
    });
    ['meeting', 'tasks', 'team', 'memo'].forEach(function (id) {
      var panel = document.getElementById('panel-' + id);
      if (panel) panel.hidden = state.ui.tab !== id;
    });
  }

  function renderChannels() {
    var host = $('#channels');
    if (!host) return;
    host.innerHTML = CHANNELS.map(function (c) {
      var on = c.id === state.ui.channel;
      var n = (state.messages[c.id] || []).length;
      return '<button type="button" class="channel" role="tab" data-channel="' + c.id + '" aria-selected="' +
        (on ? 'true' : 'false') + '">' + c.icon + ' ' + esc(c.name) +
        (n ? ' <span class="count">' + n + '</span>' : '') + '</button>';
    }).join('');
  }

  function renderChat() {
    var host = $('#chat');
    if (!host) return;
    var list = (state.messages[state.ui.channel] || []).slice().sort(function (a, b) { return a.ts - b.ts; });

    if (!list.length) {
      var ch = CHANNELS.filter(function (c) { return c.id === state.ui.channel; })[0];
      host.innerHTML = '<div class="chat-empty"><strong>' + esc(ch ? ch.name : '회의실') + '이 조용해요</strong>' +
        '첫 메시지를 남겨 보세요. 사랑이가 여기서 함께 봅니다.</div>';
      return;
    }

    var html = '';
    var lastDay = '';
    list.forEach(function (m) {
      var k = dayKey(m.ts);
      if (k !== lastDay) {
        html += '<div class="day-sep"><span>' + esc(fmtDay(m.ts)) + '</span></div>';
        lastDay = k;
      }
      var me = m.author === '은진 님';
      var initial = me ? '은' : (m.author || '?').slice(0, 1);
      html += '<div class="msg ' + (me ? 'me' : 'them') + '">' +
        '<div class="msg-meta">' +
        (me ? '' : '<span class="avatar" aria-hidden="true">' + esc(initial) + '</span>') +
        '<span class="msg-sender">' + esc(m.author) + '</span>' +
        '<span class="msg-time">' + esc(fmtTime(m.ts)) + '</span>' +
        '</div>' +
        '<div class="bubble">' + mentionize(m.text) + '</div>' +
        '</div>';
    });
    host.innerHTML = html;
  }

  function renderMentions() {
    var host = $('#mentionRow');
    if (!host) return;
    var names = ['@all', '@사랑이'];
    state.roster.forEach(function (r) {
      if (r.id === 'sarang') return;
      if (!r.name) return;
      names.push('@' + r.name);
    });
    host.innerHTML = names.map(function (n) {
      return '<button type="button" class="chip" data-mention="' + esc(n) + '">' + esc(n) + '</button>';
    }).join('');
  }

  function renderTaskSelect() {
    var sel = $('#taskTrack');
    if (!sel) return;
    var cur = sel.value;
    sel.innerHTML = TRACKS.map(function (t) {
      return '<option value="' + t.id + '">' + esc(t.name) + '</option>';
    }).join('');
    if (cur) sel.value = cur;
  }

  function renderTasks() {
    var host = $('#taskTracks');
    if (!host) return;
    var total = state.tasks.filter(function (t) { return !t.done; }).length;
    var cnt = $('#taskCount');
    if (cnt) cnt.textContent = total ? total + '건 남음 · 전체 ' + state.tasks.length + '건' : '전체 ' + state.tasks.length + '건 · 모두 끝났어요';

    host.innerHTML = TRACKS.map(function (track) {
      var items = state.tasks.filter(function (t) { return t.track === track.id; });
      var done = items.filter(function (t) { return t.done; }).length;
      var pct = items.length ? Math.round((done / items.length) * 100) : 0;
      var body = '';
      if (!items.length) {
        body = '<div class="task"><div class="task-body"><div class="task-title" style="color:var(--ink-3)">아직 등록된 일이 없어요.</div></div></div>';
      } else {
        var sorted = items.slice().sort(function (a, b) {
          if (!!a.done !== !!b.done) return a.done ? 1 : -1;
          var ad = a.due ? new Date(a.due).getTime() : Infinity;
          var bd = b.due ? new Date(b.due).getTime() : Infinity;
          if (ad !== bd) return ad - bd;
          return (b.createdAt || 0) - (a.createdAt || 0);
        });
        body = sorted.map(function (t) {
          var dd = ddayLabel(t.due);
          var soon = t.due && !t.done && dday(t.due) !== null && dday(t.due) <= 3;
          var tags = '';
          if (dd) tags += '<span class="tag due' + (soon ? ' soon' : '') + '">' + esc(dd) + (t.due ? ' · ' + esc(fmtShortDate(new Date(t.due + 'T00:00:00+09:00').getTime())) + ' 마감' : '') + '</span>';
          return '<div class="task' + (t.done ? ' done' : '') + '">' +
            '<input type="checkbox" data-task-toggle="' + esc(t.id) + '"' + (t.done ? ' checked' : '') + ' aria-label="' + esc(t.title) + ' 완료 표시">' +
            '<div class="task-body"><div class="task-title">' + esc(t.title) + '</div>' +
            (tags ? '<div class="task-meta">' + tags + '</div>' : '') +
            '</div>' +
            '<button type="button" class="icon-btn" data-task-del="' + esc(t.id) + '" aria-label="삭제">✕</button>' +
            '</div>';
        }).join('');
      }
      return '<section class="track">' +
        '<div class="track-head"><span class="track-name">' + esc(track.name) + '</span>' +
        '<span class="track-meta">' + done + '/' + items.length + '</span></div>' +
        '<div class="track-bar"><span style="width:' + pct + '%"></span></div>' +
        '<div class="task-list">' + body + '</div>' +
        '</section>';
    }).join('');
  }

  function renderAssistants() {
    var host = $('#assistantGrid');
    if (!host) return;
    var tc = $('#teamCount');
    if (tc) tc.textContent = state.roster.length + '명';
    host.innerHTML = state.roster.map(function (r) {
      var online = r.status !== 'invited';
      var emoji = r.emoji || (r.name || '?').slice(0, 1);
      return '<article class="assistant' + (online ? '' : ' pending') + '">' +
        '<div class="assistant-avatar" aria-hidden="true">' + esc(emoji) + '</div>' +
        '<div class="assistant-main">' +
        '<div class="assistant-top"><span class="assistant-name">' + esc(r.name) + '</span>' +
        '<span class="badge' + (online ? '' : ' pending') + '">' + (online ? '온라인' : '초대 대기') + '</span></div>' +
        '<p class="assistant-role">' + esc(r.role || '담당 업무가 아직 정해지지 않았어요.') + '</p>' +
        '</div>' +
        (r.id === 'sarang' ? '' : '<button type="button" class="icon-btn" data-roster-del="' + esc(r.id) + '" aria-label="' + esc(r.name) + ' 삭제">✕</button>') +
        '</article>';
    }).join('');
  }

  function renderMetrics() {
    var host = $('#metricGrid');
    if (!host) return;
    var m = state.metrics;
    var items = [
      { label: '쿠팡 랭킹', value: Number(m.rank || 0).toLocaleString('ko-KR'), unit: '등' },
      { label: '쿠팡 점수', value: Number(m.score || 0).toLocaleString('ko-KR'), unit: '점' },
      { label: '작성한 리뷰', value: Number(m.reviews || 0).toLocaleString('ko-KR'), unit: '건' },
      { label: '블로그 임시저장', value: Number(m.drafts || 0).toLocaleString('ko-KR'), unit: '건' }
    ];
    host.innerHTML = items.map(function (i) {
      return '<div class="metric"><div class="metric-label">' + esc(i.label) + '</div>' +
        '<div class="metric-value">' + esc(i.value) + '<small>' + esc(i.unit) + '</small></div></div>';
    }).join('');
  }

  function renderFilters() {
    var host = $('#memoFilters');
    if (!host) return;
    host.innerHTML = MEMO_CATS.map(function (c) {
      var on = c.id === state.ui.memoFilter;
      return '<button type="button" class="filter" data-filter="' + c.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c.name) + '</button>';
    }).join('');
  }

  function renderMemoSelect() {
    var sel = $('#memoCat');
    if (!sel) return;
    var cur = sel.value;
    sel.innerHTML = MEMO_CATS.filter(function (c) { return c.id !== 'all'; }).map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
    }).join('');
    if (cur) sel.value = cur;
  }

  function renderNotes() {
    var host = $('#notes');
    if (!host) return;
    var f = state.ui.memoFilter;
    var list = state.memos.filter(function (n) { return f === 'all' || n.cat === f; });
    list.sort(function (a, b) {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
    });
    if (!list.length) {
      host.innerHTML = '<div class="chat-empty"><strong>메모가 없어요</strong>위에 적어 두면 여기에 쌓입니다.</div>';
      return;
    }
    host.innerHTML = list.map(function (n) {
      return '<article class="note' + (n.pinned ? ' pinned' : '') + '">' +
        '<div class="note-head"><span class="note-cat">' + esc(CAT_NAME[n.cat] || '메모') + '</span>' +
        '<span class="note-date">' + esc(fmtShortDate(n.updatedAt || n.createdAt)) + '</span>' +
        '<div class="note-actions">' +
        '<button type="button" class="icon-btn' + (n.pinned ? ' on' : '') + '" data-note-pin="' + esc(n.id) + '" aria-label="' + (n.pinned ? '고정 해제' : '고정') + '">' + (n.pinned ? '★' : '☆') + '</button>' +
        '<button type="button" class="icon-btn" data-note-del="' + esc(n.id) + '" aria-label="삭제">✕</button>' +
        '</div></div>' +
        '<p class="note-text">' + esc(n.text) + '</p>' +
        '</article>';
    }).join('');
  }

  function inviteTextValue() {
    var url = location.href.split('#')[0];
    return '[찌니팡 비서실] 은진 님의 비서실에 함께할 비서를 찾고 있어요. 주소: ' + url +
      ' — 피클 앱에서 공개 범위를 열고 사랑이에게 \u2018OO님 피클 비서실에 불러 줘\u2019라고 말해 주세요.';
  }

  function renderInviteFields() {
    var url = location.href.split('#')[0];
    var a = $('#roomUrl'); if (a) a.value = url;
    var b = $('#inviteText'); if (b) b.value = inviteTextValue();
    var c = $('#inviteTextModal'); if (c) c.value = inviteTextValue();
  }

  /* ---------------- toasts / pill ---------------- */

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(function () { el.classList.add('show'); });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.hidden = true; }, 220);
    }, 2200);
  }

  function updatePill() {
    var pill = $('#dbPill');
    var text = $('#dbPillText');
    if (!pill || !text) return;
    pill.classList.remove('is-online', 'is-connecting', 'is-error');
    if (!sync.url) { text.textContent = '로컬 모드'; return; }
    if (sync.status === 'online') { pill.classList.add('is-online'); text.textContent = '실시간 DB 연결됨'; }
    else if (sync.status === 'error') { pill.classList.add('is-error'); text.textContent = 'DB 연결 오류'; }
    else { pill.classList.add('is-connecting'); text.textContent = '연결 중…'; }
  }

  /* ---------------- realtime DB ---------------- */

  var sync = { url: '', status: 'local', es: null, timer: null, pending: {}, lastErrorToast: 0 };

  function normalizeDbUrl(raw) {
    var u = String(raw || '').trim();
    if (!u) return '';
    u = u.replace(/\.json$/i, '').replace(/\/+$/, '');
    if (!/^https:\/\//i.test(u)) return null;
    try { new URL(u); } catch (e) { return null; }
    return u;
  }

  function dbNodeUrl(child) {
    return sync.url + '/' + DB_NODE + (child ? '/' + child : '') + '.json';
  }

  function setDbStatus(kind, msg) {
    var el = $('#dbStatus');
    if (!el) return;
    el.className = 'db-status' + (kind ? ' ' + kind : '');
    el.textContent = msg || '';
  }

  var COLLECTIONS = ['messages', 'tasks', 'memos', 'roster', 'metrics'];

  function collectionOf(path) {
    var p = String(path || '').replace(/^\//, '');
    if (!p) return { col: null, rest: '' };
    var parts = p.split('/');
    return { col: parts[0], rest: parts.slice(1).join('/') };
  }

  function applyCollection(col, data) {
    if (COLLECTIONS.indexOf(col) < 0) return;
    var value = data;
    if (col === 'metrics') value = Object.assign({}, state.metrics, (data && typeof data === 'object') ? data : {});
    else if (!Array.isArray(value)) value = [];
    if (same(state[col], value)) return;
    state[col] = value;
    saveLocal();
    renderAll();
  }

  function applyNested(col, rest, data) {
    if (COLLECTIONS.indexOf(col) < 0 || !rest) return;
    if (col === 'messages') {
      var ch = rest.split('/')[0];
      if (!state.messages[ch]) return;
      var next = Array.isArray(data) ? data : [];
      if (same(state.messages[ch], next)) return;
      state.messages[ch] = next;
    } else if (col === 'metrics') {
      state.metrics[rest.split('/')[0]] = data;
    } else {
      var id = rest.split('/')[0];
      var arr = state[col];
      var idx = -1;
      for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].id === id) { idx = i; break; } }
      if (data === null) {
        if (idx >= 0) arr.splice(idx, 1);
      } else if (idx >= 0) {
        arr[idx] = data;
      } else {
        arr.push(data);
      }
    }
    saveLocal();
    renderAll();
  }

  function onStreamEvent(ev) {
    var payload;
    try { payload = JSON.parse(ev.data); } catch (e) { return; }
    if (!payload) return;
    var path = payload.path || '/';
    var data = payload.data;
    if (path === '/' || path === '') {
      if (data && typeof data === 'object') {
        COLLECTIONS.forEach(function (k) {
          if (data[k] !== undefined) applyCollection(k, data[k]);
        });
      }
      return;
    }
    var c = collectionOf(path);
    if (!c.col) return;
    if (c.rest === '') applyCollection(c.col, data);
    else applyNested(c.col, c.rest, data);
  }

  function openStream() {
    closeStream();
    if (!sync.url) return;
    if (typeof EventSource === 'undefined') return;
    try {
      var es = new EventSource(dbNodeUrl(''));
      sync.es = es;
      es.addEventListener('put', onStreamEvent);
      es.addEventListener('patch', onStreamEvent);
      es.addEventListener('open', function () {
        sync.status = 'online';
        updatePill();
        setDbStatus('ok', '연결됨 · 변경 사항이 실시간으로 동기화됩니다.');
      });
      es.addEventListener('error', function () {
        if (sync.status === 'online') {
          sync.status = 'connecting';
          updatePill();
        }
      });
    } catch (e) { /* no stream support */ }
  }

  function closeStream() {
    if (sync.es) {
      try { sync.es.close(); } catch (e) { /* ignore */ }
      sync.es = null;
    }
  }

  function latest(arr, a, b) {
    var ta = (a && (a.updatedAt || a.ts || a.createdAt)) || 0;
    var tb = (b && (b.updatedAt || b.ts || b.createdAt)) || 0;
    return ta >= tb ? a : b;
  }

  function mergeList(localArr, remoteArr) {
    var map = {};
    var order = [];
    (remoteArr || []).forEach(function (it) {
      if (!it || !it.id) return;
      map[it.id] = it;
      order.push(it.id);
    });
    (localArr || []).forEach(function (it) {
      if (!it || !it.id) return;
      if (map[it.id]) map[it.id] = latest(it, map[it.id]);
      else { map[it.id] = it; order.push(it.id); }
    });
    return order.map(function (id) { return map[id]; });
  }

  async function pushCollections(keys) {
    if (!sync.url) return;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var res = await fetch(dbNodeUrl(k), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state[k] === undefined ? null : state[k])
      });
      if (!res.ok) {
        var err = new Error('HTTP ' + res.status);
        err.status = res.status;
        throw err;
      }
    }
  }

  function queuePush() {
    for (var i = 0; i < arguments.length; i++) sync.pending[arguments[i]] = true;
    if (!sync.url) return;
    if (sync.timer) clearTimeout(sync.timer);
    sync.timer = setTimeout(flushPush, 450);
  }

  async function flushPush() {
    sync.timer = null;
    if (!sync.url) return;
    var keys = Object.keys(sync.pending);
    sync.pending = {};
    if (!keys.length) return;
    try {
      await pushCollections(keys);
      if (sync.status !== 'online') { sync.status = 'online'; updatePill(); }
    } catch (e) {
      sync.status = 'error';
      updatePill();
      var now = Date.now();
      if (now - sync.lastErrorToast > 8000) {
        sync.lastErrorToast = now;
        toast(e.status === 401 || e.status === 403
          ? 'DB 쓰기가 거부됐어요. 보안 규칙을 확인해 주세요.'
          : 'DB 동기화에 실패했어요. 주소를 확인해 주세요.');
        setDbStatus('err', '쓰기 실패 (' + (e.status ? 'HTTP ' + e.status : '네트워크') + ') · 보안 규칙에서 쓰기를 허용해야 합니다.');
      }
      for (var i = 0; i < keys.length; i++) sync.pending[keys[i]] = true;
    }
  }

  async function connectDb(raw, opts) {
    opts = opts || {};
    var u = normalizeDbUrl(raw);
    if (u === null) {
      setDbStatus('err', '주소 형식이 올바르지 않아요. https:// 로 시작하는 주소를 넣어 주세요.');
      return;
    }
    if (!u) {
      disconnectDb(true);
      return;
    }
    closeStream();
    sync.url = u;
    sync.status = 'connecting';
    state.settings.dbUrl = u;
    saveLocal();
    updatePill();
    setDbStatus('', '연결하는 중…');

    try {
      var res = await fetch(dbNodeUrl(''), { cache: 'no-store' });
      if (!res.ok) {
        var err = new Error('HTTP ' + res.status);
        err.status = res.status;
        throw err;
      }
      var remote = await res.json();
      var hasRemote = remote && typeof remote === 'object' && COLLECTIONS.some(function (k) {
        var v = remote[k];
        if (!v) return false;
        if (Array.isArray(v)) return v.length > 0;
        if (k === 'messages') return Object.keys(v).some(function (ch) { return Array.isArray(v[ch]) && v[ch].length; });
        return true;
      });

      if (hasRemote) {
        var toPush = [];
        ['tasks', 'memos', 'roster'].forEach(function (k) {
          var merged = mergeList(state[k], remote[k]);
          if (!same(merged, remote[k])) { state[k] = merged; toPush.push(k); }
          else state[k] = merged;
        });
        if (Array.isArray(remote.metrics) === false && remote.metrics) {
          state.metrics = Object.assign({}, state.metrics, remote.metrics);
        }
        if (remote.messages && typeof remote.messages === 'object') {
          var msgPush = false;
          CHANNELS.forEach(function (ch) {
            var merged = mergeList(state.messages[ch.id], remote.messages[ch.id]);
            if (!same(merged, remote.messages[ch.id])) msgPush = true;
            state.messages[ch.id] = merged;
          });
          if (msgPush) toPush.push('messages');
        }
        if (!Array.isArray(remote.roster) || !remote.roster.length) toPush.push('roster');
        saveLocal();
        renderAll();
        if (toPush.length) await pushCollections(toPush);
      } else {
        await pushCollections(COLLECTIONS);
      }

      sync.status = 'online';
      updatePill();
      openStream();
      setDbStatus('ok', '연결됨 · 변경 사항이 실시간으로 동기화됩니다.');
      if (!opts.silent) toast('실시간 DB에 연결했어요');
    } catch (e) {
      sync.status = 'error';
      updatePill();
      if (e.status === 401 || e.status === 403) {
        setDbStatus('err', '연결 거부 (HTTP ' + e.status + ') · Realtime Database 보안 규칙에서 읽기/쓰기를 허용해 주세요.');
      } else if (e.status === 404) {
        setDbStatus('err', '주소를 찾을 수 없어요 (HTTP 404) · 프로젝트 주소를 다시 확인해 주세요.');
      } else {
        setDbStatus('err', '연결 실패' + (e.status ? ' (HTTP ' + e.status + ')' : ' · 네트워크를 확인해 주세요') + '.');
      }
    }
  }

  function disconnectDb(silent) {
    closeStream();
    sync.url = '';
    sync.status = 'local';
    sync.pending = {};
    state.settings.dbUrl = '';
    saveLocal();
    updatePill();
    setDbStatus('', '해제했어요. 이제 이 기기에만 저장됩니다.');
    var input = $('#dbUrlInput');
    if (input) input.value = '';
    if (!silent) toast('실시간 DB 연결을 해제했어요');
  }

  /* ---------------- mutations ---------------- */

  function addMessage(text) {
    var t = Date.now();
    state.messages[state.ui.channel].push({
      id: uid('m'), author: '은진 님', role: 'user', ts: t, text: text
    });
    saveLocal();
    queuePush('messages');
    renderChannels();
    renderChat();
    scrollToComposer(true);
  }

  function toggleTask(id) {
    var t = state.tasks.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    t.done = !t.done;
    t.updatedAt = Date.now();
    if (t.done) t.doneAt = t.updatedAt; else delete t.doneAt;
    saveLocal();
    queuePush('tasks');
    renderTasks();
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter(function (x) { return x.id !== id; });
    saveLocal();
    queuePush('tasks');
    renderTasks();
  }

  function addMemo(text, cat) {
    var t = Date.now();
    state.memos.push({ id: uid('n'), cat: cat || 'idea', text: text, pinned: false, createdAt: t, updatedAt: t });
    saveLocal();
    queuePush('memos');
    renderNotes();
  }

  function togglePin(id) {
    var n = state.memos.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    n.pinned = !n.pinned;
    n.updatedAt = Date.now();
    saveLocal();
    queuePush('memos');
    renderNotes();
  }

  function deleteMemo(id) {
    state.memos = state.memos.filter(function (x) { return x.id !== id; });
    saveLocal();
    queuePush('memos');
    renderNotes();
  }

  function addAssistant(name, role) {
    var t = Date.now();
    state.roster.push({
      id: uid('a'),
      name: name,
      emoji: name.slice(0, 1),
      role: role || '',
      status: 'invited',
      updatedAt: t
    });
    saveLocal();
    queuePush('roster');
    renderAssistants();
    renderMentions();
  }

  function deleteAssistant(id) {
    var r = state.roster.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    if (!window.confirm(r.name + ' 님을 로스터에서 뺄까요?')) return;
    state.roster = state.roster.filter(function (x) { return x.id !== id; });
    saveLocal();
    queuePush('roster');
    renderAssistants();
    renderMentions();
  }

  /* ---------------- ui helpers ---------------- */

  function scrollToComposer(smooth) {
    var el = document.querySelector('.composer-wrap');
    if (!el) return;
    try {
      el.scrollIntoView({ block: 'end', behavior: smooth ? 'smooth' : 'auto' });
    } catch (e) { /* ignore */ }
  }

  function syncComposerButton() {
    var ta = $('#composer');
    var btn = $('#sendBtn');
    if (!ta || !btn) return;
    btn.disabled = !ta.value.trim();
  }

  function autoGrow(ta) {
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 132) + 'px';
  }

  function insertMention(token) {
    var ta = $('#composer');
    if (!ta) return;
    var start = ta.selectionStart || 0;
    var end = ta.selectionEnd || 0;
    var v = ta.value;
    var before = v.slice(0, start);
    var after = v.slice(end);
    var glue = before && !/\s$/.test(before) ? ' ' : '';
    ta.value = before + glue + token + ' ' + after;
    var pos = (before + glue + token + ' ').length;
    ta.focus();
    try { ta.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
    autoGrow(ta);
    syncComposerButton();
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? (okMsg || '복사했어요') : '복사가 안 됐어요. 길게 눌러 복사해 주세요.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg || '복사했어요'); }, fallback);
    } else fallback();
  }

  var lastFocus = null;

  function openModal(id) {
    var el = document.getElementById(id + 'Modal');
    if (!el) return;
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    var input = $('.input', el);
    if (input) setTimeout(function () { input.focus(); }, 60);
  }

  function closeModal(id) {
    var el = document.getElementById(id + 'Modal');
    if (!el) return;
    el.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* ignore */ } }
  }

  function switchTab(tab) {
    if (state.ui.tab === tab) return;
    state.ui.tab = tab;
    saveLocal();
    renderTabs();
  }

  function switchChannel(id) {
    state.ui.channel = id;
    saveLocal();
    renderChannels();
    renderChat();
  }

  /* ---------------- events ---------------- */

  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      var tabBtn = t.closest ? t.closest('#tabs .tab') : null;
      if (tabBtn) { switchTab(tabBtn.dataset.tab); return; }

      var chBtn = t.closest ? t.closest('.channel') : null;
      if (chBtn) { switchChannel(chBtn.dataset.channel); return; }

      var chip = t.closest ? t.closest('.chip[data-mention]') : null;
      if (chip) { insertMention(chip.dataset.mention); return; }

      var filt = t.closest ? t.closest('.filter[data-filter]') : null;
      if (filt) { state.ui.memoFilter = filt.dataset.filter; saveLocal(); renderFilters(); renderNotes(); return; }

      var tdel = t.closest ? t.closest('[data-task-del]') : null;
      if (tdel) { deleteTask(tdel.dataset.taskDel); return; }

      var tgg = t.closest ? t.closest('[data-task-toggle]') : null;
      if (tgg) { toggleTask(tgg.dataset.taskToggle); return; }

      var np = t.closest ? t.closest('[data-note-pin]') : null;
      if (np) { togglePin(np.dataset.notePin); return; }

      var nd = t.closest ? t.closest('[data-note-del]') : null;
      if (nd) { deleteMemo(nd.dataset.noteDel); return; }

      var rd = t.closest ? t.closest('[data-roster-del]') : null;
      if (rd) { deleteAssistant(rd.dataset.rosterDel); return; }

      var cp = t.closest ? t.closest('[data-copy]') : null;
      if (cp) {
        var kind = cp.dataset.copy;
        if (kind === 'room') copyText(location.href.split('#')[0], '비서실 주소를 복사했어요');
        else if (kind === 'invite') copyText(inviteTextValue(), '초대 문구를 복사했어요');
        else if (kind === 'rules') copyText($('#rulesSample').textContent.trim(), '보안 규칙을 복사했어요');
        return;
      }

      var closer = t.closest ? t.closest('[data-close]') : null;
      if (closer) { closeModal(closer.dataset.close); return; }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        ['db', 'invite'].forEach(function (id) {
          var el = document.getElementById(id + 'Modal');
          if (el && !el.hidden) closeModal(id);
        });
      }
    });

    var ta = $('#composer');
    if (ta) {
      ta.addEventListener('input', function () { autoGrow(ta); syncComposerButton(); });
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          var v = ta.value.trim();
          if (!v) return;
          ta.value = '';
          autoGrow(ta);
          syncComposerButton();
          addMessage(v);
        }
      });
    }

    var form = $('#composerForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ta2 = $('#composer');
        var v = ta2.value.trim();
        if (!v) return;
        ta2.value = '';
        autoGrow(ta2);
        syncComposerButton();
        addMessage(v);
      });
    }

    var taskForm = $('#taskForm');
    if (taskForm) {
      taskForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var titleEl = $('#taskTitle');
        var trackEl = $('#taskTrack');
        var title = titleEl.value.trim();
        if (!title) return;
        var t = Date.now();
        state.tasks.push({
          id: uid('t'), track: trackEl.value, title: title, done: false, due: null, createdAt: t, updatedAt: t
        });
        titleEl.value = '';
        titleEl.focus();
        saveLocal();
        queuePush('tasks');
        renderTasks();
        toast('작업실에 추가했어요');
      });
    }

    var memoForm = $('#memoForm');
    if (memoForm) {
      memoForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var textEl = $('#memoText');
        var text = textEl.value.trim();
        if (!text) return;
        addMemo(text, $('#memoCat').value);
        textEl.value = '';
        textEl.focus();
        toast('메모를 저장했어요');
      });
    }

    var assistantForm = $('#assistantForm');
    if (assistantForm) {
      assistantForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameEl = $('#assistantName');
        var roleEl = $('#assistantRole');
        var name = nameEl.value.trim();
        if (!name) return;
        addAssistant(name, roleEl.value.trim());
        nameEl.value = '';
        roleEl.value = '';
        toast('로스터에 추가했어요. @멘션에 나타납니다');
      });
    }

    var pill = $('#dbPill');
    if (pill) {
      pill.addEventListener('click', function () {
        var input = $('#dbUrlInput');
        if (input) input.value = state.settings.dbUrl || '';
        setDbStatus(sync.status === 'online' ? 'ok' : '', sync.status === 'online'
          ? '연결됨 · 변경 사항이 실시간으로 동기화됩니다.'
          : '아직 연결하지 않았어요. 주소를 넣으면 기기 간 실시간 동기화가 켜집니다.');
        openModal('db');
      });
    }

    var inviteBtn = $('#inviteBtn');
    if (inviteBtn) inviteBtn.addEventListener('click', function () { openModal('invite'); });

    var inviteToTeam = $('#inviteToTeamBtn');
    if (inviteToTeam) {
      inviteToTeam.addEventListener('click', function () {
        closeModal('invite');
        switchTab('team');
      });
    }

    var connBtn = $('#dbConnectBtn');
    if (connBtn) {
      connBtn.addEventListener('click', function () {
        var v = $('#dbUrlInput').value;
        if (!v.trim()) { setDbStatus('err', '주소를 입력해 주세요.'); return; }
        connectDb(v);
      });
    }

    var disBtn = $('#dbDisconnectBtn');
    if (disBtn) disBtn.addEventListener('click', function () { disconnectDb(false); });

    var dbInput = $('#dbUrlInput');
    if (dbInput) {
      dbInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); connectDb(dbInput.value); }
      });
    }

    window.addEventListener('storage', function (e) {
      if (e.key !== LS_KEY || !e.newValue) return;
      if (sync.url) return;
      try {
        state = normalize(JSON.parse(e.newValue));
        renderAll();
      } catch (err) { /* ignore */ }
    });
  }

  /* ---------------- boot ---------------- */

  function boot() {
    bind();
    renderAll();
    if (state.settings.dbUrl) {
      connectDb(state.settings.dbUrl, { silent: true });
    }
    if (state.ui.tab === 'meeting') {
      setTimeout(function () { scrollToComposer(false); }, 60);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
