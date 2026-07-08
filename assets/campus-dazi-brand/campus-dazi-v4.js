(() => {
  const body = document.body;
  const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reducedMedia.matches || body.classList.contains('reduce-motion');

  /* Hero state demonstration */
  const heroTheater = document.getElementById('heroTheater');
  const heroCount = document.getElementById('heroCount');
  const heroGhostCount = document.getElementById('heroGhostCount');
  const heroSeat = document.getElementById('heroSeat');
  const heroStatus = document.getElementById('heroStatus');
  const heroJoin = document.getElementById('heroJoin');
  const heroResult = document.getElementById('heroResult');
  let heroJoined = false;
  let heroPlayed = false;
  let heroTimer = 0;

  function renderHero(joined) {
    heroJoined = joined;
    heroTheater.classList.toggle('joined', joined);
    heroCount.textContent = joined ? '4/4 人' : '3/4 人';
    heroGhostCount.textContent = joined ? '4' : '3';
    heroSeat.textContent = joined ? '你' : '＋';
    heroStatus.textContent = joined ? '组队成功' : '快开始';
    heroStatus.style.color = joined ? 'var(--green)' : 'var(--orange)';
    heroJoin.textContent = joined ? '重新体验' : '立即报名';
    heroResult.textContent = joined ? '报名成功，已加入活动群聊。' : '';
  }

  function replayHero() {
    window.clearTimeout(heroTimer);
    renderHero(false);
    heroTimer = window.setTimeout(() => renderHero(true), reduced() ? 20 : 620);
  }

  heroJoin.addEventListener('click', () => heroJoined ? replayHero() : renderHero(true));
  const heroObserver = new IntersectionObserver(entries => {
    if (!heroPlayed && entries.some(entry => entry.isIntersecting)) {
      heroPlayed = true;
      heroTimer = window.setTimeout(() => renderHero(true), reduced() ? 40 : 1200);
      heroObserver.disconnect();
    }
  }, { threshold: .1 });
  heroObserver.observe(heroTheater);

  /* Five-step flow */
  const stepTabs = Array.from(document.querySelectorAll('[data-step]'));
  const resultItems = Array.from(document.querySelectorAll('[data-result]'));
  const flowSection = document.getElementById('flow');
  const flowTitle = document.getElementById('flowTitle');
  const flowEntry = document.getElementById('flowEntry');
  const trustSection = document.getElementById('trust');
  const trustTitle = document.getElementById('trustTitle');
  const flowCard = document.getElementById('flowCard');
  const flowIndex = document.getElementById('flowIndex');
  const flowStoryTitle = document.getElementById('flowStoryTitle');
  const flowStoryText = document.getElementById('flowStoryText');
  const flowStateLine = document.getElementById('flowStateLine');
  const flowProgress = document.getElementById('flowProgress');
  const flowProgressText = document.getElementById('flowProgressText');
  const flowPrev = document.getElementById('flowPrev');
  const flowNext = document.getElementById('flowNext');
  const closingAction = document.getElementById('closingAction');
  const closingHelper = document.getElementById('closingHelper');
  const mobileCta = document.getElementById('mobileCta');
  let currentStep = 0;
  let actionTimer = 0;
  let entryTimer = 0;
  const flowState = {
    joining: false,
    registered: false,
    chat: false,
    checking: false,
    checked: false,
    rating: 'good',
    feedback: '集合信息清楚',
    reviewed: false,
    completed: false
  };
  const stories = [
    ['一句话，找到合适活动。', '像说话一样表达时间、类型和偏好，系统直接返回可参与的活动。', '当前：正在寻找活动'],
    ['确认信息，一键报名。', '时间、地点、人数和发起人状态清楚呈现，报名关系立即更新。', '当前：等待最后一位成员'],
    ['集合通知，回到活动里。', '报名成功后自动进入活动群聊，集合信息不再散落到其他渠道。', '当前：活动群聊已开启'],
    ['签到状态，即时更新。', '在签到窗口内确认参与状态，组织者同步看见成员到场情况。', '当前：签到窗口已开启'],
    ['活动完成，留下反馈。', '评价沉淀体验，异常问题通过独立入口提交并查看处理进度。', '当前：活动已完成，可评价']
  ];

  function searchMarkup() {
    return '<div class="switcher"><span>直接看看</span><span class="active">说出我的需求</span></div><div class="search-box">“今晚有没有新手友好的篮球局？”</div><div class="intent-list"><span>今晚</span><span>篮球</span><span>新手友好</span></div><div class="mini-event"><strong>今晚篮球三缺一 · 3/4 人</strong><small>东区篮球场 · 19:00—20:30</small></div><p class="flow-note">智能能力只辅助搜索和生成草稿，不会代替用户发布活动。</p>';
  }

  function registrationMarkup() {
    const joined = flowState.registered;
    const busy = flowState.joining;
    return `<div class="detail-head"><h4>今晚篮球三缺一</h4><span>${joined ? '组队成功' : '快开始'}</span></div><div class="detail-list"><p><span>时间</span><strong>今晚 19:00—20:30</strong></p><p><span>地点</span><strong>东区篮球场</strong></p><p><span>发起人</span><strong>林同学 · 邮箱已验证</strong></p></div><div class="flow-members"><div class="member-row"><i>林</i><i>周</i><i>许</i><i class="open">${joined ? '你' : '＋'}</i></div><strong>${joined ? '4/4 人' : '3/4 人'}</strong></div><button class="inline-action ${busy ? 'loading' : ''} ${joined ? 'success' : ''}" data-action="join" type="button" ${busy || joined ? 'disabled' : ''}>${busy ? '正在报名…' : joined ? '报名成功' : '立即报名'}</button><p class="flow-note">报名成功后将自动加入本活动群聊。</p>`;
  }

  function chatMarkup() {
    return '<div class="detail-head"><h4>活动群聊</h4><span style="color:var(--green)">4 位成员</span></div><div class="chat-list"><div class="chat-system">系统：你已加入活动群聊</div><div class="chat-message host">林同学：大家 18:55 在球场入口集合。</div><div class="chat-message">收到，我会提前到。</div><div class="chat-system">系统：活动将在 30 分钟后开始</div></div><p class="flow-note">集合通知和临时沟通都留在当前活动中。</p>';
  }

  function checkMarkup() {
    const done = flowState.checked;
    const busy = flowState.checking;
    return `<div class="check-window"><small>签到窗口</small><strong>18:55—19:05</strong></div><div class="check-person"><span>林同学</span><span class="done">已签到</span></div><div class="check-person"><span>我的状态</span><span class="${done ? 'done' : ''}">${busy ? '正在签到…' : done ? '签到成功' : '待签到'}</span></div><button class="inline-action ${busy ? 'loading' : ''} ${done ? 'success' : ''}" data-action="check" type="button" ${busy || done ? 'disabled' : ''}>${busy ? '正在签到…' : done ? '签到成功' : '确认签到'}</button><p class="flow-note">签到只记录参与状态，不等同于定位或现场身份核验。</p>`;
  }

  function feedbackMarkup() {
    return `<div class="detail-head"><h4>本次活动体验</h4><span style="color:var(--green)">可评价</span></div><div class="rating-row"><button class="${flowState.rating === 'good' ? 'selected' : ''}" data-rating="good" type="button">好评</button><button class="${flowState.rating === 'okay' ? 'selected' : ''}" data-rating="okay" type="button">一般</button><button class="${flowState.rating === 'poor' ? 'selected' : ''}" data-rating="poor" type="button">需改善</button></div><textarea class="feedback-field" data-feedback aria-label="组织反馈" maxlength="30">${flowState.feedback}</textarea><p class="flow-note">异常问题保留独立反馈入口，不进入主评价视觉。</p>`;
  }

  function completeMarkup() {
    return '<div class="complete"><div><span class="complete-mark">✓</span><h4>组队流程已完成</h4><p>从找到活动、报名入群，到签到和反馈，每一步都有清楚状态。</p></div></div>';
  }

  function stepDone(index) {
    return [currentStep > 0, flowState.registered, flowState.chat, flowState.checked, flowState.reviewed][index];
  }

  function nextLabel() {
    if (flowState.completed) return '再体验一次';
    if (currentStep === 0) return '查看活动';
    if (currentStep === 1) return flowState.joining ? '正在报名…' : flowState.registered ? '进入群聊' : '立即报名';
    if (currentStep === 2) return '去签到';
    if (currentStep === 3) return flowState.checking ? '正在签到…' : flowState.checked ? '留下反馈' : '完成签到';
    return flowState.reviewed ? '完成体验' : '提交反馈';
  }

  function markupForStep() {
    if (flowState.completed) return completeMarkup();
    return [searchMarkup, registrationMarkup, chatMarkup, checkMarkup, feedbackMarkup][currentStep]();
  }

  function updateResults() {
    const states = { registered: flowState.registered, chat: flowState.chat, checked: flowState.checked, reviewed: flowState.reviewed };
    resultItems.forEach(item => item.classList.toggle('active', Boolean(states[item.dataset.result])));
  }

  function bindFlowActions() {
    const join = flowCard.querySelector('[data-action="join"]');
    const check = flowCard.querySelector('[data-action="check"]');
    if (join) join.addEventListener('click', register);
    if (check) check.addEventListener('click', checkIn);
    flowCard.querySelectorAll('[data-rating]').forEach(button => button.addEventListener('click', () => {
      flowState.rating = button.dataset.rating;
      renderFlow(false);
    }));
    const feedback = flowCard.querySelector('[data-feedback]');
    if (feedback) feedback.addEventListener('input', event => { flowState.feedback = event.target.value; });
  }

  function renderFlow(animate = true) {
    const story = stories[currentStep];
    flowIndex.textContent = `${String(currentStep + 1).padStart(2, '0')} / 05`;
    flowStoryTitle.textContent = flowState.completed ? '一次活动，完整发生。' : story[0];
    flowStoryText.textContent = flowState.completed ? '你已经体验从需求出现到活动完成的连续状态。' : story[1];
    flowStateLine.querySelector('span').textContent = flowState.completed ? '当前：组队流程已完成' : story[2];
    stepTabs.forEach((tab, index) => {
      const active = index === currentStep;
      tab.classList.toggle('active', active);
      tab.classList.toggle('completed', stepDone(index) && !active);
      tab.setAttribute('aria-selected', String(active));
    });
    flowCard.innerHTML = markupForStep();
    if (animate && !reduced()) {
      flowCard.classList.remove('animate');
      window.requestAnimationFrame(() => flowCard.classList.add('animate'));
    }
    flowProgress.style.width = `${14 + currentStep * 20}%`;
    flowProgressText.textContent = `${currentStep + 1}/5`;
    flowPrev.textContent = flowState.completed ? '继续浏览' : '上一步';
    flowPrev.disabled = (currentStep === 0 && !flowState.completed) || flowState.joining || flowState.checking;
    flowNext.disabled = flowState.joining || flowState.checking;
    flowNext.textContent = nextLabel();
    updateResults();
    bindFlowActions();
  }

  function register() {
    if (flowState.joining || flowState.registered) return;
    flowState.joining = true;
    renderFlow(false);
    window.clearTimeout(actionTimer);
    actionTimer = window.setTimeout(() => {
      flowState.joining = false;
      flowState.registered = true;
      renderFlow();
    }, reduced() ? 20 : 540);
  }

  function checkIn() {
    if (flowState.checking || flowState.checked) return;
    flowState.checking = true;
    renderFlow(false);
    window.clearTimeout(actionTimer);
    actionTimer = window.setTimeout(() => {
      flowState.checking = false;
      flowState.checked = true;
      renderFlow();
    }, reduced() ? 20 : 520);
  }

  function setCompletionCta(completed) {
    closingAction.innerHTML = completed ? '再体验一次 <span>→</span>' : '体验完整组队流程 <span>→</span>';
    closingHelper.textContent = completed ? '组队流程已完成' : '5 步体验 · 无需登录';
    mobileCta.textContent = completed ? '再体验一次' : '体验流程';
  }

  function resetFlow() {
    window.clearTimeout(actionTimer);
    Object.assign(flowState, { joining: false, registered: false, chat: false, checking: false, checked: false, rating: 'good', feedback: '集合信息清楚', reviewed: false, completed: false });
    currentStep = 0;
    setCompletionCta(false);
    renderFlow(false);
  }

  function goToStep(step, direct = false) {
    currentStep = Math.max(0, Math.min(step, 4));
    flowState.completed = false;
    if (direct && currentStep >= 2) { flowState.registered = true; flowState.chat = true; }
    if (direct && currentStep >= 4) flowState.checked = true;
    renderFlow();
  }

  stepTabs.forEach(tab => tab.addEventListener('click', () => goToStep(Number(tab.dataset.step), true)));
  flowPrev.addEventListener('click', () => {
    if (!flowState.completed) { goToStep(currentStep - 1); return; }
    const top = trustSection.getBoundingClientRect().top + window.pageYOffset - 54;
    window.scrollTo({ top, behavior: reduced() ? 'auto' : 'smooth' });
    window.setTimeout(() => trustTitle.focus({ preventScroll: true }), reduced() ? 20 : 520);
  });
  flowNext.addEventListener('click', () => {
    if (flowState.completed) { resetFlow(); return; }
    if (currentStep === 0) { goToStep(1); return; }
    if (currentStep === 1) {
      if (!flowState.registered) register();
      else { flowState.chat = true; goToStep(2); }
      return;
    }
    if (currentStep === 2) { flowState.chat = true; goToStep(3); return; }
    if (currentStep === 3) {
      if (!flowState.checked) checkIn();
      else goToStep(4);
      return;
    }
    if (!flowState.reviewed) { flowState.reviewed = true; renderFlow(); }
    else { flowState.completed = true; setCompletionCta(true); renderFlow(); }
  });
  flowSection.addEventListener('keydown', event => {
    if (event.target.matches('textarea')) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); goToStep(currentStep + 1, true); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goToStep(currentStep - 1, true); }
  });
  document.querySelectorAll('.js-flow-cta').forEach(button => button.addEventListener('click', () => {
    resetFlow();
    window.clearTimeout(entryTimer);
    flowEntry.hidden = false;
    window.requestAnimationFrame(() => flowEntry.classList.add('visible'));
    entryTimer = window.setTimeout(() => {
      flowEntry.classList.remove('visible');
      window.setTimeout(() => { flowEntry.hidden = true; }, reduced() ? 20 : 320);
    }, reduced() ? 1200 : 2600);
    const top = flowSection.getBoundingClientRect().top + window.pageYOffset - 54;
    window.scrollTo({ top, behavior: reduced() ? 'auto' : 'smooth' });
    window.setTimeout(() => flowTitle.focus({ preventScroll: true }), reduced() ? 20 : 520);
  }));

  /* Two-role synchronization */
  const syncStage = document.getElementById('syncStage');
  const syncAction = document.getElementById('syncAction');
  const participantCount = document.getElementById('participantCount');
  const participantLabel = document.getElementById('participantLabel');
  const organizerCount = document.getElementById('organizerCount');
  const organizerLabel = document.getElementById('organizerLabel');
  const syncAnnouncement = document.getElementById('syncAnnouncement');
  let synced = false;

  function renderSync() {
    syncStage.classList.toggle('synced', synced);
    participantCount.textContent = synced ? '4/4' : '3/4';
    organizerCount.textContent = synced ? '4/4' : '3/4';
    participantLabel.textContent = synced ? '已报名' : '等待报名';
    organizerLabel.textContent = synced ? '成员 4 人' : '成员 3 人';
    syncAction.querySelector('span').textContent = synced ? '重置' : '模拟报名';
  }
  syncAction.addEventListener('click', () => {
    synced = !synced;
    syncAnnouncement.textContent = synced ? '报名成功，参与者端与组织者端均已更新为 4/4。' : '两端状态已重置为 3/4。';
    renderSync();
  });

  /* Page choreography */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: .1 });
  document.querySelectorAll('.reveal').forEach(item => revealObserver.observe(item));

  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const navSections = navLinks.map(link => document.getElementById(link.dataset.nav));
  const scrollProgress = document.getElementById('scrollProgress');
  let scrollFrame = 0;
  function updateScrollState() {
    scrollFrame = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
    const marker = window.scrollY + window.innerHeight * .34;
    let active = '';
    navSections.forEach(section => { if (section && section.offsetTop <= marker) active = section.id; });
    navLinks.forEach(link => link.classList.toggle('active', link.dataset.nav === active));
  }
  window.addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollState); }, { passive: true });
  window.addEventListener('resize', updateScrollState);

  const hiddenSections = new Set();
  const mobileObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? hiddenSections.add(entry.target) : hiddenSections.delete(entry.target));
    mobileCta.classList.toggle('hidden', hiddenSections.size > 0);
  }, { threshold: .12 });
  mobileObserver.observe(document.querySelector('.hero'));
  mobileObserver.observe(flowSection);
  mobileObserver.observe(document.querySelector('.closing'));

  const tweaksPanel = document.getElementById('tweaksPanel');
  document.addEventListener('keydown', event => {
    if (event.altKey && event.key.toLowerCase() === 't') tweaksPanel.classList.toggle('open');
    if (event.key === 'Escape') tweaksPanel.classList.remove('open');
  });
  document.getElementById('motionToggle').addEventListener('change', event => {
    body.classList.toggle('reduce-motion', event.target.checked);
    if (event.target.checked) document.querySelectorAll('.reveal').forEach(item => item.classList.add('visible'));
  });
  document.getElementById('gridToggle').addEventListener('change', event => body.classList.toggle('show-grid', event.target.checked));

  renderHero(false);
  renderFlow(false);
  renderSync();
  updateScrollState();
})();
