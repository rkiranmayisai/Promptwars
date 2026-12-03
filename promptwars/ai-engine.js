/**
 * CareerOS Intelligence Engine
 * Deterministic multi-factor matching, adaptive roadmaps, STAR/XYZ polishing,
 * mock interview scoring, and optional BYO-key Gemini / OpenAI Live Copilot.
 */
(function (global) {
  'use strict';

  const TRAIT_KEYS = ['analytical', 'creative', 'systems', 'people', 'research', 'shipping'];

  function getSkillMeta(skillId) {
    return global.CareerOSData.SKILLS_CATALOG.find((s) => s.id === skillId) || {
      id: skillId,
      name: skillId,
      category: 'General',
      levelDesc: ''
    };
  }

  function getRoleById(roleId) {
    return global.CareerOSData.CAREER_ROLES.find((r) => r.id === roleId) || global.CareerOSData.CAREER_ROLES[0];
  }

  function computeSkillReadiness(profile, role) {
    const userSkills = profile.skills || {};
    const coreEntries = Object.entries(role.coreSkills || {});
    const bonusEntries = Object.entries(role.bonusSkills || {});

    let coreEarned = 0;
    let coreTotal = 0;
    const metSkills = [];
    const gapSkills = [];

    coreEntries.forEach(([skillId, targetLevel]) => {
      const current = Number(userSkills[skillId] || 0);
      coreTotal += targetLevel;
      coreEarned += Math.min(current, targetLevel);
      if (current >= targetLevel) {
        metSkills.push({ skillId, current, target: targetLevel, kind: 'core' });
      } else {
        gapSkills.push({
          skillId,
          current,
          target: targetLevel,
          deficit: targetLevel - current,
          kind: 'core'
        });
      }
    });

    let bonusEarned = 0;
    let bonusTotal = 0;
    bonusEntries.forEach(([skillId, targetLevel]) => {
      const current = Number(userSkills[skillId] || 0);
      bonusTotal += targetLevel;
      bonusEarned += Math.min(current, targetLevel);
      if (current >= targetLevel) {
        metSkills.push({ skillId, current, target: targetLevel, kind: 'bonus' });
      }
    });

    const corePct = coreTotal > 0 ? (coreEarned / coreTotal) * 100 : 0;
    const bonusPct = bonusTotal > 0 ? (bonusEarned / bonusTotal) * 100 : 0;
    const weightedPct = Math.round(corePct * 0.82 + bonusPct * 0.18);

    gapSkills.sort((a, b) => b.deficit - a.deficit);

    return {
      readinessPct: Math.min(100, Math.max(0, weightedPct)),
      metSkills,
      gapSkills
    };
  }

  function computeTraitFit(userTraits, roleTraits) {
    const u = userTraits || {};
    let totalDiff = 0;
    const strongAlignments = [];

    TRAIT_KEYS.forEach((key) => {
      const uv = Number(u[key] ?? 50);
      const rv = Number(roleTraits[key] ?? 50);
      const diff = Math.abs(uv - rv);
      totalDiff += diff;
      if (diff <= 16 && rv >= 68) {
        strongAlignments.push(key);
      }
    });

    const avgDiff = totalDiff / TRAIT_KEYS.length;
    const score = Math.max(25, Math.min(99, Math.round(100 - avgDiff * 1.1)));
    return { score, strongAlignments };
  }

  function computeRoleFits(profile) {
    const interests = (profile.interests || []).map((t) => String(t).toLowerCase().trim()).filter(Boolean);
    const majorText = String(profile.major || '').toLowerCase();

    return global.CareerOSData.CAREER_ROLES.map((role) => {
      const traitResult = computeTraitFit(profile.traits, role.traits);
      const skillResult = computeSkillReadiness(profile, role);

      let interestHits = 0;
      const matchedKeywords = [];
      (role.keywords || []).forEach((kw) => {
        const hitInterest = interests.some((i) => i.includes(kw) || kw.includes(i));
        const hitMajor = majorText.includes(kw);
        if (hitInterest || hitMajor) {
          interestHits += 1;
          matchedKeywords.push(kw);
        }
      });

      const interestScore = Math.min(100, 42 + interestHits * 15);
      const overallFit = Math.round(
        traitResult.score * 0.45 + skillResult.readinessPct * 0.35 + interestScore * 0.2
      );

      const topGap = skillResult.gapSkills[0]
        ? `${getSkillMeta(skillResult.gapSkills[0].skillId).name} (Lv ${skillResult.gapSkills[0].current} -> ${skillResult.gapSkills[0].target})`
        : 'All core skills at target — build flagship Proof of Work';

      const reasons = [];
      if (traitResult.strongAlignments.length > 0) {
        reasons.push(`Strong trait match on ${traitResult.strongAlignments.slice(0, 2).join(' & ')}`);
      }
      if (matchedKeywords.length > 0) {
        reasons.push(`Matches interests: ${matchedKeywords.slice(0, 3).join(', ')}`);
      }
      if (skillResult.metSkills.length > 0) {
        reasons.push(`${skillResult.metSkills.length} role skills already at or above target`);
      }
      if (reasons.length === 0) {
        reasons.push('Balanced exploratory fit based on your current profile');
      }

      return {
        role,
        overallFit: Math.min(99, Math.max(20, overallFit)),
        traitScore: traitResult.score,
        skillReadiness: skillResult.readinessPct,
        metSkills: skillResult.metSkills,
        gapSkills: skillResult.gapSkills,
        topGap,
        reasons
      };
    }).sort((a, b) => b.overallFit - a.overallFit);
  }

  function computeClarityScore(profile) {
    const role = getRoleById(profile.northStarRoleId);
    const readiness = computeSkillReadiness(profile, role);

    const hasNorthStar = profile.northStarRoleId ? 20 : 0;
    const skillSignal = Math.round((readiness.readinessPct / 100) * 35);
    const moduleCount = (profile.completedModules || []).length;
    const labCount = (profile.completedLabs || []).length;
    const learningSignal = Math.min(20, moduleCount * 5 + labCount * 6);
    const projectCount = (profile.projects || []).length;
    const showcaseSignal = Math.min(15, projectCount * 8);
    const activeApps = Object.keys(profile.applications || {}).length;
    const opportunitySignal = Math.min(10, activeApps * 4);

    const total = Math.min(100, hasNorthStar + skillSignal + learningSignal + showcaseSignal + opportunitySignal);

    let stageLabel = 'Exploring Direction';
    if (total >= 80) stageLabel = 'Launch & Offer Ready';
    else if (total >= 60) stageLabel = 'Building Proof of Work';
    else if (total >= 38) stageLabel = 'Focused Skill Sprint';

    return {
      score: total,
      stageLabel,
      readinessPct: readiness.readinessPct,
      breakdown: {
        direction: hasNorthStar,
        skills: skillSignal,
        learning: learningSignal,
        showcase: showcaseSignal,
        opportunities: opportunitySignal
      }
    };
  }

  function generateAdaptiveRoadmap(profile, role) {
    const targetRole = role || getRoleById(profile.northStarRoleId);
    const readiness = computeSkillReadiness(profile, targetRole);
    const completedMods = new Set(profile.completedModules || []);
    const completedLabs = new Set(profile.completedLabs || []);
    const allModules = global.CareerOSData.LEARNING_MODULES;
    const allLabs = global.CareerOSData.PRACTICE_LABS;

    const coreSkillIds = new Set(Object.keys(targetRole.coreSkills || {}));
    const bonusSkillIds = new Set(Object.keys(targetRole.bonusSkills || {}));

    const recommendedModules = allModules
      .map((mod) => {
        const isCore = coreSkillIds.has(mod.skillId);
        const isBonus = bonusSkillIds.has(mod.skillId);
        const gapEntry = readiness.gapSkills.find((g) => g.skillId === mod.skillId);
        const priority = (gapEntry ? gapEntry.deficit * 10 : 0) + (isCore ? 8 : isBonus ? 4 : 1);
        return {
          module: mod,
          priority,
          isCore,
          isCompleted: completedMods.has(mod.id),
          reason: gapEntry
            ? `Closes ${getSkillMeta(mod.skillId).name} gap (Lv ${gapEntry.current} -> ${gapEntry.target})`
            : isCore
            ? `Reinforces core ${targetRole.title} competency`
            : 'High-leverage career clarity & storytelling skill'
        };
      })
      .sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted) || b.priority - a.priority);

    const recommendedLabs = allLabs
      .map((lab) => ({
        lab,
        isRelevant: coreSkillIds.has(lab.skillId) || bonusSkillIds.has(lab.skillId),
        isCompleted: completedLabs.has(lab.id)
      }))
      .sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted) || Number(b.isRelevant) - Number(a.isRelevant));

    const phases = [
      {
        id: 'phase-1',
        phase: 'Phase 1 · Clarify & Baseline',
        status: completedMods.has('mod-clarity-compass') ? 'Done' : 'Active',
        goal: `Lock in your ${targetRole.title} focus and audit your current skill baseline.`,
        items: [
          'Review Day-in-the-Life & Myth vs Reality in Discover',
          'Complete Career Clarity Compass module',
          `Audit top skill gaps: ${readiness.gapSkills.slice(0, 2).map((g) => getSkillMeta(g.skillId).name).join(', ') || 'None — ready to build!'}`
        ]
      },
      {
        id: 'phase-2',
        phase: 'Phase 2 · Close Priority Skill Gaps',
        status: readiness.readinessPct >= 75 ? 'Done' : 'Next',
        goal: 'Raise core competencies to target internship/new-grad thresholds.',
        items: readiness.gapSkills.slice(0, 3).map((g) => {
          const meta = getSkillMeta(g.skillId);
          return `Level up ${meta.name}: Lv ${g.current} -> Lv ${g.target} (${meta.levelDesc})`;
        })
      },
      {
        id: 'phase-3',
        phase: 'Phase 3 · Proof-of-Work Artifacts',
        status: (profile.projects || []).length >= 2 ? 'Done' : 'Upcoming',
        goal: 'Ship tangible projects and pass hands-on practice labs recruiters can verify.',
        items: [
          `Complete ${recommendedLabs[0]?.lab.title || 'a role practice lab'} in Upskill`,
          `Publish 2 flagship case studies in Showcase tagged with ${Object.keys(targetRole.coreSkills).slice(0, 3).map((id) => getSkillMeta(id).name).join(', ')}`,
          'Polish STAR/XYZ resume bullets with quantified impact metrics'
        ]
      },
      {
        id: 'phase-4',
        phase: 'Phase 4 · Targeted Opportunities & Interviews',
        status: Object.keys(profile.applications || {}).length >= 2 ? 'In Progress' : 'Upcoming',
        goal: 'Apply selectively to high-fit roles with tailored proof-of-work outreach.',
        items: [
          'Practice 2 role-specific mock interview prompts in Upskill',
          'Target opportunities with >= 70% skill match in Opportunities',
          'Send project-backed outreach notes to hiring teams'
        ]
      }
    ];

    if (phases[1].items.length === 0) {
      phases[1].items = ['All core skills meet or exceed target levels! Advance directly to Practice Labs & Flagship Projects.'];
    }

    return {
      targetRole,
      readiness,
      phases,
      recommendedModules,
      recommendedLabs
    };
  }

  function polishProjectStory(rawProject, role) {
    const title = (rawProject.title || 'Untitled Project').trim();
    const problem = (rawProject.problem || 'Addressed a recurring student workflow bottleneck').trim();
    const approach = (rawProject.approach || 'Designed and shipped an end-to-end solution').trim();
    const impact = (rawProject.impact || 'Improved usability and reduced manual effort').trim();
    const skillNames = (rawProject.skills || []).map((id) => getSkillMeta(id).name);
    const stackText = skillNames.length > 0 ? skillNames.join(', ') : 'modern tooling';
    const roleTitle = role ? role.title : 'target tech roles';

    const cleanImpact = impact.replace(/\.$/, '');
    const cleanApproach = approach.replace(/\.$/, '').replace(/^(built|created|designed|developed)\s+/i, '');
    const cleanProblem = problem.replace(/\.$/, '');

    const bullet1 = `Built ${title} using ${stackText}, solving "${cleanProblem.charAt(0).toLowerCase() + cleanProblem.slice(1)}" and achieving ${cleanImpact.charAt(0).toLowerCase() + cleanImpact.slice(1)}.`;
    const bullet2 = `Architected ${cleanApproach.charAt(0).toLowerCase() + cleanApproach.slice(1)}; validated outcomes tailored for ${roleTitle} readiness.`;

    const hasNumber = /\d/.test(impact);
    const coachTip = hasNumber
      ? 'Strong quantified impact detected! Keep this metric right at the front of your resume bullet.'
      : 'Tip: Add a concrete number (users, % speedup, hours saved, accuracy score) to make recruiters stop scrolling.';

    return {
      bullets: [bullet1, bullet2],
      caseStudyPitch: `${title}: ${cleanProblem}. By leveraging ${stackText}, ${cleanApproach.toLowerCase()} — resulting in ${cleanImpact.toLowerCase()}.`,
      coachTip
    };
  }

  function evaluateLabSubmission(lab, submissionText) {
    const text = String(submissionText || '').trim();
    if (text.length < 30) {
      return {
        score: 25,
        passed: false,
        feedback: 'Your response is quite brief. Aim for 3–5 concrete sentences addressing the architectural tradeoffs, edge cases, and verification plan.',
        matchedCriteria: [],
        missingCriteria: lab.rubric
      };
    }

    const lower = text.toLowerCase();
    const matchedCriteria = [];
    const missingCriteria = [];

    const stopWords = new Set(['using', 'with', 'from', 'that', 'this', 'when', 'while', 'under', 'into', 'over', 'first', 'their', 'about']);
    lab.rubric.forEach((criterion) => {
      const tokens = criterion
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !stopWords.has(w));
      const hits = tokens.filter((t) => lower.includes(t)).length;
      if (hits >= 2 || (tokens.length <= 3 && hits >= 1)) {
        matchedCriteria.push(criterion);
      } else {
        missingCriteria.push(criterion);
      }
    });

    const ratio = lab.rubric.length > 0 ? matchedCriteria.length / lab.rubric.length : 1;
    const lengthBonus = Math.min(15, Math.floor(text.length / 45));
    const score = Math.min(100, Math.round(ratio * 85 + lengthBonus));
    const passed = score >= 65;

    return {
      score,
      passed,
      matchedCriteria,
      missingCriteria,
      feedback: passed
        ? `Strong submission (${score}/100)! You covered ${matchedCriteria.length} of ${lab.rubric.length} rubric pillars clearly.`
        : `Good start (${score}/100). Strengthen your answer by explicitly addressing the missing rubric points below, then re-submit to earn +${lab.xp} XP.`
    };
  }

  function evaluateInterviewResponse(questionObj, answerText) {
    const text = String(answerText || '').trim();
    if (text.length < 40) {
      return {
        score: 30,
        starBreakdown: { situation: false, action: false, result: false },
        keywordHits: [],
        feedback: 'Too short for a strong interview answer. Aim for 90–150 words covering Situation, your concrete Actions, and a quantified Result.'
      };
    }

    const lower = text.toLowerCase();
    const hasSituation = /(when|during|while|project|team|campus|intern|course|problem|users)/.test(lower);
    const hasAction = /(built|designed|implemented|debugged|led|tested|refactored|analyzed|created|wrote|prioritized|measured)/.test(lower);
    const hasResult = /(\d+%|\d+x|reduced|increased|improved|saved|shipped|adopted|completed|faster|latency)/.test(lower);

    const keywordHits = (questionObj.expectedKeywords || []).filter((kw) => lower.includes(kw));
    const starScore = (hasSituation ? 22 : 6) + (hasAction ? 28 : 8) + (hasResult ? 25 : 6);
    const kwScore = Math.min(25, keywordHits.length * 6);
    const score = Math.min(98, starScore + kwScore);

    const tips = [];
    if (!hasSituation) tips.push('Open with 1 crisp sentence setting the context and stakes.');
    if (!hasAction) tips.push('Highlight YOUR specific engineering/design decisions using active verbs.');
    if (!hasResult) tips.push('Close with a measurable outcome (e.g., % faster, users reached, error reduction).');
    if (keywordHits.length < 2) {
      tips.push(`Weave in domain signals like: ${(questionObj.expectedKeywords || []).slice(0, 4).join(', ')}.`);
    }

    return {
      score,
      starBreakdown: { situation: hasSituation, action: hasAction, result: hasResult },
      keywordHits,
      feedback: tips.length === 0
        ? `Interview-ready answer (${score}/100)! Clear STAR pacing, strong ownership, and concrete domain signal.`
        : `Score: ${score}/100. ${tips.join(' ')}`
    };
  }

  function matchOpportunities(profile) {
    const userSkills = profile.skills || {};
    const projects = profile.projects || [];
    const projectSkills = new Set(projects.flatMap((p) => p.skills || []));
    const northStar = getRoleById(profile.northStarRoleId);

    return global.CareerOSData.OPPORTUNITIES.map((opp) => {
      const req = opp.requiredSkills || [];
      const bonus = opp.bonusSkills || [];

      const matchedRequired = [];
      const missingRequired = [];

      req.forEach((s) => {
        if ((userSkills[s] || 0) >= 2 || projectSkills.has(s)) {
          matchedRequired.push(s);
        } else {
          missingRequired.push(s);
        }
      });

      const matchedBonus = bonus.filter((s) => (userSkills[s] || 0) >= 2 || projectSkills.has(s));

      const reqScore = req.length > 0 ? (matchedRequired.length / req.length) * 80 : 60;
      const bonusScore = bonus.length > 0 ? (matchedBonus.length / bonus.length) * 15 : 10;
      const trackBoost = opp.track === northStar.cluster || opp.track === 'All Tracks' ? 5 : 0;
      const matchPct = Math.min(99, Math.max(25, Math.round(reqScore + bonusScore + trackBoost)));

      const bestProject = projects[0];
      const projectSnippet = bestProject
        ? `Recently I shipped ${bestProject.title} (${bestProject.impact || bestProject.tagline}), building hands-on fluency in ${matchedRequired.slice(0, 3).map((id) => getSkillMeta(id).name).join(', ') || northStar.title}.`
        : `I am actively building proof-of-work projects around ${northStar.title} and mastering ${req.slice(0, 3).map((id) => getSkillMeta(id).name).join(', ')}.`;

      const outreachPitch = `Hi ${opp.org} team — I'm ${profile.name || 'a student builder'} (${profile.major || 'STEM'} • ${profile.year || 'Student'}), excited about the ${opp.title} role. ${projectSnippet} Would love to contribute to ${opp.org}'s mission and share a quick demo!`;

      return {
        opp,
        matchPct,
        matchedRequired,
        missingRequired,
        matchedBonus,
        outreachPitch
      };
    }).sort((a, b) => b.matchPct - a.matchPct);
  }

  function buildLocalCopilotReply(query, state) {
    const profile = state.profile;
    const role = getRoleById(profile.northStarRoleId);
    const fits = computeRoleFits(profile);
    const clarity = computeClarityScore(profile);
    const roadmap = generateAdaptiveRoadmap(profile, role);
    const matches = matchOpportunities(profile);
    const q = String(query || '').toLowerCase();

    if (q.includes('confus') || q.includes('career') || q.includes('which role') || q.includes('fit') || q.includes('discover')) {
      const top3 = fits.slice(0, 3);
      return [
        `### Career Clarity Diagnosis for ${profile.name}`,
        `Right now your **Clarity Score is ${clarity.score}/100** (${clarity.stageLabel}). Based on your traits and skills, your top 3 aligned paths are:`,
        ...top3.map((f, i) => `${i + 1}. **${f.role.title}** — **${f.overallFit}% fit** (${f.reasons[0]}; top gap: ${f.topGap})`),
        '',
        `**Clarity Move:** Commit to **${top3[0].role.title}** for a 14-day sprint rather than keeping 6 tabs open. Complete *${roadmap.recommendedModules[0]?.module.title}* next to validate if the day-to-day craft energizes you.`
      ].join('\n');
    }

    if (q.includes('plan') || q.includes('roadmap') || q.includes('30') || q.includes('learn') || q.includes('upskill')) {
      const topGaps = roadmap.readiness.gapSkills.slice(0, 3).map((g) => `- **${getSkillMeta(g.skillId).name}**: Lv ${g.current} -> Lv ${g.target}`);
      const nextMod = roadmap.recommendedModules.find((m) => !m.isCompleted);
      const nextLab = roadmap.recommendedLabs.find((l) => !l.isCompleted);
      return [
        `### Personalized 30-Day Sprint -> ${role.title}`,
        `Your current role readiness is **${roadmap.readiness.readinessPct}%**. Here is your highest-leverage sequence:`,
        '',
        `**Week 1–2 (Close Core Gaps):**`,
        ...(topGaps.length ? topGaps : ['- Your core skills already meet target! Focus on speed & depth.']),
        nextMod ? `- Start module: **${nextMod.module.title}** (${nextMod.module.duration})` : '- All current curriculum modules completed!',
        '',
        `**Week 3–4 (Proof of Work):**`,
        nextLab ? `- Pass Practice Lab: **${nextLab.lab.title}** (+${nextLab.lab.xp} XP)` : '- Practice labs cleared!',
        `- Publish 1 quantified case study in **Showcase** demonstrating ${Object.keys(role.coreSkills).slice(0, 2).map((id) => getSkillMeta(id).name).join(' & ')}.`
      ].join('\n');
    }

    if (q.includes('portfolio') || q.includes('resume') || q.includes('project') || q.includes('showcase') || q.includes('critique')) {
      const projects = profile.projects || [];
      if (projects.length === 0) {
        return [
          `### Portfolio & Proof-of-Work Audit`,
          `You currently have **0 projects** in Showcase. Recruiters hire evidence over coursework lists.`,
          `- Build a focused 1-weekend artifact solving a real campus/student pain point for **${role.title}**.`,
          `- Use the **Showcase AI Bullet Polisher** to turn your build into 2 quantified XYZ bullets.`
        ].join('\n');
      }
      const p = projects[0];
      const polished = polishProjectStory(p, role);
      return [
        `### Showcase Audit: ${p.title}`,
        `You have **${projects.length} project(s)** published. Here is how to sharpen **${p.title}** for **${role.title}** recruiters:`,
        `- **Suggested Bullet:** ${polished.bullets[0]}`,
        `- **Coaching Note:** ${polished.coachTip}`,
        projects.length < 2 ? `- **Next Unlock:** Add a second flagship project covering **${roadmap.readiness.gapSkills[0] ? getSkillMeta(roadmap.readiness.gapSkills[0].skillId).name : 'system reliability'}** to hit 2+ proof-of-work pieces.` : '- Great portfolio volume! Now tailor your outreach notes in **Opportunities**.'
      ].join('\n');
    }

    if (q.includes('job') || q.includes('intern') || q.includes('opportun') || q.includes('apply') || q.includes('match')) {
      const topOpps = matches.slice(0, 3);
      return [
        `### Top Opportunity Matches for ${profile.name}`,
        ...topOpps.map((m, idx) => `${idx + 1}. **${m.opp.title}** @ ${m.opp.org} — **${m.matchPct}% match** (${m.opp.type}, ${m.opp.compensation})${m.missingRequired.length ? ` · Missing: ${m.missingRequired.map((id) => getSkillMeta(id).name).join(', ')}` : ' · All core requirements met!'}`),
        '',
        `**Outreach Draft for #1 (${topOpps[0].opp.org}):**`,
        `> ${topOpps[0].outreachPitch}`
      ].join('\n');
    }

    if (q.includes('interview') || q.includes('prep') || q.includes('pitch')) {
      const promptObj = global.CareerOSData.INTERVIEW_BANK.find((b) => b.roleTags.includes(role.id)) || global.CareerOSData.INTERVIEW_BANK[0];
      return [
        `### Interview Prep for ${role.title}`,
        `Focus on concise **STAR** stories (20% context, 60% your technical/product actions, 20% quantified result).`,
        '',
        `**Warmup Question (${promptObj.type}):**`,
        `"${promptObj.question}"`,
        '',
        `Head to **Upskill -> Mock Interview Lab** to type your answer and get an instant STAR + keyword scorecard!`
      ].join('\n');
    }

    return [
      `### CareerOS Copilot Summary`,
      `- **North Star Role:** ${role.title} (**${roadmap.readiness.readinessPct}%** skill readiness)`,
      `- **Clarity Score:** ${clarity.score}/100 (${clarity.stageLabel})`,
      `- **Highest-Impact Next Action:** ${roadmap.readiness.gapSkills[0] ? `Close your ${getSkillMeta(roadmap.readiness.gapSkills[0].skillId).name} gap and complete "${roadmap.recommendedModules.find((m) => !m.isCompleted)?.module.title || 'a practice lab'}".` : `Apply to your top match: ${matches[0].opp.title} (${matches[0].matchPct}% fit).`}`,
      '',
      `Ask me about **career fit**, your **30-day plan**, **portfolio critique**, **internship matches**, or **interview prep**!`
    ].join('\n');
  }

  async function askCopilot(query, state) {
    const aiCfg = state.aiSettings || {};
    const localReply = buildLocalCopilotReply(query, state);

    if (!aiCfg.apiKey || aiCfg.provider === 'local') {
      return { text: localReply, mode: 'CareerOS Local Engine' };
    }

    const profile = state.profile;
    const role = getRoleById(profile.northStarRoleId);
    const clarity = computeClarityScore(profile);
    const systemContext = [
      'You are CareerOS Copilot, an incisive, encouraging AI career mentor for students.',
      `Student: ${profile.name}, ${profile.major}, ${profile.year}.`,
      `North Star Role: ${role.title}. Clarity Score: ${clarity.score}/100.`,
      `Skills: ${Object.entries(profile.skills || {}).map(([k, v]) => `${k}:${v}/4`).join(', ') || 'none yet'}.`,
      `Projects: ${(profile.projects || []).map((p) => p.title).join(', ') || 'none yet'}.`,
      'Give concise, concrete, actionable advice in markdown (under 180 words).'
    ].join('\n');

    try {
      if (aiCfg.provider === 'gemini') {
        const model = aiCfg.model || 'gemini-2.5-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(aiCfg.apiKey.trim())}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemContext}\n\nStudent Question: ${query}` }] }]
          })
        });
        if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { text, mode: `Gemini Live (${model})` };
      } else if (aiCfg.provider === 'openai') {
        const model = aiCfg.model || 'gpt-4o-mini';
        const endpoint = (aiCfg.endpoint || 'https://api.openai.com/v1/chat/completions').trim();
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${aiCfg.apiKey.trim()}`
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemContext },
              { role: 'user', content: query }
            ],
            temperature: 0.6
          })
        });
        if (!res.ok) throw new Error(`API HTTP ${res.status}`);
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return { text, mode: `Live LLM (${model})` };
      }
    } catch (err) {
      return {
        text: `${localReply}\n\n*(Live API fallback triggered: ${err.message})*`,
        mode: 'CareerOS Local Engine (Fallback)'
      };
    }

    return { text: localReply, mode: 'CareerOS Local Engine' };
  }

  global.CareerOSEngine = {
    TRAIT_KEYS,
    getSkillMeta,
    getRoleById,
    computeSkillReadiness,
    computeRoleFits,
    computeClarityScore,
    generateAdaptiveRoadmap,
    polishProjectStory,
    evaluateLabSubmission,
    evaluateInterviewResponse,
    matchOpportunities,
    askCopilot
  };
})(window);
