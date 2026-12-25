(() => {
  'use strict';

  const CLOUD_CFG_KEY = 'quran_office_firebase_cfg_v1';
  const CLOUD_DISABLED_SENTINEL = '__disabled__';
  const DEFAULT_FIREBASE_CONFIG = {
    apiKey: 'AIzaSyCHvT5pNs2eCYfLJyKyxI2Y10NSjLcV2n4',
    authDomain: 'quran-office.firebaseapp.com',
    projectId: 'quran-office',
    storageBucket: 'quran-office.firebasestorage.app',
    messagingSenderId: '246045866253',
    appId: '1:246045866253:web:3e118448be747cb8a41844',
    measurementId: 'G-N3XV5CZ3H6'
  };
  const FIREBASE_VER = '10.14.1';
  const SDK_URLS = [
    `https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-app-compat.js`,
    `https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-auth-compat.js`,
    `https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-firestore-compat.js`
  ];

  const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /offices/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}`;

  let sdkPromise = null;
  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  let currentUser = null;
  let unsubscribers = [];
  let status = 'disabled'; // disabled | idle | connecting | signed_out | syncing | synced | error
  let statusMessage = 'غير مفعّلة — البيانات محفوظة على هذا الجهاز فقط';
  let lastSyncedAt = null;
  let callbacks = null;
  let remoteAppliedOnce = { meta: false, students: false, logs: false };

  // Parse pasted Firebase JS snippet or JSON safely without eval()
  function parseFirebaseConfig(raw) {
    if (!raw || typeof raw !== 'string') return null;
    let text = raw.trim();
    if (!text) return null;

    // Extract braces block if user pasted full `const firebaseConfig = { ... };`
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      text = text.slice(firstBrace, lastBrace + 1);
    }

    // Try strict JSON first
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      // Extract key/value pairs safely via regex for JS object literals
      parsed = {};
      const keys = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId', 'measurementId'];
      for (const k of keys) {
        const re = new RegExp(`["']?${k}["']?\\s*:\\s*["']([^"']+)["']`);
        const m = text.match(re);
        if (m) parsed[k] = m[1].trim();
      }
    }

    if (!parsed || !parsed.apiKey || !parsed.projectId) {
      return null;
    }

    return {
      apiKey: String(parsed.apiKey).trim(),
      authDomain: String(parsed.authDomain || `${parsed.projectId}.firebaseapp.com`).trim(),
      projectId: String(parsed.projectId).trim(),
      storageBucket: parsed.storageBucket ? String(parsed.storageBucket).trim() : '',
      messagingSenderId: parsed.messagingSenderId ? String(parsed.messagingSenderId).trim() : '',
      appId: parsed.appId ? String(parsed.appId).trim() : ''
    };
  }

  function loadSavedConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_CFG_KEY);
      if (raw === CLOUD_DISABLED_SENTINEL) return null;
      if (raw) {
        const parsed = parseFirebaseConfig(raw);
        if (parsed) return parsed;
      }
      return DEFAULT_FIREBASE_CONFIG;
    } catch {
      return DEFAULT_FIREBASE_CONFIG;
    }
  }

  function saveConfig(cfg) {
    if (!cfg) {
      localStorage.setItem(CLOUD_CFG_KEY, CLOUD_DISABLED_SENTINEL);
    } else {
      localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg));
    }
  }

  function setStatus(nextStatus, message) {
    status = nextStatus;
    statusMessage = message;
    if (callbacks?.onStatusChange) {
      callbacks.onStatusChange(getInfo());
    }
  }

  function getInfo() {
    const cfg = loadSavedConfig();
    return {
      configured: Boolean(cfg),
      projectId: cfg?.projectId || '',
      config: cfg,
      status,
      message: statusMessage,
      userEmail: currentUser?.email || '',
      uid: currentUser?.uid || '',
      lastSyncedAt,
      rulesSnippet: FIRESTORE_RULES_SNIPPET
    };
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-fb-src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === '1') return resolve();
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('تعذر تحميل ملف المزامنة')), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.dataset.fbSrc = src;
      s.onload = () => {
        s.dataset.loaded = '1';
        resolve();
      };
      s.onerror = () => reject(new Error('تأكد من اتصال الإنترنت لتحميل خدمة المزامنة'));
      document.head.appendChild(s);
    });
  }

  async function ensureSdk() {
    if (window.firebase && window.firebase.auth && window.firebase.firestore) return;
    if (!sdkPromise) {
      sdkPromise = (async () => {
        for (const url of SDK_URLS) {
          await loadScript(url);
        }
      })().catch((err) => {
        sdkPromise = null;
        throw err;
      });
    }
    await sdkPromise;
  }

  function detachListeners() {
    unsubscribers.forEach((fn) => {
      try { fn(); } catch {}
    });
    unsubscribers = [];
    remoteAppliedOnce = { meta: false, students: false, logs: false };
  }

  function officeRef(uid) {
    return fbDb.collection('offices').doc(uid);
  }

  function mapAuthError(err) {
    const code = err?.code || '';
    if (code.includes('invalid-email')) return 'صيغة البريد الإلكتروني غير صحيحة.';
    if (code.includes('user-not-found') || code.includes('invalid-credential') || code.includes('wrong-password')) {
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    }
    if (code.includes('email-already-in-use')) return 'هذا البريد مسجل بالفعل — استخدم زر «تسجيل الدخول».';
    if (code.includes('weak-password')) return 'كلمة المرور ضعيفة (اكتب 6 أحرف أو أرقام على الأقل).';
    if (code.includes('operation-not-allowed')) return 'يرجى تفعيل Email/Password من داخل Firebase ← Authentication ← Sign-in method.';
    if (code.includes('invalid-api-key')) return 'مفتاح apiKey غير صحيح — راجع بيانات Firebase التي لصقتها.';
    if (code.includes('network-request-failed')) return 'لا يوجد اتصال بالإنترنت حالياً.';
    if (code.includes('permission-denied')) return 'تم رفض الصلاحية — تأكد من لصق قواعد الأمان (Rules) في Firestore.';
    return err?.message || 'حدث خطأ غير متوقع في الاتصال.';
  }

  async function connectFirebase(cfg) {
    if (!cfg) {
      detachListeners();
      currentUser = null;
      setStatus('disabled', 'غير مفعّلة — البيانات محفوظة على هذا الجهاز فقط');
      return;
    }

    setStatus('connecting', 'جاري الاتصال بخدمة المزامنة...');
    try {
      await ensureSdk();

      if (fbApp) {
        detachListeners();
        try { await fbApp.delete(); } catch {}
        fbApp = null;
        fbAuth = null;
        fbDb = null;
      }

      fbApp = window.firebase.initializeApp(cfg, `quranOffice_${Date.now()}`);
      fbAuth = fbApp.auth();
      fbDb = fbApp.firestore();

      // Enable offline caching if supported by browser
      try {
        await fbDb.enablePersistence({ synchronizeTabs: true });
      } catch {
        // Silently ignore if multiple tabs or unsupported private mode
      }

      fbAuth.onAuthStateChanged((user) => {
        currentUser = user || null;
        detachListeners();
        if (!user) {
          setStatus('signed_out', `تم ربط المشروع (${cfg.projectId}) — سجّل الدخول لتفعيل المزامنة`);
          return;
        }
        startRealtimeListeners(user.uid);
      });
    } catch (err) {
      setStatus('error', mapAuthError(err));
    }
  }

  function startRealtimeListeners(uid) {
    detachListeners();
    setStatus('syncing', 'جاري مزامنة البيانات مع السحابة...');
    const base = officeRef(uid);

    const markSynced = () => {
      if (remoteAppliedOnce.meta && remoteAppliedOnce.students && remoteAppliedOnce.logs) {
        lastSyncedAt = new Date().toISOString();
        setStatus('synced', `متصل — المزامنة الفورية شغالة (${currentUser?.email || ''})`);
      }
    };

    const unsubMeta = base.collection('meta').doc('profile').onSnapshot(
      (doc) => {
        remoteAppliedOnce.meta = true;
        if (doc.exists && callbacks?.onRemoteMeta) {
          callbacks.onRemoteMeta(doc.data(), doc.metadata.hasPendingWrites);
        }
        markSynced();
      },
      (err) => setStatus('error', mapAuthError(err))
    );

    const unsubStudents = base.collection('students').onSnapshot(
      (snap) => {
        remoteAppliedOnce.students = true;
        if (callbacks?.onRemoteStudents) {
          const items = [];
          snap.forEach((d) => items.push({ ...d.data(), id: d.id }));
          callbacks.onRemoteStudents(items, snap.metadata.hasPendingWrites, snap.empty);
        }
        markSynced();
      },
      (err) => setStatus('error', mapAuthError(err))
    );

    const unsubLogs = base.collection('logs').onSnapshot(
      (snap) => {
        remoteAppliedOnce.logs = true;
        if (callbacks?.onRemoteLogs) {
          const logsMap = {};
          snap.forEach((d) => {
            const data = d.data();
            if (!data || !data.date || !data.studentId) return;
            if (!logsMap[data.date]) logsMap[data.date] = {};
            const { date, studentId, updatedAt, ...rest } = data;
            logsMap[date][studentId] = rest;
          });
          callbacks.onRemoteLogs(logsMap, snap.metadata.hasPendingWrites, snap.empty);
        }
        markSynced();
      },
      (err) => setStatus('error', mapAuthError(err))
    );

    unsubscribers = [unsubMeta, unsubStudents, unsubLogs];
  }

  // ==================== Write helpers (safe no-op if offline/not signed in) ====================
  function isReady() {
    return Boolean(fbDb && currentUser);
  }

  async function pushMeta(settings, groups) {
    if (!isReady()) return;
    try {
      await officeRef(currentUser.uid).collection('meta').doc('profile').set({
        settings,
        groups,
        updatedAt: Date.now()
      }, { merge: true });
      lastSyncedAt = new Date().toISOString();
    } catch (err) {
      setStatus('error', mapAuthError(err));
    }
  }

  async function pushStudent(student) {
    if (!isReady() || !student?.id) return;
    try {
      await officeRef(currentUser.uid).collection('students').doc(student.id).set({
        ...student,
        updatedAt: Date.now()
      });
      lastSyncedAt = new Date().toISOString();
    } catch (err) {
      setStatus('error', mapAuthError(err));
    }
  }

  async function deleteStudent(studentId, logDates) {
    if (!isReady() || !studentId) return;
    try {
      const base = officeRef(currentUser.uid);
      const batch = fbDb.batch();
      batch.delete(base.collection('students').doc(studentId));
      (logDates || []).forEach((d) => {
        batch.delete(base.collection('logs').doc(`${d}_${studentId}`));
      });
      await batch.commit();
      lastSyncedAt = new Date().toISOString();
    } catch (err) {
      setStatus('error', mapAuthError(err));
    }
  }

  async function pushLog(date, studentId, logObj) {
    if (!isReady() || !date || !studentId) return;
    try {
      const docId = `${date}_${studentId}`;
      await officeRef(currentUser.uid).collection('logs').doc(docId).set({
        date,
        studentId,
        ...logObj,
        updatedAt: Date.now()
      });
      lastSyncedAt = new Date().toISOString();
    } catch (err) {
      setStatus('error', mapAuthError(err));
    }
  }

  async function uploadFullState(fullState) {
    if (!isReady()) throw new Error('سجّل الدخول أولاً قبل رفع البيانات.');
    setStatus('syncing', 'جاري رفع جميع البيانات للسحابة...');
    const base = officeRef(currentUser.uid);

    try {
      const ops = [];
      ops.push({ ref: base.collection('meta').doc('profile'), data: { settings: fullState.settings, groups: fullState.groups, updatedAt: Date.now() } });

      (fullState.students || []).forEach((stu) => {
        ops.push({ ref: base.collection('students').doc(stu.id), data: { ...stu, updatedAt: Date.now() } });
      });

      Object.keys(fullState.logs || {}).forEach((d) => {
        const dayObj = fullState.logs[d] || {};
        Object.keys(dayObj).forEach((stuId) => {
          ops.push({
            ref: base.collection('logs').doc(`${d}_${stuId}`),
            data: { date: d, studentId: stuId, ...dayObj[stuId], updatedAt: Date.now() }
          });
        });
      });

      // Firestore batch limit is 500 writes
      for (let i = 0; i < ops.length; i += 400) {
        const batch = fbDb.batch();
        ops.slice(i, i + 400).forEach((op) => batch.set(op.ref, op.data));
        await batch.commit();
      }

      lastSyncedAt = new Date().toISOString();
      setStatus('synced', `تم رفع ${ops.length - 1} سجل بنجاح ✓`);
      return ops.length - 1;
    } catch (err) {
      setStatus('error', mapAuthError(err));
      throw new Error(mapAuthError(err));
    }
  }

  async function clearAllRemoteData() {
    if (!isReady()) return;
    const base = officeRef(currentUser.uid);
    const [stuSnap, logSnap] = await Promise.all([
      base.collection('students').get(),
      base.collection('logs').get()
    ]);
    const refs = [];
    stuSnap.forEach((d) => refs.push(d.ref));
    logSnap.forEach((d) => refs.push(d.ref));
    for (let i = 0; i < refs.length; i += 400) {
      const batch = fbDb.batch();
      refs.slice(i, i + 400).forEach((r) => batch.delete(r));
      await batch.commit();
    }
  }

  // ==================== Auth actions ====================
  async function configure(rawConfigText) {
    const cfg = parseFirebaseConfig(rawConfigText);
    if (!cfg) {
      throw new Error('لم نتمكن من قراءة إعدادات Firebase. تأكد من لصق الكود كاملاً (يحتوي على apiKey و projectId).');
    }
    saveConfig(cfg);
    await connectFirebase(cfg);
    return cfg;
  }

  async function disconnectConfig() {
    detachListeners();
    if (fbAuth) {
      try { await fbAuth.signOut(); } catch {}
    }
    if (fbApp) {
      try { await fbApp.delete(); } catch {}
    }
    fbApp = null;
    fbAuth = null;
    fbDb = null;
    currentUser = null;
    saveConfig(null);
    setStatus('disabled', 'غير مفعّلة — البيانات محفوظة على هذا الجهاز فقط');
  }

  async function signUp(email, password) {
    if (!fbAuth) throw new Error('احفظ إعدادات Firebase أولاً.');
    try {
      await fbAuth.createUserWithEmailAndPassword(email.trim(), password);
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }

  async function signIn(email, password) {
    if (!fbAuth) throw new Error('احفظ إعدادات Firebase أولاً.');
    try {
      await fbAuth.signInWithEmailAndPassword(email.trim(), password);
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }

  async function signOut() {
    if (!fbAuth) return;
    detachListeners();
    await fbAuth.signOut();
    currentUser = null;
  }

  async function resetPassword(email) {
    if (!fbAuth) throw new Error('احفظ إعدادات Firebase أولاً.');
    if (!email || !email.trim()) throw new Error('اكتب بريدك الإلكتروني أولاً.');
    try {
      await fbAuth.sendPasswordResetEmail(email.trim());
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }

  // Share ONLY public Firebase project config (NEVER email or password!) in URL hash
  function buildShareConfigUrl() {
    const cfg = loadSavedConfig();
    if (!cfg) return '';
    const json = JSON.stringify(cfg);
    const encoded = btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${location.origin}${location.pathname}#fb=${encoded}`;
  }

  function tryImportConfigFromHash() {
    const h = location.hash || '';
    if (!h.startsWith('#fb=')) return null;
    try {
      let b64 = h.slice(4).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const json = decodeURIComponent(escape(atob(b64)));
      const cfg = parseFirebaseConfig(json);
      if (cfg) {
        saveConfig(cfg);
        history.replaceState(null, '', location.pathname + location.search);
        return cfg;
      }
    } catch {
      return null;
    }
    return null;
  }

  function init(cbs) {
    callbacks = cbs;
    const imported = tryImportConfigFromHash();
    const cfg = imported || loadSavedConfig();
    if (cfg) {
      connectFirebase(cfg);
    } else {
      setStatus('disabled', 'غير مفعّلة — البيانات محفوظة على هذا الجهاز فقط');
    }
    return Boolean(imported);
  }

  window.CloudSync = {
    init,
    getInfo,
    isReady,
    parseFirebaseConfig,
    configure,
    disconnectConfig,
    signUp,
    signIn,
    signOut,
    resetPassword,
    pushMeta,
    pushStudent,
    deleteStudent,
    pushLog,
    uploadFullState,
    clearAllRemoteData,
    buildShareConfigUrl,
    rulesSnippet: FIRESTORE_RULES_SNIPPET
  };
})();
