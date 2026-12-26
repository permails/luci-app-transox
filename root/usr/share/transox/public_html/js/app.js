/**
 * Transox - Modern Web Management Interface
 * Copyright (C) 2026 permails <logo@permails.com>
 * Elevated OpenWrt / LuCI Design Standard
 * Licensed under the Apache License, Version 2.0
 */

(function () {
  'use strict';

  // ── Strict HTTPS Enforcement: Upgrade plain HTTP to HTTPS automatically ──
  if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    window.location.href = window.location.href.replace(/^http:/, 'https:');
    return;
  }

  // ── i18n Dictionary ──
  const i18nData = {
    'zh-CN': {
      altSpeed: '备用限速',
      newTask: '新建任务',
      navFilter: '任务过滤',
      allTasks: '全部任务',
      downloading: '下载中',
      seeding: '做种中',
      completed: '已完成',
      paused: '已暂停',
      activeTasks: '活跃中',
      errorTasks: '错误',
      diskSpace: '存储空间',
      searchPlaceholder: '搜索任务名称...',
      startAll: '全部开始',
      pauseAll: '全部暂停',
      deleteBatch: '批量删除',
      deleteSelected: '批量删除',
      sortQueue: '默认队列',
      sortName: '按名称',
      sortProgress: '按进度',
      sortSpeed: '按速度',
      sortSize: '按大小',
      addNewDownload: '新建下载任务',
      downloadLinks: '磁力链接 / HTTP 链接 (每行一个):',
      uploadTorrent: '或者上传种子文件 (.torrent):',
      dropTorrentText: '点击选择或拖放 .torrent 文件到此处',
      saveDir: '保存目录:',
      customPath: '自定义',
      startNow: '添加后立即开始下载',
      cancel: '取消',
      startDownload: '开始下载',
      tabFiles: '文件列表',
      tabPeers: '连接节点 (Peers)',
      tabTrackers: 'Tracker 服务器',
      tabInfo: '常规信息',
      fileName: '文件名',
      fileSize: '大小',
      fileProgress: '进度',
      priority: '优先级',
      client: '客户端',
      downSpeed: '下载速度',
      upSpeed: '上传速度',
      progress: '进度',
      status: '状态',
      seeders: '做种数',
      leechers: '下载数',
      add: '添加',
      close: '关闭',
      settingsTitle: 'Transox 参数配置',
      downLimit: '下载限速 (KB/s, 0为不限):',
      upLimit: '上传限速 (KB/s, 0为不限):',
      altDownLimit: '备用下载限速 (KB/s):',
      altUpLimit: '备用上传限速 (KB/s):',
      peerPort: 'Peer 监听端口:',
      quickTrackers: '快捷注入热门 Trackers 列表:',
      injectTrackers: '自动为所有任务补充热门 Tracker',
      save: '保存设置',
      confirmDelete: '确认删除任务',
      deleteWithFiles: '同时删除已下载的本地文件 (不可恢复)',
      delete: '确认删除',
      emptyNoTasks: '暂无下载任务',
      emptyHint: '点击右上角「新建任务」或直接拖拽 .torrent 种子文件到此窗口',
      eta: '剩余时间',
      ratio: '分享率',
      uploaded: '已上传',
      peers: '节点',
      queuePos: '队列',
      hash: '特征码 (Hash)',
      downloadDir: '保存路径',
      dateAdded: '添加时间',
      dateDone: '完成时间',
      creator: '创建工具',
      comment: '注释说明',
      priorityHigh: '高',
      priorityNormal: '普通',
      priorityLow: '低',
      statusDownloading: '下载中',
      statusSeeding: '做种中',
      statusPaused: '已暂停',
      statusChecking: '校验中',
      statusQueued: '排队中',
      statusError: '错误',
      freeSpace: '可用',
      btnStart: '继续',
      btnPause: '暂停',
      btnDetail: '详情 ▾',
      btnCollapse: '收起 ▴',
      btnDelete: '删除',
      subtabOverview: '概览参数',
      subtabFiles: '文件列表',
      subtabPeers: '连接节点',
      subtabTrackers: 'Tracker 服务器',
      peerAddress: '节点地址',
      peerClient: '客户端',
      peerDown: '下载',
      peerUp: '上传',
      peerProgress: '进度',
      peerFlags: '标志',
      trackerUrl: 'Tracker 服务器',
      trackerStatus: '状态',
      trackerSeeds: '做种数',
      trackerLeechers: '下载数',
      trackerAddPlaceholder: '添加 Tracker: http:// 或 udp://...',
      noFiles: '暂无文件数据',
      noPeers: '暂无连接节点',
      noTrackers: '暂无 Tracker 服务器',
      toastNoTasks: '当前没有下载任务',
      toastTaskStarted: '▶ 已开始任务',
      toastTaskPaused: '⏸ 已暂停任务',
      toastConfigSaved: '✅ 全局配置与登录设置已保存',
      authTitle: '网页端独立登录认证',
      enableAuth: '启用独立用户名和密码验证',
      authUser: '登录用户名:',
      authPass: '登录密码:',
      loginTitle: 'Transox 控制台认证',
      loginSubtitle: '基于 Transmission 核心引擎 · 稳定兼容 PT/BT',
      username: '用户名',
      usernamePlaceholder: 'username',
      password: '访问密码',
      passwordPlaceholder: '••••••••',
      loginHint: '请输入登录用户名与密码',
      btnLogin: '登录控制台',
      loginFailed: '登录失败: 用户名或密码错误，请重新输入。',
      loginVerifying: '正在验证...',
      rememberMe: '记住登录凭证',
      signIn: '登录',
      logout: '退出登录',
      toastLoginSuccess: '✅ 登录成功',
      toastLogout: '已退出登录'
    },
    'zh-TW': {
      altSpeed: '備用速限',
      newTask: '新增任務',
      navFilter: '任務篩選',
      allTasks: '全部任務',
      downloading: '下載中',
      seeding: '做種中',
      completed: '已完成',
      paused: '已暫停',
      activeTasks: '作用中',
      errorTasks: '錯誤',
      diskSpace: '儲存空間',
      searchPlaceholder: '搜尋任務名稱...',
      startAll: '全部開始',
      pauseAll: '全部暫停',
      deleteBatch: '批次刪除',
      deleteSelected: '批次刪除',
      sortQueue: '預設佇列',
      sortName: '依名稱',
      sortProgress: '依進度',
      sortSpeed: '依速度',
      sortSize: '依大小',
      addNewDownload: '新增下載任務',
      downloadLinks: '磁力連結 / HTTP 連結 (每行一個):',
      uploadTorrent: '或者上傳種子檔案 (.torrent):',
      dropTorrentText: '點擊選擇或拖放 .torrent 檔案至此',
      saveDir: '儲存目錄:',
      customPath: '自訂',
      startNow: '新增後立即開始下載',
      cancel: '取消',
      startDownload: '開始下載',
      tabFiles: '檔案清單',
      tabPeers: '連線節點 (Peers)',
      tabTrackers: 'Tracker 伺服器',
      tabInfo: '一般資訊',
      fileName: '檔案名稱',
      fileSize: '大小',
      fileProgress: '進度',
      priority: '優先權',
      client: '用戶端',
      downSpeed: '下載速度',
      upSpeed: '上傳速度',
      progress: '進度',
      status: '狀態',
      seeders: '做種數',
      leechers: '下載數',
      add: '新增',
      close: '關閉',
      settingsTitle: 'Transox 參數設定',
      downLimit: '下載速限 (KB/s, 0為不限):',
      upLimit: '上傳速限 (KB/s, 0為不限):',
      altDownLimit: '備用下載速限 (KB/s):',
      altUpLimit: '備用上傳速限 (KB/s):',
      peerPort: 'Peer 監聽連接埠:',
      quickTrackers: '快速注入熱門 Trackers 清單:',
      injectTrackers: '自動為所有任務補充熱門 Tracker',
      save: '儲存設定',
      confirmDelete: '確認刪除任務',
      deleteWithFiles: '同時刪除已下載的本機檔案 (不可復原)',
      delete: '確認刪除',
      emptyNoTasks: '尚無下載任務',
      emptyHint: '點擊右上角「新增任務」或直接拖曳 .torrent 種子檔案至此視窗',
      eta: '剩餘時間',
      ratio: '分享率',
      uploaded: '已上傳',
      peers: '節點',
      queuePos: '佇列',
      hash: '特徵碼 (Hash)',
      downloadDir: '儲存路徑',
      dateAdded: '新增時間',
      dateDone: '完成時間',
      creator: '建立工具',
      comment: '註解說明',
      priorityHigh: '高',
      priorityNormal: '一般',
      priorityLow: '低',
      statusDownloading: '下載中',
      statusSeeding: '做種中',
      statusPaused: '已暫停',
      statusChecking: '校驗中',
      statusQueued: '佇列中',
      statusError: '錯誤',
      freeSpace: '可用',
      btnStart: '繼續',
      btnPause: '暫停',
      btnDetail: '詳細 ▾',
      btnCollapse: '收起 ▴',
      btnDelete: '刪除',
      subtabOverview: '概覽參數',
      subtabFiles: '檔案清單',
      subtabPeers: '連接節點',
      subtabTrackers: 'Tracker 伺服器',
      peerAddress: '節點位址',
      peerClient: '用戶端',
      peerDown: '下載',
      peerUp: '上傳',
      peerProgress: '進度',
      peerFlags: '標誌',
      trackerUrl: 'Tracker 伺服器',
      trackerStatus: '狀態',
      trackerSeeds: '做種數',
      trackerLeechers: '下載數',
      trackerAddPlaceholder: '新增 Tracker: http:// 或 udp://...',
      noFiles: '暫無檔案資料',
      noPeers: '暫無連接節點',
      noTrackers: '暫無 Tracker 伺服器',
      toastNoTasks: '目前沒有下載任務',
      toastTaskStarted: '▶ 已開始任務',
      toastTaskPaused: '⏸ 已暫停任務',
      toastConfigSaved: '✅ 全域設定與登入設定已儲存',
      authTitle: '網頁端獨立登入認證',
      enableAuth: '啟用獨立使用者名稱與密碼驗證',
      authUser: '登入使用者名稱:',
      authPass: '登入密碼:',
      loginTitle: 'Transox 主控台認證',
      loginSubtitle: '基於 Transmission 核心引擎 · 穩定相容 PT/BT',
      username: '使用者名稱',
      usernamePlaceholder: 'username',
      password: '存取密碼',
      passwordPlaceholder: '••••••••',
      loginHint: '請輸入登入使用者名稱與密碼',
      btnLogin: '登入主控台',
      loginFailed: '登入失敗: 使用者名稱或密碼錯誤，請重新輸入。',
      loginVerifying: '正在驗證...',
      rememberMe: '記住登入憑證',
      signIn: '登入',
      logout: '登出',
      toastLoginSuccess: '✅ 登入成功',
      toastLogout: '已登出'
    },
    'en': {
      altSpeed: 'Alt Speed',
      newTask: 'New Task',
      navFilter: 'Filters',
      allTasks: 'All Tasks',
      downloading: 'Downloading',
      seeding: 'Seeding',
      completed: 'Completed',
      paused: 'Paused',
      activeTasks: 'Active',
      errorTasks: 'Error',
      diskSpace: 'Disk Space',
      searchPlaceholder: 'Search torrents...',
      startAll: 'Start All',
      pauseAll: 'Pause All',
      deleteBatch: 'Batch Delete',
      deleteSelected: 'Batch Delete',
      sortQueue: 'Queue Order',
      sortName: 'By Name',
      sortProgress: 'By Progress',
      sortSpeed: 'By Speed',
      sortSize: 'By Size',
      addNewDownload: 'Add New Download',
      downloadLinks: 'Magnet Links / URLs (one per line):',
      uploadTorrent: 'Or Upload .torrent File:',
      dropTorrentText: 'Click to select or drag & drop .torrent file here',
      saveDir: 'Download Directory:',
      customPath: 'Custom',
      startNow: 'Start downloading immediately',
      cancel: 'Cancel',
      startDownload: 'Start Download',
      tabFiles: 'Files',
      tabPeers: 'Peers',
      tabTrackers: 'Trackers',
      tabInfo: 'Information',
      fileName: 'File Name',
      fileSize: 'Size',
      fileProgress: 'Progress',
      priority: 'Priority',
      client: 'Client',
      downSpeed: 'Down Speed',
      upSpeed: 'Up Speed',
      progress: 'Progress',
      status: 'Status',
      seeders: 'Seeds',
      leechers: 'Leechers',
      add: 'Add',
      close: 'Close',
      settingsTitle: 'Transox Settings',
      downLimit: 'Download Limit (KB/s, 0=unlimited):',
      upLimit: 'Upload Limit (KB/s, 0=unlimited):',
      altDownLimit: 'Alt Download Limit (KB/s):',
      altUpLimit: 'Alt Upload Limit (KB/s):',
      peerPort: 'Peer Listening Port:',
      quickTrackers: 'Inject Public Trackers:',
      injectTrackers: 'Auto-inject popular trackers to all torrents',
      save: 'Save Settings',
      confirmDelete: 'Confirm Delete',
      deleteWithFiles: 'Also delete downloaded data from disk',
      delete: 'Delete',
      emptyNoTasks: 'No Download Tasks',
      emptyHint: 'Click "+ New Task" or drag and drop a .torrent file here to begin',
      eta: 'ETA',
      ratio: 'Ratio',
      uploaded: 'Uploaded',
      peers: 'Peers',
      queuePos: 'Queue',
      hash: 'Hash',
      downloadDir: 'Download Dir',
      dateAdded: 'Added On',
      dateDone: 'Finished On',
      creator: 'Creator',
      comment: 'Comment',
      priorityHigh: 'High',
      priorityNormal: 'Normal',
      priorityLow: 'Low',
      statusDownloading: 'Downloading',
      statusSeeding: 'Seeding',
      statusPaused: 'Paused',
      statusChecking: 'Checking',
      statusQueued: 'Queued',
      statusError: 'Error',
      freeSpace: 'free',
      btnStart: 'Resume',
      btnPause: 'Pause',
      btnDetail: 'Details ▾',
      btnCollapse: 'Collapse ▴',
      btnDelete: 'Delete',
      subtabOverview: 'Overview',
      subtabFiles: 'Files',
      subtabPeers: 'Peers',
      subtabTrackers: 'Trackers',
      peerAddress: 'Address',
      peerClient: 'Client',
      peerDown: 'Down',
      peerUp: 'Up',
      peerProgress: 'Progress',
      peerFlags: 'Flags',
      trackerUrl: 'Tracker URL',
      trackerStatus: 'Status',
      trackerSeeds: 'Seeds',
      trackerLeechers: 'Leechers',
      trackerAddPlaceholder: 'Add Tracker: http:// or udp://...',
      noFiles: 'No files data',
      noPeers: 'No peers connected',
      noTrackers: 'No trackers configured',
      toastNoTasks: 'No download tasks available',
      toastTaskStarted: '▶ Task resumed',
      toastTaskPaused: '⏸ Task paused',
      toastConfigSaved: '✅ Settings saved successfully',
      authTitle: 'Web Authentication',
      enableAuth: 'Enable Independent Username & Password',
      authUser: 'Username:',
      authPass: 'Password:',
      loginTitle: 'Transox Console Authentication',
      loginSubtitle: 'Powered by Transmission Engine · PT/BT Compatible',
      username: 'Username',
      usernamePlaceholder: 'username',
      password: 'Password',
      passwordPlaceholder: '••••••••',
      loginHint: 'Please enter your login username and password',
      btnLogin: 'Sign In',
      loginFailed: 'Login failed: Invalid username or password.',
      loginVerifying: 'Verifying...',
      rememberMe: 'Remember Credentials',
      signIn: 'Sign In',
      logout: 'Logout',
      toastLoginSuccess: '✅ Login successful',
      toastLogout: 'Logged out'
    }
  };

  // ── Language Normalization & Auto-Sync with OpenWrt ──
  function normalizeLang(langStr) {
    if (!langStr) return 'zh-CN';
    const l = langStr.toLowerCase().replace('_', '-');
    if (l === 'auto') {
      const navLang = (navigator.language || 'zh-CN').toLowerCase().replace('_', '-');
      if (navLang.startsWith('zh-tw') || navLang.startsWith('zh-hant') || navLang.startsWith('zh-hk')) return 'zh-TW';
      if (navLang.startsWith('zh')) return 'zh-CN';
      if (navLang.startsWith('en')) return 'en';
      return 'zh-CN';
    }
    if (l.startsWith('zh-tw') || l.startsWith('zh-hant') || l.startsWith('zh-hk')) return 'zh-TW';
    if (l.startsWith('zh')) return 'zh-CN';
    if (l.startsWith('en')) return 'en';
    return 'zh-CN';
  }

  // Check URL params for token & lang (LuCI SSO & System Language Inheritance)
  const urlParams = new URLSearchParams(window.location.search);
  const urlLang = urlParams.get('lang');
  let currentLang = 'zh-CN';

  if (urlLang) {
    currentLang = normalizeLang(urlLang);
    localStorage.setItem('trans_lang', currentLang);
    localStorage.removeItem('trans_user_manual_lang');
  } else if (localStorage.getItem('trans_lang')) {
    currentLang = normalizeLang(localStorage.getItem('trans_lang'));
  }

  function _t(key) {
    const dict = i18nData[currentLang] || i18nData['zh-CN'];
    return dict[key] || key;
  }

  function setAppLanguage(lang, isManualUserAction = false) {
    currentLang = normalizeLang(lang);
    localStorage.setItem('trans_lang', currentLang);
    if (isManualUserAction) {
      localStorage.setItem('trans_user_manual_lang', 'true');
    }
    applyTranslations();
    renderTorrentList();
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = _t(k);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (k) el.setAttribute('placeholder', _t(k));
    });
    const labelMap = { 'zh-CN': '中文', 'zh-TW': '繁體', 'en': 'EN' };
    document.getElementById('lang-label').textContent = labelMap[currentLang] || '中文';
  }

  if (urlParams.get('token')) {
    const rawTok = (urlParams.get('token') || '').replace(/ /g, '+');
    localStorage.setItem('transox_token', rawTok);
    localStorage.setItem('transmission_token', rawTok);
    let ssoUser = 'transox';
    try {
      const decoded = decodeURIComponent(escape(atob(rawTok)));
      if (decoded.indexOf(':') !== -1) {
        ssoUser = decoded.split(':')[0] || 'transox';
      }
    } catch(e) {
      try {
        const decoded = atob(rawTok);
        if (decoded.indexOf(':') !== -1) {
          ssoUser = decoded.split(':')[0] || 'transox';
        }
      } catch(e2) {}
    }
    localStorage.setItem('transox_user', ssoUser);
    localStorage.setItem('transmission_user', ssoUser);
    window.__is_sso_login = true;
    const cleanUrl = window.location.pathname + (window.location.hash || '');
    window.history.replaceState({}, document.title, cleanUrl);
  }

  // ── Navigation & Filter State Persistence ──
  function getFilterFromUrlOrStorage() {
    const hash = (window.location.hash || '').replace(/^#\/?/, '').trim().toLowerCase();
    const validFilters = ['all', 'downloading', 'seeding', 'completed', 'paused', 'active', 'error'];
    if (validFilters.indexOf(hash) !== -1) {
      return hash;
    }
    const saved = localStorage.getItem('transox_filter');
    if (validFilters.indexOf(saved) !== -1) {
      return saved;
    }
    return 'all';
  }

  // ── State Store ──
  const state = {
    sessionId: '',
    token: localStorage.getItem('transox_token') || sessionStorage.getItem('transox_token') || localStorage.getItem('transmission_token') || sessionStorage.getItem('transmission_token') || '',
    authHeader: '',
    torrents: [],
    session: {},
    sessionStats: {},
    filter: getFilterFromUrlOrStorage(),
    searchQuery: '',
    sortKey: localStorage.getItem('transox_sort') || 'queue',
    selectedIds: new Set(),
    expandedIds: new Set(),
    drawerSubtab: {},
    activeDetailTorrentId: null,
    deleteTargetIds: [],
    uploadedTorrentFiles: [],
    pollTimer: null
  };

  function setFilter(newFilter, updateHash = true) {
    state.filter = newFilter || 'all';
    localStorage.setItem('transox_filter', state.filter);
    if (updateHash && window.location.hash !== '#' + state.filter) {
      window.history.replaceState(null, '', '#' + state.filter);
    }
    document.querySelectorAll('.nav-item').forEach(n => {
      const f = n.getAttribute('data-filter') || 'all';
      if (f === state.filter) {
        n.classList.add('active');
      } else {
        n.classList.remove('active');
      }
    });
    renderTorrentList();
  }

  // ── HTML Escaping Helper (XSS protection) ──
  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ── Sync Runtime Settings to OpenWrt UCI ──
  function syncToUci(params) {
    try {
      const q = new URLSearchParams(params).toString();
      const headers = state.token ? { 'Authorization': 'Basic ' + state.token } : {};
      fetch('/cgi-bin/transox-sync?action=sync_speed&' + q, { method: 'POST', headers: headers }).catch(() => {});
    } catch(e) {}
  }

  // ── Audit Logging Helper ──
  function writeBackendLog(msg) {
    try {
      const headers = state.token ? { 'Authorization': 'Basic ' + state.token } : {};
      fetch('/cgi-bin/transox-log?action=write&msg=' + encodeURIComponent(msg), { headers: headers }).catch(() => {});
    } catch (e) {}
  }

  // ── Transmission RPC Core ──
  async function rpcCall(method, args = {}, customToken) {
    const payload = JSON.stringify({
      method: method,
      arguments: args,
      tag: Math.floor(Math.random() * 100000)
    });

    const headers = {
      'Content-Type': 'application/json'
    };
    const effectiveToken = (customToken !== undefined) ? customToken : state.token;
    if (effectiveToken) {
      headers['Authorization'] = 'Basic ' + effectiveToken;
    }
    if (state.sessionId) {
      headers['X-Transmission-Session-Id'] = state.sessionId;
    }
    try {
      let res;
      try {
        res = await fetch('/transmission/rpc', {
          method: 'POST',
          headers: headers,
          body: payload
        });
      } catch(e) {
        res = null;
      }

      // If /transmission/rpc returned 404 or connection failed (e.g. standard uhttpd without reverse proxy), fallback to CGI proxy
      if (!res || res.status === 404 || res.status === 502) {
        res = await fetch('/cgi-bin/transox-rpc', {
          method: 'POST',
          headers: headers,
          body: payload
        });
      }

      // Handle 401 Unauthorized
      if (res.status === 401) {
        return { __unauthorized: true };
      }

      // Handle 409 CSRF handshake token
      if (res.status === 409) {
        const newSessionId = res.headers.get('X-Transmission-Session-Id');
        if (newSessionId) {
          state.sessionId = newSessionId;
          headers['X-Transmission-Session-Id'] = newSessionId;
          res = await fetch('/transmission/rpc', {
            method: 'POST',
            headers: headers,
            body: payload
          }).catch(() => null);
          if (!res || res.status === 404 || res.status === 502) {
            res = await fetch('/cgi-bin/transox-rpc', {
              method: 'POST',
              headers: headers,
              body: payload
            });
          }
        }
      }

      if (res.status === 401) {
        return { __unauthorized: true };
      }

      if (!res.ok) {
        return { __networkError: true, status: res.status };
      }

      const json = await res.json();
      return json.arguments || {};
    } catch (err) {
      console.error('Transmission RPC Error:', err);
      return { __networkError: true, message: (err && err.message) || 'network error' };
    }
  }

  // ── Formatters ──
  function formatBytes(bytes) {
    if (bytes === 0 || !bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function formatSpeed(bytesPerSec) {
    if (!bytesPerSec || bytesPerSec <= 0) return '0 B/s';
    return formatBytes(bytesPerSec) + '/s';
  }

  function formatETA(seconds) {
    if (seconds < 0 || seconds >= 8640000 || !Number.isFinite(seconds)) return '∞';
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ${minutes % 60}m`;
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }

  function formatDate(ts) {
    if (!ts || ts === 0) return '-';
    const d = new Date(ts * 1000);
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0');
  }

  // ── Torrent Status Helpers ──
  function getTorrentCategory(t) {
    if (t.error !== 0) return 'error';
    if (t.status === 0) return 'paused';
    if (t.status === 4) return 'downloading';
    if (t.status === 6) return 'seeding';
    if (t.isFinished || t.percentDone >= 1) return 'completed';
    return 'downloading';
  }

  function getStatusLabelAndBadge(t) {
    if (t.error !== 0) {
      return { label: _t('statusError'), cls: 'badge-error' };
    }
    switch (t.status) {
      case 0:
        return { label: (t.percentDone >= 1 ? _t('completed') : _t('statusPaused')), cls: 'badge-paused' };
      case 1:
      case 2:
        return { label: _t('statusChecking'), cls: 'badge-checking' };
      case 3:
        return { label: _t('statusQueued'), cls: 'badge-downloading' };
      case 4:
        return { label: _t('statusDownloading'), cls: 'badge-downloading' };
      case 5:
        return { label: _t('statusQueued'), cls: 'badge-seeding' };
      case 6:
        return { label: _t('statusSeeding'), cls: 'badge-seeding' };
      default:
        return { label: _t('statusPaused'), cls: 'badge-paused' };
    }
  }

  // ── Auth & Data Fetching (Ariox Model) ──
  async function checkAuth(customToken, isUserAction) {
    if (customToken !== undefined) {
      state.token = customToken;
    }

    const dict = i18nData[currentLang] || i18nData['zh-CN'];
    const loginScreen = document.getElementById('login-screen');
    const loginError = document.getElementById('login-error');
    const appContainer = document.getElementById('app-container');
    const headerStats = document.getElementById('header-stats');
    const headerActions = document.getElementById('header-actions');

    let res = await rpcCall('session-get', {}, state.token);

    // Retry transient network/502/startup errors before showing login screen
    if (!isUserAction && state.token && res && res.__networkError) {
      const retryDelays = [600, 1000, 1500];
      for (let i = 0; i < retryDelays.length; i++) {
        await new Promise(resolve => setTimeout(resolve, retryDelays[i]));
        res = await rpcCall('session-get', {}, state.token);
        if (!res || !res.__networkError) {
          break;
        }
      }
    }

    if (res && !res.__unauthorized && !res.__networkError) {
      if (loginError) loginError.style.display = 'none';
      if (loginScreen) loginScreen.style.display = 'none';
      if (appContainer) appContainer.style.display = 'flex';
      if (headerStats) headerStats.style.display = 'flex';
      if (headerActions) headerActions.style.display = 'flex';

      if (window.__is_sso_login) {
        const u = localStorage.getItem('transmission_user') || 'transox';
        writeBackendLog(`[AUTH-SUCCESS] User '${u}' logged in successfully via LuCI SSO`);
        window.__is_sso_login = false;
      }

      startPolling();
      refreshData();
      return true;
    } else {
      stopPolling();
      if (appContainer) appContainer.style.display = 'none';
      if (headerStats) headerStats.style.display = 'none';
      if (headerActions) headerActions.style.display = 'none';
      if (loginScreen) loginScreen.style.display = 'flex';

      if (res && res.__networkError && loginError) {
        loginError.textContent = (currentLang === 'en')
          ? 'Engine is starting or temporarily unreachable. Please try again.'
          : (currentLang === 'zh-TW' ? '引擎正在啟動或暫時無法連線，請稍後重試。' : '引擎正在启动或暂时无法连接，请稍后重试。');
        loginError.style.display = 'block';
      } else if (isUserAction && loginError) {
        loginError.textContent = dict.loginFailed;
        loginError.style.display = 'block';
        loginError.style.animation = 'none';
        void loginError.offsetWidth;
        loginError.style.animation = 'shake 0.4s ease-in-out';
      }
      return false;
    }
  }

  function startPolling() {
    stopPolling();
    state.pollTimer = setInterval(refreshData, 2000);
  }

  function stopPolling() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
  }

  let refreshInFlight = false;

  async function refreshData() {
    if (refreshInFlight) return;
    refreshInFlight = true;
    try {
    const fields = [
      'id', 'name', 'status', 'totalSize', 'percentDone', 'rateDownload', 'rateUpload',
      'eta', 'uploadedEver', 'downloadedEver', 'uploadRatio', 'queuePosition',
      'error', 'errorString', 'peersConnected', 'peersSendingToUs', 'peersGettingFromUs',
      'downloadDir', 'isFinished', 'files', 'fileStats', 'trackers', 'trackerStats',
      'peers', 'hashString', 'addedDate', 'doneDate', 'creator', 'comment'
    ];

    const [torrentsRes, sessionRes, statsRes] = await Promise.all([
      rpcCall('torrent-get', { fields: fields }),
      rpcCall('session-get'),
      rpcCall('session-stats')
    ]);

    if ((torrentsRes && (torrentsRes.__unauthorized || torrentsRes.__networkError)) ||
        (sessionRes && (sessionRes.__unauthorized || sessionRes.__networkError))) {
      return;
    }

    if (torrentsRes && torrentsRes.torrents) {
      state.torrents = torrentsRes.torrents;
    }
    if (sessionRes && !sessionRes.__networkError) {
      state.session = sessionRes;
      if (sessionRes['version']) {
        const v = sessionRes['version'].split(' ')[0];
        const badge = document.getElementById('app-version');
        if (badge) {
          badge.textContent = 'Transmission v' + v;
          badge.title = 'Powered by Transmission ' + sessionRes['version'] + ' (PT Compatible)';
        }
      }

      // Fetch real probed mounted partitions from storage.json
      let partitions = state.probedPartitions || [];
      if (!partitions || partitions.length === 0) {
        try {
          const sRes = await fetch('./storage.json?t=' + Date.now());
          if (sRes.ok) {
            partitions = await sRes.json();
            state.probedPartitions = partitions;
          }
        } catch(e) {}
      }

      const curDir = sessionRes['download-dir'] || (partitions[0] && partitions[0].targetDir) || '';
      const selectDir = document.getElementById('select-save-dir');
      if (selectDir) {
        if (partitions.length > 0) {
          let optsHtml = '';
          partitions.forEach(p => {
            const isSel = (p.targetDir === curDir || p.mount === curDir) ? 'selected' : '';
            optsHtml += `<option value="${escapeHtml(p.targetDir)}" ${isSel}>${escapeHtml(p.label)}</option>`;
          });
          selectDir.innerHTML = optsHtml;
        } else if (curDir) {
          const freeSpace = sessionRes['download-dir-free-space'] || 0;
          selectDir.innerHTML = `<option value="${escapeHtml(curDir)}">${escapeHtml(curDir)} (${formatBytes(freeSpace)} ${escapeHtml(_t('freeSpace'))})</option>`;
        } else {
          selectDir.innerHTML = `<option value="" disabled selected>${escapeHtml(_t('noStorageAlert'))}</option>`;
        }
      }

      // Alt Speed Button status
      const btnAlt = document.getElementById('btn-alt-speed');
      if (btnAlt) {
        if (sessionRes['alt-speed-enabled']) {
          btnAlt.classList.add('active');
        } else {
          btnAlt.classList.remove('active');
        }
      }
    }
    if (statsRes && !statsRes.__networkError && !statsRes.__unauthorized) {
      state.sessionStats = statsRes;
      document.getElementById('global-down-speed').textContent = formatSpeed(statsRes.downloadSpeed);
      document.getElementById('global-up-speed').textContent = formatSpeed(statsRes.uploadSpeed);
    }

    updateSidebarCounts();
    renderTorrentList();
    updateDiskSpace();

    // If details modal is open, refresh detail pane
    if (state.activeDetailTorrentId) {
      const activeT = state.torrents.find(x => x.id === state.activeDetailTorrentId);
      if (activeT) renderDetailContent(activeT);
    }
    } finally {
      refreshInFlight = false;
    }
  }

  function updateSidebarCounts() {
    let counts = {
      all: state.torrents.length,
      downloading: 0,
      seeding: 0,
      completed: 0,
      paused: 0,
      active: 0,
      error: 0
    };

    state.torrents.forEach(t => {
      if (t.status === 4 || t.status === 3) counts.downloading++;
      if (t.status === 6 || t.status === 5) counts.seeding++;
      if (t.percentDone >= 1) counts.completed++;
      if (t.status === 0) counts.paused++;
      if (t.rateDownload > 0 || t.rateUpload > 0) counts.active++;
      if (t.error !== 0) counts.error++;
    });

    document.getElementById('count-all').textContent = counts.all;
    document.getElementById('count-downloading').textContent = counts.downloading;
    document.getElementById('count-seeding').textContent = counts.seeding;
    document.getElementById('count-completed').textContent = counts.completed;
    document.getElementById('count-paused').textContent = counts.paused;
    document.getElementById('count-active').textContent = counts.active;
    document.getElementById('count-error').textContent = counts.error;
  }

  function updateDiskSpace() {
    let matchedPartition = null;
    const downloadDir = (state.session && state.session['download-dir']) || '';

    if (state.probedPartitions && state.probedPartitions.length > 0) {
      if (downloadDir) {
        matchedPartition = state.probedPartitions.find(p => downloadDir.startsWith(p.mount) || downloadDir.startsWith(p.targetDir));
      }
      if (!matchedPartition) {
        matchedPartition = state.probedPartitions[0];
      }
    }

    if (matchedPartition) {
      const totalGB = parseFloat(matchedPartition.totalGB) || 0;
      const availGB = parseFloat(matchedPartition.availGB) || 0;
      if (totalGB > 0) {
        const usedGB = Math.max(0, totalGB - availGB);
        const usedPercent = Math.max(0, Math.min(100, Math.round((usedGB / totalGB) * 100)));
        document.getElementById('disk-space-text').textContent = `${availGB.toFixed(1)} GB ${_t('freeSpace')} / ${totalGB.toFixed(1)} GB`;
        document.getElementById('disk-space-fill').style.width = usedPercent + '%';
        return;
      }
    }

    if (state.session && state.session['download-dir-free-space']) {
      const freeBytes = state.session['download-dir-free-space'];
      document.getElementById('disk-space-text').textContent = formatBytes(freeBytes) + ' ' + _t('freeSpace');
      document.getElementById('disk-space-fill').style.width = '10%';
    }
  }

  // ── Render Torrent Cards ──
  function renderTorrentList() {
    const listEl = document.getElementById('task-list');
    let items = state.torrents.slice();

    // Filter
    if (state.filter !== 'all') {
      items = items.filter(t => {
        if (state.filter === 'downloading') return (t.status === 4 || t.status === 3);
        if (state.filter === 'seeding') return (t.status === 6 || t.status === 5);
        if (state.filter === 'completed') return (t.percentDone >= 1);
        if (state.filter === 'paused') return (t.status === 0);
        if (state.filter === 'active') return (t.rateDownload > 0 || t.rateUpload > 0);
        if (state.filter === 'error') return (t.error !== 0);
        return true;
      });
    }

    // Search query
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      items = items.filter(t => t.name.toLowerCase().includes(q) || (t.hashString && t.hashString.toLowerCase().includes(q)));
    }

    // Sort
    items.sort((a, b) => {
      if (state.sortKey === 'name') return a.name.localeCompare(b.name);
      if (state.sortKey === 'progress') return b.percentDone - a.percentDone;
      if (state.sortKey === 'speed') return (b.rateDownload + b.rateUpload) - (a.rateDownload + a.rateUpload);
      if (state.sortKey === 'size') return b.totalSize - a.totalSize;
      return a.queuePosition - b.queuePosition;
    });

    if (items.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </div>
          <h4 style="font-size:16px;font-weight:600;color:var(--text-main)">${_t('emptyNoTasks')}</h4>
          <p style="font-size:13px;max-width:380px">${_t('emptyHint')}</p>
        </div>
      `;
      document.getElementById('btn-batch-delete').disabled = true;
      return;
    }

    // Render items
    let html = '';
    items.forEach(t => {
      const isSelected = state.selectedIds.has(t.id);
      const isExpanded = state.expandedIds && state.expandedIds.has(t.id);
      const isPaused = (t.status === 0);
      const isSeeding = (t.status === 6 || t.status === 5);
      const isDone = (t.isFinished || t.percentDone >= 1);
      const { label, cls } = getStatusLabelAndBadge(t);
      const percent = (t.percentDone * 100).toFixed(1);
      const sizeDone = formatBytes(t.totalSize * t.percentDone);
      const sizeTotal = formatBytes(t.totalSize);

      let progressClass = 'downloading';
      if (isPaused) progressClass = 'paused';
      else if (isSeeding || isDone) progressClass = 'seeding';

      // Inline Drawer HTML with Ariox-grade multi-tab inspector
      let drawerHtml = '';
      if (isExpanded) {
        const curTab = (state.drawerSubtab && state.drawerSubtab[t.id]) || 'spec';
        const fileCount = (t.files && t.files.length) || 0;
        const peerCount = (t.peers && t.peers.length) || 0;
        const trackerCount = (t.trackerStats && t.trackerStats.length) || 0;

        let tabBodyHtml = '';
        if (curTab === 'spec') {
          tabBodyHtml = `
            <table class="detail-spec-table">
              <tbody>
                <tr>
                  <th style="width:100px;">${_t('hash')}</th><td><code>${t.hashString || '-'}</code></td>
                  <th style="width:100px;">${_t('status')}</th><td>${label}</td>
                </tr>
                <tr>
                  <th>${_t('fileSize')}</th><td>${sizeTotal}</td>
                  <th>${_t('fileProgress')}</th><td>${sizeDone} (${percent}%)</td>
                </tr>
                <tr>
                  <th>${_t('downSpeed')}</th><td><span class="stat-val-speed down">↓ ${formatSpeed(t.rateDownload)}</span></td>
                  <th>${_t('upSpeed')}</th><td><span class="stat-val-speed up">↑ ${formatSpeed(t.rateUpload)}</span></td>
                </tr>
                <tr>
                  <th>${_t('peers')}</th><td>${t.peersConnected || 0} (${_t('uploaded')}: ${formatBytes(t.uploadedEver)})</td>
                  <th>${_t('eta')}</th><td>${formatETA(t.eta)} · ${_t('ratio')}: ${(t.uploadRatio || 0).toFixed(2)}</td>
                </tr>
                <tr>
                  <th>${_t('dateAdded')}</th><td>${formatDate(t.addedDate)}</td>
                  <th>${_t('dateDone')}</th><td>${formatDate(t.doneDate)}</td>
                </tr>
                <tr>
                  <th>${_t('downloadDir')}</th><td colspan="3"><code>${t.downloadDir || '-'}</code></td>
                </tr>
              </tbody>
            </table>
          `;
        } else if (curTab === 'files') {
          let rows = '';
          if (t.files && t.files.length > 0) {
            t.files.forEach((f, idx) => {
              const st = (t.fileStats && t.fileStats[idx]) || {};
              const p = f.length > 0 ? ((f.bytesCompleted / f.length) * 100).toFixed(0) : '100';
              rows += `
                <tr>
                  <td style="width:30px;text-align:center"><input type="checkbox" ${st.wanted !== false ? 'checked' : ''} onclick="event.stopPropagation(); window.toggleFileWanted(${t.id}, ${idx}, this.checked)" /></td>
                  <td style="word-break:break-all">${escapeHtml(f.name)}</td>
                  <td style="width:90px">${formatBytes(f.length)}</td>
                  <td style="width:120px"><span class="mini-bar"><span class="mini-fill" style="width:${p}%"></span></span> ${p}%</td>
                  <td style="width:80px">
                    <select onclick="event.stopPropagation()" onchange="window.setFilePriority(${t.id}, ${idx}, this.value)" style="font-size:11px;padding:2px;border-radius:3px">
                      <option value="1" ${st.priority === 1 ? 'selected' : ''}>${_t('priorityHigh')}</option>
                      <option value="0" ${st.priority === 0 ? 'selected' : ''}>${_t('priorityNormal')}</option>
                      <option value="-1" ${st.priority === -1 ? 'selected' : ''}>${_t('priorityLow')}</option>
                    </select>
                  </td>
                </tr>
              `;
            });
          } else {
            rows = `<tr><td colspan="5" style="text-align:center;color:#94a3b8">${_t('noFiles')}</td></tr>`;
          }
          tabBodyHtml = `
            <table class="detail-table">
              <thead>
                <tr>
                  <th></th>
                  <th>${_t('fileName')}</th>
                  <th>${_t('fileSize')}</th>
                  <th>${_t('fileProgress')}</th>
                  <th>${_t('priority')}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          `;
        } else if (curTab === 'peers') {
          let rows = '';
          if (t.peers && t.peers.length > 0) {
            t.peers.forEach(p => {
              rows += `
                <tr>
                  <td style="font-family:var(--font-mono)">${p.address}:${p.port}</td>
                  <td>${p.clientName || 'Unknown'}</td>
                  <td><span class="stat-val-speed down">↓ ${formatSpeed(p.rateToClient)}</span></td>
                  <td><span class="stat-val-speed up">↑ ${formatSpeed(p.rateToPeer)}</span></td>
                  <td>${(p.progress * 100).toFixed(1)}%</td>
                  <td style="font-family:var(--font-mono);font-size:11px">${p.flagStr || '-'}</td>
                </tr>
              `;
            });
          } else {
            rows = `<tr><td colspan="6" style="text-align:center;color:#94a3b8">${_t('noPeers')}</td></tr>`;
          }
          tabBodyHtml = `
            <table class="detail-table">
              <thead>
                <tr>
                  <th>${_t('peerAddress')}</th>
                  <th>${_t('peerClient')}</th>
                  <th>${_t('peerDown')}</th>
                  <th>${_t('peerUp')}</th>
                  <th>${_t('peerProgress')}</th>
                  <th>${_t('peerFlags')}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          `;
        } else if (curTab === 'trackers') {
          let rows = '';
          if (t.trackerStats && t.trackerStats.length > 0) {
            t.trackerStats.forEach(ts => {
              rows += `
                <tr>
                  <td style="width:50px">${ts.tier}</td>
                  <td style="word-break:break-all;font-family:var(--font-mono);font-size:11px">${ts.announce}</td>
                  <td style="color:${ts.lastAnnounceSucceeded ? '#059669' : '#dc2626'}">${ts.lastAnnounceResult || 'OK'}</td>
                  <td style="width:60px">${ts.seederCount >= 0 ? ts.seederCount : '-'}</td>
                  <td style="width:60px">${ts.leecherCount >= 0 ? ts.leecherCount : '-'}</td>
                </tr>
              `;
            });
          } else {
            rows = `<tr><td colspan="5" style="text-align:center;color:#94a3b8">${_t('noTrackers')}</td></tr>`;
          }
          tabBodyHtml = `
            <table class="detail-table">
              <thead>
                <tr>
                  <th>Tier</th>
                  <th>${_t('trackerUrl')}</th>
                  <th>${_t('trackerStatus')}</th>
                  <th>${_t('trackerSeeds')}</th>
                  <th>${_t('trackerLeechers')}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
            <div style="display:flex;gap:6px;margin-top:8px" onclick="event.stopPropagation()">
              <input type="text" class="form-control" id="input-drawer-tracker-${t.id}" placeholder="${_t('trackerAddPlaceholder')}" style="height:28px;font-size:11px" />
              <button type="button" class="btn btn-secondary" onclick="window.addDrawerTracker(${t.id}, event)" style="height:28px;padding:0 10px;font-size:11px">${_t('add')}</button>
            </div>
          `;
        }

        drawerHtml = `
          <div class="task-detail-drawer" style="display:block" onclick="event.stopPropagation()">
            <div class="drawer-nav-tabs">
              <button type="button" class="drawer-subtab-btn ${curTab === 'spec' ? 'active' : ''}" onclick="window.setDrawerSubtab(${t.id}, 'spec', event)">${_t('subtabOverview')}</button>
              <button type="button" class="drawer-subtab-btn ${curTab === 'files' ? 'active' : ''}" onclick="window.setDrawerSubtab(${t.id}, 'files', event)">${_t('subtabFiles')} (${fileCount})</button>
              <button type="button" class="drawer-subtab-btn ${curTab === 'peers' ? 'active' : ''}" onclick="window.setDrawerSubtab(${t.id}, 'peers', event)">${_t('subtabPeers')} (${peerCount})</button>
              <button type="button" class="drawer-subtab-btn ${curTab === 'trackers' ? 'active' : ''}" onclick="window.setDrawerSubtab(${t.id}, 'trackers', event)">${_t('subtabTrackers')} (${trackerCount})</button>
            </div>
            ${tabBodyHtml}
          </div>
        `;
      }

      html += `
        <div class="task-card ${isSelected ? 'selected' : ''} ${isExpanded ? 'is-expanded' : ''}" data-id="${t.id}">
          <div class="task-card-header">
            <div class="task-title-row">
              <input type="checkbox" class="task-checkbox" data-id="${t.id}" ${isSelected ? 'checked' : ''} onchange="window.toggleSelectTask(${t.id}, this.checked, event)" onclick="event.stopPropagation()" />
              <span class="task-badge ${cls}">${label}</span>
              <span class="task-name" title="${t.name}">${t.name}</span>
            </div>
            <div class="task-actions-inline">
              <button type="button" class="btn-text ${isPaused ? 'btn-text-start' : 'btn-text-pause'}" onclick="window.toggleTorrent(${t.id}, '${isPaused ? 'start' : 'stop'}', event)">
                ${isPaused ? 
                  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg> ' + _t('btnStart') : 
                  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> ' + _t('btnPause')
                }
              </button>
              <button type="button" class="btn-text btn-text-detail" onclick="window.toggleCardDrawer(${t.id}, event)">
                ${isExpanded ? _t('btnCollapse') : _t('btnDetail')}
              </button>
              <button type="button" class="btn-text btn-text-danger" onclick="window.openTorrentDelete(${t.id}, event)">
                ${_t('btnDelete')}
              </button>
            </div>
          </div>

          <div class="task-progress-bar">
            <div class="task-progress-fill ${progressClass}" style="width:${percent}%"></div>
          </div>

          <div class="task-meta-row">
            <div class="meta-stats-left">
              <span>${sizeDone} / ${sizeTotal} (${percent}%)</span>
              <span class="stat-sep">·</span>
              <span class="stat-val-speed down">↓ ${formatSpeed(t.rateDownload)}</span>
              <span class="stat-sep">·</span>
              <span class="stat-val-speed up">↑ ${formatSpeed(t.rateUpload)}</span>
            </div>

            <div class="meta-stats-right">
              <span>${_t('eta')}: ${formatETA(t.eta)}</span>
              <span class="stat-sep">·</span>
              <span>${_t('ratio')}: ${(t.uploadRatio || 0).toFixed(2)}</span>
              <span class="stat-sep">·</span>
              <span>${_t('peers')}: ${t.peersConnected || 0}</span>
            </div>
          </div>

          ${drawerHtml}
        </div>
      `;
    });

    listEl.innerHTML = html;
    updateBatchDeleteBtn();
  }

  function updateBatchDeleteBtn() {
    const btn = document.getElementById('btn-batch-delete');
    const label = document.getElementById('label-batch-delete');
    if (!btn || !label) return;
    const count = state.selectedIds.size;
    btn.disabled = (count === 0);
    if (count > 0) {
      label.textContent = `${_t('deleteBatch')} (${count})`;
      btn.style.color = '#dc2626';
      btn.style.borderColor = '#fca5a5';
      btn.style.background = '#fef2f2';
    } else {
      label.textContent = _t('deleteBatch');
      btn.style.color = '';
      btn.style.borderColor = '';
      btn.style.background = '';
    }
  }

  // ── Toast Notification Helper ──
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px) scale(0.96)';
      setTimeout(() => toast.remove(), 250);
    }, 2800);
  }

  // ── Event Bindings ──
  function bindEvents() {
    // Language Toggle (zh-CN -> zh-TW -> en)
    document.getElementById('btn-lang-toggle').addEventListener('click', () => {
      const order = ['zh-CN', 'zh-TW', 'en'];
      const idx = order.indexOf(currentLang);
      const nextLang = order[(idx + 1) % order.length];
      setAppLanguage(nextLang, true);
    });

    // Mobile Sidebar Toggle
    document.getElementById('btn-mobile-menu').addEventListener('click', () => {
      document.getElementById('app-sidebar').classList.toggle('open');
    });

    // Sidebar Category Filter
    document.querySelectorAll('.nav-item').forEach(el => {
      el.addEventListener('click', () => {
        const targetFilter = el.getAttribute('data-filter') || 'all';
        setFilter(targetFilter, true);
        document.getElementById('app-sidebar').classList.remove('open');
      });
    });

    // Hash change event (Browser Back / Forward / Hash Navigation)
    window.addEventListener('hashchange', () => {
      const hashFilter = getFilterFromUrlOrStorage();
      setFilter(hashFilter, false);
    });

    // Search Input
    document.getElementById('input-search').addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim();
      renderTorrentList();
    });

    // Sort Dropdown
    document.getElementById('select-sort').addEventListener('change', (e) => {
      state.sortKey = e.target.value;
      localStorage.setItem('transox_sort', state.sortKey);
      renderTorrentList();
    });

    // Start All / Pause All with Instant Optimistic UI + Toast
    document.getElementById('btn-start-all').addEventListener('click', async () => {
      const allIds = state.torrents.map(t => t.id);
      if (allIds.length === 0) {
        showToast(_t('toastNoTasks'), 'warning');
        return;
      }
      state.torrents.forEach(t => { if (t.status === 0) t.status = 4; });
      renderTorrentList();
      writeBackendLog(`[TASK-BATCH-START] Started all ${allIds.length} task(s)`);
      await rpcCall('torrent-start', { ids: allIds });
      showToast((_t('toastStartedAll') || '▶ Started all %s task(s)').replace('%s', allIds.length), 'success');
      refreshData();
    });

    document.getElementById('btn-pause-all').addEventListener('click', async () => {
      const allIds = state.torrents.map(t => t.id);
      if (allIds.length === 0) {
        showToast(_t('toastNoTasks'), 'warning');
        return;
      }
      state.torrents.forEach(t => { t.status = 0; });
      renderTorrentList();
      writeBackendLog(`[TASK-BATCH-PAUSE] Paused all ${allIds.length} task(s)`);
      await rpcCall('torrent-stop', { ids: allIds });
      showToast((_t('toastPausedAll') || '⏸ Paused all %s task(s)').replace('%s', allIds.length), 'warning');
      refreshData();
    });

    // Turtle Mode (Alt Speed) Toggle
    document.getElementById('btn-alt-speed').addEventListener('click', async () => {
      const isAlt = !!(state.session && state.session['alt-speed-enabled']);
      const nextAlt = !isAlt;
      await rpcCall('session-set', { 'alt-speed-enabled': nextAlt });
      syncToUci({
        alt_speed_enabled: nextAlt ? 'true' : 'false'
      });
      writeBackendLog(`[SPEED-LIMIT] Alternative speed limit toggled ${nextAlt ? 'ON' : 'OFF'}`);
      refreshData();
    });

    // Task List Card Click & Checkbox
    const listEl = document.getElementById('task-list');
    listEl.addEventListener('click', (e) => {
      const card = e.target.closest('.task-card');
      if (!card) return;
      const tid = parseInt(card.getAttribute('data-id'), 10);

      // Checkbox click
      if (e.target.classList.contains('task-checkbox')) {
        if (e.target.checked) {
          state.selectedIds.add(tid);
        } else {
          state.selectedIds.delete(tid);
        }
        card.classList.toggle('selected', e.target.checked);
        updateBatchDeleteBtn();
        return;
      }

      // Action buttons inside card
      const btnToggle = e.target.closest('.btn-toggle-torrent');
      if (btnToggle) {
        const act = btnToggle.getAttribute('data-action');
        const targetT = state.torrents.find(t => t.id === tid);
        const tName = targetT ? targetT.name : ('ID ' + tid);
        writeBackendLog(act === 'start' ? `[TASK-START] Started torrent: ${tName}` : `[TASK-PAUSE] Paused torrent: ${tName}`);
        rpcCall(act === 'start' ? 'torrent-start' : 'torrent-stop', { ids: [tid] }).then(refreshData);
        return;
      }

      const btnDetail = e.target.closest('.btn-detail-torrent');
      if (btnDetail) {
        openDetailModal(tid);
        return;
      }

      const btnDel = e.target.closest('.btn-delete-torrent');
      if (btnDel) {
        openDeleteModal([tid]);
        return;
      }

      // Card default click: toggle inline drawer (Ariox style)
      if (state.expandedIds.has(tid)) {
        state.expandedIds.delete(tid);
      } else {
        state.expandedIds.add(tid);
      }
      renderTorrentList();
    });

    // Batch Delete
    document.getElementById('btn-batch-delete').addEventListener('click', () => {
      if (state.selectedIds.size > 0) {
        openDeleteModal(Array.from(state.selectedIds));
      }
    });

    // ── Modal: New Task ──
    const modalNewTask = document.getElementById('modal-new-task');
    document.getElementById('btn-new-task').addEventListener('click', () => {
      document.getElementById('input-task-urls').value = '';
      document.getElementById('torrent-file-name').textContent = '';
      state.uploadedTorrentFiles = [];
      modalNewTask.classList.add('active');
    });

    document.getElementById('btn-close-new-task').addEventListener('click', () => modalNewTask.classList.remove('active'));
    document.getElementById('btn-cancel-new-task').addEventListener('click', () => modalNewTask.classList.remove('active'));

    // Dropzone & File picker
    const dropZone = document.getElementById('torrent-drop-zone');
    const fileInput = document.getElementById('input-torrent-file');
    dropZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
      handleTorrentFiles(Array.from(e.target.files));
    });

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      handleTorrentFiles(Array.from(e.dataTransfer.files));
    });

    // Submit New Task
    document.getElementById('btn-submit-new-task').addEventListener('click', async () => {
      const urlsText = document.getElementById('input-task-urls').value.trim();
      const saveDir = document.getElementById('select-save-dir').value;
      if (!saveDir) {
        alert(_t('noStorageAlert'));
        return;
      }
      const paused = !document.getElementById('check-start-now').checked;

      const lines = urlsText.split('\n').map(x => x.trim()).filter(Boolean);
      const totalCount = lines.length + state.uploadedTorrentFiles.length;

      // Add URL / Magnet tasks
      for (const url of lines) {
        const args = { 'filename': url, 'paused': paused };
        if (saveDir) args['download-dir'] = saveDir;
        await rpcCall('torrent-add', args);
      }

      // Add .torrent metainfo tasks
      for (const b64 of state.uploadedTorrentFiles) {
        const args = { 'metainfo': b64, 'paused': paused };
        if (saveDir) args['download-dir'] = saveDir;
        await rpcCall('torrent-add', args);
      }

      writeBackendLog(`[TASK-ADD] Added ${totalCount} download task(s) to '${saveDir}'`);
      modalNewTask.classList.remove('active');
      refreshData();
    });

    // ── Modal: Delete ──
    const modalDelete = document.getElementById('modal-delete');
    document.getElementById('btn-close-delete').addEventListener('click', () => modalDelete.classList.remove('active'));
    document.getElementById('btn-cancel-delete').addEventListener('click', () => modalDelete.classList.remove('active'));

    document.getElementById('btn-confirm-delete').addEventListener('click', async () => {
      const deleteFiles = document.getElementById('check-delete-files').checked;
      const count = state.deleteTargetIds.length;
      if (count > 0) {
        await rpcCall('torrent-remove', {
          ids: state.deleteTargetIds,
          'delete-local-data': deleteFiles
        });
        writeBackendLog(`[TASK-REMOVE] Removed ${count} torrent(s)` + (deleteFiles ? ' (Cleaned disk files)' : ''));
        state.deleteTargetIds.forEach(id => state.selectedIds.delete(id));
        showToast(deleteFiles ? (_t('toastDeletedTasksWithFiles') || '🗑 Deleted %s task(s) and files from disk').replace('%s', count) : (_t('toastDeletedTasks') || '🗑 Removed %s task(s) from list').replace('%s', count), 'success');
      }
      modalDelete.classList.remove('active');
      refreshData();
    });

    // ── Modal: Global Settings ──
    const modalSettings = document.getElementById('modal-settings');

    document.getElementById('btn-open-settings').addEventListener('click', () => {
      if (state.session) {
        document.getElementById('cfg-down-limit').value = state.session['speed-limit-down'] || 0;
        document.getElementById('cfg-up-limit').value = state.session['speed-limit-up'] || 0;
        document.getElementById('cfg-alt-down-limit').value = state.session['alt-speed-down'] || 50;
        document.getElementById('cfg-alt-up-limit').value = state.session['alt-speed-up'] || 50;
        document.getElementById('cfg-peer-port').value = state.session['peer-port'] || 51413;
      }
      modalSettings.classList.add('active');
    });

    document.getElementById('btn-close-settings').addEventListener('click', () => modalSettings.classList.remove('active'));
    document.getElementById('btn-cancel-settings').addEventListener('click', () => modalSettings.classList.remove('active'));

    document.getElementById('btn-save-settings').addEventListener('click', async () => {
      const downLimit = parseInt(document.getElementById('cfg-down-limit').value, 10) || 0;
      const upLimit = parseInt(document.getElementById('cfg-up-limit').value, 10) || 0;
      const altDownLimit = parseInt(document.getElementById('cfg-alt-down-limit').value, 10) || 50;
      const altUpLimit = parseInt(document.getElementById('cfg-alt-up-limit').value, 10) || 50;
      const peerPort = parseInt(document.getElementById('cfg-peer-port').value, 10) || 51413;

      const sessionArgs = {
        'speed-limit-down': downLimit,
        'speed-limit-down-enabled': (downLimit > 0),
        'speed-limit-up': upLimit,
        'speed-limit-up-enabled': (upLimit > 0),
        'alt-speed-down': altDownLimit,
        'alt-speed-up': altUpLimit,
        'peer-port': peerPort
      };

      await rpcCall('session-set', sessionArgs);

      syncToUci({
        speed_limit_down: downLimit,
        speed_limit_up: upLimit,
        alt_speed_down: altDownLimit,
        alt_speed_up: altUpLimit,
        peer_port: peerPort
      });

      modalSettings.classList.remove('active');
      showToast(_t('toastConfigSaved'), 'success');
      refreshData();
    });

    // ── Ariox Login Screen Bindings ──
    const loginUser = document.getElementById('login-user');
    const loginToken = document.getElementById('login-token');
    const btnLogin = document.getElementById('btn-login');
    const btnTogglePwd = document.getElementById('btn-toggle-pwd');
    const loginError = document.getElementById('login-error');

    if (btnTogglePwd && loginToken) {
      btnTogglePwd.addEventListener('click', () => {
        const isPwd = (loginToken.type === 'password');
        loginToken.type = isPwd ? 'text' : 'password';
        btnTogglePwd.style.opacity = isPwd ? '1' : '0.6';
      });
    }

    async function handleLogin() {
      const u = (loginUser ? loginUser.value.trim() : '') || 'transox';
      const p = loginToken ? loginToken.value : '';
      if (!p) {
        if (loginError) {
          loginError.textContent = _t('loginHint');
          loginError.style.display = 'block';
        }
        return;
      }
      if (btnLogin) {
        btnLogin.disabled = true;
        btnLogin.querySelector('span').textContent = _t('loginVerifying');
      }
      const token = btoa(unescape(encodeURIComponent(u + ':' + p)));
      const ok = await checkAuth(token, true);
      if (btnLogin) {
        btnLogin.disabled = false;
        btnLogin.querySelector('span').textContent = _t('btnLogin');
      }
      if (ok) {
        localStorage.setItem('transox_token', token);
        localStorage.setItem('transox_user', u);
        localStorage.setItem('transmission_token', token);
        localStorage.setItem('transmission_user', u);
        writeBackendLog(`[AUTH-SUCCESS] User '${u}' logged in successfully via Web Console`);
      } else {
        writeBackendLog(`[AUTH-FAILED] User '${u}' login rejected (Invalid username or password)`);
      }
    }

    if (btnLogin) btnLogin.addEventListener('click', handleLogin);
    if (loginToken) {
      loginToken.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleLogin();
      });
    }
    if (loginUser) {
      loginUser.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && loginToken) loginToken.focus();
      });
    }

    // ── Logout ──
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        const u = localStorage.getItem('transox_user') || localStorage.getItem('transmission_user') || 'transox';
        writeBackendLog(`[AUTH-LOGOUT] User '${u}' logged out and locked Web console`);
        state.token = '';
        state.authHeader = '';
        localStorage.removeItem('transox_token');
        localStorage.removeItem('transox_user');
        sessionStorage.removeItem('transox_token');
        localStorage.removeItem('transmission_token');
        localStorage.removeItem('transmission_user');
        sessionStorage.removeItem('transmission_token');
        stopPolling();
        document.getElementById('app-container').style.display = 'none';
        document.getElementById('header-stats').style.display = 'none';
        document.getElementById('header-actions').style.display = 'none';
        document.getElementById('login-screen').style.display = 'flex';
        if (loginToken) loginToken.value = '';
        if (loginError) loginError.style.display = 'none';
      });
    }

    // Public Trackers Injector
    document.getElementById('btn-inject-public-trackers').addEventListener('click', async () => {
      const btn = document.getElementById('btn-inject-public-trackers');
      btn.disabled = true;
      btn.textContent = _t('fetchingTrackers');

      let trackers = [];
      try {
        const res = await fetch('./trackers.json?t=' + Date.now());
        if (res.ok) {
          trackers = await res.json();
        }
      } catch(e) {}

      if (!trackers || trackers.length === 0) {
        trackers = [
          "udp://tracker.opentrackr.org:1337/announce",
          "udp://open.tracker.cl:1337/announce",
          "udp://open.demonii.com:1337/announce",
          "udp://open.stealth.si:80/announce",
          "udp://tracker.torrent.eu.org:451/announce",
          "udp://explodie.org:6969/announce",
          "udp://tracker.moeking.me:6969/announce",
          "udp://p4p.arenabg.com:1337/announce"
        ];
      }

      // 1. Set global default-trackers in Transmission session (all new torrents get it automatically)
      const trackersString = trackers.join('\n');
      await rpcCall('session-set', {
        'default-trackers': trackersString
      });

      // 2. Inject into all existing torrents if any
      let injectedCount = 0;
      if (state.torrents.length > 0) {
        const allIds = state.torrents.map(t => t.id);
        await rpcCall('torrent-set', {
          ids: allIds,
          trackerAdd: trackers
        });
        injectedCount = allIds.length;
      }

      alert((_t('trackersInjectedSuccess') || '✅ Successfully applied %s public trackers to global default config!').replace('%s', trackers.length));

      btn.disabled = false;
      btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg> <span>${_t('injectTrackers')}</span>`;
      refreshData();
    });

    // ── Modal: Details Inspector ──
    const modalDetails = document.getElementById('modal-details');
    document.getElementById('btn-close-details').addEventListener('click', () => {
      modalDetails.classList.remove('active');
      state.activeDetailTorrentId = null;
    });
    document.getElementById('btn-close-details-footer').addEventListener('click', () => {
      modalDetails.classList.remove('active');
      state.activeDetailTorrentId = null;
    });

    // Details Tabs
    document.querySelectorAll('.drawer-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.drawer-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none');
        tab.classList.add('active');
        const targetId = tab.getAttribute('data-tab');
        document.getElementById(targetId).style.display = 'block';
      });
    });

    // Add tracker button
    document.getElementById('btn-add-tracker').addEventListener('click', async () => {
      const input = document.getElementById('input-add-tracker');
      const url = input.value.trim();
      if (url && state.activeDetailTorrentId) {
        await rpcCall('torrent-set', {
          ids: [state.activeDetailTorrentId],
          trackerAdd: [url]
        });
        input.value = '';
        refreshData();
      }
    });

    // Drag-and-drop global torrent files
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleTorrentFiles(Array.from(e.dataTransfer.files));
        modalNewTask.classList.add('active');
      }
    });
  }

  function handleTorrentFiles(files) {
    state.uploadedTorrentFiles = [];
    const torrentFiles = files.filter(f => f.name.endsWith('.torrent'));
    if (torrentFiles.length === 0) return;

    document.getElementById('torrent-file-name').textContent = torrentFiles.map(f => f.name).join(', ');

    torrentFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = function (evt) {
        const base64 = evt.target.result.split(',')[1];
        state.uploadedTorrentFiles.push(base64);
      };
      reader.readAsDataURL(file);
    });
  }

  function openDeleteModal(ids) {
    state.deleteTargetIds = ids;
    document.getElementById('delete-prompt-text').textContent = (_t('confirmDeletePrompt') || 'Are you sure you want to delete %s selected task(s)?').replace('%s', ids.length);
    document.getElementById('check-delete-files').checked = false;
    document.getElementById('modal-delete').classList.add('active');
  }

  function openDetailModal(torrentId) {
    state.activeDetailTorrentId = torrentId;
    const t = state.torrents.find(x => x.id === torrentId);
    if (!t) return;
    document.getElementById('details-torrent-name').textContent = t.name;
    renderDetailContent(t);
    document.getElementById('modal-details').classList.add('active');
  }

  function renderDetailContent(t) {
    // 1. Files
    const filesBody = document.getElementById('files-list-body');
    if (t.files && t.files.length > 0) {
      let fhtml = '';
      t.files.forEach((f, idx) => {
        const st = (t.fileStats && t.fileStats[idx]) || {};
        const p = f.length > 0 ? ((f.bytesCompleted / f.length) * 100).toFixed(1) : '100';
        fhtml += `
          <tr>
            <td><input type="checkbox" ${st.wanted !== false ? 'checked' : ''} onchange="toggleFileWanted(${t.id}, ${idx}, this.checked)" /></td>
            <td style="word-break:break-all">${escapeHtml(f.name)}</td>
            <td>${formatBytes(f.length)}</td>
            <td>${formatBytes(f.bytesCompleted)} (${p}%)</td>
            <td>
              <select onchange="setFilePriority(${t.id}, ${idx}, this.value)" style="font-size:11px;padding:2px">
                <option value="1" ${st.priority === 1 ? 'selected' : ''}>${_t('priorityHigh')}</option>
                <option value="0" ${st.priority === 0 ? 'selected' : ''}>${_t('priorityNormal')}</option>
                <option value="-1" ${st.priority === -1 ? 'selected' : ''}>${_t('priorityLow')}</option>
              </select>
            </td>
          </tr>
        `;
      });
      filesBody.innerHTML = fhtml;
    } else {
      filesBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-dim)">${_t('noFiles')}</td></tr>`;
    }

    // 2. Peers
    const peersBody = document.getElementById('peers-list-body');
    if (t.peers && t.peers.length > 0) {
      let phtml = '';
      t.peers.forEach(p => {
        phtml += `
          <tr>
            <td style="font-family:var(--font-mono)">${escapeHtml(p.address)}:${escapeHtml(p.port)}</td>
            <td>${escapeHtml(p.clientName || 'Unknown')}</td>
            <td style="color:var(--status-green)">${formatSpeed(p.rateToClient)}</td>
            <td style="color:var(--primary-blue)">${formatSpeed(p.rateToPeer)}</td>
            <td>${(p.progress * 100).toFixed(1)}%</td>
            <td style="font-family:var(--font-mono);font-size:11px">${escapeHtml(p.flagStr || '-')}</td>
          </tr>
        `;
      });
      peersBody.innerHTML = phtml;
    } else {
      peersBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-dim)">${_t('noPeers')}</td></tr>`;
    }

    // 3. Trackers
    const trackersBody = document.getElementById('trackers-list-body');
    if (t.trackerStats && t.trackerStats.length > 0) {
      let thtml = '';
      t.trackerStats.forEach(ts => {
        thtml += `
          <tr>
            <td>${ts.tier}</td>
            <td style="word-break:break-all;font-family:var(--font-mono);font-size:11px">${escapeHtml(ts.announce)}</td>
            <td style="color:${ts.lastAnnounceSucceeded ? 'var(--status-green)' : 'var(--status-red)'}">${escapeHtml(ts.lastAnnounceResult || 'OK')}</td>
            <td>${ts.seederCount >= 0 ? ts.seederCount : '-'}</td>
            <td>${ts.leecherCount >= 0 ? ts.leecherCount : '-'}</td>
          </tr>
        `;
      });
      trackersBody.innerHTML = thtml;
    } else {
      trackersBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-dim)">${_t('noTrackers')}</td></tr>`;
    }

    // 4. Info
    const infoContent = document.getElementById('info-content');
    infoContent.innerHTML = `
      <div><strong>${escapeHtml(_t('hash'))}:</strong> <span style="font-family:var(--font-mono)">${escapeHtml(t.hashString || '-')}</span></div>
      <div><strong>${escapeHtml(_t('downloadDir'))}:</strong> ${escapeHtml(t.downloadDir || '-')}</div>
      <div><strong>${escapeHtml(_t('dateAdded'))}:</strong> ${escapeHtml(formatDate(t.addedDate))}</div>
      <div><strong>${escapeHtml(_t('dateDone'))}:</strong> ${escapeHtml(formatDate(t.doneDate))}</div>
      <div><strong>${escapeHtml(_t('uploaded'))}:</strong> ${escapeHtml(formatBytes(t.uploadedEver))} (${escapeHtml(_t('ratio'))}: ${(t.uploadRatio || 0).toFixed(2)})</div>
      <div><strong>${escapeHtml(_t('creator'))}:</strong> ${escapeHtml(t.creator || '-')}</div>
      <div><strong>${escapeHtml(_t('comment'))}:</strong> ${escapeHtml(t.comment || '-')}</div>
    `;
  }

  // Global helper functions attached to window for action buttons & inline onchange events
  window.toggleSelectTask = function (tid, checked, e) {
    if (e) e.stopPropagation();
    if (checked) {
      state.selectedIds.add(tid);
    } else {
      state.selectedIds.delete(tid);
    }
    const card = document.querySelector(`.task-card[data-id="${tid}"]`);
    if (card) card.classList.toggle('selected', checked);
    updateBatchDeleteBtn();
  };

  window.toggleCardDrawer = function (tid, e) {
    if (e) e.stopPropagation();
    if (!state.expandedIds) state.expandedIds = new Set();
    if (state.expandedIds.has(tid)) {
      state.expandedIds.delete(tid);
    } else {
      state.expandedIds.add(tid);
    }
    renderTorrentList();
  };

  window.setDrawerSubtab = function (tid, subtab, e) {
    if (e) e.stopPropagation();
    if (!state.drawerSubtab) state.drawerSubtab = {};
    state.drawerSubtab[tid] = subtab;
    renderTorrentList();
  };

  window.addDrawerTracker = async function (tid, e) {
    if (e) e.stopPropagation();
    const input = document.getElementById('input-drawer-tracker-' + tid);
    if (input && input.value.trim()) {
      await rpcCall('torrent-set', { ids: [tid], trackerAdd: [input.value.trim()] });
      input.value = '';
      refreshData();
    }
  };

  window.toggleTorrent = async function (tid, action, e) {
    if (e) e.stopPropagation();
    const t = state.torrents.find(x => x.id === tid);
    const isStart = (action === 'start');
    if (t) {
      t.status = isStart ? 4 : 0;
      renderTorrentList();
    }
    await rpcCall(isStart ? 'torrent-start' : 'torrent-stop', { ids: [tid] });
    showToast(isStart ? _t('toastTaskStarted') : _t('toastTaskPaused'), isStart ? 'success' : 'warning');
    refreshData();
  };

  window.openTorrentDetail = function (tid, e) {
    if (e) e.stopPropagation();
    window.toggleCardDrawer(tid, e);
  };

  window.openTorrentDelete = function (tid, e) {
    if (e) e.stopPropagation();
    openDeleteModal([tid]);
  };

  window.toggleFileWanted = function (tid, fidx, wanted) {
    const key = wanted ? 'files-wanted' : 'files-unwanted';
    rpcCall('torrent-set', { ids: [tid], [key]: [fidx] });
  };

  window.setFilePriority = function (tid, fidx, prio) {
    const p = parseInt(prio, 10);
    let key = 'priority-normal';
    if (p === 1) key = 'priority-high';
    else if (p === -1) key = 'priority-low';
    rpcCall('torrent-set', { ids: [tid], [key]: [fidx] });
  };

  // ── OpenWrt System Language Auto-Sync ──
  async function syncOpenWrtLanguage() {
    if (urlLang || localStorage.getItem('trans_user_manual_lang')) {
      return;
    }
    try {
      const res = await fetch('/cgi-bin/transox-auth?action=status').then(r => r.json()).catch(() => null);
      if (res && res.sysLang) {
        const sysNormalized = normalizeLang(res.sysLang);
        if (sysNormalized !== currentLang) {
          setAppLanguage(sysNormalized, false);
        }
      }
    } catch(e) {}
  }

  // ── Initialization ──
  function init() {
    applyTranslations();
    bindEvents();
    
    // Restore UI state
    const sortSelect = document.getElementById('select-sort');
    if (sortSelect) {
      sortSelect.value = state.sortKey;
    }
    setFilter(state.filter, false);

    syncOpenWrtLanguage();
    checkAuth(state.token || undefined, false);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
