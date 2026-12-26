(() => {
  'use strict';
  const BUILD = window.PLANNER_BUILD || { edition: 'buyer', premium: true };
  const IS_DEMO = BUILD.edition === 'demo';
  const KEY = BUILD.edition === 'buyer' ? 'paper-petal-planner-v1' : `paper-petal-planner-v1-${BUILD.edition}`;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const localISO = (date = new Date()) => {
    const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return d.toISOString().slice(0, 10);
  };
  const shiftDate = (date, amount) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() + amount); return localISO(d); };
  const addMonthDate = date => { const d = new Date(`${date}T12:00:00`); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return localISO(d); };
  const today = localISO();
  const currentMonth = today.slice(0, 7);
  const uid = () => Math.random().toString(36).slice(2, 10);
  const monthName = (month, options = { month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(undefined, options).format(new Date(`${month}-01T12:00:00`));
  const dateLabel = (date, options = { month: 'short', day: 'numeric' }) => new Intl.DateTimeFormat(undefined, options).format(new Date(`${date}T12:00:00`));
  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const categories = ['Rent & home', 'Groceries', 'Transport', 'Utilities', 'Eating out', 'Health', 'Personal', 'Subscriptions', 'Shopping', 'Savings', 'Other'];
  const starterBudgets = { 'Rent & home': 1450, Groceries: 480, Transport: 180, Utilities: 220, 'Eating out': 170, Health: 120, Personal: 140, Subscriptions: 55, Shopping: 130, Savings: 450, Other: 100 };

  function makeDemoData() {
    const d = new Date(`${today}T12:00:00`);
    const prev = n => { const x = new Date(d); x.setMonth(x.getMonth() - n, 1); return localISO(x).slice(0, 7); };
    const day = (month, n) => `${month}-${String(n).padStart(2, '0')}`;
    const tx = [];
    const add = (month, n, type, description, category, amount) => tx.push({ id: uid(), date: day(month, Math.min(n, new Date(`${month}-01T12:00:00`).getMonth() === 1 ? 28 : 30)), type, description, category, amount, note: '' });
    for (const [month, pay, rent, grocery, utilities, transit, cafe, misc] of [[prev(2), 4250, 1425, 392, 118, 124, 96, 133], [prev(1), 4380, 1425, 426, 136, 147, 132, 184], [currentMonth, 4520, 1450, 0, 0, 0, 0, 0]]) {
      add(month, 1, 'income', 'Monthly pay', 'Income', pay);
      if (month !== currentMonth) {
        add(month, 2, 'expense', 'Rent', 'Rent & home', rent);
        add(month, 5, 'expense', 'Weekly groceries', 'Groceries', grocery);
        add(month, 9, 'expense', 'Electric & internet', 'Utilities', utilities);
        add(month, 13, 'expense', 'Transit pass', 'Transport', transit);
        add(month, 19, 'expense', 'Coffee with a friend', 'Eating out', cafe);
        add(month, 23, 'expense', 'Everyday essentials', 'Personal', misc);
      }
    }
    [
      [2, 'Rent', 'Rent & home', 1450], [4, 'Groceries', 'Groceries', 126.45], [6, 'Pharmacy', 'Health', 24.80],
      [8, 'Bus pass', 'Transport', 45], [10, 'Electric bill', 'Utilities', 86.32], [12, 'Coffee with Mira', 'Eating out', 18.50],
      [14, 'Streaming', 'Subscriptions', 15.99], [16, 'Fresh market', 'Groceries', 72.16], [18, 'Bookshop', 'Personal', 26.00]
    ].forEach(([n, name, category, amount]) => add(currentMonth, n, 'expense', name, category, amount));
    const upcoming = n => { const candidate = new Date(`${currentMonth}-${String(n).padStart(2, '0')}T12:00:00`); if (candidate < d) candidate.setMonth(candidate.getMonth() + 1); return localISO(candidate); };
    const habits = [
      { id: uid(), name: 'Morning stretch', log: {} }, { id: uid(), name: 'Take my vitamins', log: {} },
      { id: uid(), name: 'A little fresh air', log: {} }, { id: uid(), name: 'Read for 10 minutes', log: {} }
    ];
    const seedDays = [shiftDate(today, -6), shiftDate(today, -5), shiftDate(today, -3), shiftDate(today, -2), shiftDate(today, -1)];
    habits.forEach((habit, i) => seedDays.forEach((date, j) => { if ((i + j) % 3 !== 0) habit.log[date] = true; }));
    return {
      version: 1, demo: true, showDemo: true, plannerTitle: '2027 Life Planner', page: 'today', moneyTab: 'overview', monthOffset: 0, calendarMonth: currentMonth,
      settings: { currency: 'USD', theme: 'light', weekStart: 'Monday', name: '', notifications: false },
      transactions: tx,
      budgets: { ...starterBudgets },
      bills: [
        { id: uid(), name: 'Internet', amount: 64, dueDate: upcoming(Math.min(26, d.getDate() + 4)), category: 'Utilities', paid: false, recurring: true },
        { id: uid(), name: 'Phone plan', amount: 48, dueDate: upcoming(Math.min(28, d.getDate() + 7)), category: 'Utilities', paid: false, recurring: true },
        { id: uid(), name: 'Water bill', amount: 38, dueDate: upcoming(28), category: 'Utilities', paid: false, recurring: true },
        { id: uid(), name: 'Rent', amount: 1450, dueDate: upcoming(2), category: 'Rent & home', paid: true, recurring: true },
        { id: uid(), name: 'Cloud storage', amount: 2.99, dueDate: upcoming(24), category: 'Subscriptions', paid: false, recurring: true }
      ],
      moneyGoals: [
        { id: uid(), name: 'Little safety net', target: 3000, saved: 1125, icon: '♧', dueDate: '' },
        { id: uid(), name: 'Weekend by the sea', target: 900, saved: 420, icon: '☼', dueDate: '' }
      ],
      debts: [{ id: uid(), name: 'Student loan', balance: 3850, original: 5000, minPayment: 120, rate: 4.8 }],
      tasks: [
        { id: uid(), title: 'Plan easy dinners for the week', date: today, completed: false, priority: 'Medium', kind: 'Task', project: 'Home' },
        { id: uid(), title: 'Return library books', date: shiftDate(today, 1), completed: false, priority: 'Low', kind: 'Task', project: 'Errands' },
        { id: uid(), title: 'Water the plants', date: today, completed: true, priority: 'Low', kind: 'Chore', project: 'Home' }
      ],
      events: [{ id: uid(), title: 'A little time for me', date: shiftDate(today, 1), time: '18:00', note: '' }],
      habits,
      lifeGoals: [
        { id: uid(), title: 'Make a gentle morning routine', area: 'Wellbeing', progress: 35, next: 'Keep the first 10 minutes phone-free', dueDate: '' },
        { id: uid(), title: 'Finish my creative project', area: 'Personal', progress: 20, next: 'Set aside one hour this weekend', dueDate: '' }
      ],
      notes: [{ id: uid(), title: 'A thought to keep', text: 'Small, steady steps still count.\n\nWhat would make tomorrow feel a little lighter?', date: today }],
      focus: 'Spend gently, make space to rest, and celebrate the small wins.'
    };
  }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.version === 1) { const defaults = makeDemoData(); delete saved.syncMeta; return { ...defaults, ...saved, showDemo: saved.showDemo ?? saved.demo ?? defaults.showDemo, settings: { ...defaults.settings, ...(saved.settings || {}) } }; }
    } catch (error) { console.warn('Planner data could not be read.', error); }
    return makeDemoData();
  }
  let state = loadState();
  let toastTimer;
  let installPromptEvent = null;
  let installShown = false;
  try { localStorage.removeItem('paper-petal-cloud-session-v1'); } catch { /* Storage may be unavailable in private browsing. */ }
  function persistLocal() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function save() {
    persistLocal(); render();
  }
  function formatMoney(value, compact = false) {
    const amount = Number(value) || 0;
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: state.settings.currency || 'USD', maximumFractionDigits: Math.abs(amount) < 100 && !Number.isInteger(amount) ? 2 : 0, notation: compact && Math.abs(amount) >= 10000 ? 'compact' : 'standard' }).format(amount); }
    catch { return `${state.settings.currency || '$'} ${amount.toFixed(0)}`; }
  }
  function total(items, predicate = () => true) { return items.filter(predicate).reduce((sum, item) => sum + Number(item.amount || 0), 0); }
  function monthTransactions(month = currentMonth) { return state.transactions.filter(item => item.date?.slice(0, 7) === month); }
  function monthIncome(month = currentMonth) { return total(monthTransactions(month), item => item.type === 'income'); }
  function monthExpenses(month = currentMonth) { return total(monthTransactions(month), item => item.type === 'expense' && item.category !== 'Savings'); }
  function monthSavings(month = currentMonth) { return total(monthTransactions(month), item => item.type === 'expense' && item.category === 'Savings'); }
  function getBillMonth(bill) { return bill.dueDate?.slice(0, 7) === currentMonth && !bill.paid ? Number(bill.amount) : 0; }
  function safeSpend(month = currentMonth) {
    const unpaid = state.bills.filter(b => b.dueDate?.slice(0, 7) <= month && !b.paid).reduce((sum, b) => sum + Number(b.amount), 0);
    return monthIncome(month) - monthExpenses(month) - unpaid - monthSavings(month);
  }
  function setPage(page) {
    if (page === 'more') { $('#sidebar').classList.toggle('open'); return; }
    if (IS_DEMO && ['goals', 'home', 'notes'].includes(page)) { showPremiumGate(page === 'goals' ? 'Goals & dreams' : page === 'home' ? 'Home planning' : 'Notes & journal'); return; }
    state.page = page;
    $('#sidebar').classList.remove('open');
    $('#searchResults').classList.remove('show');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function go(page) { setPage(page); }
  function toast(message) {
    const el = $('#toast'); el.textContent = message; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }
  function showInfo(title, message, link = '') {
    $('#modalRoot').innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal info-modal" role="dialog" aria-modal="true" aria-labelledby="infoTitle"><div class="modal-header"><div><h2 id="infoTitle">${escapeHtml(title)}</h2></div><button class="modal-close" type="button" data-action="close-modal" aria-label="Close dialog">×</button></div><p class="info-copy">${escapeHtml(message)}</p><div class="modal-actions">${link ? `<a class="button button-soft" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">View Buyer Version</a>` : ''}<button type="button" class="button button-primary" data-action="close-modal">Got it</button></div></section></div>`;
  }
  function showPremiumGate(section = 'This section') {
    showInfo('A little more is waiting', `${section} is part of the full planner. The Buyer Version unlocks every planner section and keeps your data on this device.`, BUILD.buyerUrl || '');
  }
  function demoLimitReached(feature, maximum, current) {
    if (!IS_DEMO || current < maximum) return false;
    showPremiumGate(`The demo limit for ${feature} has been reached`); return true;
  }
  function updateInstallButtons() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    ['installApp', 'installSettings'].forEach(id => { const button = $(`#${id}`); if (button) button.hidden = standalone; });
  }
  async function installPlanner() {
    if (installPromptEvent) {
      installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice;
      installPromptEvent = null; installShown = true; updateInstallButtons();
      toast(choice?.outcome === 'accepted' ? 'Planner added to your device.' : 'You can install it any time from your browser menu.'); return;
    }
    const ua = navigator.userAgent || '';
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const message = ios
      ? 'In Safari, open the Share menu and choose Add to Home Screen. The planner can then open from your home screen and use its saved offline copy.'
      : 'If your browser supports installation, use its Install app or Create shortcut menu. On macOS Safari, use Add to Dock. Open the site over HTTPS or localhost to enable installation.';
    showInfo('Install your planner', message);
  }
  function header(title, subtitle = '', actions = '') {
    return `<div class="page-head"><div><div class="eyebrow">${escapeHtml(title)}</div>${subtitle}</div><div class="head-actions">${actions}</div></div>`;
  }
  function pageTitle(eyebrow, title, subtitle = '', actions = '') {
    return header(eyebrow, `<h1>${title}</h1>${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ''}`, actions);
  }
  function button(label, action, cls = 'button button-primary', icon = '') {
    return `<button class="${cls}" data-action="${escapeHtml(action)}">${icon ? `<span>${icon}</span>` : ''}${label}</button>`;
  }
  function empty(icon, title, message, action, actionLabel) {
    return `<div class="empty-state"><div class="empty-icon">${icon}</div><b>${escapeHtml(title)}</b><p>${escapeHtml(message)}</p>${action ? button(actionLabel, action, 'button button-soft button-small') : ''}</div>`;
  }
  function metric(label, value, detail, icon, options = {}) {
    return `<article class="card stat-card ${options.hero ? 'hero-stat' : ''}"><div class="stat-label"><span class="stat-ico">${icon}</span>${escapeHtml(label)}</div><div class="stat-value ${String(value).length > 11 ? 'compact' : ''}">${value}</div><div class="stat-foot">${detail}</div>${options.progress != null ? `<div class="progress-track"><span style="width:${Math.max(0, Math.min(100, options.progress))}%"></span></div>` : ''}</article>`;
  }
  function transactionRow(item, compact = false) {
    const income = item.type === 'income';
    return `<div class="transaction-row"><i class="category-dot" style="background:${income ? '#82977b' : colorFor(item.category)}"></i><div class="row-main"><b>${escapeHtml(item.description)}</b><small>${escapeHtml(item.category)} · ${dateLabel(item.date)}</small></div><div class="row-amount ${income ? 'income' : 'expense'}">${income ? '+' : '−'}${formatMoney(item.amount)}</div>${compact ? '' : `<button class="mini-action" data-action="edit-transaction" data-id="${item.id}" aria-label="Edit ${escapeHtml(item.description)}">Edit</button>`}</div>`;
  }
  function colorFor(category) {
    const palette = ['#a8b5a0', '#c49a73', '#e5c5ba', '#778b78', '#d8c8ae', '#a4a8bd', '#d4ad85', '#8d9b85', '#bc8c7b', '#b4a2c2', '#b7a890'];
    const index = Math.max(0, categories.indexOf(category)); return palette[index % palette.length];
  }
  function categoryData(month = currentMonth) {
    const spend = {};
    monthTransactions(month).filter(item => item.type === 'expense' && item.category !== 'Savings').forEach(item => spend[item.category] = (spend[item.category] || 0) + Number(item.amount));
    return Object.entries(spend).sort((a, b) => b[1] - a[1]);
  }
  function chartData() {
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(`${currentMonth}-01T12:00:00`); d.setMonth(d.getMonth() - 5 + i);
      const month = localISO(d).slice(0, 7);
      return { month, income: monthIncome(month), expense: monthExpenses(month) };
    });
  }
  function incomeChart() {
    const data = chartData(); const max = Math.max(1, ...data.flatMap(d => [d.income, d.expense]));
    return `<div class="chart" role="img" aria-label="Income and expenses over the last six months">${data.map(d => `<div class="chart-col"><div class="bar-pair"><div class="bar" title="Income ${formatMoney(d.income)}" style="height:${d.income ? Math.max(3, d.income / max * 100) : 2}%"></div><div class="bar expense" title="Expenses ${formatMoney(d.expense)}" style="height:${d.expense ? Math.max(3, d.expense / max * 100) : 2}%"></div></div><div class="bar-label">${new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(`${d.month}-01T12:00:00`))}</div></div>`).join('')}</div><div class="legend"><span><i></i>Income</span><span><i class="expense"></i>Spent</span></div>`;
  }
  function donutChart(month = currentMonth) {
    const entries = categoryData(month); const sum = entries.reduce((acc, [, value]) => acc + value, 0);
    let cursor = 0; const stops = entries.map(([name, amount]) => { const start = cursor; cursor += sum ? amount / sum * 100 : 0; return `${colorFor(name)} ${start}% ${cursor}%`; });
    const style = sum ? `conic-gradient(${stops.join(',')})` : 'conic-gradient(#e8e1d7 0 100%)';
    return `<div class="donut-row"><div class="donut" style="background:${style}"><div class="donut-center">${formatMoney(sum, true)}<small>spent</small></div></div><div class="legend-list">${entries.slice(0, 5).map(([name, amount]) => `<div class="legend-row"><i style="background:${colorFor(name)}"></i><span>${escapeHtml(name)}</span><b>${formatMoney(amount)}</b></div>`).join('') || '<span class="field-help">Your spending categories will appear here.</span>'}</div></div>`;
  }
  function budgetsCard() {
    const entries = Object.entries(state.budgets).filter(([name, amount]) => Number(amount) > 0 && name !== 'Savings');
    const items = entries.map(([name, planned]) => ({ name, planned: Number(planned), actual: total(monthTransactions(), item => item.type === 'expense' && item.category === name) })).sort((a, b) => b.actual - a.actual).slice(0, 6);
    return `<div class="category-progress">${items.map(item => {
      const percent = item.planned ? Math.min(100, item.actual / item.planned * 100) : 0;
      return `<div class="category-progress-row"><span class="name">${escapeHtml(item.name)}</span><div class="progress-track"><span style="width:${percent}%;background:${item.actual > item.planned ? '#bd7768' : colorFor(item.name)}"></span></div><b>${formatMoney(item.actual)}</b></div>`;
    }).join('')}</div>`;
  }
  function upcomingBills(limit = 4) {
    return state.bills.filter(bill => !bill.paid).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, limit);
  }
  function billRow(bill) {
    const days = Math.round((new Date(`${bill.dueDate}T12:00:00`) - new Date(`${today}T12:00:00`)) / 86400000);
    const monthShort = new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(`${bill.dueDate}T12:00:00`)).toUpperCase();
    return `<div class="bill-row"><div class="bill-date"><b>${new Date(`${bill.dueDate}T12:00:00`).getDate()}</b><small>${monthShort}</small></div><div class="row-main"><b>${escapeHtml(bill.name)}</b><small>${days < 0 ? `Overdue by ${Math.abs(days)} days` : days === 0 ? 'Due today' : days === 1 ? 'Due tomorrow' : `Due in ${days} days`} · ${escapeHtml(bill.category || 'Bill')}</small></div><div class="row-amount">${formatMoney(bill.amount)}</div>${days < 0 ? '<span class="pill due">Overdue</span>' : ''}</div>`;
  }
  function miniHabits() {
    const start = weekStartDate(today); const days = Array.from({ length: 7 }, (_, i) => shiftDate(start, i));
    const labels = days.map(date => new Intl.DateTimeFormat(undefined, { weekday: 'narrow' }).format(new Date(`${date}T12:00:00`)));
    return `<div class="habit-week habit-week--compact"><div></div>${labels.map((label, index) => `<div class="day-head ${days[index] === today ? 'today' : ''}">${label}</div>`).join('')}${state.habits.slice(0, 5).map(habit => `<div class="habit-name" title="${escapeHtml(habit.name)}">${escapeHtml(habit.name)}</div>${days.map(date => `<div class="habit-cell"><button class="habit-dot ${habit.log[date] ? 'done' : ''} ${date === today ? 'today' : ''}" data-action="toggle-habit" data-habit="${habit.id}" data-date="${date}" aria-label="${escapeHtml(habit.name)} ${date}, ${habit.log[date] ? 'done' : 'not done'}">${habit.log[date] ? '✓' : ''}</button></div>`).join('')}`).join('')}</div>`;
  }
  function weekStartDate(date) {
    const d = new Date(`${date}T12:00:00`); const start = state.settings.weekStart === 'Sunday' ? 0 : 1;
    const delta = (d.getDay() - start + 7) % 7; d.setDate(d.getDate() - delta); return localISO(d);
  }
  function smallTask(task) {
    return `<div class="task-row ${task.completed ? 'done' : ''}"><button class="check-box ${task.completed ? 'checked' : ''}" data-action="toggle-task" data-id="${task.id}" aria-label="Mark ${escapeHtml(task.title)} ${task.completed ? 'not done' : 'done'}">✓</button><div class="row-main"><b>${escapeHtml(task.title)}</b><small>${escapeHtml(task.project || task.kind)}${task.date !== today ? ` · ${dateLabel(task.date)}` : ' · Today'}</small></div><span class="task-priority ${task.priority === 'High' ? 'high' : ''}">${escapeHtml(task.priority)}</span></div>`;
  }
  function renderToday() {
    const greeting = state.settings.name
      ? `A softer start, <em>${escapeHtml(state.settings.name)}</em>.`
      : 'A softer start, <em>you</em>.';
    const pendingToday = state.tasks.filter(t => t.date === today && !t.completed);
    const eventsToday = state.events.filter(e => e.date === today);
    const doneHabits = state.habits.filter(h => h.log[today]).length;
    const budget = Object.entries(state.budgets).filter(([name]) => name !== 'Savings').reduce((sum, [, amount]) => sum + Number(amount), 0);
    const spent = monthExpenses(); const budgetPercent = budget ? Math.min(100, spent / budget * 100) : 0;
    const upcoming = upcomingBills(3); const monthTx = monthTransactions().slice().sort((a, b) => b.date.localeCompare(a.date));
    const safe = safeSpend(); const uncompleted = pendingToday.length + eventsToday.length;
    const totalSaved = state.moneyGoals.reduce((sum, goal) => sum + Number(goal.saved), 0);
    const savingsTarget = state.moneyGoals.reduce((sum, goal) => sum + Number(goal.target), 0);
    const savingsProgress = savingsTarget ? totalSaved / savingsTarget * 100 : 0;
    return `<div class="eyebrow">${new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${today}T12:00:00`)).toUpperCase()}</div>
      <h1 class="welcome-line">${greeting}</h1><p class="welcome-meta">You have ${uncompleted} ${uncompleted === 1 ? 'thing' : 'things'} on your list today · ${doneHabits} of ${state.habits.length} gentle habits done</p>
      ${state.showDemo ? `<div class="banner"><div class="banner-icon">✿</div><div class="banner-copy"><b>A little preview, just for you</b>This planner is filled with sample entries so you can explore. Everything is stored on this device.</div><button class="button button-soft button-small" data-action="clear-demo">Start fresh</button></div>` : ''}
      <section class="dashboard-top">
        ${metric('Safe to spend', formatMoney(safe), 'After this month’s spending, bills & savings', '♡', { hero: true })}
        ${metric('Income this month', formatMoney(monthIncome()), 'Money coming in', '↗')}
        ${metric('Expenses this month', formatMoney(monthExpenses()), `of ${formatMoney(budget)} planned`, '↘', { progress: budgetPercent })}
        ${metric('Remaining balance', formatMoney(monthIncome() - monthExpenses() - monthSavings()), 'Income minus expenses & savings', '◷')}
      </section>
      <div class="section-row"><div><h2>Keep it light</h2><p>A little bit at a time is enough.</p></div>${button('Quick add', 'quick-add', 'button button-soft button-small', '＋')}</div>
      <section class="dashboard-columns">
        <article class="card"><div class="card-heading"><div><h2>Today’s little list</h2><p>${pendingToday.length} to do · ${eventsToday.length} plans</p></div><button class="text-link" data-page="tasks">See all →</button></div>
          <div class="task-list">${pendingToday.slice(0, 4).map(smallTask).join('')}${eventsToday.map(event => `<div class="task-row"><span class="check-box" style="background:#f3e8dc;border-color:#f3e8dc;color:#8a6947">◷</span><div class="row-main"><b>${escapeHtml(event.title)}</b><small>Plan · ${event.time || 'Anytime'}</small></div><span class="pill">PLAN</span></div>`).join('')}${pendingToday.length + eventsToday.length === 0 ? empty('☼', 'A little breathing room', 'Your list is clear today. Enjoy the space, or add one small thing.', 'add-task', 'Add a task') : ''}</div>
        </article>
        <article class="card"><div class="card-heading"><div><h2>Habits, gently</h2><p>One tap is all it takes</p></div><button class="text-link" data-page="habits">View week →</button></div>${state.habits.length ? miniHabits() : empty('◌', 'Start with one small habit', 'Choose something kind and easy to repeat.', 'add-habit', 'Add a habit')}</article>
      </section>
      <div class="section-row"><div><h2>Your money, at a glance</h2><p>${monthName(currentMonth)} · calm and clear</p></div><button class="text-link" data-page="money">Open money →</button></div>
      <section class="grid grid-3">${metric('Total savings', formatMoney(totalSaved), `${Math.round(savingsProgress)}% of your savings goals`, '♧', { progress: savingsProgress })}${metric('Total debt', formatMoney(state.debts.reduce((sum, debt) => sum + Number(debt.balance), 0)), 'Your tracked balances', '↘')}${metric('Bills coming up', formatMoney(state.bills.filter(bill => !bill.paid && bill.dueDate >= today && bill.dueDate <= shiftDate(today, 14)).reduce((sum, bill) => sum + Number(bill.amount), 0)), 'Due in the next 14 days', '▤')}</section>
      <section class="dashboard-columns">
        <article class="card"><div class="card-heading"><div><h2>Coming up</h2><p>Upcoming bills, no surprises</p></div><button class="text-link" data-page="money" data-tab="bills">All bills →</button></div>
          ${upcoming.length ? `<div class="bill-list">${upcoming.map(billRow).join('')}</div>` : empty('♧', 'No bills on the horizon', 'Add a bill when you are ready, and we’ll keep it easy to find.', 'add-bill', 'Add a bill')}</article>
        <article class="card"><div class="card-heading"><div><h2>Recently, money moved</h2><p>Your latest activity</p></div><button class="text-link" data-page="money" data-tab="transactions">See all →</button></div>
          ${monthTx.length ? `<div class="transaction-list">${monthTx.slice(-4).reverse().map(item => transactionRow(item, true)).join('')}</div>` : empty('＄', 'No entries yet', 'Add income or an expense to see your money take shape.', 'add-transaction', 'Add an entry')}</article>
      </section>
      <div class="section-row"><div><h2>Where it’s going</h2><p>Your month in a few calm little pictures.</p></div></div>
      <section class="dashboard-columns"><article class="card"><div class="card-heading"><div><h2>Income & spending</h2><p>The last six months</p></div></div>${incomeChart()}</article>
        <article class="card"><div class="card-heading"><div><h2>Spending mix</h2><p>A quick look at this month</p></div></div>${donutChart()}</article></section>`;
  }
  function renderMoney() {
    const active = state.moneyTab || 'overview'; const tabs = [['overview', 'Overview'], ['transactions', 'Transactions'], ['budget', 'Budget'], ['bills', 'Bills & savings']];
    const month = new Date(`${currentMonth}-01T12:00:00`); month.setMonth(month.getMonth() + (state.monthOffset || 0)); const shownMonth = localISO(month).slice(0, 7);
    const income = monthIncome(shownMonth); const spent = monthExpenses(shownMonth); const planned = Object.entries(state.budgets).filter(([cat]) => cat !== 'Savings').reduce((sum, [, amount]) => sum + Number(amount), 0);
    const unpaid = state.bills.filter(b => !b.paid && b.dueDate?.slice(0, 7) <= shownMonth).reduce((sum, b) => sum + Number(b.amount), 0);
    const upcomingSum = state.bills.filter(b => !b.paid && b.dueDate >= today).reduce((sum, b) => sum + Number(b.amount), 0);
    const monthTx = monthTransactions(shownMonth).sort((a, b) => b.date.localeCompare(a.date));
    return `${pageTitle(`MONEY · ${monthName(shownMonth).toUpperCase()}`, 'Your money, <em>gently managed.</em>', 'A clear little home for spending, bills, savings and plans.', `${button('Expense', 'add-expense', 'button button-soft', '−')}${button('Income', 'add-income', 'button button-primary', '＋')}`)}
      ${state.showDemo ? `<div class="banner"><div class="banner-icon">✿</div><div class="banner-copy"><b>These are sample figures</b>Explore any feature, or start fresh when you’re ready to make this planner your own.</div><button class="button button-soft button-small" data-action="clear-demo">Start fresh</button></div>` : ''}
      <div class="split-header">${tabs.map(([key, label]) => `<button class="tab-button ${active === key ? 'active' : ''}" data-money-tab="${key}">${label}</button>`).join('')}</div>
      <div class="money-toolbar"><span class="eyebrow" style="margin:0">YOUR MONTH, YOUR PACE</span><div class="month-switch"><button data-action="money-prev" aria-label="Previous month">‹</button><span>${monthName(shownMonth)}</span><button data-action="money-next" aria-label="Next month">›</button></div></div>
      ${active === 'overview' ? `<section class="dashboard-top">
        ${metric('Safe to spend', formatMoney(income - spent - unpaid - monthSavings(shownMonth)), 'After spending, savings & unpaid bills', '♡', { hero: true })}
        ${metric('Income', formatMoney(income), 'Arrived this month', '↗')}
        ${metric('Spent', formatMoney(spent), `of ${formatMoney(planned)} planned`, '↘', { progress: planned ? spent / planned * 100 : 0 })}
        ${metric('Bills coming up', formatMoney(upcomingSum), `${state.bills.filter(b => !b.paid && b.dueDate >= today).length} still to pay`, '▤')}
      </section><section class="money-grid"><article class="card"><div class="card-heading"><div><h2>Where it went</h2><p>Spending by category</p></div><button class="text-link" data-money-tab="budget">Plan budget →</button></div>${categoryData(shownMonth).length ? budgetsCard() : empty('＄', 'Your spending will show here', 'Add an expense to see the categories your money supports.', 'add-expense', 'Add an expense')}</article>
        <article class="card"><div class="card-heading"><div><h2>Planned & actual</h2><p>A gentle check-in on your plan</p></div><span class="pill">${planned ? Math.round(spent / planned * 100) : 0}% used</span></div>${budgetsCard()}</article>
        <article class="card"><div class="card-heading"><div><h2>Last six months</h2><p>Income alongside spending</p></div></div>${incomeChart()}</article>
        <article class="card"><div class="card-heading"><div><h2>Coming up</h2><p>Due soon, so you can plan ahead</p></div><button class="text-link" data-money-tab="bills">Manage →</button></div>${upcomingBills(5).map(billRow).join('') || empty('♧', 'All clear', 'There are no upcoming bills here.', 'add-bill', 'Add a bill')}</article></section>` : ''}
      ${active === 'transactions' ? `<article class="card table-card"><div class="table-head"><div><h2>Transactions</h2><p class="page-subtitle" style="margin-top:4px">${monthTx.length} entries · ${monthName(shownMonth)}</p></div><div class="table-tools"><select id="transactionFilter" class="filter-select"><option value="all">All entries</option><option value="income">Income</option><option value="expense">Expenses</option></select><select id="categoryFilter" class="filter-select"><option value="all">All categories</option>${[...new Set(monthTx.map(t => t.category))].map(c => `<option>${escapeHtml(c)}</option>`).join('')}</select></div></div>
        ${monthTx.length ? `<table class="transaction-table"><thead><tr><th>What</th><th>Category</th><th>Date</th><th style="text-align:right">Amount</th><th></th></tr></thead><tbody id="transactionBody">${monthTx.map(transactionTableRow).join('')}</tbody></table>` : empty('＄', 'A fresh page', 'Add your first income or expense. There is no rush.', 'add-transaction', 'Add a transaction')}</article>` : ''}
      ${active === 'budget' ? renderBudget(shownMonth) : ''}
      ${active === 'bills' ? renderBills() : ''}`;
  }
  function transactionTableRow(item) {
    return `<tr data-type="${item.type}" data-category="${escapeHtml(item.category)}"><td><span class="merchant">${escapeHtml(item.description)}</span>${item.note ? `<span class="subline">${escapeHtml(item.note)}</span>` : ''}</td><td><span class="pill" style="background:${colorFor(item.category)}20;color:#6e675c">${escapeHtml(item.category)}</span></td><td>${dateLabel(item.date, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td class="amount" style="color:${item.type === 'income' ? '#71856a' : 'inherit'}">${item.type === 'income' ? '+' : '−'}${formatMoney(item.amount)}</td><td><div class="row-actions"><button class="mini-action" data-action="edit-transaction" data-id="${item.id}">Edit</button><button class="mini-action" data-action="delete-transaction" data-id="${item.id}" aria-label="Delete transaction">×</button></div></td></tr>`;
  }
  function renderBudget(month) {
    const planned = Object.entries(state.budgets).filter(([name]) => name !== 'Savings').reduce((sum, [, value]) => sum + Number(value), 0);
    const spent = monthExpenses(month);
    return `<section class="dashboard-top">${metric('Planned this month', formatMoney(planned), 'Your flexible spending plan', '◷', { hero: true })}${metric('Spent so far', formatMoney(spent), `${planned ? Math.round(spent / planned * 100) : 0}% of your plan`, '↘', { progress: planned ? spent / planned * 100 : 0 })}${metric('Room left', formatMoney(planned - spent), 'Planned budget minus spending', '♡')}${metric('Savings plan', formatMoney(state.budgets.Savings || 0), 'A little for future you', '♧')}</section>
      <div class="section-row"><div><h2>Your monthly plan</h2><p>Adjust any category to suit your season.</p></div>${button('Add category', 'add-budget', 'button button-soft button-small', '＋')}</div>
      <article class="card"><div class="category-progress">${Object.entries(state.budgets).map(([name, amount]) => {
        const actual = total(monthTransactions(month), item => item.type === 'expense' && item.category === name); const percent = Number(amount) ? actual / Number(amount) * 100 : 0;
        return `<div class="budget-line"><div class="budget-line-top"><b>${escapeHtml(name)}</b><span>${formatMoney(actual)} <small>of ${formatMoney(amount)}</small></span><button class="mini-action" data-action="edit-budget" data-category="${escapeHtml(name)}">Edit</button></div><div class="progress-track"><span style="width:${Math.min(100, percent)}%;background:${percent > 100 ? '#bd7768' : colorFor(name)}"></span></div></div>`;
      }).join('')}</div></article>`;
  }
  function renderBills() {
    const sorted = [...state.bills].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const saved = state.moneyGoals.reduce((sum, goal) => sum + Number(goal.saved), 0);
    const target = state.moneyGoals.reduce((sum, goal) => sum + Number(goal.target), 0);
    const debt = state.debts.reduce((sum, item) => sum + Number(item.balance), 0);
    return `<section class="dashboard-top">${metric('Saved so far', formatMoney(saved), `Across ${state.moneyGoals.length} little goals`, '♧', { hero: true, progress: target ? saved / target * 100 : 0 })}${metric('Savings goals', formatMoney(target), 'What you are working toward', '◎')}${metric('Debt to go', formatMoney(debt), `${state.debts.length} ${state.debts.length === 1 ? 'balance' : 'balances'} tracked`, '↘')}${metric('Bills on your list', String(state.bills.filter(b => !b.paid).length), 'Mark each one as it goes', '▤')}</section>
      <div class="section-row"><div><h2>Bills & reminders</h2><p>A little heads-up goes a long way.</p></div>${button('Add a bill', 'add-bill', 'button button-soft button-small', '＋')}</div>
      <div class="grid grid-2"><article class="card"><div class="card-heading"><div><h2>Your bills</h2><p>Tap paid when it’s taken care of.</p></div></div>${sorted.length ? `<div class="bill-list">${sorted.map(bill => `<div class="bill-row"><div class="bill-date"><b>${new Date(`${bill.dueDate}T12:00:00`).getDate()}</b><small>${new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(`${bill.dueDate}T12:00:00`)).toUpperCase()}</small></div><div class="row-main"><b>${escapeHtml(bill.name)}</b><small>${escapeHtml(bill.category)}${bill.recurring ? ' · Recurring' : ''}</small></div><div class="row-amount">${formatMoney(bill.amount)}</div>${bill.paid ? `<span class="pill paid">Paid</span>${bill.paymentTransactionId ? `<button class="mini-action" data-action="undo-bill-payment" data-id="${bill.id}">Undo</button>` : ''}` : `<button class="button button-soft button-small" data-action="pay-bill" data-id="${bill.id}">Mark paid</button>`}<button class="mini-action" data-action="edit-bill" data-id="${bill.id}">Edit</button><button class="mini-action" data-action="delete-bill" data-id="${bill.id}" aria-label="Remove bill">×</button></div>`).join('')}</div>` : empty('▤', 'No bills yet', 'Add a reminder and let your future self breathe a little.', 'add-bill', 'Add a bill')}</article>
      <article class="card"><div class="card-heading"><div><h2>Savings goals</h2><p>Every little step counts.</p></div>${button('Add goal', 'add-money-goal', 'button button-soft button-small', '＋')}</div>${state.moneyGoals.length ? `<div class="grid" style="gap:12px">${state.moneyGoals.map(goal => `<div class="goal-card"><div class="goal-icon">${escapeHtml(goal.icon || '♧')}</div><h3>${escapeHtml(goal.name)}</h3><p>${formatMoney(goal.saved)} tucked away of ${formatMoney(goal.target)}</p><div class="progress-track"><span style="width:${Math.min(100, goal.target ? goal.saved / goal.target * 100 : 0)}%"></span></div><div class="goal-metric"><span>${goal.target ? Math.round(goal.saved / goal.target * 100) : 0}% there</span><b>${formatMoney(Math.max(0, goal.target - goal.saved))} to go</b></div><div class="goal-actions"><button class="button button-soft button-small" data-action="contribute-goal" data-id="${goal.id}">Add to savings</button><button class="mini-action" data-action="edit-money-goal" data-id="${goal.id}">Edit</button><button class="mini-action" data-action="delete-money-goal" data-id="${goal.id}">Remove</button></div></div>`).join('')}</div>` : empty('♧', 'Start a savings pocket', 'Give a future plan a name and a gentle target.', 'add-money-goal', 'Add a goal')}</article>
      <article class="card"><div class="card-heading"><div><h2>Debt tracker</h2><p>Progress is progress, at any pace.</p></div>${button('Add balance', 'add-debt', 'button button-soft button-small', '＋')}</div>${state.debts.length ? `<div class="simple-list">${state.debts.map(debt => `<div class="list-row"><div class="row-main"><b>${escapeHtml(debt.name)}</b><small>${formatMoney(debt.minPayment)} minimum · ${Number(debt.rate || 0)}% APR</small></div><div class="row-amount">${formatMoney(debt.balance)}</div><button class="button button-soft button-small" data-action="pay-debt" data-id="${debt.id}">Log payment</button><button class="mini-action" data-action="edit-debt" data-id="${debt.id}">Edit</button></div>`).join('')}</div>` : empty('↘', 'No balances to track', 'Add one if it would help you see your progress.', 'add-debt', 'Add a balance')}</article>
      <article class="card"><div class="card-heading"><div><h2>Small reminder</h2><p>Your plan can change whenever you do.</p></div><span class="pill">YOUR PACE</span></div><p class="page-subtitle">There is no perfect budget. This is simply a kind place to notice what is coming in, what is going out, and what you might like to make room for next.</p></article></div>`;
  }
  function renderCalendar() {
    const month = state.calendarMonth || currentMonth; const d = new Date(`${month}-01T12:00:00`); const firstDay = d.getDay(); const firstOffset = state.settings.weekStart === 'Sunday' ? firstDay : (firstDay + 6) % 7;
    const gridStart = new Date(d); gridStart.setDate(1 - firstOffset);
    const days = Array.from({ length: 42 }, (_, i) => { const day = new Date(gridStart); day.setDate(gridStart.getDate() + i); return localISO(day); });
    const weekdayBase = state.settings.weekStart === 'Sunday' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return `${pageTitle('YOUR PLANS, AT A GLANCE', 'A little room for <em>everything.</em>', 'See your plans across the month. Choose a day to add something gentle.', button('Add an event', 'add-event', 'button button-primary', '＋'))}
      <article class="card"><div class="card-heading"><div class="month-navigation"><button data-action="calendar-prev" aria-label="Previous month">‹</button><h2>${monthName(month)}</h2><button data-action="calendar-next" aria-label="Next month">›</button></div><button class="button button-soft button-small" data-action="calendar-today">Today</button></div><div class="calendar-grid">${weekdayBase.map(day => `<div class="calendar-weekday">${day.toUpperCase()}</div>`).join('')}${days.map(date => {
        const isOutside = date.slice(0, 7) !== month; const dayEvents = state.events.filter(e => e.date === date); const dayTasks = state.tasks.filter(t => t.date === date && !t.completed);
        const dayMoney = state.transactions.filter(t => t.date === date && t.type === 'expense');
        return `<div class="calendar-day ${isOutside ? 'outside' : ''} ${date === today ? 'today' : ''}" data-action="calendar-add-date" data-date="${date}" tabindex="0" role="button" aria-label="${dateLabel(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}"><div class="day-number">${new Date(`${date}T12:00:00`).getDate()}</div>${dayEvents.slice(0, 2).map(e => `<div class="day-entry event" title="${escapeHtml(e.title)}">${escapeHtml(e.title)}</div>`).join('')}${dayTasks.slice(0, Math.max(0, 2 - dayEvents.length)).map(t => `<div class="day-entry" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>`).join('')}${dayMoney.slice(0, 1).map(t => `<div class="day-entry expense" title="${escapeHtml(t.description)} · ${formatMoney(t.amount)}">${escapeHtml(t.description)}</div>`).join('')}</div>`;
      }).join('')}</div><div class="calendar-legend"><span><i class="event-key"></i>Plans</span><span><i></i>Tasks</span><span><i class="money-key"></i>Spending</span></div></article>
      <div class="section-row"><div><h2>On your calendar</h2><p>${monthName(month)} · ${state.events.filter(e => e.date.startsWith(month)).length} plans</p></div></div>
      <article class="card"><div class="simple-list">${state.events.filter(e => e.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date)).map(e => `<div class="list-row"><div class="bill-date"><b>${new Date(`${e.date}T12:00:00`).getDate()}</b><small>${new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(`${e.date}T12:00:00`)).toUpperCase()}</small></div><div class="row-main"><b>${escapeHtml(e.title)}</b><small>${e.time ? escapeHtml(e.time) : 'Anytime'}${e.note ? ` · ${escapeHtml(e.note)}` : ''}</small></div><button class="mini-action" data-action="edit-event" data-id="${e.id}">Edit</button><button class="mini-action" data-action="delete-event" data-id="${e.id}">×</button></div>`).join('') || empty('▦', 'Your calendar is open', 'Add a plan, appointment or little thing to look forward to.', 'add-event', 'Add an event')}</div></article>`;
  }
  function renderTasks() {
    const activeFilter = window.taskFilter || 'all'; const tasks = [...state.tasks].sort((a, b) => (a.date || '').localeCompare(b.date || '') || Number(a.completed) - Number(b.completed));
    const filtered = tasks.filter(t => activeFilter === 'all' || (activeFilter === 'done' ? t.completed : !t.completed && (activeFilter === 'task' || activeFilter === 'chore' ? t.kind.toLowerCase() === activeFilter : true)));
    return `${pageTitle('TASKS & PROJECTS', 'One thing at a <em>time.</em>', 'Make the next step small enough to start.', `${button('Add a task', 'add-task', 'button button-primary', '＋')}${button('Add a plan', 'add-event', 'button button-soft')}`)}
      <article class="card"><div class="list-toolbar"><div class="view-tabs">${[['all', 'Everything'], ['task', 'Tasks'], ['chore', 'Chores'], ['done', 'Done']].map(([key, label]) => `<button class="${activeFilter === key ? 'active' : ''}" data-task-filter="${key}">${label}</button>`).join('')}</div><span class="pill">${state.tasks.filter(t => !t.completed).length} little steps left</span></div>
        ${filtered.length ? `<div class="task-list">${filtered.map(task => `<div class="task-row ${task.completed ? 'done' : ''}"><button class="check-box ${task.completed ? 'checked' : ''}" data-action="toggle-task" data-id="${task.id}" aria-label="Mark ${escapeHtml(task.title)} ${task.completed ? 'not done' : 'done'}">✓</button><div class="row-main"><b>${escapeHtml(task.title)}</b><small>${escapeHtml(task.kind)} · ${escapeHtml(task.project || 'No project')} · ${dateLabel(task.date, { month: 'short', day: 'numeric' })}</small></div><span class="task-priority ${task.priority === 'High' ? 'high' : ''}">${escapeHtml(task.priority)}</span><button class="mini-action" data-action="edit-task" data-id="${task.id}">Edit</button><button class="mini-action" data-action="delete-task" data-id="${task.id}">×</button></div>`).join('')}</div>` : empty('☼', 'Nothing in this view', 'You can rest here, or add one small step.', 'add-task', 'Add a task')}</article>
      <div class="section-row"><div><h2>Events & plans</h2><p>Little anchors for your days.</p></div>${button('Add event', 'add-event', 'button button-soft button-small', '＋')}</div>
      <article class="card">${state.events.slice().sort((a, b) => a.date.localeCompare(b.date)).map(e => `<div class="list-row"><span class="goal-icon">◷</span><div class="row-main"><b>${escapeHtml(e.title)}</b><small>${dateLabel(e.date, { weekday: 'short', month: 'short', day: 'numeric' })} · ${e.time ? escapeHtml(e.time) : 'Anytime'}</small></div><button class="mini-action" data-action="edit-event" data-id="${e.id}">Edit</button><button class="mini-action" data-action="delete-event" data-id="${e.id}">×</button></div>`).join('') || empty('◷', 'No plans added yet', 'Put something on the calendar that matters to you.', 'add-event', 'Add a plan')}</article>`;
  }
  function renderHabits() {
    const start = weekStartDate(today); const days = Array.from({ length: 7 }, (_, i) => shiftDate(start, i)); const labels = days.map(date => new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(new Date(`${date}T12:00:00`)));
    return `${pageTitle('HABITS, GENTLY', 'Little things add <em>up.</em>', 'No streaks to break. Just a soft place to notice what you did.', button('Add a habit', 'add-habit', 'button button-primary', '＋'))}
      <article class="card"><div class="card-heading"><div><h2>This week, in your own time</h2><p>Tap a circle to mark a habit done. You can change it later.</p></div><span class="pill">${dateLabel(days[0])} – ${dateLabel(days[6])}</span></div>
      ${state.habits.length ? `<div class="habit-week" style="grid-template-columns:minmax(150px,1.5fr) repeat(7,minmax(33px,1fr))"><div></div>${labels.map((label, i) => `<div class="day-head">${label}<br><small>${new Date(`${days[i]}T12:00:00`).getDate()}</small></div>`).join('')}${state.habits.map(habit => `<div class="habit-name">${escapeHtml(habit.name)}<br><span class="habit-streak">${Object.values(habit.log).filter(Boolean).length} kind moments</span></div>${days.map(date => `<div class="habit-cell"><button class="habit-dot ${habit.log[date] ? 'done' : ''} ${date === today ? 'today' : ''}" data-action="toggle-habit" data-habit="${habit.id}" data-date="${date}" aria-label="${escapeHtml(habit.name)} ${date}, ${habit.log[date] ? 'done' : 'not done'}">${habit.log[date] ? '✓' : ''}</button></div>`).join('')}<div class="habit-cell" style="grid-column:span 8;text-align:right"><button class="mini-action" data-action="edit-habit" data-id="${habit.id}">Rename</button><button class="mini-action" data-action="delete-habit" data-id="${habit.id}">Remove</button></div>`).join('')}</div>` : empty('◌', 'Start with one small thing', 'Pick a habit that feels doable on an ordinary day.', 'add-habit', 'Add a habit')}</article>
      <div class="banner"><div class="banner-icon">♡</div><div class="banner-copy"><b>Missed a day? You still belong here.</b>Habits are little invitations, not rules. Tap any day to update it, including days in the past.</div></div>`;
  }
  function renderGoals() {
    return `${pageTitle('GOALS & DREAMS', 'A life that feels like <em>yours.</em>', 'Choose a direction. You do not need the whole map yet.', button('Add a goal', 'add-life-goal', 'button button-primary', '＋'))}
      <div class="banner"><div class="banner-icon">✧</div><div class="banner-copy"><b>${escapeHtml(state.focus)}</b>Your focus can be edited any time.</div><button class="button button-soft button-small" data-action="edit-focus">Edit focus</button></div>
      <div class="grid grid-3">${state.lifeGoals.map(goal => `<article class="card goal-card"><div class="goal-icon">◎</div><span class="pill">${escapeHtml(goal.area || 'A little dream')}</span><h3 style="margin-top:10px">${escapeHtml(goal.title)}</h3>${goal.dueDate ? `<p>Aim for ${dateLabel(goal.dueDate, { month: 'long', day: 'numeric', year: 'numeric' })}</p>` : '<p>At your own pace</p>'}<div class="progress-track"><span style="width:${Math.min(100, Number(goal.progress))}%"></span></div><div class="goal-metric"><span>${Number(goal.progress)}% along</span><b>${escapeHtml(goal.next || 'Choose one small next step')}</b></div><div class="goal-actions"><button class="button button-soft button-small" data-action="progress-goal" data-id="${goal.id}">Update progress</button><button class="mini-action" data-action="edit-life-goal" data-id="${goal.id}">Edit</button><button class="mini-action" data-action="delete-life-goal" data-id="${goal.id}">×</button></div></article>`).join('') || empty('◎', 'A blank page, full of possibility', 'Write down something you would love to make room for.', 'add-life-goal', 'Add a goal')}</div>`;
  }
  function renderHome() {
    const chores = state.tasks.filter(t => t.kind === 'Chore' && !t.completed);
    return `${pageTitle('HOME & EVERYDAY', 'Make home feel like <em>home.</em>', 'Little rhythms for the space you live in.', button('Add a home task', 'add-chore', 'button button-primary', '＋'))}
      <section class="home-room"><article class="card home-card"><span class="home-icon">⌂</span><h3>Little home list</h3><p>${chores.length ? `${chores.length} small ${chores.length === 1 ? 'thing' : 'things'} waiting, whenever you have the energy.` : 'Your list is clear. That counts as progress.'}</p><button class="text-link" data-page="tasks">Open chores →</button></article><article class="card home-card"><span class="home-icon">♧</span><h3>A calmer space</h3><p>Pick one corner, set a five-minute timer, and call it enough.</p><button class="text-link" data-action="add-chore">Add a tiny reset →</button></article><article class="card home-card"><span class="home-icon">☼</span><h3>Care, not perfection</h3><p>Your home is allowed to look lived in. Choose the next kind thing.</p><button class="text-link" data-action="add-note">Write a reminder →</button></article></section>
      <div class="section-row"><div><h2>Home tasks</h2><p>One room, one small step.</p></div></div><article class="card">${chores.length ? `<div class="task-list">${chores.map(smallTask).join('')}</div>` : empty('⌂', 'Nothing urgent at home', 'Add a chore only if it would help your week feel lighter.', 'add-chore', 'Add a home task')}</article>`;
  }
  function renderNotes() {
    return `${pageTitle('NOTES & JOURNAL', 'A page for your <em>thoughts.</em>', 'Jot it down. You can come back whenever you want.', button('New note', 'add-note', 'button button-primary', '＋'))}
      <div class="grid grid-3">${state.notes.map(note => `<article class="card note-card"><button class="mini-action note-remove" data-action="delete-note" data-id="${note.id}" aria-label="Delete note">×</button><h3>${escapeHtml(note.title)}</h3><small>${dateLabel(note.date || today, { month: 'long', day: 'numeric', year: 'numeric' })}</small><p>${escapeHtml(note.text)}</p><button class="text-link" data-action="edit-note" data-id="${note.id}">Edit note →</button></article>`).join('') || empty('▤', 'A fresh notebook', 'Save a thought, a brain-dump or a little gratitude note.', 'add-note', 'Write a note')}</div>`;
  }
  function renderSettings() {
    return `${pageTitle('YOUR SPACE', 'Make it feel like <em>yours.</em>', 'A few small preferences for your little corner.')}
      <div class="settings-layout"><nav class="settings-nav"><button class="active">My preferences</button><button data-action="export-data">Backup & restore</button><button data-action="clear-demo">Start with a blank planner</button></nav><div class="settings-content">
        <article class="card settings-section"><h3>Your planner</h3><p>Give this little space a name that feels like yours.</p><div class="setting-row"><span><b>Planner title</b><small>Shown on this device</small></span><input id="plannerTitleSetting" type="text" value="${escapeHtml(state.plannerTitle)}" maxlength="40"></div><div class="setting-row"><span><b>Your name</b><small>Used for your welcome greeting</small></span><input id="nameSetting" type="text" value="${escapeHtml(state.settings.name || '')}" maxlength="30" placeholder="Add your name"></div></article>
        <article class="card settings-section"><h3>How it looks & feels</h3><p>Keep the planner comfortable to read.</p><div class="setting-row"><span><b>Currency</b><small>Used for your budget and savings</small></span><select id="currencySetting">${[['USD', 'US Dollar ($)'], ['GBP', 'British Pound (£)'], ['EUR', 'Euro (€)'], ['CAD', 'Canadian Dollar (CA$)'], ['AUD', 'Australian Dollar (A$)'], ['PKR', 'Pakistani Rupee (₨)']].map(([key, label]) => `<option value="${key}" ${state.settings.currency === key ? 'selected' : ''}>${label}</option>`).join('')}</select></div><div class="setting-row"><span><b>Week starts on</b><small>Choose how your calendar reads</small></span><select id="weekStartSetting"><option ${state.settings.weekStart === 'Monday' ? 'selected' : ''}>Monday</option><option ${state.settings.weekStart === 'Sunday' ? 'selected' : ''}>Sunday</option></select></div><div class="setting-row"><span><b>Dark mode</b><small>A softer view for later hours</small></span><button class="toggle ${state.settings.theme === 'dark' ? 'on' : ''}" id="darkSetting" role="switch" aria-checked="${state.settings.theme === 'dark'}" aria-label="Toggle dark mode"></button></div></article>
        <article class="card settings-section"><h3>Your data & privacy</h3><p>Your planner entries stay in this browser on this device. There is no account, cloud sync, or remote data service.</p><div class="setting-row"><span><b>Saved on this device</b><small>${state.showDemo ? 'Preview entries are loaded' : 'An offline copy is stored locally'}</small></span><span class="pill">LOCAL COPY</span></div><div class="setting-row"><span><b>Install the planner</b><small>Add it to your home screen or desktop</small></span><button class="button button-soft button-small" id="installSettings" data-action="install-app">Install</button></div><div class="setting-row"><span><b>Make a backup</b><small>Download your planner as a JSON file</small></span><button class="button button-soft button-small" data-action="export-data">Export backup</button></div><div class="setting-row"><span><b>Restore a backup</b><small>Load a planner file on this device</small></span><button class="button button-soft button-small" data-action="import-data">Import backup</button></div><div class="setting-row"><span><b>Start with a blank planner</b><small>Clear the preview or all entries from this device</small></span><button class="button button-danger button-small" data-action="clear-demo">Start fresh</button></div></article>
        ${renderEditionSettings()}
      </div></div>`;
  }
  function renderEditionSettings() {
    if (IS_DEMO) return `<article class="card settings-section edition-card"><span class="pill">FREE DEMO</span><h3>Try the full planner</h3><p>The demo includes sample data, core daily planning and limited additions. Budget setup, savings & debt tracking, and several planner spaces are reserved for the Buyer Version.</p>${BUILD.buyerUrl ? `<a class="button button-primary button-small" href="${escapeHtml(BUILD.buyerUrl)}" target="_blank" rel="noopener noreferrer">Explore the Buyer Version</a>` : ''}</article>`;
    if (BUILD.edition === 'online') return `<article class="card settings-section edition-card"><span class="pill">MOBILE WEB VERSION</span><h3>Install it on your phone</h3><p>This is the same private planner, ready to install from your mobile browser. Your entries stay in that browser on this device.</p><button class="button button-primary button-small" data-action="install-app">Install the planner</button></article>`;
    return `<article class="card settings-section edition-card"><span class="pill">BUYER VERSION</span><h3>Everything, at your pace</h3><p>All planner sections are unlocked. Your entries stay in this browser; no account or subscription is needed.</p></article>`;
  }
  function renderHelp() {
    return `${pageTitle('QUICK GUIDE', 'You can start <em>anywhere.</em>', 'This planner is here to help, not give you another thing to keep up with.')}
      <div class="grid grid-2"><article class="card"><div class="guide-steps"><div class="guide-step"><div><b>Begin with today</b><p>Pick one task, add an event or mark a habit. A tiny start counts.</p></div></div><div class="guide-step"><div><b>Make money feel clearer</b><p>Add income and spending in Money. A bill marked paid is recorded as spending, so your dashboard updates with you.</p></div></div><div class="guide-step"><div><b>Shape the plan around you</b><p>Set category budgets and savings goals that fit your real life. Change them anytime.</p></div></div><div class="guide-step"><div><b>Keep a copy somewhere safe</b><p>Use Settings → Export backup to download your planner. Import it on this device to restore.</p></div></div></div></article><article class="card"><div class="card-heading"><div><h2>A few kind reminders</h2><p>For the days when planning feels like a lot.</p></div><span class="goal-icon">♡</span></div><div class="simple-list"><div class="list-row"><div class="row-main"><b>You do not need to fill every section.</b><small>Use only the parts that make your day easier.</small></div></div><div class="list-row"><div class="row-main"><b>Your entries stay on this device.</b><small>Export a backup before clearing browser data or switching devices.</small></div></div><div class="list-row"><div class="row-main"><b>Your safe-to-spend is an estimate.</b><small>It subtracts this month’s recorded spending and unpaid bills from recorded income.</small></div></div><div class="list-row"><div class="row-main"><b>Take a breath.</b><small>A planner should serve you. It is always okay to come back later.</small></div></div></div></article></div>`;
  }
  function render() {
    const page = state.page || 'today'; const names = { today: 'DASHBOARD', calendar: 'CALENDAR', tasks: 'TASKS & PROJECTS', habits: 'HABITS', money: 'MONEY', goals: 'GOALS', home: 'HOME', notes: 'NOTES & JOURNAL', settings: 'SETTINGS', help: 'QUICK GUIDE' };
    $('#crumbText').textContent = names[page] || 'TODAY';
    $('#sampleBadge').hidden = !state.showDemo;
    $$('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === page));
    $$('.mobile-nav button').forEach(link => link.classList.toggle('active', link.dataset.page === page || (link.dataset.page === 'more' && ['habits', 'goals', 'home', 'notes', 'settings', 'help'].includes(page))));
    $('#todayCount').textContent = state.tasks.filter(t => t.date === today && !t.completed).length || '';
    $('#taskCount').textContent = state.tasks.filter(t => !t.completed).length || '';
    $('#billCount').textContent = state.bills.filter(b => !b.paid).length || '';
    $('#themeToggle').textContent = state.settings.theme === 'dark' ? '☼' : '☾';
    document.body.classList.toggle('dark', state.settings.theme === 'dark');
    updateInstallButtons();
    const pages = { today: renderToday, money: renderMoney, calendar: renderCalendar, tasks: renderTasks, habits: renderHabits, goals: renderGoals, home: renderHome, notes: renderNotes, settings: renderSettings, help: renderHelp };
    $('#appContent').innerHTML = (pages[page] || renderToday)();
    if (state.plannerTitle) document.title = `This Digital Planner Life — ${state.plannerTitle}`;
  }

  function field(name, label, type = 'text', value = '', options = {}) {
    const id = `field-${name}`; const full = options.full ? ' full' : ''; const required = options.required ? 'required' : '';
    let control;
    if (type === 'select') control = `<select id="${id}" name="${name}" ${required}>${options.choices.map(item => `<option value="${escapeHtml(item.value)}" ${String(item.value) === String(value) ? 'selected' : ''}>${escapeHtml(item.label)}</option>`).join('')}</select>`;
    else if (type === 'textarea') control = `<textarea id="${id}" name="${name}" placeholder="${escapeHtml(options.placeholder || '')}" ${required}>${escapeHtml(value)}</textarea>`;
    else control = `<input id="${id}" name="${name}" type="${type}" value="${escapeHtml(value)}" placeholder="${escapeHtml(options.placeholder || '')}" ${options.min != null ? `min="${options.min}"` : ''} ${options.max != null ? `max="${options.max}"` : ''} ${options.step != null ? `step="${options.step}"` : ''} ${required}>`;
    return `<div class="field${full}"><label for="${id}">${escapeHtml(label)}</label>${control}${options.help ? `<small class="field-help">${escapeHtml(options.help)}</small>` : ''}</div>`;
  }
  function showModal(title, description, fields, onSave, submitLabel = 'Save') {
    $('#modalRoot').innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-header"><div><h2 id="modalTitle">${escapeHtml(title)}</h2><p>${escapeHtml(description || '')}</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="Close dialog">×</button></div><form id="plannerForm"><div class="form-grid">${fields.join('')}</div><div class="modal-actions"><button type="button" class="button button-quiet" data-action="close-modal">Cancel</button><button type="submit" class="button button-primary">${escapeHtml(submitLabel)}</button></div></form></section></div>`;
    $('#plannerForm').addEventListener('submit', event => {
      event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      if (onSave(values) !== false) { closeModal(); save(); }
    });
    $('#modalRoot input, #modalRoot textarea, #modalRoot select')?.focus();
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; }
  function txModal(type, existing = null) {
    if (!existing && demoLimitReached('transactions', 28, state.transactions.length)) return;
    const displayMonthDate = new Date(`${currentMonth}-01T12:00:00`); displayMonthDate.setMonth(displayMonthDate.getMonth() + (state.page === 'money' ? state.monthOffset || 0 : 0));
    const selectedMonth = localISO(displayMonthDate).slice(0, 7); const currentDay = new Date(`${today}T12:00:00`).getDate();
    const lastDay = new Date(displayMonthDate.getFullYear(), displayMonthDate.getMonth() + 1, 0).getDate();
    const defaultDate = selectedMonth === currentMonth ? today : `${selectedMonth}-${String(Math.min(currentDay, lastDay)).padStart(2, '0')}`;
    const item = existing || { type, date: defaultDate, category: type === 'income' ? 'Income' : 'Groceries', description: '', amount: '', note: '' };
    const categoryChoices = type === 'income' ? [{ value: 'Income', label: 'Income' }, { value: 'Freelance', label: 'Freelance' }, { value: 'Other income', label: 'Other income' }] : categories.filter(c => c !== 'Savings').map(c => ({ value: c, label: c }));
    showModal(existing ? 'Edit this entry' : type === 'income' ? 'Add income' : 'Add an expense', 'Your money stays right here on this device.', [
      field('description', 'What was it?', 'text', item.description, { required: true, full: true, placeholder: type === 'income' ? 'Pay, side project…' : 'Groceries, coffee…' }),
      field('amount', 'Amount', 'number', item.amount, { required: true, min: '0.01', step: '0.01' }),
      field('date', 'Date', 'date', item.date || today, { required: true }),
      field('category', 'Category', 'select', item.category, { choices: categoryChoices }),
      field('note', 'A little note (optional)', 'text', item.note || '', { full: true, placeholder: 'Anything you would like to remember?' })
    ], values => {
      const amount = Number(values.amount); if (!amount || amount <= 0) { toast('Enter an amount greater than zero.'); return false; }
      if (existing) {
        const oldAmount = Number(existing.amount); const oldGoal = existing.savingsGoalId && state.moneyGoals.find(goal => goal.id === existing.savingsGoalId);
        if (oldGoal) oldGoal.saved = Math.max(0, Number(oldGoal.saved) + (values.category === 'Savings' ? amount - oldAmount : -oldAmount));
        if (values.category !== 'Savings') delete existing.savingsGoalId;
        Object.assign(existing, { ...values, amount, type: existing.type });
        const linkedBill = existing.billId && state.bills.find(bill => bill.id === existing.billId);
        if (linkedBill) Object.assign(linkedBill, { name: values.description, amount, category: values.category, paidDate: values.date });
      } else state.transactions.push({ id: uid(), ...values, amount, type });
      state.demo = false; toast(existing ? 'Entry updated.' : `${type === 'income' ? 'Income' : 'Expense'} added.`); return true;
    });
  }
  function taskModal(existing = null, kind = 'Task') {
    if (!existing && demoLimitReached('tasks', 5, state.tasks.length)) return;
    const task = existing || { title: '', date: today, kind, priority: 'Medium', project: kind === 'Chore' ? 'Home' : '' };
    showModal(existing ? 'Edit your task' : kind === 'Chore' ? 'Add a home task' : 'Add a task', 'Keep the next step small and doable.', [
      field('title', 'What is the next little step?', 'text', task.title, { required: true, full: true, placeholder: 'Something you can start in a few minutes' }),
      field('date', 'When?', 'date', task.date || today, { required: true }),
      field('kind', 'Kind', 'select', task.kind, { choices: ['Task', 'Chore'].map(x => ({ value: x, label: x })) }),
      field('priority', 'How does it feel?', 'select', task.priority || 'Medium', { choices: ['Low', 'Medium', 'High'].map(x => ({ value: x, label: x })) }),
      field('project', 'Area or project', 'text', task.project || '', { placeholder: 'Home, errands…' })
    ], values => {
      if (existing) Object.assign(existing, values); else state.tasks.push({ id: uid(), ...values, completed: false });
      state.demo = false; toast(existing ? 'Task updated.' : 'One small step added.'); return true;
    });
  }
  function eventModal(existing = null, date = today) {
    if (!existing && demoLimitReached('calendar plans', 5, state.events.length)) return;
    const item = existing || { title: '', date, time: '', note: '' };
    showModal(existing ? 'Edit your plan' : 'Add a plan', 'A plan can be as small or as roomy as you like.', [
      field('title', 'What is happening?', 'text', item.title, { required: true, full: true, placeholder: 'Appointment, time to rest…' }),
      field('date', 'Date', 'date', item.date || today, { required: true }), field('time', 'Time (optional)', 'time', item.time || ''),
      field('note', 'A little detail', 'text', item.note || '', { full: true, placeholder: 'Place, people, or a gentle reminder' })
    ], values => { if (existing) Object.assign(existing, values); else state.events.push({ id: uid(), ...values }); state.demo = false; toast(existing ? 'Plan updated.' : 'Plan added to your calendar.'); return true; });
  }
  function billModal(existing = null) {
    const item = existing || { name: '', amount: '', dueDate: today, category: 'Utilities', recurring: false, paid: false };
    showModal(existing ? 'Edit bill' : 'Add a bill', 'We’ll keep the date and amount easy to find.', [
      field('name', 'Bill name', 'text', item.name, { required: true, full: true, placeholder: 'Internet, rent…' }),
      field('amount', 'Amount', 'number', item.amount, { required: true, min: '0.01', step: '0.01' }),
      field('dueDate', 'Due date', 'date', item.dueDate || today, { required: true }),
      field('category', 'Category', 'select', item.category || 'Utilities', { choices: categories.filter(c => c !== 'Savings').map(c => ({ value: c, label: c })) }),
      field('recurring', 'Repeats every month', 'select', String(Boolean(item.recurring)), { choices: [{ value: 'false', label: 'No, one time' }, { value: 'true', label: 'Yes, recurring' }], full: true })
    ], values => { const amount = Number(values.amount); if (!amount || amount <= 0) { toast('Enter an amount greater than zero.'); return false; } if (existing) Object.assign(existing, { ...values, amount, recurring: values.recurring === 'true' }); else state.bills.push({ id: uid(), ...values, amount, recurring: values.recurring === 'true', paid: false }); state.demo = false; toast(existing ? 'Bill updated.' : 'Bill reminder added.'); return true; });
  }
  function budgetModal(category = '') {
    const isEdit = Boolean(category); const amount = state.budgets[category] || '';
    showModal(isEdit ? `Plan ${category}` : 'Add a budget category', 'A plan is a guide, not a rule.', [
      field('category', 'Category name', 'text', category, { required: true, placeholder: 'Pets, gifts…', full: true }),
      field('amount', 'Monthly plan', 'number', amount, { required: true, min: '0', step: '0.01', help: 'Use 0 if you want to keep the category without a limit.' })
    ], values => { if (!values.category.trim() || Number(values.amount) < 0) return false; const old = category; if (old && old !== values.category) delete state.budgets[old]; state.budgets[values.category.trim()] = Number(values.amount); state.demo = false; toast('Budget plan updated.'); return true; });
  }
  function moneyGoalModal(existing = null) {
    const goal = existing || { name: '', target: '', saved: 0, icon: '♧' };
    showModal(existing ? 'Edit savings goal' : 'Give a dream a name', 'Start where you are. Your target can change later.', [
      field('name', 'What are you saving for?', 'text', goal.name, { required: true, full: true, placeholder: 'A safety net, a trip…' }),
      field('target', 'A gentle target', 'number', goal.target, { required: true, min: '0.01', step: '0.01' }),
      field('saved', 'Already tucked away', 'number', goal.saved, { min: '0', step: '0.01' }),
      field('icon', 'Little symbol', 'select', goal.icon || '♧', { choices: ['♧', '☼', '✧', '♡', '⌂', '✿'].map(x => ({ value: x, label: x })) })
    ], values => { const target = Number(values.target); if (target <= 0) { toast('Add a target greater than zero.'); return false; } if (existing) Object.assign(existing, { ...values, target, saved: Number(values.saved || 0) }); else state.moneyGoals.push({ id: uid(), ...values, target, saved: Number(values.saved || 0) }); state.demo = false; toast(existing ? 'Savings goal updated.' : 'Your new goal is here.'); return true; });
  }
  function contributionModal(goal) {
    showModal('Add to your savings', `A little for “${goal.name}”.`, [field('amount', 'How much are you setting aside?', 'number', '', { required: true, min: '0.01', step: '0.01', full: true })], values => {
      const amount = Number(values.amount); if (amount <= 0) return false; goal.saved = Number(goal.saved) + amount; state.transactions.push({ id: uid(), date: today, type: 'expense', description: `Saved for ${goal.name}`, category: 'Savings', amount, note: 'Savings contribution', savingsGoalId: goal.id }); state.demo = false; toast('Your savings goal moved forward.'); return true;
    });
  }
  function debtModal(existing = null) {
    const item = existing || { name: '', balance: '', original: '', minPayment: '', rate: '' };
    showModal(existing ? 'Edit debt balance' : 'Add a balance to track', 'Just a place to notice your progress.', [
      field('name', 'What is it?', 'text', item.name, { required: true, full: true, placeholder: 'Student loan, credit card…' }),
      field('balance', 'Balance left', 'number', item.balance, { required: true, min: '0', step: '0.01' }),
      field('original', 'Starting balance (optional)', 'number', item.original || item.balance, { min: '0', step: '0.01' }),
      field('minPayment', 'Minimum payment', 'number', item.minPayment, { min: '0', step: '0.01' }),
      field('rate', 'Interest rate % (optional)', 'number', item.rate, { min: '0', max: '100', step: '0.01' })
    ], values => { if (existing) Object.assign(existing, { ...values, balance: Number(values.balance), original: Number(values.original || values.balance), minPayment: Number(values.minPayment || 0), rate: Number(values.rate || 0) }); else state.debts.push({ id: uid(), ...values, balance: Number(values.balance), original: Number(values.original || values.balance), minPayment: Number(values.minPayment || 0), rate: Number(values.rate || 0) }); state.demo = false; toast(existing ? 'Balance updated.' : 'Balance added.'); return true; });
  }
  function payDebt(debt) {
    showModal('Log a payment', `A payment toward “${debt.name}”.`, [field('amount', 'Payment amount', 'number', debt.minPayment || '', { required: true, min: '0.01', max: debt.balance, step: '0.01', full: true })], values => {
      const amount = Number(values.amount); if (amount <= 0 || amount > debt.balance) { toast('Enter a payment up to the remaining balance.'); return false; }
      debt.balance = Math.max(0, Number(debt.balance) - amount); state.transactions.push({ id: uid(), date: today, type: 'expense', description: `Payment · ${debt.name}`, category: 'Other', amount, note: 'Debt payment' }); state.demo = false; toast('Payment logged. You are moving forward.'); return true;
    });
  }
  function lifeGoalModal(existing = null) {
    const goal = existing || { title: '', area: 'Personal', progress: 0, next: '', dueDate: '' };
    showModal(existing ? 'Edit your goal' : 'Name a little dream', 'A clear next step makes a big goal feel lighter.', [
      field('title', 'What would you love to do?', 'text', goal.title, { required: true, full: true, placeholder: 'Learn to cook three new meals…' }),
      field('area', 'Area of life', 'select', goal.area || 'Personal', { choices: ['Personal', 'Wellbeing', 'Work', 'Home', 'Learning', 'Relationships', 'Money'].map(x => ({ value: x, label: x })) }),
      field('progress', 'How far along? %', 'number', goal.progress || 0, { min: '0', max: '100', step: '1' }),
      field('next', 'Your next small step', 'text', goal.next || '', { full: true, placeholder: 'What is the very next action?' }),
      field('dueDate', 'A date to aim for (optional)', 'date', goal.dueDate || '')
    ], values => { if (existing) Object.assign(existing, { ...values, progress: Math.max(0, Math.min(100, Number(values.progress || 0))) }); else state.lifeGoals.push({ id: uid(), ...values, progress: Number(values.progress || 0) }); state.demo = false; toast(existing ? 'Goal updated.' : 'A little dream added.'); return true; });
  }
  function habitModal(existing = null) {
    if (!existing && demoLimitReached('habits', 5, state.habits.length)) return;
    const name = existing?.name || '';
    showModal(existing ? 'Rename this habit' : 'Choose a gentle habit', 'Make it easy enough to do on a regular day.', [field('name', 'What would you like to notice?', 'text', name, { required: true, full: true, placeholder: 'Drink a glass of water…' })], values => { if (existing) existing.name = values.name; else state.habits.push({ id: uid(), name: values.name, log: {} }); state.demo = false; toast(existing ? 'Habit renamed.' : 'Habit added.'); return true; });
  }
  function noteModal(existing = null) {
    const note = existing || { title: '', text: '', date: today };
    showModal(existing ? 'Edit this note' : 'A little brain-dump', 'This is just for you.', [
      field('title', 'Give it a name', 'text', note.title, { required: true, full: true, placeholder: 'Things on my mind…' }),
      field('text', 'Write whatever comes to mind', 'textarea', note.text, { full: true, placeholder: 'It does not need to make sense yet.' })
    ], values => { if (existing) Object.assign(existing, values); else state.notes.unshift({ id: uid(), ...values, date: today }); state.demo = false; toast('Note saved on this device.'); return true; });
  }
  function focusModal() {
    showModal('Choose a focus', 'A gentle reminder for the season you are in.', [field('focus', 'What matters to you right now?', 'textarea', state.focus, { required: true, full: true })], values => { state.focus = values.focus; state.demo = false; return true; });
  }

  function downloadBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = `this-digital-planner-life-${today}.json`; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url); toast('Your backup is ready.');
  }
  function importBackup() {
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'application/json,.json';
    input.addEventListener('change', () => {
      const file = input.files?.[0]; if (!file) return;
      const reader = new FileReader(); reader.onload = () => { try {
        const imported = JSON.parse(reader.result); if (!imported || imported.version !== 1 || !Array.isArray(imported.transactions)) throw new Error('This does not look like a This Digital Planner Life backup.');
        if (!confirm('Replace the planner saved on this device with this backup?')) return;
        state = { ...makeDemoData(), ...imported, demo: false, showDemo: imported.showDemo ?? imported.demo ?? false }; save(); toast('Backup restored on this device.');
      } catch (error) { alert(error.message || 'That backup could not be opened.'); } }; reader.readAsText(file);
    }); input.click();
  }
  function clearPlanner() {
    const message = state.demo ? 'Start with a blank planner? This clears the preview entries from this browser.' : 'Start fresh? This permanently clears the planner saved in this browser. Export a backup first if you want to keep a copy.';
    if (!confirm(message)) return;
    const settings = { ...state.settings }; const plannerTitle = state.plannerTitle; state = makeDemoData();
    state.demo = false; state.showDemo = false; state.transactions = []; state.bills = []; state.moneyGoals = []; state.debts = []; state.tasks = []; state.events = []; state.habits = []; state.lifeGoals = []; state.notes = []; state.budgets = {}; state.settings = settings; state.plannerTitle = plannerTitle; state.focus = 'Begin with one small thing that matters to you.'; state.page = 'today'; save(); toast('A fresh planner is ready for you.');
  }
  function globalSearch(query) {
    const results = [];
    state.tasks.forEach(item => { if (`${item.title} ${item.project}`.toLowerCase().includes(query)) results.push({ title: item.title, type: 'Task', page: 'tasks' }); });
    state.transactions.forEach(item => { if (`${item.description} ${item.category}`.toLowerCase().includes(query)) results.push({ title: item.description, type: `${item.category} · ${formatMoney(item.amount)}`, page: 'money', tab: 'transactions' }); });
    state.bills.forEach(item => { if (item.name.toLowerCase().includes(query)) results.push({ title: item.name, type: `Bill · ${formatMoney(item.amount)}`, page: 'money', tab: 'bills' }); });
    state.events.forEach(item => { if (item.title.toLowerCase().includes(query)) results.push({ title: item.title, type: 'Plan', page: 'calendar' }); });
    state.lifeGoals.forEach(item => { if (item.title.toLowerCase().includes(query)) results.push({ title: item.title, type: 'Goal', page: 'goals' }); });
    state.notes.forEach(item => { if (`${item.title} ${item.text}`.toLowerCase().includes(query)) results.push({ title: item.title, type: 'Note', page: 'notes' }); });
    const root = $('#searchResults'); root.innerHTML = results.length ? results.slice(0, 8).map((item, i) => `<button class="search-result" data-action="search-go" data-index="${i}"><span>⌕</span><span>${escapeHtml(item.title)}<small>${escapeHtml(item.type)}</small></span></button>`).join('') : `<div class="search-result">Nothing found just yet.</div>`;
    root._results = results; root.classList.add('show');
  }
  function setMonth(offset) { state.monthOffset = offset; render(); }
  function addBillPayment(bill) {
    bill.paid = true; bill.paidDate = today; bill.paymentTransactionId = uid();
    state.transactions.push({ id: bill.paymentTransactionId, date: today, type: 'expense', description: bill.name, category: bill.category || 'Other', amount: Number(bill.amount), note: 'Bill marked paid', billId: bill.id });
    if (bill.recurring) { let nextDate = addMonthDate(bill.dueDate); while (nextDate <= today) nextDate = addMonthDate(nextDate); const next = { id: uid(), name: bill.name, amount: Number(bill.amount), dueDate: nextDate, category: bill.category, paid: false, recurring: true }; bill.nextBillId = next.id; state.bills.push(next); }
    state.demo = false; save(); toast(`${bill.name} marked paid and added to spending.`);
  }
  function action(actionName, element, domEvent) {
    const id = element.dataset.id; const find = (array, key = 'id') => array.find(item => item[key] === id);
    const premiumActions = new Set(['add-budget', 'edit-budget', 'add-bill', 'edit-bill', 'delete-bill', 'pay-bill', 'undo-bill-payment', 'add-money-goal', 'edit-money-goal', 'delete-money-goal', 'contribute-goal', 'add-debt', 'edit-debt', 'pay-debt', 'add-life-goal', 'edit-life-goal', 'delete-life-goal', 'progress-goal', 'add-chore', 'add-note', 'edit-note', 'delete-note', 'edit-focus', 'export-data', 'import-data']);
    if (IS_DEMO && premiumActions.has(actionName)) { showPremiumGate(); return; }
    if (actionName === 'install-app') { installPlanner(); return; }
    switch (actionName) {
      case 'add-task': taskModal(); break; case 'add-chore': taskModal(null, 'Chore'); break;
      case 'add-event': eventModal(); break; case 'add-bill': billModal(); break;
      case 'add-expense': txModal('expense'); break; case 'add-income': txModal('income'); break;
      case 'add-transaction': txModal('expense'); break; case 'add-budget': budgetModal(); break;
      case 'add-money-goal': moneyGoalModal(); break; case 'add-debt': debtModal(); break;
      case 'add-life-goal': lifeGoalModal(); break; case 'add-habit': habitModal(); break; case 'add-note': noteModal(); break;
      case 'quick-add': showModal('What would help right now?', 'Pick one small thing to make this a little easier.', [field('kind', 'Choose one', 'select', 'task', { choices: [{ value: 'task', label: 'Add a task' }, { value: 'event', label: 'Add a plan' }, { value: 'expense', label: 'Log spending' }, { value: 'income', label: 'Add income' }, { value: 'habit', label: 'Start a habit' }] })], values => { closeModal(); if (values.kind === 'task') taskModal(); else if (values.kind === 'event') eventModal(); else if (values.kind === 'habit') habitModal(); else txModal(values.kind); return false; }); break;
      case 'edit-transaction': { const item = find(state.transactions); if (item) txModal(item.type, item); break; }
      case 'delete-transaction': if (confirm('Remove this entry from your planner?')) { const item = find(state.transactions); if (item?.savingsGoalId) { const goal = state.moneyGoals.find(g => g.id === item.savingsGoalId); if (goal) goal.saved = Math.max(0, Number(goal.saved) - Number(item.amount)); } if (item?.billId) { const bill = state.bills.find(b => b.id === item.billId); if (bill) { bill.paid = false; delete bill.paymentTransactionId; if (bill.nextBillId) state.bills = state.bills.filter(b => b.id !== bill.nextBillId); delete bill.nextBillId; } } state.transactions = state.transactions.filter(item => item.id !== id); state.demo = false; save(); toast('Entry removed.'); } break;
      case 'toggle-task': { const item = find(state.tasks); if (item) { item.completed = !item.completed; state.demo = false; save(); toast(item.completed ? 'A little win. Nice work.' : 'Task moved back to your list.'); } break; }
      case 'edit-task': { const item = find(state.tasks); if (item) taskModal(item); break; }
      case 'delete-task': if (confirm('Remove this task?')) { state.tasks = state.tasks.filter(item => item.id !== id); save(); toast('Task removed.'); } break;
      case 'edit-event': { const item = find(state.events); if (item) eventModal(item); break; }
      case 'delete-event': if (confirm('Remove this plan from your calendar?')) { state.events = state.events.filter(item => item.id !== id); save(); toast('Plan removed.'); } break;
      case 'calendar-add-date': eventModal(null, element.dataset.date); break;
      case 'calendar-prev': state.calendarMonth = moveMonth(state.calendarMonth, -1); save(); break;
      case 'calendar-next': state.calendarMonth = moveMonth(state.calendarMonth, 1); save(); break;
      case 'calendar-today': state.calendarMonth = currentMonth; save(); break;
      case 'money-prev': setMonth((state.monthOffset || 0) - 1); break; case 'money-next': setMonth((state.monthOffset || 0) + 1); break;
      case 'pay-bill': { const bill = find(state.bills); if (bill && confirm(`Mark ${bill.name} paid and record ${formatMoney(bill.amount)} as spending?`)) addBillPayment(bill); break; }
      case 'undo-bill-payment': { const bill = find(state.bills); if (bill?.paid) { bill.paid = false; state.transactions = state.transactions.filter(tx => tx.id !== bill.paymentTransactionId); if (bill.nextBillId) state.bills = state.bills.filter(item => item.id !== bill.nextBillId || item.paid); delete bill.nextBillId; delete bill.paymentTransactionId; save(); toast('Bill payment undone.'); } break; }
      case 'edit-bill': { const bill = find(state.bills); if (bill) billModal(bill); break; }
      case 'delete-bill': if (confirm('Remove this bill reminder?')) { const bill = find(state.bills); if (bill?.paymentTransactionId) state.transactions = state.transactions.filter(tx => tx.id !== bill.paymentTransactionId); if (bill?.nextBillId) state.bills = state.bills.filter(item => item.id !== bill.nextBillId); state.bills = state.bills.filter(item => item.id !== id); save(); toast('Bill reminder removed.'); } break;
      case 'edit-budget': budgetModal(element.dataset.category); break;
      case 'edit-money-goal': { const goal = find(state.moneyGoals); if (goal) moneyGoalModal(goal); break; }
      case 'delete-money-goal': if (confirm('Remove this savings goal? Your transaction history will stay.')) { state.moneyGoals = state.moneyGoals.filter(item => item.id !== id); save(); } break;
      case 'contribute-goal': { const goal = find(state.moneyGoals); if (goal) contributionModal(goal); break; }
      case 'edit-debt': { const debt = find(state.debts); if (debt) debtModal(debt); break; }
      case 'pay-debt': { const debt = find(state.debts); if (debt) payDebt(debt); break; }
      case 'edit-life-goal': { const goal = find(state.lifeGoals); if (goal) lifeGoalModal(goal); break; }
      case 'progress-goal': { const goal = find(state.lifeGoals); if (goal) showModal('Notice your progress', goal.title, [field('progress', 'How far along are you? %', 'number', goal.progress, { min: '0', max: '100', step: '1' }), field('next', 'Next small step', 'text', goal.next || '', { full: true })], values => { goal.progress = Math.max(0, Math.min(100, Number(values.progress))); goal.next = values.next; state.demo = false; toast('Progress updated.'); return true; }); break; }
      case 'delete-life-goal': if (confirm('Remove this goal from your planner?')) { state.lifeGoals = state.lifeGoals.filter(item => item.id !== id); save(); } break;
      case 'toggle-habit': { const habit = state.habits.find(h => h.id === element.dataset.habit); if (habit) { const date = element.dataset.date; habit.log[date] = !habit.log[date]; if (!habit.log[date]) delete habit.log[date]; state.demo = false; save(); } break; }
      case 'edit-habit': { const habit = find(state.habits); if (habit) habitModal(habit); break; }
      case 'delete-habit': if (confirm('Remove this habit and its check-ins?')) { state.habits = state.habits.filter(item => item.id !== id); save(); } break;
      case 'edit-note': { const note = find(state.notes); if (note) noteModal(note); break; }
      case 'delete-note': if (confirm('Delete this note?')) { state.notes = state.notes.filter(item => item.id !== id); save(); toast('Note deleted.'); } break;
      case 'edit-focus': focusModal(); break;
      case 'export-data': downloadBackup(); break; case 'import-data': importBackup(); break;
      case 'clear-demo': clearPlanner(); break;
      case 'close-modal': closeModal(); break;
      case 'backdrop-close': if (element === domEvent.target) closeModal(); break;
      case 'search-go': { const item = $('#searchResults')._results?.[Number(element.dataset.index)]; if (item) { if (item.tab) state.moneyTab = item.tab; setPage(item.page); } break; }
    }
  }
  function moveMonth(month, delta) { const d = new Date(`${month || currentMonth}-01T12:00:00`); d.setMonth(d.getMonth() + delta); return localISO(d).slice(0, 7); }

  document.addEventListener('click', event => {
    const pageButton = event.target.closest('[data-page]');
    if (pageButton) {
      if (pageButton.dataset.tab && IS_DEMO && ['budget', 'bills'].includes(pageButton.dataset.tab)) { showPremiumGate('Budget planning, bills & savings'); return; }
      if (pageButton.dataset.tab) state.moneyTab = pageButton.dataset.tab; setPage(pageButton.dataset.page); return;
    }
    const tab = event.target.closest('[data-money-tab]'); if (tab) { if (IS_DEMO && ['budget', 'bills'].includes(tab.dataset.moneyTab)) { showPremiumGate('Budget planning, bills & savings'); return; } state.moneyTab = tab.dataset.moneyTab; render(); return; }
    const taskTab = event.target.closest('[data-task-filter]'); if (taskTab) { window.taskFilter = taskTab.dataset.taskFilter; render(); return; }
    const actionElement = event.target.closest('[data-action]'); if (actionElement) { action(actionElement.dataset.action, actionElement, event); return; }
    if (!event.target.closest('.search-wrap')) $('#searchResults').classList.remove('show');
  });
  $('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#themeToggle').addEventListener('click', () => { state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark'; save(); });
  $('#topAdd').addEventListener('click', () => {
    if (state.page === 'money' && state.moneyTab === 'bills') billModal();
    else if (state.page === 'money') txModal('expense'); else taskModal();
  });
  $('#globalSearch').addEventListener('input', event => { const query = event.target.value.trim().toLowerCase(); if (query.length < 1) { $('#searchResults').classList.remove('show'); return; } globalSearch(query); });
  $('#globalSearch').addEventListener('keydown', event => { if (event.key === 'Escape') { event.currentTarget.value = ''; $('#searchResults').classList.remove('show'); } if (event.key === 'Enter') $('.search-result', $('#searchResults'))?.click(); });
  document.addEventListener('keydown', event => { if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) { event.preventDefault(); $('#globalSearch').focus(); } if (event.key === 'Enter' && document.activeElement.matches('.calendar-day')) { const cell = document.activeElement; eventModal(null, cell.dataset.date); } if (event.key === 'Escape') closeModal(); });
  document.addEventListener('change', event => {
    if (event.target.id === 'transactionFilter' || event.target.id === 'categoryFilter') {
      const type = $('#transactionFilter')?.value || 'all'; const cat = $('#categoryFilter')?.value || 'all';
      $$('#transactionBody tr').forEach(row => row.hidden = (type !== 'all' && row.dataset.type !== type) || (cat !== 'all' && row.dataset.category !== cat));
    }
    if (event.target.id === 'currencySetting') { state.settings.currency = event.target.value; save(); }
    if (event.target.id === 'weekStartSetting') { state.settings.weekStart = event.target.value; save(); }
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'plannerTitleSetting') { state.plannerTitle = event.target.value || '2027 Life Planner'; document.title = `This Digital Planner Life — ${state.plannerTitle}`; localStorage.setItem(KEY, JSON.stringify(state)); }
    if (event.target.id === 'nameSetting') { state.settings.name = event.target.value; localStorage.setItem(KEY, JSON.stringify(state)); }
  });
  document.addEventListener('change', event => {
    if (event.target.id === 'plannerTitleSetting' || event.target.id === 'nameSetting') { save(); }
  });
  document.addEventListener('click', event => {
    if (event.target.id === 'darkSetting') { state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark'; save(); }
  });
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPromptEvent = event; updateInstallButtons(); });
  window.addEventListener('appinstalled', () => { installPromptEvent = null; installShown = true; updateInstallButtons(); toast('Planner installed on this device.'); });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
  render();
})();
