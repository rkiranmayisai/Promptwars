/**
 * CareerOS Application Controller & Interactive Views
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'careeros_state_v1';

  const Data = global.CareerOSData;
  const Engine = global.CareerOSEngine;
  const UI = global.CareerOSUI;

  const ROUTE_META = {
    hub: {
      title: 'Clarity Hub',
      sub: 'Your unified command center from career confusion to offer readiness'
    },
    discover: {
      title: 'Discover & Career Fit',
      sub: 'Map your strengths, bust role myths, and lock in your North Star path'
    },
    learn: {
      title: 'Adaptive Learn',
      sub: 'Targeted micro-modules and knowledge checks sequenced around your skill gaps'
    },
    upskill: {
      title: 'Upskill Studio',
      sub: 'Track skill proficiency, pass hands-on labs, and rehearse STAR interviews'
    },
    showcase: {
      title: 'Proof-of-Work Showcase',
      sub: 'Turn classwork and side builds into quantified recruiter-ready case studies'
    },
    opportunities: {
      title: 'Smart Opportunities',
      sub: 'Internships, fellowships, and hackathons ranked by your real skill readiness'
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultState() {
    return {
      route: 'hub',
      theme: 'light',
      upskillTab: 'skills',
      discoverFilter: 'All',
      learnFilter: 'all',
      skillCategoryFilter: 'All',
      oppTypeFilter: 'All',
      oppSearch: '',
      showcasePreviewMode: false,
      profile: clone(Data.PERSONAS[0]),
      aiSettings: {
        provider: 'local',
        apiKey: '',
        model: 'gemini-2.5-flash',
        endpoint: ''
      },
      copilotHistory: [
        {
          role: 'assistant',
          meta: 'CareerOS Local Engine',
          text: 'Welcome to **CareerOS**! I read your live profile, skill gaps, showcase projects, and opportunity matches. Ask me anything—or click a quick prompt below to go from confusion to your next concrete move.'
        }
      ],
      labDrafts: {},
      labResults: {},
      interviewDrafts: {},
      interviewResults: {}
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        aiSettings: { ...base.aiSettings, ...(parsed.aiSettings || {}) }
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota issues in restricted environments
    }
  }

  function showToast(message) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3000);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
    const btn = document.getElementById('btnThemeToggle');
    if (btn) btn.textContent = state.theme === 'dark' ? '☀' : '🌙';
  }

  function setRoute(route) {
    if (!ROUTE_META[route]) return;
    state.route = route;
    saveState();
    document.getElementById('osSidebar')?.classList.remove('open');
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderSidebarAndTopbar() {
    const profile = state.profile;
    const role = Engine.getRoleById(profile.northStarRoleId);
    const clarity = Engine.computeClarityScore(profile);
    const readiness = Engine.computeSkillReadiness(profile, role);

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === state.route);
    });

    const routeInfo = ROUTE_META[state.route] || ROUTE_META.hub;
    document.getElementById('topbarTitle').textContent = routeInfo.title;
    document.getElementById('topbarSub').textContent = routeInfo.sub;
    document.getElementById('topbarClarityScore').textContent = `${clarity.score}/100`;
    document.getElementById('topbarXpValue').textContent = `${profile.xp || 0} XP · ${profile.streakDays || 1}d`;

    const remainingMods = Math.max(0, Data.LEARNING_MODULES.length - (profile.completedModules || []).length);
    document.getElementById('badgeLearn').textContent = remainingMods;
    document.getElementById('badgeShowcase').textContent = (profile.projects || []).length;
    document.getElementById('badgeOpps').textContent = Object.keys(profile.applications || {}).length;

    const northStarBox = document.getElementById('sidebarNorthStar');
    northStarBox.innerHTML = `
      <div class="sidebar-northstar-label">Active North Star</div>
      <div class="sidebar-northstar-role">${UI.escapeHtml(role.title)}</div>
      <div class="row-between" style="font-size:11.5px;color:var(--ink-soft);">
        <span>Role Readiness</span>
        <span class="mono" style="font-weight:700;color:var(--accent);">${readiness.readinessPct}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${readiness.readinessPct}%;"></div>
      </div>
    `;

    const initials = (profile.name || 'S')
      .split(' ')
      .map((s) => s[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    document.getElementById('sidebarStudentChip').innerHTML = `
      <div class="avatar-dot">${UI.escapeHtml(initials)}</div>
      <div class="student-meta">
        <div class="student-name">${UI.escapeHtml(profile.name || 'Student Builder')}</div>
        <div class="student-sub">${UI.escapeHtml(profile.major || 'Exploring')}</div>
      </div>
    `;

    const modeEl = document.getElementById('copilotModeLabel');
    if (modeEl) {
      const hasKey = state.aiSettings.provider !== 'local' && Boolean(state.aiSettings.apiKey);
      modeEl.textContent = hasKey
        ? `Live ${state.aiSettings.provider.toUpperCase()} (${state.aiSettings.model}) • Context-Aware`
        : 'CareerOS Local Engine • Context-Aware';
    }
  }

  /* ==================== VIEW: CLARITY HUB ==================== */
  function renderHubView() {
    const profile = state.profile;
    const role = Engine.getRoleById(profile.northStarRoleId);
    const clarity = Engine.computeClarityScore(profile);
    const roadmap = Engine.generateAdaptiveRoadmap(profile, role);
    const matches = Engine.matchOpportunities(profile);
    const topGap = roadmap.readiness.gapSkills[0];
    const nextModule = roadmap.recommendedModules.find((m) => !m.isCompleted);

    const activePipelineCount = Object.values(profile.applications || {}).filter(Boolean).length;

    return `
      <section class="hero-banner">
        <div>
          <div class="hero-kicker">✦ CareerOS • ${UI.escapeHtml(clarity.stageLabel)}</div>
          <h1 class="hero-title">Welcome back, ${UI.escapeHtml((profile.name || 'Builder').split(' ')[0])}. Your North Star: ${UI.escapeHtml(role.title)}</h1>
          <p class="hero-desc">
            ${topGap
              ? `Next highest-leverage step: close your <strong>${UI.escapeHtml(UI.skillName(topGap.skillId))}</strong> gap (Lv ${topGap.current} → Lv ${topGap.target}) and complete <em>${UI.escapeHtml(nextModule ? nextModule.module.title : 'a hands-on practice lab')}</em>.`
              : `Your core skills meet target readiness! Focus on flagship Showcase projects and applying to ${matches[0] ? UI.escapeHtml(matches[0].opp.title) : 'top matches'}.`
            }
          </p>
          <div class="hero-actions">
            <button class="btn hero-btn-light" data-go-route="discover">🧭 Tune Career Fit</button>
            <button class="btn hero-btn-glass" data-go-route="learn">📚 Continue Roadmap</button>
            <button class="btn hero-btn-glass" data-go-route="showcase">🚀 Add Proof of Work</button>
          </div>
        </div>
        ${UI.renderClarityRing(clarity.score, 114)}
      </section>

      <section class="grid-4">
        <div class="stat-card">
          <div class="stat-label">North Star Readiness</div>
          <div class="stat-value" style="color:var(--accent);">${roadmap.readiness.readinessPct}%</div>
          <div class="stat-note">${roadmap.readiness.metSkills.length} role skills at target</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Priority Skill Gaps</div>
          <div class="stat-value" style="color:${roadmap.readiness.gapSkills.length ? 'var(--amber)' : 'var(--emerald)'};">${roadmap.readiness.gapSkills.length}</div>
          <div class="stat-note">${topGap ? `Top: ${UI.escapeHtml(UI.skillName(topGap.skillId))}` : 'All core targets met'}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Showcase Artifacts</div>
          <div class="stat-value">${(profile.projects || []).length}</div>
          <div class="stat-note">Proof-of-work case studies</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Opportunity Pipeline</div>
          <div class="stat-value" style="color:var(--emerald);">${activePipelineCount}</div>
          <div class="stat-note">Top match: ${matches[0] ? `${matches[0].matchPct}%` : '--'}</div>
        </div>
      </section>

      <section class="grid-hub">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Adaptive 4-Phase Clarity Roadmap</h2>
              <p class="card-subtitle">Dynamically sequenced for ${UI.escapeHtml(role.title)} based on your current skills</p>
            </div>
            <button class="btn btn-sm" data-go-route="learn">Open Lessons →</button>
          </div>
          <div class="stack-md">
            ${roadmap.phases.map((p) => `
              <div class="card-subtle">
                <div class="row-between" style="margin-bottom:6px;">
                  <strong style="font-size:13.5px;">${UI.escapeHtml(p.phase)}</strong>
                  <span class="pill ${p.status === 'Done' ? 'pill-emerald' : p.status === 'Active' || p.status === 'Next' ? 'pill-accent' : ''}">${UI.escapeHtml(p.status)}</span>
                </div>
                <div style="font-size:12.5px;color:var(--ink-soft);margin-bottom:8px;">${UI.escapeHtml(p.goal)}</div>
                <ul style="margin:0;padding-left:18px;font-size:12.5px;display:flex;flex-direction:column;gap:4px;">
                  ${p.items.map((item) => `<li>${UI.escapeHtml(item)}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="stack-md">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Trait Alignment Radar</h2>
                <p class="card-subtitle">How your work style compares with ${UI.escapeHtml(role.title)}</p>
              </div>
            </div>
            ${UI.renderTraitRadarSvg(profile.traits, role.traits, role.title)}
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Top Matches Waiting for You</h2>
                <p class="card-subtitle">Live fit from your skills & Showcase</p>
              </div>
              <button class="btn btn-sm" data-go-route="opportunities">View All →</button>
            </div>
            <div class="stack-sm">
              ${matches.slice(0, 3).map((m) => `
                <div class="card-subtle row-between" style="padding:11px 13px;">
                  <div style="min-width:0;">
                    <div style="font-weight:650;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${UI.escapeHtml(m.opp.title)}</div>
                    <div style="font-size:11.5px;color:var(--ink-soft);">${UI.escapeHtml(m.opp.org)} · ${UI.escapeHtml(m.opp.type)}</div>
                  </div>
                  <span class="fit-score-badge">${m.matchPct}%</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ==================== VIEW: DISCOVER ==================== */
  function renderDiscoverView() {
    const profile = state.profile;
    const fits = Engine.computeRoleFits(profile);
    const clusters = ['All', ...new Set(Data.CAREER_ROLES.map((r) => r.cluster))];
    const filteredFits = state.discoverFilter === 'All'
      ? fits
      : fits.filter((f) => f.role.cluster === state.discoverFilter);

    const traitDefs = [
      { key: 'analytical', label: 'Analytical & Data Reasoning', left: 'Intuitive', right: 'Data-First' },
      { key: 'creative', label: 'Visual & Creative Craft', left: 'Structured', right: 'Expressive' },
      { key: 'systems', label: 'Systems & Architecture', left: 'Surface', right: 'Deep Infra' },
      { key: 'people', label: 'People, Empathy & Leadership', left: 'Solo Flow', right: 'Collaborative' },
      { key: 'research', label: 'Research & Scientific Inquiry', left: 'Applied', right: 'Exploratory' },
      { key: 'shipping', label: 'Rapid Prototyping & Shipping', left: 'Deliberate', right: 'Fast MVP' }
    ];

    return `
      <section class="grid-hub">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Career Clarity Diagnostic</h2>
              <p class="card-subtitle">Adjust your work-style energy and interests — CareerOS recalculates every role fit live.</p>
            </div>
            <span class="pill pill-accent">Live Matching</span>
          </div>

          <div class="grid-2" style="margin-bottom:14px;">
            <div>
              <label class="field-label" for="inputMajor">Major / Background</label>
              <input class="input" id="inputMajor" type="text" value="${UI.escapeHtml(profile.major || '')}" placeholder="e.g. Computer Science, Biology, Design" />
            </div>
            <div>
              <label class="field-label" for="inputInterests">Interest Keywords (comma-separated)</label>
              <input class="input" id="inputInterests" type="text" value="${UI.escapeHtml((profile.interests || []).join(', '))}" placeholder="e.g. ai, product, health, design, security" />
            </div>
          </div>

          ${traitDefs.map((t) => {
            const val = Number(profile.traits?.[t.key] ?? 50);
            return `
              <div class="slider-row">
                <div class="slider-head">
                  <span>${t.label}</span>
                  <span class="mono" style="color:var(--accent);" data-trait-value="${t.key}">${val}/100</span>
                </div>
                <input class="slider-input" type="range" min="10" max="100" step="2" value="${val}" data-trait-slider="${t.key}" />
                <div class="row-between" style="font-size:11px;color:var(--ink-soft);">
                  <span>${t.left}</span><span>${t.right}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="card" id="discoverTopPanel">
          ${renderDiscoverTopPanel(profile, fits)}
        </div>
      </section>

      <section class="card">
        <div class="row-between" style="flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <h2 class="card-title">Explore Career Paths & Bust Myths</h2>
            <p class="card-subtitle">Compare day-to-day reality, pay bands, and required skills before committing</p>
          </div>
          <div class="tag-row">
            ${clusters.map((c) => `
              <button class="btn btn-sm ${state.discoverFilter === c ? 'btn-primary' : ''}" data-discover-filter="${UI.escapeHtml(c)}">${UI.escapeHtml(c)}</button>
            `).join('')}
          </div>
        </div>

        <div class="grid-2" id="discoverRoleGrid">
          ${renderDiscoverRoleCards(profile, filteredFits)}
        </div>
      </section>
    `;
  }

  function renderDiscoverTopPanel(profile, fits) {
    return `
      <div class="card-header">
        <div>
          <h2 class="card-title">Top 3 Clarity Matches</h2>
          <p class="card-subtitle">Where your traits, skills, and interests intersect</p>
        </div>
      </div>
      <div class="stack-sm" style="margin-bottom:16px;">
        ${fits.slice(0, 3).map((f, idx) => `
          <div class="card-subtle" style="border-color:${f.role.id === profile.northStarRoleId ? 'var(--accent)' : 'var(--border)'};">
            <div class="row-between">
              <strong style="font-size:14px;">#${idx + 1} ${UI.escapeHtml(f.role.title)}</strong>
              <span class="fit-score-badge">${f.overallFit}% Fit</span>
            </div>
            <div style="font-size:12px;color:var(--ink-muted);margin:5px 0;">${UI.escapeHtml(f.reasons[0])}</div>
            <div style="font-size:11.5px;color:var(--ink-soft);">Top gap: ${UI.escapeHtml(f.topGap)}</div>
          </div>
        `).join('')}
      </div>
      ${UI.renderTraitRadarSvg(profile.traits, fits[0].role.traits, `Top Fit: ${fits[0].role.title}`)}
    `;
  }

  function renderDiscoverRoleCards(profile, filteredFits) {
    return filteredFits.map((f) => {
      const r = f.role;
      const isNorthStar = r.id === profile.northStarRoleId;
      return `
        <article class="card role-card ${isNorthStar ? 'is-northstar' : ''}">
          <div class="row-between" style="align-items:flex-start;">
            <div>
              <div class="tag-row" style="margin-bottom:6px;">
                <span class="pill pill-cyan">${UI.escapeHtml(r.cluster)}</span>
                <span class="pill pill-emerald">${UI.escapeHtml(r.demandTrend)}</span>
                ${isNorthStar ? '<span class="pill pill-accent">★ Active North Star</span>' : ''}
              </div>
              <h3 style="margin:0;font-size:16.5px;">${UI.escapeHtml(r.title)}</h3>
            </div>
            <div class="fit-score-badge">${f.overallFit}% Fit</div>
          </div>

          <p style="margin:0;font-size:13px;color:var(--ink-muted);">${UI.escapeHtml(r.tagline)}</p>

          <div class="grid-2" style="gap:10px;font-size:12px;">
            <div class="card-subtle" style="padding:9px 11px;">
              <div class="muted">New Grad Range</div>
              <strong>${UI.escapeHtml(r.salaryRange)}</strong>
            </div>
            <div class="card-subtle" style="padding:9px 11px;">
              <div class="muted">Internship Pay</div>
              <strong>${UI.escapeHtml(r.internPay)}</strong>
            </div>
          </div>

          <div style="font-size:12.5px;">
            <strong style="display:block;margin-bottom:4px;">Day in the Life:</strong>
            <ul style="margin:0;padding-left:18px;color:var(--ink-muted);">
              ${r.dayInLife.map((d) => `<li>${UI.escapeHtml(d)}</li>`).join('')}
            </ul>
          </div>

          <div class="card-subtle" style="padding:10px 12px;font-size:12px;">
            <div><strong style="color:var(--rose);">Myth:</strong> ${UI.escapeHtml(r.mythVsReality.myth)}</div>
            <div style="margin-top:4px;"><strong style="color:var(--emerald);">Reality:</strong> ${UI.escapeHtml(r.mythVsReality.reality)}</div>
          </div>

          <div>
            <div style="font-size:11.5px;font-weight:650;margin-bottom:6px;">Core Skill Alignment (${f.skillReadiness}% Ready)</div>
            <div class="tag-row">
              ${Object.entries(r.coreSkills).map(([sid, target]) => {
                const cur = Number(profile.skills?.[sid] || 0);
                const met = cur >= target;
                return `<span class="pill ${met ? 'pill-emerald' : 'pill-amber'}">${UI.escapeHtml(UI.skillName(sid))} ${cur}/${target}</span>`;
              }).join('')}
            </div>
          </div>

          <div class="row-between" style="margin-top:auto;padding-top:6px;">
            <span style="font-size:12px;color:var(--ink-soft);">Trait Match: ${f.traitScore}%</span>
            ${isNorthStar
              ? '<button class="btn btn-sm btn-emerald" data-go-route="learn">View Roadmap →</button>'
              : `<button class="btn btn-sm btn-primary" data-set-northstar="${UI.escapeHtml(r.id)}">Set as North Star</button>`
            }
          </div>
        </article>
      `;
    }).join('');
  }

  /* ==================== VIEW: LEARN ==================== */
  function renderLearnView() {
    const profile = state.profile;
    const role = Engine.getRoleById(profile.northStarRoleId);
    const roadmap = Engine.generateAdaptiveRoadmap(profile, role);

    const items = roadmap.recommendedModules.filter((entry) => {
      if (state.learnFilter === 'todo') return !entry.isCompleted;
      if (state.learnFilter === 'done') return entry.isCompleted;
      return true;
    });

    const completedCount = (profile.completedModules || []).length;
    const totalCount = Data.LEARNING_MODULES.length;
    const pct = Math.round((completedCount / totalCount) * 100);

    return `
      <section class="card">
        <div class="row-between" style="flex-wrap:wrap;gap:14px;">
          <div>
            <h2 class="card-title">Personalized Learning Path → ${UI.escapeHtml(role.title)}</h2>
            <p class="card-subtitle">Modules are ordered by your biggest skill gaps first. Pass each knowledge check to earn XP & level up skills.</p>
          </div>
          <div style="min-width:220px;">
            <div class="row-between" style="font-size:12px;margin-bottom:5px;">
              <span>Curriculum Mastery</span>
              <span class="mono" style="font-weight:700;">${completedCount}/${totalCount} (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill emerald" style="width:${pct}%;"></div>
            </div>
          </div>
        </div>

        <div style="margin-top:14px;">
          <div class="tab-bar">
            <button class="tab-btn ${state.learnFilter === 'all' ? 'active' : ''}" data-learn-filter="all">All Modules (${totalCount})</button>
            <button class="tab-btn ${state.learnFilter === 'todo' ? 'active' : ''}" data-learn-filter="todo">Up Next (${totalCount - completedCount})</button>
            <button class="tab-btn ${state.learnFilter === 'done' ? 'active' : ''}" data-learn-filter="done">Completed (${completedCount})</button>
          </div>
        </div>
      </section>

      <section class="grid-3">
        ${items.length === 0 ? '<div class="empty-state" style="grid-column:1/-1;">No modules in this filter yet. Switch tabs above!</div>' : ''}
        ${items.map((entry) => {
          const m = entry.module;
          const skillMeta = Engine.getSkillMeta(m.skillId);
          return `
            <article class="card" style="display:flex;flex-direction:column;gap:11px;${entry.isCompleted ? 'border-color:var(--emerald);' : ''}">
              <div class="row-between">
                <span class="pill ${entry.isCompleted ? 'pill-emerald' : entry.isCore ? 'pill-accent' : ''}">
                  ${entry.isCompleted ? '✓ Completed' : entry.isCore ? 'Core Priority' : UI.escapeHtml(m.level)}
                </span>
                <span class="mono" style="font-size:11.5px;color:var(--amber);font-weight:700;">+${m.xp} XP · ${UI.escapeHtml(m.duration)}</span>
              </div>

              <h3 style="margin:0;font-size:15.5px;line-height:1.3;">${UI.escapeHtml(m.title)}</h3>
              <p style="margin:0;font-size:13px;color:var(--ink-muted);">${UI.escapeHtml(m.summary)}</p>

              <div class="card-subtle" style="padding:9px 11px;font-size:12px;">
                <div><strong>Skill:</strong> ${UI.escapeHtml(skillMeta.name)}</div>
                <div style="color:var(--ink-soft);margin-top:2px;">${UI.escapeHtml(entry.reason)}</div>
              </div>

              <div style="margin-top:auto;padding-top:4px;">
                <button class="btn ${entry.isCompleted ? '' : 'btn-primary'}" style="width:100%;" data-open-module="${UI.escapeHtml(m.id)}">
                  ${entry.isCompleted ? 'Review Lesson & Quiz' : 'Start Lesson & Quiz →'}
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `;
  }

  /* ==================== VIEW: UPSKILL ==================== */
  function renderUpskillView() {
    const profile = state.profile;
    const role = Engine.getRoleById(profile.northStarRoleId);
    const categories = ['All', ...new Set(Data.SKILLS_CATALOG.map((s) => s.category))];
    const filteredSkills = state.skillCategoryFilter === 'All'
      ? Data.SKILLS_CATALOG
      : Data.SKILLS_CATALOG.filter((s) => s.category === state.skillCategoryFilter);

    const roleQuestions = Data.INTERVIEW_BANK.filter((q) => q.roleTags.includes(role.id));
    const orderedQuestions = [
      ...roleQuestions,
      ...Data.INTERVIEW_BANK.filter((q) => !q.roleTags.includes(role.id))
    ];

    return `
      <section class="row-between" style="flex-wrap:wrap;gap:12px;">
        <div class="tab-bar">
          <button class="tab-btn ${state.upskillTab === 'skills' ? 'active' : ''}" data-upskill-tab="skills">⚡ Skill Proficiency Matrix</button>
          <button class="tab-btn ${state.upskillTab === 'labs' ? 'active' : ''}" data-upskill-tab="labs">🧪 Hands-On Practice Labs</button>
          <button class="tab-btn ${state.upskillTab === 'interview' ? 'active' : ''}" data-upskill-tab="interview">🎤 AI Mock Interview Studio</button>
        </div>
        <span class="pill pill-accent">Target Role: ${UI.escapeHtml(role.title)}</span>
      </section>

      ${state.upskillTab === 'skills' ? `
        <section class="card">
          <div class="row-between" style="flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <div>
              <h2 class="card-title">Interactive Skill Matrix</h2>
              <p class="card-subtitle">Rate your true current ability (0 = New, 4 = Production/Ship-Ready). Highlighted badges show ${UI.escapeHtml(role.title)} targets.</p>
            </div>
            <div class="tag-row">
              ${categories.map((cat) => `
                <button class="btn btn-sm ${state.skillCategoryFilter === cat ? 'btn-primary' : ''}" data-skill-cat="${UI.escapeHtml(cat)}">${UI.escapeHtml(cat)}</button>
              `).join('')}
            </div>
          </div>

          <div class="grid-3">
            ${filteredSkills.map((s) => {
              const cur = Number(profile.skills?.[s.id] || 0);
              const target = role.coreSkills?.[s.id] || role.bonusSkills?.[s.id] || 0;
              return `
                <div class="skill-card">
                  <div class="row-between" style="align-items:flex-start;">
                    <div>
                      <div style="font-weight:700;font-size:13.5px;">${UI.escapeHtml(s.name)}</div>
                      <div style="font-size:11.5px;color:var(--ink-soft);">${UI.escapeHtml(s.levelDesc)}</div>
                    </div>
                    ${target ? `<span class="pill ${cur >= target ? 'pill-emerald' : 'pill-amber'}">Target Lv ${target}</span>` : `<span class="pill">${UI.escapeHtml(s.category)}</span>`}
                  </div>
                  <div class="level-dots">
                    ${[0, 1, 2, 3, 4].map((lv) => `
                      <button class="level-btn ${cur === lv ? 'active' : ''}" data-set-skill="${UI.escapeHtml(s.id)}" data-skill-level="${lv}">
                        Lv ${lv}
                      </button>
                    `).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      ` : ''}

      ${state.upskillTab === 'labs' ? `
        <section class="grid-2">
          ${Data.PRACTICE_LABS.map((lab) => {
            const done = (profile.completedLabs || []).includes(lab.id);
            const draft = state.labDrafts?.[lab.id] || '';
            const evalRes = state.labResults?.[lab.id];
            return `
              <article class="card stack-md" style="${done ? 'border-color:var(--emerald);' : ''}">
                <div class="row-between">
                  <div class="tag-row">
                    <span class="pill pill-cyan">${UI.escapeHtml(lab.track)}</span>
                    <span class="pill">${UI.escapeHtml(lab.difficulty)}</span>
                    ${done ? '<span class="pill pill-emerald">✓ Passed</span>' : ''}
                  </div>
                  <span class="mono" style="font-size:12px;font-weight:700;color:var(--amber);">+${lab.xp} XP</span>
                </div>

                <div>
                  <h3 style="margin:0 0 6px;font-size:16px;">${UI.escapeHtml(lab.title)}</h3>
                  <p style="margin:0;font-size:13px;color:var(--ink-muted);">${UI.escapeHtml(lab.prompt)}</p>
                </div>

                <div>
                  <label class="field-label">Your Architecture / Solution Draft</label>
                  <textarea class="textarea" data-lab-input="${UI.escapeHtml(lab.id)}" placeholder="Write a concise, concrete solution covering tradeoffs and verification...">${UI.escapeHtml(draft)}</textarea>
                </div>

                <div class="row-between">
                  <button class="btn btn-primary btn-sm" data-eval-lab="${UI.escapeHtml(lab.id)}">✦ Evaluate Against Rubric</button>
                  <button class="btn btn-ghost btn-sm" data-toggle-sample="${UI.escapeHtml(lab.id)}">View Reference Solution</button>
                </div>

                <div id="sample-${UI.escapeHtml(lab.id)}" class="card-subtle" style="display:none;font-size:12.5px;">
                  <strong>Reference Approach:</strong> ${UI.escapeHtml(lab.sampleSolution)}
                </div>

                ${evalRes ? `
                  <div class="card-subtle" style="border-color:${evalRes.passed ? 'var(--emerald)' : 'var(--amber)'};font-size:12.5px;">
                    <div class="row-between" style="margin-bottom:6px;">
                      <strong>AI Rubric Feedback</strong>
                      <span class="pill ${evalRes.passed ? 'pill-emerald' : 'pill-amber'}">${evalRes.score}/100</span>
                    </div>
                    <p style="margin:0 0 8px;">${UI.escapeHtml(evalRes.feedback)}</p>
                    ${evalRes.missingCriteria.length > 0 ? `
                      <div style="color:var(--ink-soft);">
                        <strong>Add to strengthen:</strong>
                        <ul style="margin:4px 0 0;padding-left:18px;">
                          ${evalRes.missingCriteria.map((c) => `<li>${UI.escapeHtml(c)}</li>`).join('')}
                        </ul>
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </section>
      ` : ''}

      ${state.upskillTab === 'interview' ? `
        <section class="grid-2">
          ${orderedQuestions.map((q) => {
            const draft = state.interviewDrafts?.[q.id] || '';
            const res = state.interviewResults?.[q.id];
            const isRoleRelevant = q.roleTags.includes(role.id);
            return `
              <article class="card stack-md">
                <div class="row-between">
                  <span class="pill ${isRoleRelevant ? 'pill-accent' : ''}">${isRoleRelevant ? `Recommended for ${UI.escapeHtml(role.title)}` : UI.escapeHtml(q.type)}</span>
                  <span class="pill">${UI.escapeHtml(q.type)}</span>
                </div>

                <div style="font-size:14.5px;font-weight:650;line-height:1.45;">"${UI.escapeHtml(q.question)}"</div>

                <div>
                  <label class="field-label">Your STAR Response</label>
                  <textarea class="textarea" data-interview-input="${UI.escapeHtml(q.id)}" placeholder="Situation -> Task -> YOUR Action -> Quantified Result...">${UI.escapeHtml(draft)}</textarea>
                </div>

                <div class="row-between">
                  <button class="btn btn-primary btn-sm" data-eval-interview="${UI.escapeHtml(q.id)}">✦ Score STAR & Keywords</button>
                  <span style="font-size:11.5px;color:var(--ink-soft);">Target: 90–150 words</span>
                </div>

                ${res ? `
                  <div class="card-subtle" style="font-size:12.5px;">
                    <div class="row-between" style="margin-bottom:6px;">
                      <strong>Interview Scorecard</strong>
                      <span class="fit-score-badge">${res.score}/100</span>
                    </div>
                    <div class="tag-row" style="margin-bottom:8px;">
                      <span class="pill ${res.starBreakdown.situation ? 'pill-emerald' : 'pill-rose'}">Situation ${res.starBreakdown.situation ? '✓' : 'Missing'}</span>
                      <span class="pill ${res.starBreakdown.action ? 'pill-emerald' : 'pill-rose'}">Action ${res.starBreakdown.action ? '✓' : 'Missing'}</span>
                      <span class="pill ${res.starBreakdown.result ? 'pill-emerald' : 'pill-rose'}">Quantified Result ${res.starBreakdown.result ? '✓' : 'Missing'}</span>
                    </div>
                    <p style="margin:0;">${UI.escapeHtml(res.feedback)}</p>
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </section>
      ` : ''}
    `;
  }

  /* ==================== VIEW: SHOWCASE ==================== */
  function renderShowcaseView() {
    const profile = state.profile;
    const role = Engine.getRoleById(profile.northStarRoleId);
    const projects = profile.projects || [];

    return `
      <section class="card no-print">
        <div class="row-between" style="flex-wrap:wrap;gap:12px;">
          <div>
            <h2 class="card-title">Proof-of-Work Portfolio Studio</h2>
            <p class="card-subtitle">Recruiters trust shipped evidence over buzzword resumes. Build quantified case studies & export cleanly.</p>
          </div>
          <div class="tag-row">
            <button class="btn btn-sm ${state.showcasePreviewMode ? 'btn-primary' : ''}" id="btnTogglePortfolioPreview">
              ${state.showcasePreviewMode ? '← Back to Studio Editor' : '👁 Public Portfolio Preview'}
            </button>
            <button class="btn btn-sm" id="btnPrintPortfolio">🖨 Print / Save PDF</button>
            <button class="btn btn-sm" id="btnExportPortfolioJson">⬇ Export JSON</button>
          </div>
        </div>
      </section>

      ${state.showcasePreviewMode ? `
        <section class="card" style="padding:28px;">
          <div style="border-bottom:1px solid var(--border);padding-bottom:18px;margin-bottom:20px;">
            <div class="pill pill-accent" style="margin-bottom:8px;">Target Role: ${UI.escapeHtml(role.title)}</div>
            <h1 style="margin:0 0 4px;font-size:26px;">${UI.escapeHtml(profile.name)}</h1>
            <div style="font-size:14px;color:var(--ink-muted);">${UI.escapeHtml(profile.major)} · ${UI.escapeHtml(profile.year)}</div>
            <p style="margin:10px 0 0;font-size:14px;max-width:740px;">${UI.escapeHtml(profile.bio)}</p>
          </div>

          <h3 style="margin:0 0 12px;font-size:15px;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-soft);">Verified Skills</h3>
          <div class="tag-row" style="margin-bottom:22px;">
            ${Object.entries(profile.skills || {})
              .filter(([, lv]) => lv >= 2)
              .sort((a, b) => b[1] - a[1])
              .map(([sid, lv]) => `<span class="pill pill-emerald">${UI.escapeHtml(UI.skillName(sid))} · Lv ${lv}/4</span>`)
              .join('') || '<span class="muted">Add skills in Upskill Studio</span>'}
          </div>

          <h3 style="margin:0 0 12px;font-size:15px;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-soft);">Flagship Proof of Work</h3>
          <div class="stack-md">
            ${projects.map((p) => `
              <div class="card-subtle">
                <div class="row-between" style="flex-wrap:wrap;gap:8px;">
                  <div>
                    <strong style="font-size:16px;">${UI.escapeHtml(p.title)}</strong>
                    <div style="font-size:13px;color:var(--ink-soft);">${UI.escapeHtml(p.tagline || '')}</div>
                  </div>
                  ${UI.safeUrl(p.demoUrl) ? `<a class="btn btn-sm" href="${UI.escapeHtml(UI.safeUrl(p.demoUrl))}" target="_blank" rel="noopener noreferrer">View Artifact ↗</a>` : ''}
                </div>
                <ul style="margin:10px 0;padding-left:18px;font-size:13.5px;">
                  ${(p.polishedBullets && p.polishedBullets.length ? p.polishedBullets : [p.approach, p.impact]).filter(Boolean).map((b) => `<li>${UI.escapeHtml(b)}</li>`).join('')}
                </ul>
                <div class="tag-row">
                  ${(p.skills || []).map((sid) => `<span class="pill pill-accent">${UI.escapeHtml(UI.skillName(sid))}</span>`).join('')}
                </div>
              </div>
            `).join('') || '<div class="empty-state">No projects published yet. Switch back to Studio Editor to add your first artifact.</div>'}
          </div>
        </section>
      ` : `
        <section class="grid-hub">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Add New Proof-of-Work Project</h2>
                <p class="card-subtitle">Describe what you built—our AI Bullet Polisher formats it into XYZ resume language.</p>
              </div>
            </div>

            <form id="projectForm" class="stack-sm">
              <div class="grid-2">
                <div>
                  <label class="field-label" for="projTitle">Project Title *</label>
                  <input class="input" id="projTitle" required placeholder="e.g. CourseFlow AI Planner" />
                </div>
                <div>
                  <label class="field-label" for="projUrl">Live Demo or GitHub URL</label>
                  <input class="input" id="projUrl" placeholder="https://github.com/..." />
                </div>
              </div>

              <div>
                <label class="field-label" for="projTagline">One-Line Summary</label>
                <input class="input" id="projTagline" placeholder="e.g. Interactive degree audit planner built for 200+ freshmen" />
              </div>

              <div>
                <label class="field-label" for="projProblem">Problem You Solved *</label>
                <textarea class="textarea" id="projProblem" style="min-height:64px;" required placeholder="What real bottleneck did users face?"></textarea>
              </div>

              <div>
                <label class="field-label" for="projApproach">Technical / Design Approach *</label>
                <textarea class="textarea" id="projApproach" style="min-height:64px;" required placeholder="How did you build or validate it?"></textarea>
              </div>

              <div>
                <label class="field-label" for="projImpact">Quantified Impact *</label>
                <input class="input" id="projImpact" required placeholder="e.g. Cut advising prep time by 60% across 120 student tests" />
              </div>

              <div>
                <label class="field-label">Verified Skill Tags (select up to 5)</label>
                <div class="tag-row" id="projSkillPicker" style="max-height:110px;overflow-y:auto;padding:8px;border:1px solid var(--border);border-radius:var(--radius-sm);">
                  ${Data.SKILLS_CATALOG.map((s) => `
                    <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;padding:3px 8px;background:var(--surface-2);border-radius:999px;cursor:pointer;">
                      <input type="checkbox" name="projSkills" value="${UI.escapeHtml(s.id)}" />
                      <span>${UI.escapeHtml(s.name)}</span>
                    </label>
                  `).join('')}
                </div>
              </div>

              <div class="row-between" style="padding-top:6px;">
                <button class="btn" type="button" id="btnPreviewPolish">✦ Preview AI XYZ Bullets</button>
                <button class="btn btn-primary" type="submit">Publish to Showcase (+120 XP)</button>
              </div>

              <div id="polishPreviewBox" class="card-subtle" style="display:none;font-size:12.5px;"></div>
            </form>
          </div>

          <div class="stack-md">
            <div class="card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">Your Published Artifacts (${projects.length})</h2>
                  <p class="card-subtitle">Each artifact boosts your Clarity Score & Opportunity Match</p>
                </div>
              </div>

              <div class="stack-md">
                ${projects.length === 0 ? '<div class="empty-state">No projects yet. Publish your first build on the left!</div>' : ''}
                ${projects.map((p) => `
                  <article class="card-subtle stack-sm">
                    <div class="row-between" style="align-items:flex-start;">
                      <div>
                        <strong style="font-size:15px;">${UI.escapeHtml(p.title)}</strong>
                        <div style="font-size:12px;color:var(--ink-soft);">${UI.escapeHtml(p.tagline || '')}</div>
                      </div>
                      <button class="btn btn-sm btn-ghost" data-delete-project="${UI.escapeHtml(p.id)}" title="Remove project">🗑</button>
                    </div>

                    <div style="font-size:12.5px;">
                      <strong>Polished Resume Bullets:</strong>
                      <ul style="margin:5px 0 0;padding-left:18px;">
                        ${(p.polishedBullets || []).map((b) => `<li>${UI.escapeHtml(b)}</li>`).join('')}
                      </ul>
                    </div>

                    <div class="row-between" style="flex-wrap:wrap;gap:8px;">
                      <div class="tag-row">
                        ${(p.skills || []).map((sid) => `<span class="pill pill-accent">${UI.escapeHtml(UI.skillName(sid))}</span>`).join('')}
                      </div>
                      <div class="tag-row">
                        <button class="btn btn-sm" data-repolish-project="${UI.escapeHtml(p.id)}">✦ Re-Polish</button>
                        ${UI.safeUrl(p.demoUrl) ? `<a class="btn btn-sm" href="${UI.escapeHtml(UI.safeUrl(p.demoUrl))}" target="_blank" rel="noopener noreferrer">Link ↗</a>` : ''}
                      </div>
                    </div>
                  </article>
                `).join('')}
              </div>
            </div>
          </div>
        </section>
      `}
    `;
  }

  /* ==================== VIEW: OPPORTUNITIES ==================== */
  function renderOpportunitiesView() {
    const profile = state.profile;
    const allMatches = Engine.matchOpportunities(profile);
    const types = ['All', 'Internship', 'Fellowship', 'Hackathon', 'Research', 'New Grad / APM'];
    const query = (state.oppSearch || '').trim().toLowerCase();

    const filtered = allMatches.filter((m) => {
      const typeOk = state.oppTypeFilter === 'All' || m.opp.type === state.oppTypeFilter;
      const textOk = !query
        || m.opp.title.toLowerCase().includes(query)
        || m.opp.org.toLowerCase().includes(query)
        || m.opp.track.toLowerCase().includes(query)
        || m.opp.summary.toLowerCase().includes(query);
      return typeOk && textOk;
    });

    const statuses = ['', 'Saved', 'Tailoring', 'Applied', 'Interviewing'];

    return `
      <section class="card">
        <div class="row-between" style="flex-wrap:wrap;gap:12px;margin-bottom:12px;">
          <div>
            <h2 class="card-title">Smart Opportunity Radar</h2>
            <p class="card-subtitle">Sorted live by your skills and Showcase artifacts. Spot missing skills and close them in one click.</p>
          </div>
          <input class="input" id="oppSearchInput" style="max-width:280px;" type="search" value="${UI.escapeHtml(state.oppSearch || '')}" placeholder="Search role, org, or track..." />
        </div>

        <div class="tag-row">
          ${types.map((t) => `
            <button class="btn btn-sm ${state.oppTypeFilter === t ? 'btn-primary' : ''}" data-opp-type="${UI.escapeHtml(t)}">${UI.escapeHtml(t)}</button>
          `).join('')}
        </div>
      </section>

      <section class="grid-2">
        ${filtered.length === 0 ? '<div class="empty-state" style="grid-column:1/-1;">No matching opportunities found. Clear your filters above.</div>' : ''}
        ${filtered.map((m) => {
          const o = m.opp;
          const appStatus = profile.applications?.[o.id] || '';
          return `
            <article class="card stack-sm">
              <div class="row-between" style="align-items:flex-start;">
                <div>
                  <div class="tag-row" style="margin-bottom:6px;">
                    <span class="pill pill-cyan">${UI.escapeHtml(o.type)}</span>
                    <span class="pill">${UI.escapeHtml(o.track)}</span>
                    ${appStatus ? `<span class="pill pill-emerald">${UI.escapeHtml(appStatus)}</span>` : ''}
                  </div>
                  <h3 style="margin:0;font-size:16px;">${UI.escapeHtml(o.title)}</h3>
                  <div style="font-size:12.5px;color:var(--ink-soft);">${UI.escapeHtml(o.org)} · ${UI.escapeHtml(o.location)}</div>
                </div>
                <div class="fit-score-badge">${m.matchPct}% Match</div>
              </div>

              <p style="margin:0;font-size:13px;color:var(--ink-muted);">${UI.escapeHtml(o.summary)}</p>

              <div class="row-between" style="font-size:12px;color:var(--ink-soft);">
                <span><strong>Comp:</strong> ${UI.escapeHtml(o.compensation)}</span>
                <span><strong>Deadline:</strong> ${UI.escapeHtml(o.deadline)}</span>
              </div>

              <div>
                <div style="font-size:11.5px;font-weight:650;margin-bottom:5px;">Skill Coverage</div>
                <div class="tag-row">
                  ${m.matchedRequired.map((sid) => `<span class="pill pill-emerald">✓ ${UI.escapeHtml(UI.skillName(sid))}</span>`).join('')}
                  ${m.missingRequired.map((sid) => `<span class="pill pill-amber">Gap: ${UI.escapeHtml(UI.skillName(sid))}</span>`).join('')}
                </div>
              </div>

              <div class="row-between" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--border);flex-wrap:wrap;gap:8px;">
                <select class="select" style="width:auto;padding:6px 10px;font-size:12px;" data-opp-status="${UI.escapeHtml(o.id)}" aria-label="Application status">
                  ${statuses.map((s) => `<option value="${UI.escapeHtml(s)}" ${appStatus === s ? 'selected' : ''}>${s ? `Status: ${s}` : 'Track Application...'}</option>`).join('')}
                </select>

                <div class="tag-row">
                  ${m.missingRequired.length > 0 ? `<button class="btn btn-sm" data-go-route="learn">Close Gaps</button>` : ''}
                  <button class="btn btn-sm btn-primary" data-draft-outreach="${UI.escapeHtml(o.id)}">✦ Draft Outreach</button>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `;
  }

  /* ==================== MODALS ==================== */
  function openModal(html) {
    const backdrop = document.getElementById('modalBackdrop');
    const panel = document.getElementById('modalPanel');
    panel.innerHTML = html;
    backdrop.classList.add('open');
  }

  function closeModal() {
    document.getElementById('modalBackdrop')?.classList.remove('open');
  }

  function openModuleModal(moduleId) {
    const mod = Data.LEARNING_MODULES.find((m) => m.id === moduleId);
    if (!mod) return;
    const isDone = (state.profile.completedModules || []).includes(mod.id);
    const skillMeta = Engine.getSkillMeta(mod.skillId);

    openModal(`
      <div class="row-between" style="margin-bottom:10px;">
        <span class="pill pill-accent">${UI.escapeHtml(mod.level)} · ${UI.escapeHtml(mod.duration)} · +${mod.xp} XP</span>
        <button class="btn btn-sm" data-close-modal="1">✕</button>
      </div>
      <h2 style="margin:0 0 6px;font-size:20px;">${UI.escapeHtml(mod.title)}</h2>
      <p style="margin:0 0 14px;font-size:13.5px;color:var(--ink-muted);">${UI.escapeHtml(mod.summary)}</p>

      <div class="card-subtle" style="margin-bottom:14px;">
        <strong style="font-size:13px;">Core Mental Models & Takeaways (${UI.escapeHtml(skillMeta.name)})</strong>
        <ul style="margin:8px 0 0;padding-left:18px;font-size:13px;display:flex;flex-direction:column;gap:6px;">
          ${mod.takeaways.map((t) => `<li>${UI.escapeHtml(t)}</li>`).join('')}
        </ul>
      </div>

      <div class="card-subtle" style="margin-bottom:16px;">
        <strong style="font-size:13px;">Actionable Practice Resources</strong>
        <ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px;color:var(--ink-muted);">
          ${mod.resources.map((r) => `<li>${UI.escapeHtml(r)}</li>`).join('')}
        </ul>
      </div>

      <form id="moduleQuizForm" data-quiz-module="${UI.escapeHtml(mod.id)}" class="stack-md">
        <strong style="font-size:14px;">Knowledge Check ${isDone ? '(Completed ✓)' : '(Pass to earn XP & Skill Boost)'}</strong>
        ${mod.quiz.map((q, qi) => `
          <div class="card-subtle">
            <div style="font-weight:650;font-size:13px;margin-bottom:8px;">${qi + 1}. ${UI.escapeHtml(q.q)}</div>
            <div class="stack-sm">
              ${q.options.map((opt, oi) => `
                <label style="display:flex;align-items:flex-start;gap:8px;font-size:13px;cursor:pointer;">
                  <input type="radio" name="q_${qi}" value="${oi}" required />
                  <span>${UI.escapeHtml(opt)}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `).join('')}
        <div id="quizResultBox"></div>
        <div class="row-between">
          <button class="btn" type="button" data-close-modal="1">Close</button>
          <button class="btn btn-primary" type="submit">Submit Knowledge Check</button>
        </div>
      </form>
    `);
  }

  function openOutreachModal(oppId) {
    const matches = Engine.matchOpportunities(state.profile);
    const match = matches.find((m) => m.opp.id === oppId);
    if (!match) return;

    openModal(`
      <div class="row-between" style="margin-bottom:10px;">
        <span class="pill pill-accent">${match.matchPct}% Profile Match</span>
        <button class="btn btn-sm" data-close-modal="1">✕</button>
      </div>
      <h2 style="margin:0 0 4px;font-size:19px;">Tailored Outreach Note</h2>
      <p style="margin:0 0 12px;font-size:13px;color:var(--ink-soft);">${UI.escapeHtml(match.opp.title)} @ ${UI.escapeHtml(match.opp.org)}</p>

      <label class="field-label" for="outreachTextarea">Ready to customize & send (LinkedIn / Email / Application Note)</label>
      <textarea class="textarea" id="outreachTextarea" style="min-height:120px;">${UI.escapeHtml(match.outreachPitch)}</textarea>

      <div class="row-between" style="margin-top:14px;">
        <button class="btn" type="button" data-close-modal="1">Close</button>
        <div class="tag-row">
          <button class="btn" type="button" id="btnCopyOutreach">📋 Copy Pitch</button>
          <button class="btn btn-emerald" type="button" data-mark-applied="${UI.escapeHtml(oppId)}">Mark as Applied ✓</button>
        </div>
      </div>
    `);
  }

  function openPersonaModal() {
    openModal(`
      <div class="row-between" style="margin-bottom:10px;">
        <span class="pill pill-accent">Switch Student Persona or Start Fresh</span>
        <button class="btn btn-sm" data-close-modal="1">✕</button>
      </div>
      <h2 style="margin:0 0 6px;font-size:20px;">Choose a CareerOS Profile</h2>
      <p style="margin:0 0 14px;font-size:13px;color:var(--ink-soft);">Explore realistic student journeys instantly, or create your own custom profile.</p>

      <div class="stack-sm" style="margin-bottom:18px;">
        ${Data.PERSONAS.map((p) => {
          const active = state.profile.id === p.id;
          return `
            <div class="card-subtle row-between" style="border-color:${active ? 'var(--accent)' : 'var(--border)'};">
              <div>
                <div style="font-weight:700;font-size:14px;">${UI.escapeHtml(p.name)} ${active ? '<span class="pill pill-accent">Active</span>' : ''}</div>
                <div style="font-size:12.5px;color:var(--ink-muted);">${UI.escapeHtml(p.headline)}</div>
                <div style="font-size:11.5px;color:var(--ink-soft);margin-top:2px;">${UI.escapeHtml(p.bio)}</div>
              </div>
              <button class="btn btn-sm ${active ? '' : 'btn-primary'}" data-load-persona="${UI.escapeHtml(p.id)}">${active ? 'Reload' : 'Load'}</button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card-subtle">
        <strong style="font-size:14px;display:block;margin-bottom:8px;">Or Start Fresh (Custom Student Profile)</strong>
        <form id="customProfileForm" class="stack-sm">
          <div class="grid-2">
            <input class="input" id="newStudentName" required placeholder="Your Name" />
            <input class="input" id="newStudentMajor" required placeholder="Major (e.g. CS, Econ, Bio)" />
          </div>
          <div class="grid-2">
            <input class="input" id="newStudentYear" placeholder="Year (e.g. Junior)" value="Sophomore" />
            <input class="input" id="newStudentInterests" placeholder="Interests (e.g. ai, data, design)" />
          </div>
          <button class="btn btn-primary" type="submit">Create My CareerOS Profile →</button>
        </form>
      </div>
    `);
  }

  function openSettingsModal() {
    const cfg = state.aiSettings || {};
    openModal(`
      <div class="row-between" style="margin-bottom:10px;">
        <span class="pill pill-accent">CareerOS Settings & BYO AI Key</span>
        <button class="btn btn-sm" data-close-modal="1">✕</button>
      </div>
      <h2 style="margin:0 0 6px;font-size:20px;">AI Copilot & Data Management</h2>
      <p style="margin:0 0 14px;font-size:13px;color:var(--ink-soft);">CareerOS runs 100% offline with its built-in Intelligence Engine. Optionally connect your own browser-stored Gemini or OpenAI key for live generative coaching.</p>

      <form id="settingsForm" class="stack-sm" style="margin-bottom:18px;">
        <div>
          <label class="field-label" for="aiProvider">AI Copilot Mode</label>
          <select class="select" id="aiProvider">
            <option value="local" ${cfg.provider === 'local' ? 'selected' : ''}>CareerOS Built-in Engine (Offline, Instant, Zero Key)</option>
            <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini Live API (BYO Key)</option>
            <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>OpenAI-Compatible Live API (BYO Key)</option>
          </select>
        </div>
        <div class="grid-2">
          <div>
            <label class="field-label" for="aiModel">Model Name</label>
            <input class="input" id="aiModel" value="${UI.escapeHtml(cfg.model || 'gemini-2.5-flash')}" placeholder="gemini-2.5-flash or gpt-4o-mini" />
          </div>
          <div>
            <label class="field-label" for="aiApiKey">API Key (Stored Locally Only)</label>
            <input class="input" id="aiApiKey" type="password" value="${UI.escapeHtml(cfg.apiKey || '')}" placeholder="Optional API key" />
          </div>
        </div>
        <div>
          <label class="field-label" for="aiEndpoint">Custom OpenAI-Compatible Endpoint (optional)</label>
          <input class="input" id="aiEndpoint" value="${UI.escapeHtml(cfg.endpoint || '')}" placeholder="https://api.openai.com/v1/chat/completions" />
        </div>
        <button class="btn btn-primary" type="submit">Save AI Settings</button>
      </form>

      <div class="card-subtle row-between" style="flex-wrap:wrap;gap:10px;">
        <div style="font-size:12.5px;">
          <strong>Workspace Data</strong>
          <div class="muted">Export backup or reset to initial state</div>
        </div>
        <div class="tag-row">
          <button class="btn btn-sm" id="btnExportState">⬇ Export Backup</button>
          <button class="btn btn-sm" id="btnResetDemo" style="color:var(--rose);">↺ Reset CareerOS</button>
        </div>
      </div>
    `);
  }

  /* ==================== COPILOT DRAWER ==================== */
  function renderCopilotMessages() {
    const container = document.getElementById('copilotMessages');
    if (!container) return;
    container.innerHTML = state.copilotHistory
      .map((msg) => {
        if (msg.role === 'user') {
          return `<div class="chat-bubble user">${UI.escapeHtml(msg.text)}</div>`;
        }
        return `
          <div class="chat-bubble assistant">
            ${UI.renderMarkdown(msg.text)}
            <div class="chat-meta">${UI.escapeHtml(msg.meta || 'CareerOS')}</div>
          </div>
        `;
      })
      .join('');
    container.scrollTop = container.scrollHeight;
  }

  function openCopilotDrawer() {
    document.getElementById('copilotBackdrop')?.classList.add('open');
    document.getElementById('copilotDrawer')?.classList.add('open');
    renderCopilotMessages();
    setTimeout(() => document.getElementById('copilotInput')?.focus(), 80);
  }

  function closeCopilotDrawer() {
    document.getElementById('copilotBackdrop')?.classList.remove('open');
    document.getElementById('copilotDrawer')?.classList.remove('open');
  }

  async function submitCopilotPrompt(promptText) {
    const clean = String(promptText || '').trim();
    if (!clean) return;

    state.copilotHistory.push({ role: 'user', text: clean });
    state.copilotHistory.push({ role: 'assistant', text: '*Thinking across your profile, skill gaps, and opportunities...*', meta: 'CareerOS' });
    renderCopilotMessages();

    const result = await Engine.askCopilot(clean, state);
    state.copilotHistory[state.copilotHistory.length - 1] = {
      role: 'assistant',
      text: result.text,
      meta: result.mode
    };
    saveState();
    renderCopilotMessages();
  }

  /* ==================== MAIN RENDER & EVENTS ==================== */
  function renderWorkspace() {
    const root = document.getElementById('workspaceRoot');
    if (!root) return;

    let html = '';
    if (state.route === 'hub') html = renderHubView();
    else if (state.route === 'discover') html = renderDiscoverView();
    else if (state.route === 'learn') html = renderLearnView();
    else if (state.route === 'upskill') html = renderUpskillView();
    else if (state.route === 'showcase') html = renderShowcaseView();
    else if (state.route === 'opportunities') html = renderOpportunitiesView();
    else html = renderHubView();

    root.innerHTML = html;
  }

  function renderApp() {
    applyTheme();
    renderSidebarAndTopbar();
    renderWorkspace();
  }

  function bindEvents() {
    document.getElementById('navList')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-route]');
      if (btn) setRoute(btn.dataset.route);
    });

    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
      document.getElementById('osSidebar')?.classList.toggle('open');
    });

    document.getElementById('btnThemeToggle')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });

    document.getElementById('btnOpenCopilot')?.addEventListener('click', openCopilotDrawer);
    document.getElementById('btnCloseCopilot')?.addEventListener('click', closeCopilotDrawer);
    document.getElementById('copilotBackdrop')?.addEventListener('click', closeCopilotDrawer);
    document.getElementById('btnCopilotSettings')?.addEventListener('click', () => {
      closeCopilotDrawer();
      openSettingsModal();
    });

    document.getElementById('btnSwitchPersona')?.addEventListener('click', openPersonaModal);
    document.getElementById('btnSettings')?.addEventListener('click', openSettingsModal);

    document.querySelectorAll('[data-copilot-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => submitCopilotPrompt(btn.dataset.copilotPrompt));
    });

    document.getElementById('copilotForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('copilotInput');
      const val = input.value;
      input.value = '';
      submitCopilotPrompt(val);
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCopilotDrawer();
      } else if (e.key === 'Escape') {
        closeCopilotDrawer();
        closeModal();
      }
    });

    // Global Workspace Click Delegation
    document.getElementById('workspaceRoot')?.addEventListener('click', (e) => {
      const goBtn = e.target.closest('[data-go-route]');
      if (goBtn) {
        setRoute(goBtn.dataset.goRoute);
        return;
      }

      const discFilter = e.target.closest('[data-discover-filter]');
      if (discFilter) {
        state.discoverFilter = discFilter.dataset.discoverFilter;
        saveState();
        renderWorkspace();
        return;
      }

      const nsBtn = e.target.closest('[data-set-northstar]');
      if (nsBtn) {
        state.profile.northStarRoleId = nsBtn.dataset.setNorthstar;
        const role = Engine.getRoleById(state.profile.northStarRoleId);
        saveState();
        renderApp();
        showToast(`North Star updated to ${role.title}`);
        return;
      }

      const learnFilterBtn = e.target.closest('[data-learn-filter]');
      if (learnFilterBtn) {
        state.learnFilter = learnFilterBtn.dataset.learnFilter;
        saveState();
        renderWorkspace();
        return;
      }

      const modBtn = e.target.closest('[data-open-module]');
      if (modBtn) {
        openModuleModal(modBtn.dataset.openModule);
        return;
      }

      const upTab = e.target.closest('[data-upskill-tab]');
      if (upTab) {
        state.upskillTab = upTab.dataset.upskillTab;
        saveState();
        renderWorkspace();
        return;
      }

      const catBtn = e.target.closest('[data-skill-cat]');
      if (catBtn) {
        state.skillCategoryFilter = catBtn.dataset.skillCat;
        saveState();
        renderWorkspace();
        return;
      }

      const skillBtn = e.target.closest('[data-set-skill]');
      if (skillBtn) {
        const sid = skillBtn.dataset.setSkill;
        const lv = Number(skillBtn.dataset.skillLevel);
        state.profile.skills = state.profile.skills || {};
        state.profile.skills[sid] = lv;
        saveState();
        renderApp();
        showToast(`${UI.skillName(sid)} set to Lv ${lv}`);
        return;
      }

      const evalLabBtn = e.target.closest('[data-eval-lab]');
      if (evalLabBtn) {
        const labId = evalLabBtn.dataset.evalLab;
        const lab = Data.PRACTICE_LABS.find((l) => l.id === labId);
        if (!lab) return;
        const draft = state.labDrafts?.[labId] || '';
        const res = Engine.evaluateLabSubmission(lab, draft);
        state.labResults[labId] = res;
        if (res.passed && !(state.profile.completedLabs || []).includes(labId)) {
          state.profile.completedLabs = [...(state.profile.completedLabs || []), labId];
          state.profile.xp = (state.profile.xp || 0) + lab.xp;
          state.profile.skills = state.profile.skills || {};
          state.profile.skills[lab.skillId] = Math.max(state.profile.skills[lab.skillId] || 0, 3);
          showToast(`Lab Passed! +${lab.xp} XP & ${UI.skillName(lab.skillId)} boosted`);
        }
        saveState();
        renderApp();
        return;
      }

      const sampleBtn = e.target.closest('[data-toggle-sample]');
      if (sampleBtn) {
        const box = document.getElementById(`sample-${sampleBtn.dataset.toggleSample}`);
        if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
        return;
      }

      const evalIntBtn = e.target.closest('[data-eval-interview]');
      if (evalIntBtn) {
        const qId = evalIntBtn.dataset.evalInterview;
        const qObj = Data.INTERVIEW_BANK.find((q) => q.id === qId);
        if (!qObj) return;
        const draft = state.interviewDrafts?.[qId] || '';
        state.interviewResults[qId] = Engine.evaluateInterviewResponse(qObj, draft);
        saveState();
        renderWorkspace();
        return;
      }

      if (e.target.closest('#btnTogglePortfolioPreview')) {
        state.showcasePreviewMode = !state.showcasePreviewMode;
        saveState();
        renderWorkspace();
        return;
      }

      if (e.target.closest('#btnPrintPortfolio')) {
        state.showcasePreviewMode = true;
        renderWorkspace();
        setTimeout(() => window.print(), 100);
        return;
      }

      if (e.target.closest('#btnExportPortfolioJson')) {
        downloadJson(`careeros-portfolio-${(state.profile.name || 'student').toLowerCase().replace(/\s+/g, '-')}.json`, {
          profile: state.profile,
          exportedAt: new Date().toISOString()
        });
        showToast('Portfolio JSON exported');
        return;
      }

      if (e.target.closest('#btnPreviewPolish')) {
        const raw = collectProjectFormData();
        const role = Engine.getRoleById(state.profile.northStarRoleId);
        const polished = Engine.polishProjectStory(raw, role);
        const box = document.getElementById('polishPreviewBox');
        if (box) {
          box.style.display = 'block';
          box.innerHTML = `
            <strong>AI XYZ Bullets Preview:</strong>
            <ul style="margin:6px 0;padding-left:18px;">
              ${polished.bullets.map((b) => `<li>${UI.escapeHtml(b)}</li>`).join('')}
            </ul>
            <div style="color:var(--accent);font-weight:600;">${UI.escapeHtml(polished.coachTip)}</div>
          `;
        }
        return;
      }

      const delProjBtn = e.target.closest('[data-delete-project]');
      if (delProjBtn) {
        const pid = delProjBtn.dataset.deleteProject;
        state.profile.projects = (state.profile.projects || []).filter((p) => p.id !== pid);
        saveState();
        renderApp();
        showToast('Project removed from Showcase');
        return;
      }

      const repolishBtn = e.target.closest('[data-repolish-project]');
      if (repolishBtn) {
        const pid = repolishBtn.dataset.repolishProject;
        const proj = (state.profile.projects || []).find((p) => p.id === pid);
        if (!proj) return;
        const role = Engine.getRoleById(state.profile.northStarRoleId);
        proj.polishedBullets = Engine.polishProjectStory(proj, role).bullets;
        saveState();
        renderWorkspace();
        showToast(`Bullets refreshed for ${role.title}`);
        return;
      }

      const oppTypeBtn = e.target.closest('[data-opp-type]');
      if (oppTypeBtn) {
        state.oppTypeFilter = oppTypeBtn.dataset.oppType;
        saveState();
        renderWorkspace();
        return;
      }

      const outreachBtn = e.target.closest('[data-draft-outreach]');
      if (outreachBtn) {
        openOutreachModal(outreachBtn.dataset.draftOutreach);
      }
    });

    function refreshDiscoverLive() {
      const fits = Engine.computeRoleFits(state.profile);
      const filteredFits = state.discoverFilter === 'All'
        ? fits
        : fits.filter((f) => f.role.cluster === state.discoverFilter);
      const topPanel = document.getElementById('discoverTopPanel');
      const roleGrid = document.getElementById('discoverRoleGrid');
      if (topPanel) topPanel.innerHTML = renderDiscoverTopPanel(state.profile, fits);
      if (roleGrid) roleGrid.innerHTML = renderDiscoverRoleCards(state.profile, filteredFits);
      renderSidebarAndTopbar();
    }

    // Workspace Input / Change / Submit Delegation
    document.getElementById('workspaceRoot')?.addEventListener('input', (e) => {
      const slider = e.target.closest('[data-trait-slider]');
      if (slider) {
        const key = slider.dataset.traitSlider;
        state.profile.traits = state.profile.traits || {};
        state.profile.traits[key] = Number(slider.value);
        const valEl = document.querySelector(`[data-trait-value="${key}"]`);
        if (valEl) valEl.textContent = `${slider.value}/100`;
        saveState();
        refreshDiscoverLive();
        return;
      }

      if (e.target.id === 'inputMajor') {
        state.profile.major = e.target.value;
        saveState();
        refreshDiscoverLive();
        return;
      }

      if (e.target.id === 'inputInterests') {
        state.profile.interests = e.target.value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        saveState();
        refreshDiscoverLive();
        return;
      }

      const labInput = e.target.closest('[data-lab-input]');
      if (labInput) {
        state.labDrafts[labInput.dataset.labInput] = labInput.value;
        saveState();
        return;
      }

      const intInput = e.target.closest('[data-interview-input]');
      if (intInput) {
        state.interviewDrafts[intInput.dataset.interviewInput] = intInput.value;
        saveState();
        return;
      }

      if (e.target.id === 'oppSearchInput') {
        state.oppSearch = e.target.value;
        saveState();
        renderWorkspace();
        const searchEl = document.getElementById('oppSearchInput');
        if (searchEl) {
          searchEl.focus();
          searchEl.setSelectionRange(searchEl.value.length, searchEl.value.length);
        }
      }
    });

    document.getElementById('workspaceRoot')?.addEventListener('change', (e) => {
      const oppSelect = e.target.closest('[data-opp-status]');
      if (oppSelect) {
        const oppId = oppSelect.dataset.oppStatus;
        state.profile.applications = state.profile.applications || {};
        if (oppSelect.value) state.profile.applications[oppId] = oppSelect.value;
        else delete state.profile.applications[oppId];
        saveState();
        renderApp();
        showToast(oppSelect.value ? `Application marked: ${oppSelect.value}` : 'Application status cleared');
      }
    });

    document.getElementById('workspaceRoot')?.addEventListener('submit', (e) => {
      if (e.target.id === 'projectForm') {
        e.preventDefault();
        const raw = collectProjectFormData();
        const role = Engine.getRoleById(state.profile.northStarRoleId);
        const polished = Engine.polishProjectStory(raw, role);
        const newProject = {
          id: `proj-${Date.now()}`,
          ...raw,
          polishedBullets: polished.bullets
        };
        state.profile.projects = [newProject, ...(state.profile.projects || [])];
        state.profile.xp = (state.profile.xp || 0) + 120;
        state.profile.skills = state.profile.skills || {};
        raw.skills.forEach((sid) => {
          state.profile.skills[sid] = Math.max(state.profile.skills[sid] || 0, 2);
        });
        saveState();
        renderApp();
        showToast('Project published to Showcase! +120 XP');
      }
    });

    // Modal Delegation
    const modalBackdrop = document.getElementById('modalBackdrop');
    modalBackdrop?.addEventListener('click', (e) => {
      if (e.target === modalBackdrop || e.target.closest('[data-close-modal]')) {
        closeModal();
        return;
      }

      const personaBtn = e.target.closest('[data-load-persona]');
      if (personaBtn) {
        const found = Data.PERSONAS.find((p) => p.id === personaBtn.dataset.loadPersona);
        if (found) {
          state.profile = clone(found);
          state.labDrafts = {};
          state.labResults = {};
          state.interviewDrafts = {};
          state.interviewResults = {};
          saveState();
          closeModal();
          renderApp();
          showToast(`Loaded ${found.name}'s CareerOS profile`);
        }
        return;
      }

      if (e.target.closest('#btnCopyOutreach')) {
        const ta = document.getElementById('outreachTextarea');
        if (ta) {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(ta.value).then(() => showToast('Outreach note copied!')).catch(() => {
              ta.select();
              document.execCommand('copy');
              showToast('Outreach note copied!');
            });
          } else {
            ta.select();
            document.execCommand('copy');
            showToast('Outreach note copied!');
          }
        }
        return;
      }

      const applyBtn = e.target.closest('[data-mark-applied]');
      if (applyBtn) {
        state.profile.applications = state.profile.applications || {};
        state.profile.applications[applyBtn.dataset.markApplied] = 'Applied';
        saveState();
        closeModal();
        renderApp();
        showToast('Opportunity marked as Applied!');
        return;
      }

      if (e.target.closest('#btnExportState')) {
        downloadJson('careeros-full-backup.json', state);
        showToast('Full CareerOS backup downloaded');
        return;
      }

      if (e.target.closest('#btnResetDemo')) {
        state = createDefaultState();
        saveState();
        closeModal();
        renderApp();
        showToast('CareerOS reset to default');
      }
    });

    modalBackdrop?.addEventListener('submit', (e) => {
      if (e.target.id === 'moduleQuizForm') {
        e.preventDefault();
        const modId = e.target.dataset.quizModule;
        const mod = Data.LEARNING_MODULES.find((m) => m.id === modId);
        if (!mod) return;

        let correctCount = 0;
        const explanations = [];
        mod.quiz.forEach((q, idx) => {
          const picked = e.target.querySelector(`input[name="q_${idx}"]:checked`);
          const val = picked ? Number(picked.value) : -1;
          const ok = val === q.correct;
          if (ok) correctCount += 1;
          explanations.push(`${ok ? '✓' : '✗'} Q${idx + 1}: ${q.explanation}`);
        });

        const passed = correctCount === mod.quiz.length;
        const resBox = document.getElementById('quizResultBox');
        if (resBox) {
          resBox.innerHTML = `
            <div class="card-subtle" style="border-color:${passed ? 'var(--emerald)' : 'var(--amber)'};font-size:12.5px;">
              <strong>${passed ? `Passed! (${correctCount}/${mod.quiz.length})` : `Score: ${correctCount}/${mod.quiz.length} — Review & Retry`}</strong>
              <ul style="margin:6px 0 0;padding-left:18px;">
                ${explanations.map((ex) => `<li>${UI.escapeHtml(ex)}</li>`).join('')}
              </ul>
            </div>
          `;
        }

        if (passed && !(state.profile.completedModules || []).includes(mod.id)) {
          state.profile.completedModules = [...(state.profile.completedModules || []), mod.id];
          state.profile.xp = (state.profile.xp || 0) + mod.xp;
          state.profile.skills = state.profile.skills || {};
          state.profile.skills[mod.skillId] = Math.max(state.profile.skills[mod.skillId] || 0, 3);
          saveState();
          renderApp();
          showToast(`Module Complete! +${mod.xp} XP & ${UI.skillName(mod.skillId)} boosted`);
        }
        return;
      }

      if (e.target.id === 'customProfileForm') {
        e.preventDefault();
        const name = document.getElementById('newStudentName').value.trim();
        const major = document.getElementById('newStudentMajor').value.trim();
        const year = document.getElementById('newStudentYear').value.trim() || 'Student';
        const interests = document.getElementById('newStudentInterests').value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        state.profile = {
          id: `custom-${Date.now()}`,
          name,
          headline: `${major} • ${year}`,
          year,
          major,
          bio: `${year} studying ${major}, using CareerOS to go from career confusion to clarity.`,
          northStarRoleId: 'ai-product-engineer',
          traits: { analytical: 65, creative: 65, systems: 60, people: 65, research: 55, shipping: 70 },
          interests,
          skills: { git: 1, storytelling: 2 },
          completedModules: [],
          completedLabs: [],
          xp: 50,
          streakDays: 1,
          projects: [],
          applications: {}
        };
        const topFit = Engine.computeRoleFits(state.profile)[0];
        if (topFit) state.profile.northStarRoleId = topFit.role.id;
        saveState();
        closeModal();
        setRoute('discover');
        showToast(`Welcome to CareerOS, ${name}! Tune your diagnostic below.`);
        return;
      }

      if (e.target.id === 'settingsForm') {
        e.preventDefault();
        state.aiSettings = {
          provider: document.getElementById('aiProvider').value,
          model: document.getElementById('aiModel').value.trim() || 'gemini-2.5-flash',
          apiKey: document.getElementById('aiApiKey').value.trim(),
          endpoint: document.getElementById('aiEndpoint').value.trim()
        };
        saveState();
        closeModal();
        renderSidebarAndTopbar();
        showToast('AI Copilot settings saved');
      }
    });
  }

  function collectProjectFormData() {
    const checkedSkills = Array.from(document.querySelectorAll('input[name="projSkills"]:checked'))
      .map((el) => el.value)
      .slice(0, 5);
    return {
      title: document.getElementById('projTitle')?.value.trim() || '',
      demoUrl: document.getElementById('projUrl')?.value.trim() || '',
      tagline: document.getElementById('projTagline')?.value.trim() || '',
      problem: document.getElementById('projProblem')?.value.trim() || '',
      approach: document.getElementById('projApproach')?.value.trim() || '',
      impact: document.getElementById('projImpact')?.value.trim() || '',
      skills: checkedSkills
    };
  }

  function downloadJson(filename, payload) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderApp();
    bindEvents();
  });
})(window);
