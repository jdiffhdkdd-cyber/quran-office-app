(() => {
  'use strict';

  const STORAGE_KEY = 'quran_office_app_state_v1';
  const SURAHS = window.QURAN_SURAHS || [];

  const RATINGS = [
    { value: 'ممتاز', label: 'ممتاز ⭐' },
    { value: 'جيد جداً', label: 'جيد جداً 👍' },
    { value: 'جيد', label: 'جيد 👌' },
    { value: 'مقبول', label: 'يحتاج تثبيت 🔁' },
    { value: 'لم يُسمّع', label: 'لم يُسمّع' }
  ];

  const STATUS_META = {
    present: { label: 'حاضر', icon: '✓', short: 'حاضر' },
    absent: { label: 'غائب', icon: '✗', short: 'غائب' },
    late: { label: 'متأخر', icon: '◔', short: 'متأخر' },
    excused: { label: 'بعذر', icon: '◎', short: 'بعذر' }
  };

  const QUICK_NOTES = [
    'ما شاء الله ملتزم ومجتهد',
    'أداء رائع في الحفظ والتجويد',
    'يحتاج مراجعة في المنزل',
    'ممتاز في التسميع اليوم',
    'رجاء الاهتمام بموعد الحضور',
    'بارك الله فيه وزاده علماً'
  ];

  function localTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function shiftDateISO(iso, deltaDays) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function formatArabicDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d, 12, 0, 0);
    const gregorian = new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(dt);

    let hijri = '';
    try {
      hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(dt);
    } catch {
      hijri = '';
    }
    return { gregorian, hijri };
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createDemoState() {
    const today = localTodayISO();
    const yesterday = shiftDateISO(today, -1);
    const twoDaysAgo = shiftDateISO(today, -2);

    return {
      settings: {
        centerName: 'مكتب النور لتحفيظ القرآن الكريم',
        teacherName: 'الشيخ أحمد محمود',
        countryCode: '20',
        reportStyle: 'friendly',
        footerNote: 'جزاكم الله خيراً على حسن متابعتكم، وبارك الله في أبنائنا وبناتنا.',
        theme: 'light'
      },
      groups: ['حلقة العصر - أ', 'حلقة بعد المغرب', 'مجموعة التأسيس'],
      students: [
        {
          id: 'demo_1',
          name: 'يوسف أحمد محمود',
          parentName: 'أ. أحمد محمود',
          phone: '01012345678',
          phone2: '',
          group: 'حلقة العصر - أ',
          level: 'جزء عمّ — سورة النبأ',
          notes: 'طالب ملتزم ومتميز في مخارج الحروف',
          isDemo: true,
          createdAt: twoDaysAgo
        },
        {
          id: 'demo_2',
          name: 'مريم خالد إبراهيم',
          parentName: 'أ. خالد إبراهيم',
          phone: '01123456789',
          phone2: '',
          group: 'حلقة العصر - أ',
          level: 'جزء تبارك — سورة الملك',
          notes: '',
          isDemo: true,
          createdAt: twoDaysAgo
        },
        {
          id: 'demo_3',
          name: 'عمر محمد السيد',
          parentName: 'أ. محمد السيد',
          phone: '01234567890',
          phone2: '',
          group: 'حلقة بعد المغرب',
          level: 'سورة البقرة',
          notes: 'يفضل المراجعة في بداية الحلقة',
          isDemo: true,
          createdAt: twoDaysAgo
        },
        {
          id: 'demo_4',
          name: 'فاطمة حسن علي',
          parentName: 'أ. حسن علي',
          phone: '01551234567',
          phone2: '',
          group: 'مجموعة التأسيس',
          level: 'قصار السور',
          notes: '',
          isDemo: true,
          createdAt: twoDaysAgo
        },
        {
          id: 'demo_5',
          name: 'عبدالله مصطفى كامل',
          parentName: 'أ. مصطفى كامل',
          phone: '01098765432',
          phone2: '',
          group: 'حلقة بعد المغرب',
          level: 'جزء عمّ — سورة النازعات',
          notes: '',
          isDemo: true,
          createdAt: twoDaysAgo
        }
      ],
      logs: {
        [today]: {
          demo_1: {
            status: 'present',
            newSurah: 'النبأ',
            newFrom: '1',
            newTo: '20',
            revision: 'سورة المرسلات (مراجعة)',
            rating: 'ممتاز',
            nextTask: 'سورة النبأ من آية 21 إلى 40',
            note: 'ما شاء الله ملتزم ومجتهد',
            sentAt: null
          },
          demo_2: {
            status: 'present',
            newSurah: 'الملك',
            newFrom: '1',
            newTo: '10',
            revision: 'سورة التحريم كاملة',
            rating: 'جيد جداً',
            nextTask: 'سورة الملك من آية 11 إلى 20',
            note: 'أداء رائع في الحفظ والتجويد',
            sentAt: null
          },
          demo_3: {
            status: 'absent',
            newSurah: '',
            newFrom: '',
            newTo: '',
            revision: '',
            rating: '',
            nextTask: '',
            note: '',
            sentAt: null
          }
        },
        [yesterday]: {
          demo_1: { status: 'present', newSurah: 'المرسلات', newFrom: '25', newTo: '50', revision: 'سورة الإنسان', rating: 'ممتاز', nextTask: '', note: '', sentAt: yesterday },
          demo_2: { status: 'present', newSurah: 'التحريم', newFrom: '1', newTo: '12', revision: 'سورة الطلاق', rating: 'جيد جداً', nextTask: '', note: '', sentAt: yesterday },
          demo_3: { status: 'late', newSurah: 'البقرة', newFrom: '25', newTo: '37', revision: '', rating: 'جيد', nextTask: '', note: 'رجاء الاهتمام بموعد الحضور', sentAt: yesterday },
          demo_4: { status: 'present', newSurah: 'الضحى', newFrom: '1', newTo: '11', revision: 'سورة الشمس', rating: 'ممتاز', nextTask: '', note: '', sentAt: yesterday },
          demo_5: { status: 'present', newSurah: 'النازعات', newFrom: '1', newTo: '15', revision: '', rating: 'مقبول', nextTask: 'إعادة تسميع نفس القدر', note: 'يحتاج مراجعة في المنزل', sentAt: yesterday }
        },
        [twoDaysAgo]: {
          demo_1: { status: 'present', newSurah: 'المرسلات', newFrom: '1', newTo: '24', revision: '', rating: 'ممتاز', nextTask: '', note: '', sentAt: twoDaysAgo },
          demo_2: { status: 'excused', newSurah: '', newFrom: '', newTo: '', revision: '', rating: '', nextTask: '', note: 'ظرف عائلي', sentAt: twoDaysAgo },
          demo_3: { status: 'present', newSurah: 'البقرة', newFrom: '1', newTo: '24', revision: '', rating: 'جيد جداً', nextTask: '', note: '', sentAt: twoDaysAgo },
          demo_4: { status: 'present', newSurah: 'الشرح', newFrom: '1', newTo: '8', revision: '', rating: 'جيد', nextTask: '', note: '', sentAt: twoDaysAgo },
          demo_5: { status: 'absent', newSurah: '', newFrom: '', newTo: '', revision: '', rating: '', nextTask: '', note: '', sentAt: twoDaysAgo }
        }
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDemoState();
      const parsed = JSON.parse(raw);
      return {
        settings: {
          centerName: 'مكتب النور لتحفيظ القرآن الكريم',
          teacherName: '',
          countryCode: '20',
          reportStyle: 'friendly',
          footerNote: 'جزاكم الله خيراً على حسن متابعتكم.',
          theme: 'light',
          ...(parsed.settings || {})
        },
        groups: Array.isArray(parsed.groups) && parsed.groups.length ? parsed.groups : ['حلقة العصر - أ'],
        students: Array.isArray(parsed.students) ? parsed.students : [],
        logs: parsed.logs && typeof parsed.logs === 'object' ? parsed.logs : {}
      };
    } catch {
      return createDemoState();
    }
  }

  let state = loadState();
  let currentTab = 'today';
  let currentDate = localTodayISO();
  let todayGroupFilter = 'الكل';
  let studentsGroupFilter = 'الكل';
  let expandedCards = new Set();
  let deferredInstallPrompt = null;
  let queueItems = [];
  let queueIndex = 0;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('تنبيه: تعذر حفظ البيانات (المساحة ممتلئة).');
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function normalizePhone(rawPhone, defaultCountryCode = state.settings.countryCode || '20') {
    if (!rawPhone) return '';
    let s = String(rawPhone).trim();
    // Convert Arabic-Indic digits to English digits
    s = s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const hasPlus = s.startsWith('+');
    let digits = s.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('00')) {
      digits = digits.slice(2);
      return digits;
    }
    if (hasPlus) {
      return digits;
    }
    // Egypt local mobile 01XXXXXXXXX -> 201XXXXXXXXX
    if (digits.startsWith('0')) {
      return defaultCountryCode + digits.slice(1);
    }
    // Already starts with country code (e.g., 2010...)
    if (digits.startsWith(defaultCountryCode) && digits.length >= defaultCountryCode.length + 8) {
      return digits;
    }
    return defaultCountryCode + digits;
  }

  function formatNewMemorization(log) {
    if (!log) return '';
    const surah = (log.newSurah || '').trim();
    const from = (log.newFrom || '').trim();
    const to = (log.newTo || '').trim();
    if (!surah && !from && !to) return '';
    if (surah && from && to) {
      return `سورة ${surah} (من آية ${from} إلى آية ${to})`;
    }
    if (surah && from) {
      return `سورة ${surah} (آية ${from})`;
    }
    if (surah) {
      return `سورة ${surah}`;
    }
    return `من آية ${from} إلى ${to}`;
  }

  function getLog(date, studentId) {
    return (state.logs[date] && state.logs[date][studentId]) || null;
  }

  function ensureLog(date, studentId) {
    if (!state.logs[date]) state.logs[date] = {};
    if (!state.logs[date][studentId]) {
      state.logs[date][studentId] = {
        status: '',
        newSurah: '',
        newFrom: '',
        newTo: '',
        revision: '',
        rating: '',
        nextTask: '',
        note: '',
        sentAt: null
      };
    }
    return state.logs[date][studentId];
  }

  function buildReportMessage(student, log, dateISO, overrideSettings = null) {
    const cfg = overrideSettings || state.settings;
    const { gregorian, hijri } = formatArabicDate(dateISO);
    const center = cfg.centerName || 'مكتب تحفيظ القرآن الكريم';
    const teacher = cfg.teacherName ? `المعلم: ${cfg.teacherName}` : '';
    const parentGreeting = student.parentName ? `ولي أمر الطالب/ة الكريم (${student.parentName})` : 'ولي الأمر الفاضل';
    const status = log?.status || '';
    const style = cfg.reportStyle || 'friendly';
    const newMem = formatNewMemorization(log);
    const revision = (log?.revision || '').trim();
    const rating = (log?.rating || '').trim();
    const nextTask = (log?.nextTask || '').trim();
    const note = (log?.note || '').trim();

    if (style === 'short') {
      const lines = [`السلام عليكم ورحمة الله وبركاته`, `📌 *${center}*`, `📅 ${gregorian}`, `👤 الطالب: *${student.name}*`];
      if (status === 'absent') {
        lines.push(`الحالة: *غائب اليوم* ❌`);
      } else if (status === 'excused') {
        lines.push(`الحالة: *غائب بعذر*`);
      } else {
        const stLabel = status === 'late' ? 'حاضر (متأخر قليلاً)' : 'حاضر ✅';
        lines.push(`الحالة: *${stLabel}*`);
        if (newMem) lines.push(`الحفظ: ${newMem}`);
        if (revision) lines.push(`المراجعة: ${revision}`);
        if (rating) lines.push(`التقييم: *${rating}*`);
        if (nextTask) lines.push(`المطلوب القادم: ${nextTask}`);
      }
      if (note) lines.push(`ملاحظة: ${note}`);
      return lines.join('\n');
    }

    if (style === 'formal') {
      const lines = [
        `السلام عليكم ورحمة الله وبركاته`,
        `تحية طيبة وبعد،`,
        `*التقرير اليومي — ${center}*`,
        `التاريخ: ${gregorian}${hijri ? ` (${hijri})` : ''}`,
        `────────────────`,
        `اسم الطالب: *${student.name}*`,
        student.group ? `المجموعة: ${student.group}` : null
      ].filter(Boolean);

      if (status === 'absent') {
        lines.push(`حالة الحضور: *غائب*`);
        lines.push(`نحيطكم علماً بتغيّب الطالب عن حلقة اليوم، ونرجو الاطمئنان عليه وإفادتنا بالسبب إن وُجد.`);
      } else if (status === 'excused') {
        lines.push(`حالة الحضور: *غائب بعذر*`);
        lines.push(`تم تسجيل غياب الطالب اليوم بعذر.`);
      } else if (status === 'present' || status === 'late') {
        lines.push(`حالة الحضور: *${status === 'late' ? 'حاضر (مع تأخر)' : 'حاضر'}*`);
        if (newMem) lines.push(`الحفظ الجديد: ${newMem}`);
        if (revision) lines.push(`المراجعة: ${revision}`);
        if (rating) lines.push(`تقييم التسميع: *${rating}*`);
        if (nextTask) lines.push(`الواجب القادم: ${nextTask}`);
      } else {
        lines.push(`حالة الحضور: لم تُحدد بعد`);
      }

      if (note) lines.push(`ملاحظات المعلم: ${note}`);
      lines.push(`────────────────`);
      if (cfg.footerNote) lines.push(cfg.footerNote);
      if (teacher) lines.push(teacher);
      return lines.join('\n');
    }

    // Default: friendly & encouraging (matches Egyptian Quran teacher style warmly!)
    const lines = [
      `السلام عليكم ورحمة الله وبركاته 🌿`,
      `${parentGreeting}،`,
      `نرسل لحضرتكم تقرير *${student.name}* اليوم في *${center}*`,
      `📅 ${gregorian}${hijri ? `\n🌙 ${hijri}` : ''}`,
      ``
    ];

    if (status === 'absent') {
      lines.push(`📍 *الحضور:* غائب عن حلقة اليوم ❌`);
      lines.push(`نتمنى أن يكون بخير وعافية، وبانتظار حضوره معنا في الحلقة القادمة إن شاء الله.`);
    } else if (status === 'excused') {
      lines.push(`📍 *الحضور:* غائب بعذر`);
      lines.push(`نسأل الله أن ييسر أمره، وبانتظار عودته بالسلامة في الموعد القادم.`);
    } else if (status === 'present' || status === 'late') {
      lines.push(`📍 *الحضور:* ${status === 'late' ? 'حاضر (تأخر قليلاً) ◔' : 'حاضر ✅'}`);
      if (newMem) lines.push(`📖 *الحفظ الجديد:* ${newMem}`);
      if (revision) lines.push(`🔄 *المراجعة:* ${revision}`);
      if (rating) {
        const star = rating === 'ممتاز' ? '🌟' : rating === 'جيد جداً' ? '👏' : rating === 'جيد' ? '👍' : '🔁';
        lines.push(`✨ *تقييم التسميع:* ${rating} ${star}`);
      }
      if (nextTask) lines.push(`📝 *المطلوب للحلقة القادمة:* ${nextTask}`);
    } else {
      lines.push(`📍 *الحضور:* لم يُسجّل بعد`);
    }

    if (note) lines.push(`💬 *ملاحظة المعلم:* ${note}`);
    if (cfg.footerNote) lines.push('', cfg.footerNote);
    if (teacher) lines.push(teacher);

    return lines.join('\n');
  }

  function buildWhatsAppUrl(phone, text) {
    const normalized = normalizePhone(phone);
    if (!normalized) return '#';
    return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
  }

  function buildSmsUrl(phone, text) {
    const normalized = normalizePhone(phone);
    return `sms:+${normalized}?body=${encodeURIComponent(text)}`;
  }

  function copyText(text, okMsg = 'تم نسخ الرسالة') {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(okMsg);
    } catch {
      showToast('لم نتمكن من النسخ التلقائي');
    }
    ta.remove();
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  // ==================== Theme & Branding ====================
  function applyTheme() {
    const isDark = state.settings.theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    const toggleBtn = document.getElementById('sidebarThemeToggle');
    if (toggleBtn) toggleBtn.textContent = isDark ? 'فاتح' : 'داكن';
  }

  function applyBranding() {
    const name = state.settings.centerName || 'مكتب تحفيظ القرآن الكريم';
    const sub = state.settings.teacherName || 'متابعة الطلاب والتسميع اليومي';
    const set = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    set('sidebarCenterName', name);
    set('sidebarTeacherName', sub);
    set('mobileCenterName', name);
    set('mobileHeaderSub', sub);
    set('installModalAppName', name);
    document.title = `${name} — متابعة الطلاب والتسميع`;
  }

  // ==================== Navigation ====================
  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.page').forEach((p) => p.classList.toggle('active', p.id === `page-${tab}`));
    document.querySelectorAll('[data-tab]').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tab));
    if (tab === 'today') renderToday();
    if (tab === 'students') renderStudents();
    if (tab === 'history') renderHistory();
    if (tab === 'settings') renderSettings();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ==================== Surah Options ====================
  function buildSurahOptionsHtml(selectedName) {
    let html = '<option value="">اختر السورة...</option>';
    for (const s of SURAHS) {
      const sel = s.name === selectedName ? 'selected' : '';
      html += `<option value="${esc(s.name)}" data-ayahs="${s.ayahs}" ${sel}>${s.id}. ${esc(s.name)} (${s.ayahs})</option>`;
    }
    return html;
  }

  // ==================== Render: TODAY ====================
  function renderGroupChips(containerId, activeVal, onSelect) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const allGroups = ['الكل', ...state.groups];
    el.innerHTML = allGroups
      .map((g) => `<button class="chip ${g === activeVal ? 'active' : ''}" data-group="${esc(g)}">${esc(g)}</button>`)
      .join('');
    el.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => onSelect(chip.dataset.group));
    });
  }

  function renderToday() {
    const isToday = currentDate === localTodayISO();
    const { gregorian, hijri } = formatArabicDate(currentDate);
    document.getElementById('todayHeading').textContent = isToday ? 'حلقة اليوم' : 'سجل الحلقة';
    document.getElementById('todayDateLabel').textContent = `${gregorian}${hijri ? ` • ${hijri}` : ''}`;
    document.getElementById('datePicker').value = currentDate;

    // Demo notice banner
    const hasDemo = state.students.some((s) => s.isDemo);
    const demoArea = document.getElementById('demoBannerArea');
    if (hasDemo) {
      demoArea.innerHTML = `
        <div class="demo-banner">
          <span><strong>بيانات تجريبية للتجربة:</strong> يمكنك تعديلها أو حذفها والبدء بطلابك الحقيقيين فوراً.</span>
          <button class="btn btn-outline btn-sm" id="bannerClearDemoBtn">مسح التجريبي</button>
        </div>`;
      const btn = document.getElementById('bannerClearDemoBtn');
      if (btn) btn.addEventListener('click', clearDemoData);
    } else {
      demoArea.innerHTML = '';
    }

    // Group filter chips
    renderGroupChips('todayGroupChips', todayGroupFilter, (g) => {
      todayGroupFilter = g;
      renderToday();
    });

    // Stats across ALL students for selected date
    let present = 0, absent = 0, pending = 0, sent = 0;
    state.students.forEach((stu) => {
      const log = getLog(currentDate, stu.id);
      if (!log || !log.status) pending++;
      else if (log.status === 'present' || log.status === 'late') present++;
      else absent++;
      if (log?.sentAt) sent++;
    });

    document.getElementById('statTotal').textContent = state.students.length;
    document.getElementById('statPresent').textContent = present;
    document.getElementById('statAbsent').textContent = absent;
    document.getElementById('statPending').textContent = pending;
    document.getElementById('statSent').textContent = sent;

    // Filter list
    const query = (document.getElementById('todaySearch').value || '').trim().toLowerCase();
    const list = state.students.filter((s) => {
      if (todayGroupFilter !== 'الكل' && s.group !== todayGroupFilter) return false;
      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        (s.parentName || '').toLowerCase().includes(query) ||
        (s.phone || '').includes(query)
      );
    });

    const container = document.getElementById('todayStudentsList');
    if (state.students.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
          <h3>لا يوجد طلاب مسجلون بعد</h3>
          <p>ابدأ بإضافة أسماء الطلاب وأرقام موبايلات أولياء الأمور لإرسال التقارير اليومية بسهولة.</p>
          <button class="btn btn-primary" id="emptyAddStuBtn">إضافة أول طالب</button>
        </div>`;
      document.getElementById('emptyAddStuBtn').addEventListener('click', () => openStudentModal());
      return;
    }

    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state"><h3>لا توجد نتائج مطابقة للبحث</h3><p>جرّب تغيير البحث أو اختيار مجموعة أخرى.</p></div>`;
      return;
    }

    container.innerHTML = list.map((stu) => renderStudentDailyCard(stu)).join('');
    bindDailyCardEvents(container);
  }

  function renderStudentDailyCard(stu) {
    const log = getLog(currentDate, stu.id) || {};
    const status = log.status || '';
    const statusCls = status ? `is-${status}` : '';
    const showRecitation = status === 'present' || status === 'late';
    const isExpanded = expandedCards.has(stu.id) || (showRecitation && !log.sentAt);
    const initial = (stu.name || 'ط').trim().charAt(0);
    const newMemSummary = formatNewMemorization(log);
    const surahMeta = SURAHS.find((x) => x.name === log.newSurah);
    const ayahMaxHint = surahMeta ? `1 - ${surahMeta.ayahs}` : '';

    return `
      <article class="student-card ${statusCls}" data-stu-id="${esc(stu.id)}">
        <div class="sc-head">
          <div class="sc-identity">
            <div class="avatar">${esc(initial)}</div>
            <div style="min-width:0;">
              <div class="sc-name-row">
                <h3 class="sc-name" data-action="profile">${esc(stu.name)}</h3>
                ${stu.group ? `<span class="badge badge-group">${esc(stu.group)}</span>` : ''}
                ${log.sentAt ? `<span class="badge badge-sent">✓ أُرسل التقرير</span>` : ''}
              </div>
              <div class="sc-meta">
                ${stu.parentName ? `<span>${esc(stu.parentName)}</span><span aria-hidden="true">•</span>` : ''}
                <span class="phone-ltr" dir="ltr">${esc(stu.phone || 'بدون رقم')}</span>
              </div>
            </div>
          </div>
          ${showRecitation && log.rating ? `<span class="badge badge-gold">${esc(log.rating)}</span>` : ''}
        </div>

        <div class="attendance-row" role="group" aria-label="حالة الحضور">
          ${['present', 'absent', 'late', 'excused'].map((st) => `
            <button type="button" class="att-btn ${status === st ? 'active' : ''}" data-action="status" data-status="${st}">
              <span>${STATUS_META[st].icon}</span> ${STATUS_META[st].label}
            </button>
          `).join('')}
        </div>

        ${(status === 'absent' || status === 'excused') ? `
          <div class="field" style="margin-bottom:10px;">
            <label>ملاحظة لولي الأمر (اختياري)</label>
            <input type="text" data-field="note" value="${esc(log.note || '')}" placeholder="${status === 'absent' ? 'مثال: نرجو الاطمئنان عليه وسبب الغياب' : 'مثال: غياب بعذر طبي'}">
          </div>
        ` : ''}

        ${showRecitation && isExpanded ? `
          <div class="recitation-box">
            <div class="form-grid-3">
              <div class="field">
                <label>سورة الحفظ الجديد</label>
                <select data-field="newSurah">${buildSurahOptionsHtml(log.newSurah || '')}</select>
              </div>
              <div class="field">
                <label>من آية</label>
                <input type="number" min="1" ${surahMeta ? `max="${surahMeta.ayahs}"` : ''} data-field="newFrom" value="${esc(log.newFrom || '')}" placeholder="${surahMeta ? '1' : 'آية'}">
              </div>
              <div class="field">
                <label>إلى آية ${ayahMaxHint ? `(${ayahMaxHint})` : ''}</label>
                <input type="number" min="1" ${surahMeta ? `max="${surahMeta.ayahs}"` : ''} data-field="newTo" value="${esc(log.newTo || '')}" placeholder="${surahMeta ? String(surahMeta.ayahs) : 'آية'}">
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label>المراجعة</label>
                <input type="text" data-field="revision" value="${esc(log.revision || '')}" placeholder="مثال: سورة المرسلات كاملة">
              </div>
              <div class="field">
                <label>الواجب للحلقة القادمة</label>
                <input type="text" data-field="nextTask" value="${esc(log.nextTask || '')}" placeholder="مثال: النبأ 21 - 40">
              </div>
            </div>

            <div class="field">
              <label>تقييم التسميع</label>
              <div class="rating-row">
                ${RATINGS.map((r) => `
                  <button type="button" class="rate-btn ${log.rating === r.value ? 'active' : ''}" data-action="rating" data-rating="${esc(r.value)}">${r.label}</button>
                `).join('')}
              </div>
            </div>

            <div class="field">
              <label>ملاحظة المعلم</label>
              <input type="text" data-field="note" value="${esc(log.note || '')}" placeholder="اكتب ملاحظة قصيرة أو اختر من الجاهز...">
              <div class="quick-notes">
                ${QUICK_NOTES.map((qn) => `<button type="button" class="note-chip" data-action="quickNote" data-note="${esc(qn)}">+ ${esc(qn)}</button>`).join('')}
              </div>
            </div>
          </div>
        ` : ''}

        ${showRecitation && !isExpanded ? `
          <div style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:10px;">
            ${newMemSummary ? `<strong>الحفظ:</strong> ${esc(newMemSummary)}` : 'لم يُكتب قدر الحفظ بعد'}
            ${log.revision ? ` • <strong>المراجعة:</strong> ${esc(log.revision)}` : ''}
          </div>
        ` : ''}

        <div class="sc-actions">
          <div class="sc-actions-right">
            ${showRecitation ? `
              <button type="button" class="collapse-toggle" data-action="toggleExpand">
                ${isExpanded ? 'إخفاء تفاصيل التسميع ▲' : 'تسجيل / تعديل التسميع ▼'}
              </button>
            ` : ''}
          </div>
          <div class="sc-actions-left">
            <button type="button" class="btn btn-outline btn-sm" data-action="preview">معاينة / نسخ</button>
            <button type="button" class="btn btn-whatsapp btn-sm" data-action="whatsapp">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              ${log.sentAt ? 'إعادة إرسال' : 'إرسال واتساب'}
            </button>
          </div>
        </div>
      </article>`;
  }

  function bindDailyCardEvents(container) {
    container.querySelectorAll('.student-card').forEach((card) => {
      const stuId = card.dataset.stuId;
      const stu = state.students.find((x) => x.id === stuId);
      if (!stu) return;

      const profileTitle = card.querySelector('[data-action="profile"]');
      if (profileTitle) profileTitle.addEventListener('click', () => openProfileModal(stuId));

      card.querySelectorAll('[data-action="status"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const log = ensureLog(currentDate, stuId);
          const nextSt = btn.dataset.status;
          log.status = log.status === nextSt ? '' : nextSt;
          if (log.status === 'present' || log.status === 'late') {
            expandedCards.add(stuId);
          } else {
            expandedCards.delete(stuId);
          }
          saveState();
          syncLogImmediate(currentDate, stuId, log);
          renderToday();
        });
      });

      card.querySelectorAll('[data-action="rating"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const log = ensureLog(currentDate, stuId);
          log.rating = log.rating === btn.dataset.rating ? '' : btn.dataset.rating;
          saveState();
          syncLogImmediate(currentDate, stuId, log);
          renderToday();
        });
      });

      card.querySelectorAll('[data-action="quickNote"]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const log = ensureLog(currentDate, stuId);
          log.note = chip.dataset.note;
          saveState();
          syncLogImmediate(currentDate, stuId, log);
          renderToday();
        });
      });

      card.querySelectorAll('[data-field]').forEach((input) => {
        const field = input.dataset.field;
        const handler = () => {
          const log = ensureLog(currentDate, stuId);
          log[field] = input.value;
          saveState();
          if (field === 'newSurah') {
            syncLogImmediate(currentDate, stuId, log);
            renderToday();
          } else {
            syncLogDebounced(currentDate, stuId, log);
          }
        };
        if (input.tagName === 'SELECT') input.addEventListener('change', handler);
        else input.addEventListener('input', handler);
      });

      const toggleBtn = card.querySelector('[data-action="toggleExpand"]');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          if (expandedCards.has(stuId)) expandedCards.delete(stuId);
          else expandedCards.add(stuId);
          renderToday();
        });
      }

      card.querySelector('[data-action="preview"]').addEventListener('click', () => openPreviewModal(stuId));

      card.querySelector('[data-action="whatsapp"]').addEventListener('click', () => {
        sendWhatsAppForStudent(stuId);
      });
    });
  }

  function sendWhatsAppForStudent(stuId) {
    const stu = state.students.find((x) => x.id === stuId);
    if (!stu) return;
    const log = ensureLog(currentDate, stuId);
    if (!log.status) {
      showToast('اختر حالة الحضور أولاً (حاضر أو غائب)');
      return;
    }
    if (!normalizePhone(stu.phone)) {
      showToast('أضف رقم موبايل صحيح لولي الأمر من صفحة الطلاب');
      return;
    }
    const text = buildReportMessage(stu, log, currentDate);
    log.sentAt = new Date().toISOString();
    saveState();
    syncLogImmediate(currentDate, stuId, log);
    window.open(buildWhatsAppUrl(stu.phone, text), '_blank', 'noopener');
    renderToday();
    showToast(`تم تجهيز رسالة واتساب لـ ${stu.name}`);
  }

  // ==================== Preview Modal ====================
  function openPreviewModal(stuId) {
    const stu = state.students.find((x) => x.id === stuId);
    if (!stu) return;
    const log = getLog(currentDate, stuId) || {};
    const msg = buildReportMessage(stu, log, currentDate);
    const norm = normalizePhone(stu.phone);

    document.getElementById('previewModalTitle').textContent = `تقرير ${stu.name}`;
    document.getElementById('previewMsgText').textContent = msg;
    document.getElementById('previewPhoneHint').textContent = norm
      ? `سيتم الإرسال إلى واتساب: +${norm}`
      : 'تنبيه: لا يوجد رقم هاتف مسجل لهذا الطالب';

    const copyBtn = document.getElementById('previewCopyBtn');
    copyBtn.onclick = () => copyText(msg, 'تم نسخ نص التقرير');

    const smsLink = document.getElementById('previewSmsLink');
    smsLink.href = norm ? buildSmsUrl(stu.phone, msg) : '#';

    const waLink = document.getElementById('previewWaLink');
    waLink.href = norm ? buildWhatsAppUrl(stu.phone, msg) : '#';
    waLink.onclick = (e) => {
      if (!norm) {
        e.preventDefault();
        showToast('أضف رقم ولي الأمر أولاً');
        return;
      }
      const l = ensureLog(currentDate, stuId);
      l.sentAt = new Date().toISOString();
      saveState();
      syncLogImmediate(currentDate, stuId, l);
      renderToday();
      closeModal('previewModal');
    };

    openModal('previewModal');
  }

  // ==================== Sequential Send Queue ====================
  function openQueueModal() {
    queueItems = state.students.filter((s) => {
      if (todayGroupFilter !== 'الكل' && s.group !== todayGroupFilter) return false;
      const log = getLog(currentDate, s.id);
      return log && log.status && !log.sentAt;
    });
    queueIndex = 0;
    renderQueueStep();
    openModal('queueModal');
  }

  function renderQueueStep() {
    const body = document.getElementById('queueModalBody');
    const footer = document.getElementById('queueModalFooter');

    if (queueItems.length === 0) {
      body.innerHTML = `
        <div style="text-align:center;padding:24px 8px;">
          <div style="font-size:2.4rem;margin-bottom:8px;">✅</div>
          <h4 style="margin:0 0 6px;">لا توجد تقارير منتظرة للإرسال</h4>
          <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">
            إما أنه تم إرسال كل التقارير المسجلة لليوم، أو لم يتم تسجيل حضور الطلاب بعد.
          </p>
        </div>`;
      footer.innerHTML = `<button class="btn btn-primary" data-close="queueModal">إغلاق</button>`;
      footer.querySelector('[data-close]').addEventListener('click', () => closeModal('queueModal'));
      return;
    }

    if (queueIndex >= queueItems.length) {
      body.innerHTML = `
        <div style="text-align:center;padding:24px 8px;">
          <div style="font-size:2.4rem;margin-bottom:8px;">🌟</div>
          <h4 style="margin:0 0 6px;">بارك الله فيك! اكتملت الجولة</h4>
          <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">
            تم المرور على جميع التقارير (${queueItems.length}) بنجاح.
          </p>
        </div>`;
      footer.innerHTML = `<button class="btn btn-primary" id="queueDoneBtn">إنهاء</button>`;
      document.getElementById('queueDoneBtn').addEventListener('click', () => {
        closeModal('queueModal');
        renderToday();
      });
      return;
    }

    const stu = queueItems[queueIndex];
    const log = getLog(currentDate, stu.id);
    const msg = buildReportMessage(stu, log, currentDate);
    const norm = normalizePhone(stu.phone);
    const pct = Math.round(((queueIndex) / queueItems.length) * 100);

    body.innerHTML = `
      <div class="queue-progress">
        <span>الطالب ${queueIndex + 1} من ${queueItems.length}</span>
        <span>${pct}% مكتمل</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div>
          <strong style="font-size:1.05rem;">${esc(stu.name)}</strong>
          <div style="font-size:0.82rem;color:var(--text-muted);direction:ltr;text-align:right;">${norm ? `+${norm}` : 'لا يوجد رقم'}</div>
        </div>
        <span class="badge badge-group">${esc(STATUS_META[log.status]?.label || '')}</span>
      </div>
      <div class="msg-preview">${esc(msg)}</div>`;

    footer.innerHTML = `
      <button class="btn btn-outline btn-sm" id="queueSkipBtn">تخطي</button>
      <button class="btn btn-outline btn-sm" id="queueCopyBtn">نسخ</button>
      <a class="btn btn-whatsapp" id="queueWaBtn" href="${norm ? buildWhatsAppUrl(stu.phone, msg) : '#'}" target="_blank" rel="noopener">
        فتح واتساب والتالي ←
      </a>`;

    document.getElementById('queueSkipBtn').addEventListener('click', () => {
      queueIndex++;
      renderQueueStep();
    });
    document.getElementById('queueCopyBtn').addEventListener('click', () => copyText(msg));
    document.getElementById('queueWaBtn').addEventListener('click', (e) => {
      if (!norm) {
        e.preventDefault();
        showToast('لا يوجد رقم هاتف لهذا الطالب');
        return;
      }
      log.sentAt = new Date().toISOString();
      saveState();
      syncLogImmediate(currentDate, stu.id, log);
      queueIndex++;
      setTimeout(() => {
        renderQueueStep();
        renderToday();
      }, 250);
    });
  }

  // ==================== Copy Day Summary ====================
  function copyDaySummary() {
    const { gregorian } = formatArabicDate(currentDate);
    const lines = [`ملخص ${state.settings.centerName} — ${gregorian}`, '────────────────'];
    let present = 0, absent = 0;
    state.students.forEach((s, i) => {
      const log = getLog(currentDate, s.id);
      if (!log || !log.status) {
        lines.push(`${i + 1}. ${s.name}: لم يُسجّل`);
      } else if (log.status === 'absent' || log.status === 'excused') {
        absent++;
        lines.push(`${i + 1}. ${s.name}: ${STATUS_META[log.status].label}${log.note ? ` (${log.note})` : ''}`);
      } else {
        present++;
        const mem = formatNewMemorization(log);
        const bits = [STATUS_META[log.status].label, mem, log.rating].filter(Boolean).join(' | ');
        lines.push(`${i + 1}. ${s.name}: ${bits}`);
      }
    });
    lines.push('────────────────', `الإجمالي: ${state.students.length} | حاضر: ${present} | غائب: ${absent}`);
    copyText(lines.join('\n'), 'تم نسخ ملخص اليوم بنجاح');
  }

  // ==================== Render: STUDENTS ====================
  function getStudentStats(stuId, daysLimit = null) {
    let present = 0, absent = 0, late = 0, excused = 0, total = 0;
    let cutoff = null;
    if (daysLimit && daysLimit !== 'all') {
      cutoff = shiftDateISO(localTodayISO(), -Number(daysLimit));
    }
    const dates = Object.keys(state.logs).sort().reverse();
    const recentLogs = [];

    for (const d of dates) {
      if (cutoff && d < cutoff) continue;
      const log = state.logs[d]?.[stuId];
      if (!log || !log.status) continue;
      total++;
      if (log.status === 'present') present++;
      else if (log.status === 'late') late++;
      else if (log.status === 'absent') absent++;
      else if (log.status === 'excused') excused++;
      recentLogs.push({ date: d, ...log });
    }
    const attended = present + late;
    const rate = total ? Math.round((attended / total) * 100) : 0;
    return { present, absent, late, excused, attended, total, rate, recentLogs };
  }

  function renderStudents() {
    document.getElementById('studentsCountSub').textContent = `${state.students.length} طالب مسجل`;
    renderGroupChips('studentsGroupChips', studentsGroupFilter, (g) => {
      studentsGroupFilter = g;
      renderStudents();
    });

    const query = (document.getElementById('studentsSearch').value || '').trim().toLowerCase();
    const list = state.students.filter((s) => {
      if (studentsGroupFilter !== 'الكل' && s.group !== studentsGroupFilter) return false;
      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        (s.parentName || '').toLowerCase().includes(query) ||
        (s.phone || '').includes(query)
      );
    });

    const grid = document.getElementById('studentsGrid');
    if (list.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>${state.students.length ? 'لا توجد نتائج مطابقة' : 'لا يوجد طلاب بعد'}</h3>
          <p>اضغط «إضافة طالب جديد» لتسجيل الطالب ورقم ولي أمره.</p>
          <button class="btn btn-primary" id="gridAddBtn">إضافة طالب جديد</button>
        </div>`;
      document.getElementById('gridAddBtn').addEventListener('click', () => openStudentModal());
      return;
    }

    grid.innerHTML = list.map((s) => {
      const st = getStudentStats(s.id, 30);
      const norm = normalizePhone(s.phone);
      return `
        <article class="dir-card" data-stu-id="${esc(s.id)}">
          <div class="dir-card-top">
            <div class="sc-identity">
              <div class="avatar">${esc((s.name || 'ط').charAt(0))}</div>
              <div style="min-width:0;">
                <h3 class="sc-name" data-action="profile">${esc(s.name)}</h3>
                <div class="sc-meta">
                  ${s.parentName ? `<span>${esc(s.parentName)}</span><span aria-hidden="true">•</span>` : ''}
                  <span class="phone-ltr" dir="ltr">${esc(s.phone || 'بدون رقم')}</span>
                </div>
              </div>
            </div>
            ${s.group ? `<span class="badge badge-group">${esc(s.group)}</span>` : ''}
          </div>
          ${s.level ? `<div style="font-size:0.84rem;color:var(--text-secondary);">📖 ${esc(s.level)}</div>` : ''}
          <div class="dir-stats-row">
            <span>الحضور (30 يوم): <strong>${st.total ? `${st.rate}%` : '—'}</strong></span>
            <span>حضر: <strong>${st.attended}</strong></span>
            <span>غاب: <strong>${st.absent + st.excused}</strong></span>
          </div>
          <div class="dir-actions">
            <button class="btn btn-outline btn-sm" data-action="profile">السجل</button>
            <button class="btn btn-outline btn-sm" data-action="edit">تعديل</button>
            ${norm ? `<a class="btn btn-outline btn-sm" href="tel:+${norm}">اتصال</a>` : ''}
            ${norm ? `<a class="btn btn-whatsapp btn-sm" href="https://wa.me/${norm}" target="_blank" rel="noopener">واتساب</a>` : ''}
            <button class="btn btn-danger btn-sm" data-action="delete" style="margin-right:auto;">حذف</button>
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('.dir-card').forEach((card) => {
      const id = card.dataset.stuId;
      card.querySelectorAll('[data-action="profile"]').forEach((el) => el.addEventListener('click', () => openProfileModal(id)));
      card.querySelector('[data-action="edit"]').addEventListener('click', () => openStudentModal(id));
      card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteStudent(id));
    });
  }

  function openStudentModal(editId = null) {
    const stu = editId ? state.students.find((x) => x.id === editId) : null;
    document.getElementById('studentModalTitle').textContent = stu ? 'تعديل بيانات الطالب' : 'إضافة طالب جديد';
    document.getElementById('stuId').value = stu ? stu.id : '';
    document.getElementById('stuName').value = stu ? stu.name : '';
    document.getElementById('stuParentName').value = stu ? (stu.parentName || '') : '';
    document.getElementById('stuPhone').value = stu ? (stu.phone || '') : '';
    document.getElementById('stuPhone2').value = stu ? (stu.phone2 || '') : '';
    document.getElementById('stuLevel').value = stu ? (stu.level || '') : '';
    document.getElementById('stuNotes').value = stu ? (stu.notes || '') : '';

    const groupSel = document.getElementById('stuGroup');
    groupSel.innerHTML = state.groups.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('');
    if (stu && stu.group && state.groups.includes(stu.group)) groupSel.value = stu.group;

    openModal('studentModal');
    setTimeout(() => document.getElementById('stuName').focus(), 100);
  }

  function handleSaveStudent(e) {
    e.preventDefault();
    const id = document.getElementById('stuId').value;
    const name = document.getElementById('stuName').value.trim();
    const phone = document.getElementById('stuPhone').value.trim();
    if (!name || !phone) {
      showToast('الاسم ورقم ولي الأمر مطلوبان');
      return;
    }

    const payload = {
      name,
      parentName: document.getElementById('stuParentName').value.trim(),
      phone,
      phone2: document.getElementById('stuPhone2').value.trim(),
      group: document.getElementById('stuGroup').value,
      level: document.getElementById('stuLevel').value.trim(),
      notes: document.getElementById('stuNotes').value.trim()
    };

    let savedStu = null;
    if (id) {
      const idx = state.students.findIndex((x) => x.id === id);
      if (idx !== -1) {
        state.students[idx] = { ...state.students[idx], ...payload, isDemo: false };
        savedStu = state.students[idx];
      }
      showToast('تم تحديث بيانات الطالب');
    } else {
      savedStu = {
        id: uid('stu'),
        ...payload,
        isDemo: false,
        createdAt: localTodayISO()
      };
      state.students.unshift(savedStu);
      showToast(`تمت إضافة ${name}`);
    }

    saveState();
    if (savedStu && window.CloudSync?.isReady()) {
      window.CloudSync.pushStudent(savedStu);
    }
    closeModal('studentModal');
    renderStudents();
    renderToday();
  }

  function deleteStudent(id) {
    const stu = state.students.find((x) => x.id === id);
    if (!stu) return;
    if (!confirm(`هل أنت متأكد من حذف الطالب «${stu.name}» وسجلاته؟`)) return;
    const deletedDates = [];
    state.students = state.students.filter((x) => x.id !== id);
    Object.keys(state.logs).forEach((d) => {
      if (state.logs[d]?.[id]) {
        deletedDates.push(d);
        delete state.logs[d][id];
      }
    });
    saveState();
    if (window.CloudSync?.isReady()) {
      window.CloudSync.deleteStudent(id, deletedDates);
    }
    renderStudents();
    renderToday();
    showToast('تم حذف الطالب');
  }

  // ==================== Student Profile Modal ====================
  function openProfileModal(stuId) {
    const stu = state.students.find((x) => x.id === stuId);
    if (!stu) return;
    const stats = getStudentStats(stuId, 'all');
    const norm = normalizePhone(stu.phone);

    document.getElementById('profileModalTitle').textContent = stu.name;
    const body = document.getElementById('profileModalBody');

    const rowsHtml = stats.recentLogs.length
      ? stats.recentLogs.slice(0, 20).map((r) => `
        <div class="history-row">
          <div>
            <strong>${esc(formatArabicDate(r.date).gregorian)}</strong>
            <div style="font-size:0.83rem;color:var(--text-secondary);">
              ${esc(STATUS_META[r.status]?.label || '')}
              ${formatNewMemorization(r) ? ` • ${esc(formatNewMemorization(r))}` : ''}
              ${r.revision ? ` • مراجعة: ${esc(r.revision)}` : ''}
              ${r.rating ? ` • <strong>${esc(r.rating)}</strong>` : ''}
            </div>
            ${r.note ? `<div style="font-size:0.79rem;color:var(--text-muted);">${esc(r.note)}</div>` : ''}
          </div>
        </div>`).join('')
      : `<p style="color:var(--text-muted);margin:8px 0;">لا يوجد سجل تسميع لهذا الطالب حتى الآن.</p>`;

    body.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        ${stu.group ? `<span class="badge badge-group">${esc(stu.group)}</span>` : ''}
        ${stu.level ? `<span class="badge badge-gold">${esc(stu.level)}</span>` : ''}
      </div>
      <div style="font-size:0.88rem;color:var(--text-secondary);">
        ${stu.parentName ? `ولي الأمر: <strong>${esc(stu.parentName)}</strong> • ` : ''}
        هاتف: <span dir="ltr">${esc(stu.phone || '—')}</span>
      </div>
      ${stu.notes ? `<div style="background:var(--bg-subtle);padding:10px 12px;border-radius:10px;font-size:0.86rem;">${esc(stu.notes)}</div>` : ''}
      <div class="stats-strip" style="grid-template-columns:repeat(3,1fr);margin:0;">
        <div class="stat-card present"><span class="stat-value">${stats.attended}</span><span class="stat-label">أيام الحضور</span></div>
        <div class="stat-card absent"><span class="stat-value">${stats.absent + stats.excused}</span><span class="stat-label">أيام الغياب</span></div>
        <div class="stat-card sent"><span class="stat-value">${stats.total ? `${stats.rate}%` : '—'}</span><span class="stat-label">نسبة الالتزام</span></div>
      </div>
      <div>
        <h4 style="margin:6px 0;">آخر الأيام المسجلة</h4>
        ${rowsHtml}
      </div>`;

    const summaryMsg = [
      `السلام عليكم ورحمة الله وبركاته 🌿`,
      `ملخص متابعة الطالب/ة *${stu.name}* في *${state.settings.centerName}*`,
      `✅ أيام الحضور: ${stats.attended}`,
      `❌ أيام الغياب: ${stats.absent + stats.excused}`,
      `📊 نسبة الالتزام: ${stats.total ? `${stats.rate}%` : '—'}`,
      stats.recentLogs[0] ? `📖 آخر تسميع (${stats.recentLogs[0].date}): ${formatNewMemorization(stats.recentLogs[0]) || STATUS_META[stats.recentLogs[0].status]?.label} ${stats.recentLogs[0].rating ? `(${stats.recentLogs[0].rating})` : ''}` : '',
      state.settings.footerNote || ''
    ].filter(Boolean).join('\n');

    document.getElementById('profileModalFooter').innerHTML = `
      <button class="btn btn-outline btn-sm" id="profEditBtn">تعديل البيانات</button>
      ${norm ? `<a class="btn btn-whatsapp btn-sm" href="${buildWhatsAppUrl(stu.phone, summaryMsg)}" target="_blank" rel="noopener">إرسال ملخص لولي الأمر</a>` : ''}
      <button class="btn btn-primary btn-sm" data-close="profileModal">إغلاق</button>`;

    document.getElementById('profEditBtn').addEventListener('click', () => {
      closeModal('profileModal');
      openStudentModal(stuId);
    });
    document.querySelector('#profileModalFooter [data-close]').addEventListener('click', () => closeModal('profileModal'));

    openModal('profileModal');
  }

  // ==================== Render: HISTORY ====================
  function renderHistory() {
    const range = document.getElementById('historyRangeSelect').value;
    const summaryEl = document.getElementById('historyStudentsSummary');

    if (state.students.length === 0) {
      summaryEl.innerHTML = `<p style="color:var(--text-muted);margin:0;">لا يوجد طلاب بعد لعرض التقارير.</p>`;
    } else {
      summaryEl.innerHTML = state.students.map((s) => {
        const st = getStudentStats(s.id, range);
        return `
          <div class="history-row" style="display:block;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <strong>${esc(s.name)}</strong>
                <span style="font-size:0.78rem;color:var(--text-muted);margin-right:6px;">${esc(s.group || '')}</span>
              </div>
              <div style="font-size:0.84rem;font-weight:700;color:var(--emerald-ink);">
                ${st.total ? `${st.rate}% التزام (${st.attended}/${st.total})` : 'لا توجد سجلات'}
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${st.rate}%"></div>
            </div>
          </div>`;
      }).join('');
    }

    const daysEl = document.getElementById('historyDaysList');
    const cutoff = range === 'all' ? null : shiftDateISO(localTodayISO(), -Number(range));
    const dates = Object.keys(state.logs)
      .filter((d) => (!cutoff || d >= cutoff) && Object.values(state.logs[d] || {}).some((x) => x.status))
      .sort()
      .reverse();

    if (dates.length === 0) {
      daysEl.innerHTML = `<p style="color:var(--text-muted);margin:0;">لا توجد أيام مسجلة في هذه الفترة.</p>`;
      return;
    }

    daysEl.innerHTML = `
      <div class="table-wrap">
        <table class="report-table">
          <thead>
            <tr>
              <th>التاريخ</th>
              <th>حاضر</th>
              <th>غائب / بعذر</th>
              <th>تقارير مُرسلة</th>
              <th>إجراء</th>
            </tr>
          </thead>
          <tbody>
            ${dates.map((d) => {
              const vals = Object.values(state.logs[d] || {});
              const p = vals.filter((x) => x.status === 'present' || x.status === 'late').length;
              const a = vals.filter((x) => x.status === 'absent' || x.status === 'excused').length;
              const sn = vals.filter((x) => x.sentAt).length;
              return `
                <tr>
                  <td><strong>${esc(formatArabicDate(d).gregorian)}</strong></td>
                  <td style="color:var(--present);font-weight:700;">${p}</td>
                  <td style="color:var(--absent);font-weight:700;">${a}</td>
                  <td>${sn}</td>
                  <td><button class="btn btn-outline btn-sm" data-open-date="${esc(d)}">فتح اليوم</button></td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;

    daysEl.querySelectorAll('[data-open-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentDate = btn.dataset.openDate;
        switchTab('today');
      });
    });
  }

  function exportCsv() {
    const range = document.getElementById('historyRangeSelect').value;
    const cutoff = range === 'all' ? null : shiftDateISO(localTodayISO(), -Number(range));
    const rows = [['التاريخ', 'اسم الطالب', 'المجموعة', 'رقم ولي الأمر', 'الحضور', 'الحفظ الجديد', 'المراجعة', 'التقييم', 'الواجب القادم', 'ملاحظات']];
    const dates = Object.keys(state.logs).filter((d) => !cutoff || d >= cutoff).sort().reverse();
    dates.forEach((d) => {
      state.students.forEach((s) => {
        const l = state.logs[d]?.[s.id];
        if (!l || !l.status) return;
        rows.push([
          d,
          s.name,
          s.group || '',
          s.phone || '',
          STATUS_META[l.status]?.label || l.status,
          formatNewMemorization(l),
          l.revision || '',
          l.rating || '',
          l.nextTask || '',
          l.note || ''
        ]);
      });
    });

    const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `تقرير-مكتب-التحفيظ-${localTodayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('تم تنزيل ملف Excel (CSV)');
  }

  // ==================== Render: SETTINGS ====================
  function renderSettings() {
    document.getElementById('setCenterName').value = state.settings.centerName || '';
    document.getElementById('setTeacherName').value = state.settings.teacherName || '';
    document.getElementById('setCountryCode').value = state.settings.countryCode || '20';
    document.getElementById('setReportStyle').value = state.settings.reportStyle || 'friendly';
    document.getElementById('setFooterNote').value = state.settings.footerNote || '';

    updateSettingsPreview();

    const groupsEl = document.getElementById('groupsList');
    groupsEl.innerHTML = state.groups.map((g, idx) => `
      <div class="group-item">
        <span>${esc(g)}</span>
        ${state.groups.length > 1 ? `<button class="btn btn-ghost btn-sm" style="color:var(--absent);" data-del-group="${idx}">حذف</button>` : '<span style="font-size:0.75rem;color:var(--text-muted);">افتراضية</span>'}
      </div>`).join('');

    groupsEl.querySelectorAll('[data-del-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delGroup);
        const removed = state.groups.splice(idx, 1)[0];
        state.students.forEach((s) => {
          if (s.group === removed) s.group = state.groups[0] || '';
        });
        if (todayGroupFilter === removed) todayGroupFilter = 'الكل';
        if (studentsGroupFilter === removed) studentsGroupFilter = 'الكل';
        saveState();
        if (window.CloudSync?.isReady()) {
          window.CloudSync.pushMeta(state.settings, state.groups);
          state.students.forEach((s) => {
            if (s.group === state.groups[0]) window.CloudSync.pushStudent(s);
          });
        }
        renderSettings();
        showToast('تم حذف المجموعة');
      });
    });

    // Show install prompt status
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    const statusText = document.getElementById('installStatusText');
    if (isStandalone) {
      statusText.textContent = '✅ التطبيق مُثبّت بالفعل على جهازك ويعمل في الوضع المستقل.';
    }

    renderCloudSyncUI();
  }

  function updateSettingsPreview() {
    const tempCfg = {
      centerName: document.getElementById('setCenterName').value.trim() || state.settings.centerName,
      teacherName: document.getElementById('setTeacherName').value.trim(),
      countryCode: document.getElementById('setCountryCode').value,
      reportStyle: document.getElementById('setReportStyle').value,
      footerNote: document.getElementById('setFooterNote').value.trim()
    };
    const sampleStu = { name: 'يوسف أحمد محمود', parentName: 'أ. أحمد محمود', group: 'حلقة العصر - أ' };
    const sampleLog = {
      status: 'present',
      newSurah: 'النبأ',
      newFrom: '1',
      newTo: '20',
      revision: 'سورة المرسلات كاملة',
      rating: 'ممتاز',
      nextTask: 'سورة النبأ من آية 21 إلى 40',
      note: 'ما شاء الله ملتزم ومجتهد'
    };
    document.getElementById('settingsMsgPreview').textContent = buildReportMessage(sampleStu, sampleLog, localTodayISO(), tempCfg);
  }

  function clearDemoData() {
    const hadDemo = state.students.some((s) => s.isDemo);
    if (!hadDemo) {
      showToast('لا توجد بيانات تجريبية لحذفها');
      return;
    }
    if (!confirm('سيتم مسح الطلاب التجريبيين فقط والاحتفاظ بأي طلاب أضفتهم بنفسك. متابعة؟')) return;
    const demoIds = new Set(state.students.filter((s) => s.isDemo).map((s) => s.id));
    const deletedLogDates = {};
    state.students = state.students.filter((s) => !s.isDemo);
    Object.keys(state.logs).forEach((d) => {
      demoIds.forEach((id) => {
        if (state.logs[d]?.[id]) {
          if (!deletedLogDates[id]) deletedLogDates[id] = [];
          deletedLogDates[id].push(d);
          delete state.logs[d][id];
        }
      });
    });
    saveState();
    if (window.CloudSync?.isReady()) {
      demoIds.forEach((id) => window.CloudSync.deleteStudent(id, deletedLogDates[id] || []));
    }
    renderToday();
    renderStudents();
    showToast('تم مسح البيانات التجريبية بنجاح');
  }

  function backupExport() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `نسخة-احتياطية-مكتب-التحفيظ-${localTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('تم تنزيل النسخة الاحتياطية');
  }

  function backupImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.students) || typeof parsed.logs !== 'object') {
          throw new Error('invalid');
        }
        state = {
          settings: { ...state.settings, ...(parsed.settings || {}) },
          groups: Array.isArray(parsed.groups) && parsed.groups.length ? parsed.groups : state.groups,
          students: parsed.students,
          logs: parsed.logs
        };
        saveState();
        applyTheme();
        applyBranding();
        renderToday();
        renderStudents();
        renderSettings();
        if (window.CloudSync?.isReady()) {
          window.CloudSync.uploadFullState(state).catch(() => {});
        }
        showToast('تمت استعادة النسخة الاحتياطية بنجاح');
      } catch {
        showToast('الملف غير صالح كنسخة احتياطية');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  }

  // ==================== PWA Install Flow ====================
  async function triggerInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        showToast('جاري تثبيت التطبيق على جهازك...');
      }
      deferredInstallPrompt = null;
      toggleInstallButtons(false);
    } else {
      openModal('installModal');
    }
  }

  function toggleInstallButtons(showNative) {
    ['settingsInstallBtn', 'modalInstallPromptBtn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.style.display = showNative ? 'inline-flex' : 'none';
    });
  }

  // ==================== Wire Global Events ====================
  function init() {
    applyTheme();
    applyBranding();

    // Navigation
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Hash deep-link support (manifest shortcuts)
    const hash = location.hash.replace('#', '');
    if (['today', 'students', 'history', 'settings'].includes(hash)) {
      switchTab(hash);
    } else {
      renderToday();
    }

    // Theme toggles
    const toggleTheme = () => {
      state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    };
    document.getElementById('sidebarThemeToggle').addEventListener('click', toggleTheme);
    document.getElementById('mobileThemeToggle').addEventListener('click', toggleTheme);

    // Date navigation
    document.getElementById('datePicker').addEventListener('change', (e) => {
      if (e.target.value) {
        currentDate = e.target.value;
        renderToday();
      }
    });
    document.getElementById('prevDayBtn').addEventListener('click', () => {
      currentDate = shiftDateISO(currentDate, -1);
      renderToday();
    });
    document.getElementById('nextDayBtn').addEventListener('click', () => {
      currentDate = shiftDateISO(currentDate, 1);
      renderToday();
    });
    document.getElementById('jumpTodayBtn').addEventListener('click', () => {
      currentDate = localTodayISO();
      renderToday();
    });

    // Today controls
    document.getElementById('todaySearch').addEventListener('input', renderToday);
    document.getElementById('markAllPresentBtn').addEventListener('click', () => {
      const visible = state.students.filter((s) => todayGroupFilter === 'الكل' || s.group === todayGroupFilter);
      if (!visible.length) return;
      visible.forEach((s) => {
        const l = ensureLog(currentDate, s.id);
        if (!l.status) {
          l.status = 'present';
          syncLogImmediate(currentDate, s.id, l);
        }
      });
      saveState();
      renderToday();
      showToast('تم تحضير جميع الطلاب غير المسجلين');
    });
    document.getElementById('openQueueBtn').addEventListener('click', openQueueModal);
    document.getElementById('copyDaySummaryBtn').addEventListener('click', copyDaySummary);

    // Students controls
    document.getElementById('addStudentBtn').addEventListener('click', () => openStudentModal());
    document.getElementById('studentsSearch').addEventListener('input', renderStudents);
    document.getElementById('studentForm').addEventListener('submit', handleSaveStudent);

    // History controls
    document.getElementById('historyRangeSelect').addEventListener('change', renderHistory);
    document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);

    // Settings controls
    document.getElementById('settingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.settings.centerName = document.getElementById('setCenterName').value.trim() || 'مكتب تحفيظ القرآن الكريم';
      state.settings.teacherName = document.getElementById('setTeacherName').value.trim();
      state.settings.countryCode = document.getElementById('setCountryCode').value;
      state.settings.reportStyle = document.getElementById('setReportStyle').value;
      state.settings.footerNote = document.getElementById('setFooterNote').value.trim();
      saveState();
      if (window.CloudSync?.isReady()) {
        window.CloudSync.pushMeta(state.settings, state.groups);
      }
      applyBranding();
      showToast('تم حفظ الإعدادات بنجاح');
    });

    ['setCenterName', 'setTeacherName', 'setCountryCode', 'setReportStyle', 'setFooterNote'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', updateSettingsPreview);
    });

    document.getElementById('addGroupBtn').addEventListener('click', () => {
      const input = document.getElementById('newGroupInput');
      const val = input.value.trim();
      if (!val) return;
      if (state.groups.includes(val)) {
        showToast('هذه المجموعة موجودة بالفعل');
        return;
      }
      state.groups.push(val);
      input.value = '';
      saveState();
      if (window.CloudSync?.isReady()) {
        window.CloudSync.pushMeta(state.settings, state.groups);
      }
      renderSettings();
      showToast(`تمت إضافة ${val}`);
    });

    document.getElementById('backupExportBtn').addEventListener('click', backupExport);
    document.getElementById('backupImportInput').addEventListener('change', backupImport);
    document.getElementById('clearDemoBtn').addEventListener('click', clearDemoData);
    document.getElementById('resetAllBtn').addEventListener('click', () => {
      if (!confirm('تحذير: سيتم حذف جميع الطلاب وسجلات الحضور نهائياً. هل أنت متأكد؟')) return;
      if (!confirm('تأكيد أخير: هل أخذت نسخة احتياطية قبل الحذف؟')) return;
      state.students = [];
      state.logs = {};
      saveState();
      if (window.CloudSync?.isReady()) {
        window.CloudSync.clearAllRemoteData().catch(() => {});
      }
      renderToday();
      renderStudents();
      renderHistory();
      showToast('تم مسح جميع البيانات');
    });

    // Cloud Sync controls
    wireCloudSyncControls();

    // Install buttons
    ['sidebarInstallBtn', 'mobileInstallBtn', 'settingsInstallBtn', 'modalInstallPromptBtn'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', triggerInstall);
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      toggleInstallButtons(true);
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      toggleInstallButtons(false);
      showToast('تم تثبيت التطبيق على جهازك بنجاح! 🎉');
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('open');
      });
    });

    // Register Service Worker for offline PWA support
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // ==================== Cloud Sync Integration ====================
  const logSyncTimers = {};
  let hasSyncedFromCloud = false;
  let needsInitialUpload = false;

  function syncLogImmediate(date, stuId, logObj) {
    if (!window.CloudSync?.isReady()) return;
    const key = `${date}_${stuId}`;
    clearTimeout(logSyncTimers[key]);
    window.CloudSync.pushLog(date, stuId, { ...logObj });
  }

  function syncLogDebounced(date, stuId, logObj) {
    if (!window.CloudSync?.isReady()) return;
    const key = `${date}_${stuId}`;
    const snapshot = { ...logObj };
    clearTimeout(logSyncTimers[key]);
    logSyncTimers[key] = setTimeout(() => {
      window.CloudSync.pushLog(date, stuId, snapshot);
    }, 450);
  }

  function renderCloudSyncUI() {
    if (!window.CloudSync) return;
    const info = window.CloudSync.getInfo();

    const rulesPre = document.getElementById('cloudRulesPre');
    if (rulesPre) rulesPre.textContent = info.rulesSnippet;

    const statusBox = document.getElementById('cloudStatusBox');
    const statusText = document.getElementById('cloudStatusText');
    if (statusBox && statusText) {
      statusBox.className = `cloud-status-box status-${info.status}`;
      statusText.textContent = info.message;
    }

    const disconnectBtn = document.getElementById('cloudDisconnectBtn');
    const authArea = document.getElementById('cloudAuthArea');
    const connectedArea = document.getElementById('cloudConnectedArea');
    const cfgDetails = document.getElementById('cloudConfigDetails');
    const emailSpan = document.getElementById('cloudUserEmail');

    if (disconnectBtn) disconnectBtn.style.display = info.configured ? 'inline-flex' : 'none';
    if (cfgDetails) {
      cfgDetails.style.display = info.uid ? 'none' : 'block';
      if (!info.configured) cfgDetails.open = true;
    }
    if (authArea) authArea.style.display = info.configured && !info.uid ? 'block' : 'none';
    if (connectedArea) connectedArea.style.display = info.uid ? 'block' : 'none';
    if (emailSpan) emailSpan.textContent = info.userEmail || '';

    const cfgInput = document.getElementById('cloudConfigInput');
    if (cfgInput && info.config && !cfgInput.value) {
      cfgInput.value = JSON.stringify(info.config, null, 2);
    }

    // Subtle status pill on Today screen when cloud sync is configured
    const bar = document.getElementById('cloudStatusBar');
    if (bar) {
      if (!info.configured) {
        bar.innerHTML = '';
      } else {
        const shortLabel =
          info.status === 'synced' ? (
            needsInitialUpload
              ? 'حسابك جديد والسحابة فاضية — اضغط هنا وارفع طلابك الحاليين'
              : `متزامن سحابياً (${info.userEmail})`
          )
          : info.status === 'signed_out' ? 'المزامنة جاهزة — اضغط هنا لتسجيل الدخول ومزامنة كل الأجهزة'
          : info.status === 'error' ? `خطأ بالمزامنة: ${info.message}`
          : 'جاري مزامنة البيانات...';
        const pillClass = needsInitialUpload && info.status === 'synced' ? 'status-signed_out' : `status-${info.status}`;
        bar.innerHTML = `
          <div class="cloud-top-pill ${pillClass}" id="topCloudPill" role="button" tabindex="0">
            <span style="display:flex;align-items:center;gap:8px;">
              <span class="cloud-dot" style="background:currentColor;"></span>
              <span>${esc(shortLabel)}</span>
            </span>
            <span style="font-size:0.76rem;text-decoration:underline;">${info.status === 'signed_out' ? 'دخول' : 'الإعدادات'}</span>
          </div>`;
        const pill = document.getElementById('topCloudPill');
        if (pill) {
          pill.addEventListener('click', () => {
            switchTab('settings');
            setTimeout(() => document.getElementById('cloudSyncPanel')?.scrollIntoView({ behavior: 'smooth' }), 80);
          });
        }
      }
    }
  }

  function wireCloudSyncControls() {
    if (!window.CloudSync) return;

    const importedFromLink = window.CloudSync.init({
      onStatusChange: () => {
        renderCloudSyncUI();
      },
      onRemoteMeta: (data, isLocalEcho) => {
        if (isLocalEcho) return;
        let changed = false;
        if (data.settings && typeof data.settings === 'object') {
          state.settings = { ...state.settings, ...data.settings, theme: state.settings.theme };
          applyBranding();
          changed = true;
        }
        if (Array.isArray(data.groups) && data.groups.length) {
          state.groups = data.groups;
          changed = true;
        }
        if (changed) {
          saveState();
          if (currentTab === 'settings') renderSettings();
          if (currentTab === 'today') renderToday();
        }
      },
      onRemoteStudents: (items, isLocalEcho, isEmpty) => {
        if (isLocalEcho) return;
        // Safety guard: never wipe existing local students on a brand-new empty Firebase account
        if (isEmpty && !hasSyncedFromCloud && state.students.length > 0) {
          needsInitialUpload = true;
          renderCloudSyncUI();
          return;
        }
        needsInitialUpload = false;
        hasSyncedFromCloud = true;
        state.students = items;
        saveState();
        renderCloudSyncUI();
        if (currentTab === 'students') renderStudents();
        if (currentTab === 'history') renderHistory();
        if (currentTab === 'today' && !isTypingInCard()) renderToday();
      },
      onRemoteLogs: (logsMap, isLocalEcho, isEmpty) => {
        if (isLocalEcho) return;
        if (isEmpty && !hasSyncedFromCloud && Object.keys(state.logs).length > 0) return;
        hasSyncedFromCloud = true;
        state.logs = logsMap;
        saveState();
        if (currentTab === 'history') renderHistory();
        if (currentTab === 'today' && !isTypingInCard()) renderToday();
      }
    });

    if (importedFromLink) {
      switchTab('settings');
      setTimeout(() => document.getElementById('cloudSyncPanel')?.scrollIntoView({ behavior: 'smooth' }), 150);
      showToast('تم استيراد إعدادات المشروع! سجّل الدخول بحسابك الآن.');
    }

    document.getElementById('cloudSaveConfigBtn')?.addEventListener('click', async () => {
      const raw = document.getElementById('cloudConfigInput').value;
      try {
        await window.CloudSync.configure(raw);
        showToast('تم حفظ المشروع بنجاح! سجّل الدخول أو أنشئ حسابك.');
        renderCloudSyncUI();
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('cloudDisconnectBtn')?.addEventListener('click', async () => {
      if (!confirm('فصل المزامنة السحابية عن هذا الهاتف؟ (لن تُحذف البيانات المحلية المحفوظة على الهاتف)')) return;
      hasSyncedFromCloud = false;
      needsInitialUpload = false;
      await window.CloudSync.disconnectConfig();
      const input = document.getElementById('cloudConfigInput');
      if (input) input.value = '';
      showToast('تم فصل المشروع السحابي');
    });

    const getAuthInputs = () => ({
      email: (document.getElementById('cloudEmailInput').value || '').trim(),
      password: document.getElementById('cloudPasswordInput').value || ''
    });

    document.getElementById('cloudSignInBtn')?.addEventListener('click', async () => {
      const { email, password } = getAuthInputs();
      if (!email || !password) return showToast('اكتب الإيميل وكلمة المرور');
      try {
        await window.CloudSync.signIn(email, password);
        document.getElementById('cloudPasswordInput').value = '';
        showToast('تم تسجيل الدخول بنجاح ✓');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('cloudSignUpBtn')?.addEventListener('click', async () => {
      const { email, password } = getAuthInputs();
      if (!email || password.length < 6) return showToast('اكتب إيميل صحيح وكلمة مرور 6 أحرف على الأقل');
      try {
        await window.CloudSync.signUp(email, password);
        document.getElementById('cloudPasswordInput').value = '';
        showToast('تم إنشاء الحساب! اضغط «رفع البيانات الحالية» لنقل طلابك.');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('cloudResetPassBtn')?.addEventListener('click', async () => {
      const { email } = getAuthInputs();
      try {
        await window.CloudSync.resetPassword(email);
        showToast('تم إرسال رابط إعادة تعيين كلمة المرور لبريدك');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('cloudSignOutBtn')?.addEventListener('click', async () => {
      hasSyncedFromCloud = false;
      needsInitialUpload = false;
      await window.CloudSync.signOut();
      showToast('تم تسجيل الخروج');
    });

    document.getElementById('cloudUploadNowBtn')?.addEventListener('click', async () => {
      if (!confirm('سيتم رفع جميع الطلاب والحلقات وسجلات الحضور الحالية على هذا الهاتف إلى السحابة. متابعة؟')) return;
      try {
        const count = await window.CloudSync.uploadFullState(state);
        hasSyncedFromCloud = true;
        needsInitialUpload = false;
        renderCloudSyncUI();
        showToast(`تم رفع البيانات للسحابة بنجاح (${count} عنصر)`);
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('cloudShareSetupLinkBtn')?.addEventListener('click', () => {
      const url = window.CloudSync.buildShareConfigUrl();
      if (!url) return showToast('لا يوجد مشروع متصل');
      copyText(url, 'تم نسخ رابط الربط — افتحه على الهاتف التاني وسجّل دخولك');
    });

    document.getElementById('cloudCopyRulesBtn')?.addEventListener('click', () => {
      copyText(window.CloudSync.rulesSnippet, 'تم نسخ قواعد الأمان (Firestore Rules)');
    });

    renderCloudSyncUI();
  }

  function isTypingInCard() {
    const ae = document.activeElement;
    if (!ae) return false;
    return ae.closest?.('.student-card') && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
