/**
 * CareerOS Knowledge Graph & Domain Data
 * Powers Discover, Learn, Upskill, Showcase, and Opportunities modules.
 */
(function (global) {
  'use strict';

  const SKILLS_CATALOG = [
    { id: 'python', name: 'Python', category: 'Engineering', levelDesc: 'Scripting, data pipelines, backend APIs' },
    { id: 'javascript', name: 'JavaScript / TS', category: 'Engineering', levelDesc: 'Modern web apps, async UI, Node' },
    { id: 'react', name: 'React & UI Systems', category: 'Engineering', levelDesc: 'Component architecture, state management' },
    { id: 'sql', name: 'SQL & Data Modeling', category: 'Data & AI', levelDesc: 'Relational queries, joins, analytics' },
    { id: 'git', name: 'Git & Collaboration', category: 'Engineering', levelDesc: 'Branching, PR reviews, CI workflows' },
    { id: 'apis', name: 'REST / GraphQL APIs', category: 'Engineering', levelDesc: 'API design, auth, integration' },
    { id: 'cloud', name: 'Cloud & Containers', category: 'Engineering', levelDesc: 'Docker, AWS/GCP basics, deployment' },
    { id: 'dsa', name: 'Algorithms & CS Core', category: 'Engineering', levelDesc: 'Data structures, complexity, debugging' },
    { id: 'ml', name: 'Machine Learning', category: 'Data & AI', levelDesc: 'Scikit-learn, evaluation, feature engineering' },
    { id: 'llms', name: 'LLM & Prompt Engineering', category: 'Data & AI', levelDesc: 'RAG, evals, tool use, agents' },
    { id: 'stats', name: 'Statistics & Experimentation', category: 'Data & AI', levelDesc: 'A/B testing, inference, probability' },
    { id: 'dataviz', name: 'Data Storytelling & Viz', category: 'Data & AI', levelDesc: 'Dashboards, executive metrics, clarity' },
    { id: 'figma', name: 'Figma & Prototyping', category: 'Product & Design', levelDesc: 'Wireframes, interactive flows, tokens' },
    { id: 'uxresearch', name: 'User Research', category: 'Product & Design', levelDesc: 'Interviews, usability tests, synthesis' },
    { id: 'designsys', name: 'Design Systems & A11y', category: 'Product & Design', levelDesc: 'WCAG accessibility, reusable components' },
    { id: 'prodstrategy', name: 'Product Thinking', category: 'Product & Design', levelDesc: 'Prioritization, PRDs, north-star metrics' },
    { id: 'security', name: 'App & Network Security', category: 'Security & Infra', levelDesc: 'OWASP, threat modeling, IAM' },
    { id: 'linux', name: 'Linux & Networking', category: 'Security & Infra', levelDesc: 'Shell, TCP/IP, logs, observability' },
    { id: 'bioinfo', name: 'Bioinformatics & Genomics', category: 'Domain Tracks', levelDesc: 'Sequence data, wet-to-dry lab tools' },
    { id: 'storytelling', name: 'Technical Communication', category: 'Core Professional', levelDesc: 'Docs, demos, crisp writing' },
    { id: 'interviewing', name: 'Structured Interviewing', category: 'Core Professional', levelDesc: 'STAR stories, whiteboard clarity' },
    { id: 'shipping', name: 'Rapid Prototyping', category: 'Core Professional', levelDesc: 'MVP scoping, shipping under ambiguity' }
  ];

  const CAREER_ROLES = [
    {
      id: 'ai-product-engineer',
      title: 'AI Product Engineer',
      cluster: 'Engineering & AI',
      tagline: 'Bridge user-facing web software and LLM capabilities into fast, reliable products.',
      salaryRange: '$95k – $155k (Entry / New Grad)',
      internPay: '$38 – $58 / hr',
      demandTrend: '+42% YoY Demand',
      traits: { analytical: 78, creative: 76, systems: 80, people: 65, research: 55, shipping: 95 },
      keywords: ['ai', 'web', 'product', 'startup', 'agents', 'apps', 'frontend', 'fullstack', 'ux', 'llm'],
      coreSkills: { javascript: 4, react: 3, apis: 3, llms: 4, python: 3, shipping: 4, git: 3 },
      bonusSkills: { prodstrategy: 3, dataviz: 2, cloud: 2 },
      dayInLife: [
        'Prototype an AI workflow in TypeScript/Python and build a clean streaming UI.',
        'Write automated eval sets to measure prompt accuracy, latency, and edge-case failure.',
        'Partner with designers to turn raw model outputs into intuitive interactive UX.'
      ],
      mythVsReality: {
        myth: 'You need a PhD in deep learning and math to build AI careers.',
        reality: 'Most AI product teams need engineers who can ship reliable UX, evals, APIs, and retrieval pipelines.'
      }
    },
    {
      id: 'fullstack-swe',
      title: 'Full-Stack Software Engineer',
      cluster: 'Engineering',
      tagline: 'Design and ship end-to-end applications from database schema to responsive UI.',
      salaryRange: '$90k – $145k (Entry / New Grad)',
      internPay: '$35 – $55 / hr',
      demandTrend: '+18% Steady Core Demand',
      traits: { analytical: 82, creative: 62, systems: 88, people: 58, research: 40, shipping: 90 },
      keywords: ['software', 'coding', 'web', 'backend', 'frontend', 'databases', 'apis', 'engineering'],
      coreSkills: { javascript: 4, react: 3, python: 3, sql: 3, apis: 4, git: 4, dsa: 3 },
      bonusSkills: { cloud: 3, security: 2, shipping: 3 },
      dayInLife: [
        'Design relational tables, build authenticated API endpoints, and connect frontend views.',
        'Review pull requests, debug production issues, and write integration tests.',
        'Break ambiguous feature specs into milestones with product managers.'
      ],
      mythVsReality: {
        myth: 'LeetCode alone gets you hired and keeps you successful.',
        reality: 'Algorithms open doors, while deployed projects, clean APIs, and debugging fluency win offers.'
      }
    },
    {
      id: 'data-scientist',
      title: 'Data Scientist & Decision Analyst',
      cluster: 'Data & AI',
      tagline: 'Turn messy datasets and experiments into high-leverage product and business decisions.',
      salaryRange: '$88k – $140k (Entry / New Grad)',
      internPay: '$34 – $52 / hr',
      demandTrend: '+24% Growth',
      traits: { analytical: 95, creative: 52, systems: 65, people: 72, research: 80, shipping: 68 },
      keywords: ['data', 'analytics', 'statistics', 'experiments', 'business', 'python', 'sql', 'insights'],
      coreSkills: { python: 4, sql: 4, stats: 4, ml: 3, dataviz: 4, storytelling: 4 },
      bonusSkills: { llms: 2, prodstrategy: 3, apis: 2 },
      dayInLife: [
        'Write SQL and Python notebooks to diagnose user retention or funnel drop-offs.',
        'Design A/B experiments, validate statistical power, and guard against bias.',
        'Present crisp visual narratives that help leadership make a clear call.'
      ],
      mythVsReality: {
        myth: 'Data scientists spend 90% of their week training deep neural networks.',
        reality: '80% of impact comes from framing the right question, clean SQL, experimentation, and clear storytelling.'
      }
    },
    {
      id: 'ml-engineer',
      title: 'Machine Learning Engineer',
      cluster: 'Data & AI',
      tagline: 'Train, evaluate, optimize, and deploy predictive models and AI pipelines at scale.',
      salaryRange: '$105k – $165k (Entry / New Grad)',
      internPay: '$42 – $62 / hr',
      demandTrend: '+36% High Growth',
      traits: { analytical: 94, creative: 48, systems: 92, people: 45, research: 86, shipping: 78 },
      keywords: ['ml', 'deep learning', 'models', 'pytorch', 'math', 'research', 'ai', 'algorithms'],
      coreSkills: { python: 4, ml: 4, stats: 4, dsa: 4, llms: 3, cloud: 3, git: 3 },
      bonusSkills: { sql: 3, linux: 3, apis: 3 },
      dayInLife: [
        'Build reproducible training & evaluation pipelines and track experiment metrics.',
        'Optimize inference latency, quantization, or retrieval quality in production.',
        'Read recent papers and translate promising ideas into measurable benchmarks.'
      ],
      mythVsReality: {
        myth: 'Jupyter notebooks are enough to be an ML Engineer.',
        reality: 'ML Engineering is 70% software & data engineering rigor, reproducibility, and evaluation.'
      }
    },
    {
      id: 'product-designer',
      title: 'Product & AI UX Designer',
      cluster: 'Product & Design',
      tagline: 'Craft intuitive interfaces, user flows, and human-centered AI experiences.',
      salaryRange: '$82k – $130k (Entry / New Grad)',
      internPay: '$30 – $48 / hr',
      demandTrend: '+21% Demand',
      traits: { analytical: 60, creative: 96, systems: 64, people: 88, research: 75, shipping: 82 },
      keywords: ['design', 'ui', 'ux', 'figma', 'empathy', 'visual', 'research', 'accessibility', 'creative'],
      coreSkills: { figma: 4, uxresearch: 4, designsys: 4, prodstrategy: 3, storytelling: 4 },
      bonusSkills: { react: 2, javascript: 2, dataviz: 2 },
      dayInLife: [
        'Conduct user interviews and map friction points across onboarding or core flows.',
        'Build interactive Figma prototypes and maintain accessible design tokens.',
        'Pair closely with engineers during implementation to polish micro-interactions.'
      ],
      mythVsReality: {
        myth: 'Product design is just making screens look aesthetic in Dribbble shots.',
        reality: 'Great design solves real user bottlenecks and proves its impact with usability evidence.'
      }
    },
    {
      id: 'product-manager',
      title: 'Associate Product Manager',
      cluster: 'Product & Strategy',
      tagline: 'Align user problems, engineering feasibility, and business strategy to ship what matters.',
      salaryRange: '$92k – $145k (Entry / New Grad)',
      internPay: '$36 – $54 / hr',
      demandTrend: '+19% Competitive Demand',
      traits: { analytical: 78, creative: 76, systems: 68, people: 95, research: 70, shipping: 88 },
      keywords: ['product', 'strategy', 'leadership', 'pm', 'business', 'roadmap', 'communication', 'users'],
      coreSkills: { prodstrategy: 4, uxresearch: 3, dataviz: 3, storytelling: 4, sql: 2, shipping: 4 },
      bonusSkills: { llms: 2, figma: 2, apis: 2 },
      dayInLife: [
        'Synthesize customer feedback and telemetry data to prioritize the next sprint.',
        'Write concise PRDs with clear success metrics, edge cases, and non-goals.',
        'Unblock engineering, design, and go-to-market teams ahead of launch.'
      ],
      mythVsReality: {
        myth: 'PMs are the "CEOs of the product" who boss engineers around.',
        reality: 'PMs have zero direct authority—influence comes from clarity, empathy, and evidence.'
      }
    },
    {
      id: 'cybersecurity-engineer',
      title: 'Cybersecurity & Cloud Defense Analyst',
      cluster: 'Security & Infra',
      tagline: 'Protect systems, audit vulnerabilities, and build resilient cloud architectures.',
      salaryRange: '$88k – $138k (Entry / New Grad)',
      internPay: '$33 – $50 / hr',
      demandTrend: '+33% Critical Demand',
      traits: { analytical: 90, creative: 58, systems: 94, people: 55, research: 74, shipping: 72 },
      keywords: ['security', 'cyber', 'network', 'linux', 'cloud', 'defense', 'privacy', 'hacking'],
      coreSkills: { security: 4, linux: 4, cloud: 3, apis: 3, python: 3, storytelling: 3 },
      bonusSkills: { git: 2, sql: 2, dsa: 2 },
      dayInLife: [
        'Review application code and cloud IAM configs for privilege escalation risks.',
        'Triage security alerts, analyze network logs, and write automated detection rules.',
        'Run threat modeling workshops with engineering teams before major launches.'
      ],
      mythVsReality: {
        myth: 'Cybersecurity is mostly red-team hacking in dark terminals.',
        reality: 'Most impactful roles blend cloud hardening, threat modeling, automation, and clear communication.'
      }
    },
    {
      id: 'bioinformatics-engineer',
      title: 'Bioinformatics & HealthTech Engineer',
      cluster: 'Domain & Science Tech',
      tagline: 'Apply computation, statistics, and AI to genomics, clinical data, and life sciences.',
      salaryRange: '$86k – $135k (Entry / New Grad)',
      internPay: '$30 – $48 / hr',
      demandTrend: '+27% Interdisciplinary Growth',
      traits: { analytical: 92, creative: 55, systems: 76, people: 62, research: 92, shipping: 70 },
      keywords: ['bio', 'biology', 'health', 'med', 'genomics', 'science', 'data', 'research', 'biotech'],
      coreSkills: { bioinfo: 4, python: 4, stats: 4, sql: 3, dataviz: 3, storytelling: 3 },
      bonusSkills: { ml: 3, linux: 3, git: 3 },
      dayInLife: [
        'Process sequencing or clinical cohorts with reproducible Python/R workflows.',
        'Validate statistical biomarkers and build interactive explorer dashboards for biologists.',
        'Collaborate across wet-lab scientists and software engineers.'
      ],
      mythVsReality: {
        myth: 'Biology majors are locked out of high-growth tech roles without switching degrees.',
        reality: 'Domain fluency in biology paired with Python, SQL, and stats makes you rare and highly sought after.'
      }
    },
    {
      id: 'cloud-devops-architect',
      title: 'Cloud & Platform Engineer',
      cluster: 'Security & Infra',
      tagline: 'Automate infrastructure, CI/CD pipelines, and reliable distributed deployments.',
      salaryRange: '$94k – $148k (Entry / New Grad)',
      internPay: '$36 – $54 / hr',
      demandTrend: '+26% Demand',
      traits: { analytical: 84, creative: 50, systems: 96, people: 58, research: 52, shipping: 86 },
      keywords: ['cloud', 'devops', 'docker', 'kubernetes', 'infra', 'linux', 'automation', 'backend'],
      coreSkills: { cloud: 4, linux: 4, git: 4, python: 3, security: 3, apis: 3 },
      bonusSkills: { sql: 2, javascript: 2, storytelling: 3 },
      dayInLife: [
        'Containerize services, configure CI/CD pipelines, and cut deployment times.',
        'Monitor latency, error budgets, and autoscaling policies during traffic spikes.',
        'Build internal developer platforms that help product engineers ship safely.'
      ],
      mythVsReality: {
        myth: 'DevOps is just fixing broken servers when things catch fire.',
        reality: 'Modern platform engineering is software engineering applied to developer velocity and reliability.'
      }
    },
    {
      id: 'devrel-solutions',
      title: 'Solutions & Developer Advocate',
      cluster: 'Product & Engineering',
      tagline: 'Empower developers through technical demos, sample apps, workshops, and customer architectures.',
      salaryRange: '$88k – $138k (Entry / New Grad)',
      internPay: '$32 – $48 / hr',
      demandTrend: '+22% Ecosystem Demand',
      traits: { analytical: 72, creative: 84, systems: 74, people: 96, research: 58, shipping: 86 },
      keywords: ['community', 'teaching', 'demos', 'speaking', 'apis', 'writing', 'solutions', 'developer'],
      coreSkills: { storytelling: 4, apis: 4, javascript: 3, python: 3, shipping: 4, git: 3 },
      bonusSkills: { llms: 3, react: 3, prodstrategy: 3 },
      dayInLife: [
        'Build open-source starter templates and crisp 5-minute quickstart guides.',
        'Debug integration issues with real customers and feed insights back to product teams.',
        'Run campus workshops, technical livestreams, and hackathon mentorship.'
      ],
      mythVsReality: {
        myth: 'Developer Relations is purely social media marketing.',
        reality: 'Top advocates are credible builders who translate complex APIs into effortless developer experiences.'
      }
    }
  ];

  const LEARNING_MODULES = [
    {
      id: 'mod-clarity-compass',
      title: 'Career Clarity Compass: Decoding Real Tech Roles',
      skillId: 'prodstrategy',
      duration: '15 min',
      level: 'Foundation',
      xp: 80,
      summary: 'Stop choosing careers by job title buzzwords. Map daily workflows, problem types, and energy fit.',
      takeaways: [
        'Evaluate roles across 3 axes: What artifacts you produce, who you collaborate with, and what feedback loop drives you.',
        'Separate "learning goals" (next 30 days) from "identity crisis" (next 10 years)—you only need your next strong step.',
        'Replace passive scrolling with 1-week "micro-sprints" that produce real proof of work.'
      ],
      resources: [
        'Exercise: Shadow 3 job postings and highlight actual verbs vs buzzwords',
        'Template: 30-Day Hypothesis Sprint Tracker'
      ],
      quiz: [
        {
          q: 'What is the fastest way to resolve career confusion between two roles?',
          options: [
            'Take 5 more personality quizzes before writing any code or designs',
            'Run a 1-week micro-project simulating the daily artifact of each role',
            'Apply to 100 random internships and see who replies'
          ],
          correct: 1,
          explanation: 'Building a small real artifact reveals whether you actually enjoy the day-to-day craft.'
        },
        {
          q: 'Which signal matters most when evaluating entry-level job descriptions?',
          options: [
            'The prestige of the job title alone',
            'The core tools, recurring workflows, and measurable outcomes listed',
            'Whether the company mentions "rockstar" or "ninja"'
          ],
          correct: 1,
          explanation: 'Workflows and outcomes tell you what you will actually spend 40 hours a week doing.'
        }
      ]
    },
    {
      id: 'mod-llm-evals',
      title: 'Applied LLMs, RAG & Automated Evals',
      skillId: 'llms',
      duration: '35 min',
      level: 'Core Mastery',
      xp: 140,
      summary: 'Move beyond basic prompting: structure tool calls, retrieval grounding, and deterministic eval harnesses.',
      takeaways: [
        'Prompting is only step 1; reliable AI products rely on structured JSON outputs, retrieval verification, and latency budgets.',
        'Always build a 20-case golden evaluation dataset before tuning prompts or swapping models.',
        'Design graceful fallbacks when confidence is low or context is missing so users never hit silent hallucinations.'
      ],
      resources: [
        'Pattern: Retrieval-Augmented Generation with citation verification',
        'Checklist: 5 failure modes in student AI projects (and fixes)'
      ],
      quiz: [
        {
          q: 'Before iterating on system prompts for an AI feature, what should an engineer build first?',
          options: [
            'A dark mode toggle',
            'A small golden evaluation set of representative inputs and expected criteria',
            'A custom pre-trained transformer from scratch'
          ],
          correct: 1,
          explanation: 'Without an eval set, prompt changes are guesswork and regressions go unnoticed.'
        },
        {
          q: 'Why should AI apps enforce structured JSON schemas for tool/UI outputs?',
          options: [
            'It makes the model parameter count larger',
            'It prevents parsing crashes and enables deterministic UI rendering',
            'It eliminates the need for error handling completely'
          ],
          correct: 1,
          explanation: 'Typed schemas let downstream code validate and render responses safely.'
        }
      ]
    },
    {
      id: 'mod-fullstack-apis',
      title: 'Clean REST APIs, Auth & State Architecture',
      skillId: 'apis',
      duration: '30 min',
      level: 'Core Mastery',
      xp: 120,
      summary: 'Design predictable endpoints, handle validation & errors cleanly, and connect frontend state without spaghetti.',
      takeaways: [
        'Use consistent resource naming, HTTP status codes (200/201/400/401/404/422), and typed error envelopes.',
        'Keep business logic out of UI components and route handlers—isolate pure domain functions for easy testing.',
        'Always handle loading, empty, and failure states explicitly in the UI.'
      ],
      resources: [
        'Guide: Designing REST contracts students can defend in interviews',
        'Pattern: Optimistic UI updates with rollback'
      ],
      quiz: [
        {
          q: 'Which status code best communicates invalid client input payload?',
          options: ['200 OK', '400 Bad Request / 422 Unprocessable Entity', '503 Service Unavailable'],
          correct: 1,
          explanation: '4xx codes signal client validation issues; 5xx indicates server failures.'
        },
        {
          q: 'Why isolate domain logic from UI rendering code?',
          options: [
            'So you can test business rules directly without spinning up a browser',
            'Because browsers cannot execute functions outside HTML',
            'To increase bundle size'
          ],
          correct: 0,
          explanation: 'Pure domain modules are modular, readable, and trivial to unit test.'
        }
      ]
    },
    {
      id: 'mod-sql-analytics',
      title: 'SQL Funnel Analysis & Decision Metrics',
      skillId: 'sql',
      duration: '25 min',
      level: 'Core Mastery',
      xp: 110,
      summary: 'Master CTEs, window functions, cohort retention, and translating query outputs into product decisions.',
      takeaways: [
        'Use Common Table Expressions (CTEs) to make multi-step analytics queries readable and peer-reviewable.',
        'Window functions (`ROW_NUMBER`, `LAG`, `SUM() OVER`) solve sessionization and retention cleanly without slow self-joins.',
        'Pair every metric with a guardrail metric (e.g., signups paired with Day-7 activation).'
      ],
      resources: [
        'Cheatsheet: Top 6 SQL Window Patterns in Technical Screens',
        'Case: Diagnosing a 15% drop in student onboarding'
      ],
      quiz: [
        {
          q: 'Which SQL feature computes a running total or per-user rank without collapsing rows?',
          options: ['GROUP BY', 'Window functions with OVER()', 'TRUNCATE'],
          correct: 1,
          explanation: 'Window functions aggregate across partitions while preserving individual row granularity.'
        },
        {
          q: 'Why pair a primary success metric with a guardrail metric?',
          options: [
            'To make the dashboard look busier',
            'To catch unintended regressions (e.g., higher clicks but worse retention)',
            'Because SQL requires two SELECT clauses'
          ],
          correct: 1,
          explanation: 'Guardrails prevent optimizing one vanity number at the expense of user value.'
        }
      ]
    },
    {
      id: 'mod-stats-ab',
      title: 'Applied Statistics & A/B Experimentation',
      skillId: 'stats',
      duration: '30 min',
      level: 'Core Mastery',
      xp: 120,
      summary: 'Avoid p-hacking, size samples properly, and explain confidence intervals to non-technical stakeholders.',
      takeaways: [
        'Define minimum detectable effect (MDE), power (typically 80%), and alpha before launching any experiment.',
        'Never peek and stop an A/B test early just because p < 0.05 on day 2—novelty effects and variance skew results.',
        'Report effect size + confidence interval, not just binary "significant / not significant".'
      ],
      resources: [
        'Walkthrough: Choosing between t-test, Mann-Whitney, and Chi-squared',
        'Playbook: Explaining p-values in plain English'
      ],
      quiz: [
        {
          q: 'What risk occurs if you repeatedly check an A/B test daily and stop the moment p < 0.05?',
          options: [
            'Inflated false positive rate (peeking problem)',
            'Guaranteed higher statistical power',
            'Automatic elimination of sample bias'
          ],
          correct: 0,
          explanation: 'Repeated peeking inflates Type I error far above 5%.'
        },
        {
          q: 'Why report confidence intervals alongside p-values?',
          options: [
            'To communicate the plausible magnitude and uncertainty of business impact',
            'Because p-values cannot be computed for percentages',
            'To hide negative results'
          ],
          correct: 0,
          explanation: 'A statistically significant 0.01% lift may not justify engineering cost; magnitude matters.'
        }
      ]
    },
    {
      id: 'mod-ux-case-study',
      title: 'Human-Centered UX Research & Case Studies',
      skillId: 'uxresearch',
      duration: '25 min',
      level: 'Core Mastery',
      xp: 110,
      summary: 'Run unbiased user interviews, synthesize insights into opportunity trees, and present portfolio rationale.',
      takeaways: [
        'Ask about past concrete behavior ("Walk me through the last time you...") instead of hypotheticals ("Would you use...?").',
        'Connect every UI change directly to an observed user friction point and a measurable task outcome.',
        'Recruiters skim portfolios in 45 seconds—lead with Before/After impact and key tradeoffs.'
      ],
      resources: [
        'Script: 5 non-leading student discovery questions',
        'Template: 3-Minute Case Study Storyboard'
      ],
      quiz: [
        {
          q: 'Which interview question yields the most reliable user signal?',
          options: [
            '"Would you pay $10/month for this cool AI feature?"',
            '"Tell me about the last time you struggled with this workflow—what did you do?"',
            '"Don’t you think this blue button looks cleaner?"'
          ],
          correct: 1,
          explanation: 'Past behavior reveals genuine pain and workarounds, whereas hypotheticals invite politeness bias.'
        },
        {
          q: 'What makes a design portfolio case study stand out to hiring managers?',
          options: [
            '200 sticky-note photos with no explanation of decisions',
            'Clear problem framing, explicit design tradeoffs, and measurable usability outcomes',
            'Only final dark-mode mockups without context'
          ],
          correct: 1,
          explanation: 'Hiring teams evaluate your decision-making and impact, not just visual polish.'
        }
      ]
    },
    {
      id: 'mod-security-owasp',
      title: 'Application Security, Auth & Threat Modeling',
      skillId: 'security',
      duration: '30 min',
      level: 'Core Mastery',
      xp: 130,
      summary: 'Spot XSS, SQLi, broken access control (IDOR), and secret leaks before attackers or code reviewers do.',
      takeaways: [
        'Broken Object Level Authorization (IDOR) is the #1 bug in student full-stack projects—always verify resource ownership server-side.',
        'Never concatenate untrusted strings into HTML or SQL; use parameterized queries and strict escaping.',
        'Run threat modeling with STRIDE early: Spoofing, Tampering, Repudiation, Information Disclosure, DoS, Elevation of Privilege.'
      ],
      resources: [
        'Lab Guide: OWASP Top 10 for Student Builders',
        'Checklist: Pre-deploy Security Hygiene'
      ],
      quiz: [
        {
          q: 'A student app loads `/api/notes/42` without checking if user #7 owns note #42. Which vulnerability is this?',
          options: ['CSS Injection', 'Broken Object Level Authorization (IDOR)', 'DNS Spoofing'],
          correct: 1,
          explanation: 'Failing to enforce per-object authorization lets any authenticated user access others’ records.'
        },
        {
          q: 'What is the safest defense against SQL injection?',
          options: [
            'Hiding the database port number',
            'Parameterized / prepared queries with bound parameters',
            'Checking for the word SELECT in lowercase only'
          ],
          correct: 1,
          explanation: 'Parameterized queries separate SQL code structure from user data.'
        }
      ]
    },
    {
      id: 'mod-bioinfo-pipelines',
      title: 'Reproducible Bioinformatics & Clinical Data Workflows',
      skillId: 'bioinfo',
      duration: '30 min',
      level: 'Specialization',
      xp: 130,
      summary: 'Bridge biology domain knowledge with clean Python pipelines, QC checks, and interactive visualization.',
      takeaways: [
        'Always check metadata alignment, batch effects, and missingness before running differential expression or models.',
        'Package notebooks into parameterized scripts with pinned environments so lab results stay reproducible.',
        'Communicate biological plausibility alongside p-values and fold-change thresholds.'
      ],
      resources: [
        'Guide: Translating Wet-Lab Experience into Tech & HealthTech Impact',
        'Mini-Project: Interactive Cohort QC Explorer'
      ],
      quiz: [
        {
          q: 'Why check for batch effects before interpreting biological clusters?',
          options: [
            'Sequencing run or sample prep differences can masquerade as biological signal',
            'Batch effects double the file size',
            'Python requires batch normalization for CSV parsing'
          ],
          correct: 0,
          explanation: 'Technical covariates often create false separation if uncorrected.'
        },
        {
          q: 'What bridges a biology student into HealthTech engineering roles fastest?',
          options: [
            'Memorizing more textbook taxonomy',
            'Building 2 reproducible Python/SQL projects using public biomedical datasets with clear visualizations',
            'Deleting biology from their resume completely'
          ],
          correct: 1,
          explanation: 'Domain knowledge + demonstrable data engineering proof of work is a major differentiator.'
        }
      ]
    },
    {
      id: 'mod-proof-of-work',
      title: 'Proof-of-Work Storytelling & Technical Interviews',
      skillId: 'storytelling',
      duration: '20 min',
      level: 'Launch Ready',
      xp: 100,
      summary: 'Convert class assignments and side projects into high-signal XYZ bullets, demos, and STAR stories.',
      takeaways: [
        'Use Google’s XYZ formula: Accomplished [X] as measured by [Y], by doing [Z].',
        'Include a 60-second demo GIF/video and architecture diagram in every repo README—recruiters rarely read raw code first.',
        'In behavioral interviews, spend 20% on Situation/Task, 60% on YOUR Action, and 20% on quantified Result.'
      ],
      resources: [
        'Formula: Turning "built a todo app" into high-signal engineering proof',
        'Checklist: 5-Minute Repo Polish'
      ],
      quiz: [
        {
          q: 'Which resume bullet demonstrates strongest ownership and clarity?',
          options: [
            '"Worked on backend with team using Python."',
            '"Reduced API p95 latency by 48% (420ms to 218ms) for 600+ campus users by indexing PostgreSQL queries and caching sessions."',
            '"Responsible for coding tasks and attending standups."'
          ],
          correct: 1,
          explanation: 'Specific action, technical mechanism, and measurable before/after result make impact undeniable.'
        },
        {
          q: 'In a STAR interview answer, which section deserves the majority of your speaking time?',
          options: ['Background Situation', 'Your specific Actions & technical tradeoffs', 'Company trivia'],
          correct: 1,
          explanation: 'Interviewers hire you for how you think, decide, and execute.'
        }
      ]
    }
  ];

  const PRACTICE_LABS = [
    {
      id: 'lab-ai-eval',
      title: 'Design an LLM Hallucination Guardrail',
      track: 'AI & Engineering',
      skillId: 'llms',
      difficulty: 'Intermediate',
      xp: 150,
      prompt: 'A campus advising chatbot invents nonexistent scholarship deadlines when asked about financial aid. Propose a 3-part architecture and evaluation plan to stop hallucinations while keeping latency under 2 seconds.',
      rubric: [
        'Uses retrieval grounding (RAG) from verified official documents with source citations',
        'Includes explicit fallback / refusal behavior when retrieval confidence is low',
        'Defines an automated evaluation set (e.g., unanswerable questions + citation accuracy metric)',
        'Addresses latency budget (caching, smaller router/classifier, or streaming)'
      ],
      sampleSolution: '1) Ground answers via hybrid RAG over official university aid PDFs with chunk metadata & mandatory inline citation IDs. 2) Add a groundedness check + explicit abstain rule ("I could not find a verified deadline—check finaid.edu"). 3) Build a 30-prompt eval harness including 10 adversarial unanswerable queries measuring citation precision and p95 latency (<1.8s via semantic cache).'
    },
    {
      id: 'lab-sql-funnel',
      title: 'Debug a Drop in Student Retention',
      track: 'Data & Analytics',
      skillId: 'sql',
      difficulty: 'Intermediate',
      xp: 140,
      prompt: 'Weekly signups rose 30%, yet Day-7 active students dropped from 42% to 26%. Outline the SQL/data cuts and 2 hypotheses you would test first before proposing any product redesign.',
      rubric: [
        'Segments retention by acquisition channel / cohort (e.g., low-intent ad vs organic)',
        'Breaks down onboarding funnel step-by-step (signup -> first action -> return)',
        'Checks data instrumentation / logging bugs as a first sanity step',
        'Proposes a clear follow-up validation or experiment'
      ],
      sampleSolution: 'First verify event tracking didn’t break after a release. Next segment Day-7 retention by acquisition source and device using cohort SQL queries—if a new campus campaign drove low-intent signups, overall % drops even if organic holds steady. Check step-level drop-off between Signup and First Roadmap Created to isolate friction, then test a guided 30-second starter template.'
    },
    {
      id: 'lab-ux-friction',
      title: 'Critique & Fix an Overwhelming Portfolio Page',
      track: 'Product & Design',
      skillId: 'figma',
      difficulty: 'Starter',
      xp: 120,
      prompt: 'A student portfolio homepage displays 14 tiny project thumbnails, a 4-paragraph biography, and 35 skill progress bars (e.g., "Python: 73%"). Identify the top UX issues and propose a high-conversion redesign.',
      rubric: [
        'Identifies cognitive overload / weak visual hierarchy (14 uncurated items)',
        'Flags arbitrary skill percentage bars as low-signal',
        'Recommends highlighting 2-3 flagship proof-of-work case studies with outcomes',
        'Includes clear role positioning and primary CTA (resume / contact / demo)'
      ],
      sampleSolution: 'Replace the wall of 14 tiles and meaningless 73% bars with a sharp 1-line positioning statement ("CS & Design junior building accessible AI tools"), 3 flagship case studies showing problem + visual + measurable outcome, and direct action links (Live Demo, GitHub, Resume PDF).'
    },
    {
      id: 'lab-sec-idor',
      title: 'Patch a Vulnerable Student Project Endpoint',
      track: 'Security & Cloud',
      skillId: 'security',
      difficulty: 'Intermediate',
      xp: 150,
      prompt: 'You inherit `GET /api/applications?studentId=123` which returns scholarship essays straight from SQL using string interpolation `SELECT * FROM apps WHERE student_id = ${req.query.studentId}`. Spot all vulnerabilities and write the secure remediation plan.',
      rubric: [
        'Identifies SQL Injection from string interpolation and specifies parameterized queries',
        'Identifies Broken Object Level Authorization / IDOR (trusting client-supplied studentId)',
        'Derives identity from verified server session/JWT rather than query params',
        'Mentions least-privilege fields / avoiding sensitive data over-exposure'
      ],
      sampleSolution: 'Two critical flaws: (1) SQL Injection via template interpolation -> fix with parameterized queries (`WHERE student_id = $1`). (2) IDOR -> never trust `req.query.studentId`; read the authenticated `req.user.id` from the verified session/JWT, enforce ownership checks, and select only required columns.'
    }
  ];

  const INTERVIEW_BANK = [
    {
      id: 'int-1',
      roleTags: ['ai-product-engineer', 'fullstack-swe', 'ml-engineer', 'cloud-devops-architect'],
      type: 'Technical Storytelling',
      question: 'Tell me about a technical project you built where something broke or scaled poorly. How did you diagnose it and what was the measurable outcome?',
      expectedKeywords: ['latency', 'debug', 'bottleneck', 'metric', 'tradeoff', 'cache', 'index', 'test', 'users', 'reduced']
    },
    {
      id: 'int-2',
      roleTags: ['product-manager', 'product-designer', 'devrel-solutions', 'ai-product-engineer'],
      type: 'Product & User Judgment',
      question: 'Describe a time you had to decide what NOT to build under a tight deadline. How did you align stakeholders and validate the decision?',
      expectedKeywords: ['prioritize', 'users', 'scope', 'impact', 'tradeoff', 'metric', 'feedback', 'shipped', 'mvp', 'result']
    },
    {
      id: 'int-3',
      roleTags: ['data-scientist', 'bioinformatics-engineer', 'ml-engineer'],
      type: 'Analytical Reasoning',
      question: 'Walk me through an analysis or model where the initial data was messy or misleading. How did you clean, validate, and communicate your findings?',
      expectedKeywords: ['clean', 'bias', 'missing', 'baseline', 'validation', 'confidence', 'visualization', 'decision', 'precision', 'cohort']
    },
    {
      id: 'int-4',
      roleTags: ['cybersecurity-engineer', 'cloud-devops-architect', 'fullstack-swe'],
      type: 'Systems & Security',
      question: 'How would you secure a student-built web app storing user resumes before opening it to 10,000 campus users?',
      expectedKeywords: ['auth', 'authorization', 'encryption', 'validation', 'rate limit', 'secrets', 's3', 'sanitize', 'logs', 'least privilege']
    }
  ];

  const OPPORTUNITIES = [
    {
      id: 'opp-1',
      title: 'AI Product Engineering Intern',
      org: 'Lumina Studio AI',
      type: 'Internship',
      location: 'Remote (US / Global)',
      compensation: '$46 / hr',
      deadline: 'Jan 24, 2027',
      track: 'Engineering & AI',
      requiredSkills: ['javascript', 'react', 'llms', 'apis', 'git'],
      bonusSkills: ['python', 'shipping'],
      summary: 'Build streaming AI workspace interfaces, prompt eval harnesses, and user-facing agent controls alongside senior staff engineers.'
    },
    {
      id: 'opp-2',
      title: 'Software Engineering Intern — Core Platform',
      org: 'Northstar Cloud',
      type: 'Internship',
      location: 'San Francisco, CA / Hybrid',
      compensation: '$48 / hr + Housing',
      deadline: 'Feb 02, 2027',
      track: 'Engineering',
      requiredSkills: ['python', 'sql', 'apis', 'git', 'dsa'],
      bonusSkills: ['cloud', 'linux'],
      summary: 'Design high-throughput APIs, optimize relational queries, and ship observability dashboards used by 20k+ developer teams.'
    },
    {
      id: 'opp-3',
      title: 'Data Science & Experimentation Fellow',
      org: 'CivicPulse Analytics',
      type: 'Fellowship',
      location: 'Remote',
      compensation: '$6,500 Stipend (10 wks)',
      deadline: 'Jan 18, 2027',
      track: 'Data & AI',
      requiredSkills: ['python', 'sql', 'stats', 'dataviz', 'storytelling'],
      bonusSkills: ['ml'],
      summary: 'Partner with urban mobility researchers to evaluate transit interventions using causal inference and public interactive dashboards.'
    },
    {
      id: 'opp-4',
      title: 'Product Design Intern — AI Workflows',
      org: 'CanvasFlow',
      type: 'Internship',
      location: 'New York, NY / Hybrid',
      compensation: '$40 / hr',
      deadline: 'Feb 10, 2027',
      track: 'Product & Design',
      requiredSkills: ['figma', 'uxresearch', 'designsys', 'storytelling'],
      bonusSkills: ['prodstrategy', 'react'],
      summary: 'Craft multi-modal canvas interactions, run weekly student usability sessions, and extend our accessible component library.'
    },
    {
      id: 'opp-5',
      title: 'Global AI Career & EdTech Hackathon 2027',
      org: 'OpenBuilders Collective',
      type: 'Hackathon',
      location: 'Online + Campus Hubs',
      compensation: '$25,000 Prize Pool + Fast-Track Interviews',
      deadline: 'Dec 20, 2026',
      track: 'All Tracks',
      requiredSkills: ['shipping', 'storytelling'],
      bonusSkills: ['llms', 'react', 'figma', 'python'],
      summary: '48-hour build sprint creating high-impact learning or accessibility tools. Great first proof-of-work credential for your Showcase.'
    },
    {
      id: 'opp-6',
      title: 'Bioinformatics Undergraduate Research Assistant',
      org: 'HelixLab Genomics Institute',
      type: 'Research',
      location: 'Boston, MA / Hybrid',
      compensation: '$28 / hr + Co-authorship Track',
      deadline: 'Jan 30, 2027',
      track: 'Domain & Science Tech',
      requiredSkills: ['bioinfo', 'python', 'stats', 'dataviz'],
      bonusSkills: ['ml', 'git'],
      summary: 'Analyze single-cell RNA cohorts, automate quality-control pipelines, and build visual explorers for wet-lab biologists.'
    },
    {
      id: 'opp-7',
      title: 'Associate Product Manager (APM) Rotational Program',
      org: 'Velocity Workspace',
      type: 'New Grad / APM',
      location: 'Seattle, WA',
      compensation: '$118,000 / yr + Equity',
      deadline: 'Feb 15, 2027',
      track: 'Product & Strategy',
      requiredSkills: ['prodstrategy', 'uxresearch', 'dataviz', 'storytelling', 'shipping'],
      bonusSkills: ['sql', 'llms'],
      summary: 'Two 6-month rotations across AI Copilot and Growth teams. Looking for builders who have shipped campus or indie products.'
    },
    {
      id: 'opp-8',
      title: 'Cloud Security & AppSec Intern',
      org: 'ShieldGrid Systems',
      type: 'Internship',
      location: 'Austin, TX / Remote',
      compensation: '$42 / hr',
      deadline: 'Jan 28, 2027',
      track: 'Security & Infra',
      requiredSkills: ['security', 'linux', 'apis', 'python'],
      bonusSkills: ['cloud', 'git'],
      summary: 'Automate vulnerability scanning in CI pipelines, perform OWASP code reviews, and harden cloud IAM policies.'
    },
    {
      id: 'opp-9',
      title: 'Machine Learning Research Intern — Evals & Agents',
      org: 'DeepHarbor Labs',
      type: 'Internship',
      location: 'San Francisco, CA',
      compensation: '$55 / hr',
      deadline: 'Jan 12, 2027',
      track: 'Data & AI',
      requiredSkills: ['python', 'ml', 'llms', 'stats', 'dsa'],
      bonusSkills: ['cloud', 'git'],
      summary: 'Benchmark reasoning reliability and tool-use failure modes across open-weights and frontier language models.'
    },
    {
      id: 'opp-10',
      title: 'Developer Advocacy & Campus Builder Intern',
      org: 'DevForge API',
      type: 'Internship',
      location: 'Remote',
      compensation: '$36 / hr',
      deadline: 'Feb 20, 2027',
      track: 'Product & Engineering',
      requiredSkills: ['apis', 'javascript', 'storytelling', 'shipping', 'git'],
      bonusSkills: ['react', 'llms'],
      summary: 'Create crisp sample apps, host university workshops, and turn developer friction into product improvements.'
    },
    {
      id: 'opp-11',
      title: 'Platform & DevOps Engineering Intern',
      org: 'ScaleMesh',
      type: 'Internship',
      location: 'Remote (North America)',
      compensation: '$44 / hr',
      deadline: 'Feb 08, 2027',
      track: 'Security & Infra',
      requiredSkills: ['cloud', 'linux', 'git', 'python', 'apis'],
      bonusSkills: ['security'],
      summary: 'Containerize microservices, improve zero-downtime CI/CD pipelines, and build internal developer CLI tooling.'
    },
    {
      id: 'opp-12',
      title: 'Open-Source Summer Fellowship (OSS Impact)',
      org: 'CommonsCode Foundation',
      type: 'Fellowship',
      location: 'Remote (Global)',
      compensation: '$5,000 Stipend',
      deadline: 'Mar 01, 2027',
      track: 'Engineering',
      requiredSkills: ['git', 'javascript', 'python', 'storytelling'],
      bonusSkills: ['react', 'apis'],
      summary: 'Ship high-impact PRs to widely used open-source developer tools with 1:1 maintainer mentorship.'
    }
  ];

  const PERSONAS = [
    {
      id: 'maya',
      name: 'Maya Lin',
      headline: 'CS Sophomore • Torn between SWE, AI & PM',
      year: 'Sophomore (Class of 2028)',
      major: 'Computer Science',
      bio: 'Loves building quick apps and talking to classmates about what tools actually help them, but overwhelmed by 20 different career paths.',
      northStarRoleId: 'ai-product-engineer',
      traits: { analytical: 76, creative: 78, systems: 72, people: 74, research: 50, shipping: 86 },
      interests: ['ai', 'product', 'web', 'apps', 'ux'],
      skills: {
        python: 3,
        javascript: 3,
        react: 2,
        git: 3,
        apis: 2,
        llms: 2,
        sql: 2,
        shipping: 3,
        storytelling: 3,
        dsa: 2
      },
      completedModules: ['mod-clarity-compass'],
      completedLabs: [],
      xp: 180,
      streakDays: 4,
      projects: [
        {
          id: 'proj-maya-1',
          title: 'CampusStudyBuddy',
          tagline: 'Real-time study room finder & peer matching web app for 350+ students',
          problem: 'Students wasted 20+ minutes walking across library floors looking for open group tables and study partners.',
          approach: 'Built a React + REST API board with live seat availability check-ins and course-tag filtering.',
          impact: 'Adopted by 350+ students during midterms; cut average room-search time from 18 mins to under 3 mins.',
          skills: ['javascript', 'react', 'apis', 'shipping'],
          demoUrl: 'https://github.com/mayalin-dev/campus-study-buddy',
          polishedBullets: [
            'Engineered a real-time campus study room & peer matching platform adopted by 350+ students during midterms.',
            'Designed RESTful check-in endpoints and course-tag filters, cutting room-discovery time by 83% (18m to <3m).'
          ]
        }
      ],
      applications: {
        'opp-1': 'Saved',
        'opp-5': 'Applied'
      }
    },
    {
      id: 'alex',
      name: 'Alex Rivera',
      headline: 'Biology Junior • Pivoting into HealthTech & Data',
      year: 'Junior (Class of 2027)',
      major: 'Molecular Biology + Data Minor',
      bio: 'Strong wet-lab background and statistics coursework, wants to break into Bioinformatics or Healthcare Data Science without feeling behind CS majors.',
      northStarRoleId: 'bioinformatics-engineer',
      traits: { analytical: 90, creative: 52, systems: 68, people: 64, research: 90, shipping: 65 },
      interests: ['bio', 'genomics', 'health', 'data', 'research'],
      skills: {
        bioinfo: 3,
        python: 3,
        stats: 3,
        sql: 2,
        dataviz: 3,
        storytelling: 3,
        git: 2,
        ml: 2
      },
      completedModules: ['mod-clarity-compass', 'mod-bioinfo-pipelines'],
      completedLabs: ['lab-sql-funnel'],
      xp: 350,
      streakDays: 7,
      projects: [
        {
          id: 'proj-alex-1',
          title: 'RNA-QC Lens',
          tagline: 'Automated quality-control & batch-effect dashboard for lab RNA-seq counts',
          problem: 'Wet-lab teammates spent 4 hours per experiment manually spotting sample outliers in spreadsheets.',
          approach: 'Created a reproducible Python pipeline calculating PCA clustering, missingness, and interactive Plotly QC charts.',
          impact: 'Reduced lab QC turnaround by 75% across 48 sequencing samples and caught 2 mislabeled replicates before analysis.',
          skills: ['bioinfo', 'python', 'stats', 'dataviz'],
          demoUrl: 'https://github.com/arivera-bio/rna-qc-lens',
          polishedBullets: [
            'Built an automated Python RNA-seq quality-control pipeline across 48 lab samples, cutting manual review time by 75%.',
            'Surfaced PCA batch outliers via interactive visualizations, flagging 2 mislabeled replicates prior to downstream modeling.'
          ]
        }
      ],
      applications: {
        'opp-6': 'Tailoring',
        'opp-3': 'Saved'
      }
    },
    {
      id: 'sam',
      name: 'Samira Patel',
      headline: 'HCI Senior • Crafting Human-Centered AI Products',
      year: 'Senior (Class of 2026)',
      major: 'Human-Computer Interaction',
      bio: 'Passionate about accessible design systems, user research, and making AI products feel calm and trustworthy.',
      northStarRoleId: 'product-designer',
      traits: { analytical: 66, creative: 94, systems: 68, people: 92, research: 80, shipping: 84 },
      interests: ['design', 'ux', 'figma', 'accessibility', 'ai', 'product'],
      skills: {
        figma: 4,
        uxresearch: 4,
        designsys: 3,
        prodstrategy: 3,
        storytelling: 4,
        react: 2,
        dataviz: 2
      },
      completedModules: ['mod-clarity-compass', 'mod-ux-case-study'],
      completedLabs: ['lab-ux-friction'],
      xp: 310,
      streakDays: 5,
      projects: [
        {
          id: 'proj-sam-1',
          title: 'ClearAid — Accessible Financial Aid Copilot',
          tagline: 'WCAG AA compliant interface simplifying scholarship forms for first-gen students',
          problem: 'First-gen applicants abandoned university financial aid portals at a 41% rate due to jargon and multi-page confusion.',
          approach: 'Conducted 14 student usability interviews, designed a progressive disclosure Figma prototype, and validated readability.',
          impact: 'Improved task completion from 59% to 92% in moderated usability testing across 18 students.',
          skills: ['figma', 'uxresearch', 'designsys', 'storytelling'],
          demoUrl: 'https://samirapatel.design/clearaid',
          polishedBullets: [
            'Led 14 student usability interviews and redesigned the financial aid workflow with progressive disclosure and WCAG AA tokens.',
            'Lifted moderated task completion from 59% to 92% across 18 test participants while cutting form time in half.'
          ]
        }
      ],
      applications: {
        'opp-4': 'Interviewing',
        'opp-7': 'Saved'
      }
    }
  ];

  global.CareerOSData = {
    SKILLS_CATALOG,
    CAREER_ROLES,
    LEARNING_MODULES,
    PRACTICE_LABS,
    INTERVIEW_BANK,
    OPPORTUNITIES,
    PERSONAS
  };
})(window);
