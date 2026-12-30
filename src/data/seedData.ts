import type { InvestigationReport, NewsAnalysis } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_editorial_desk_1798606455786.jpg';
export const FEATURE_CLAIM_IMAGE = '/src/assets/images/feature_claim_analysis_1798606454521.jpg';
export const FEATURE_MEDIA_IMAGE = '/src/assets/images/feature_media_forensics_1798606455052.jpg';
export const FEATURE_SOURCE_IMAGE = '/src/assets/images/feature_source_network_1798606456443.jpg';

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

export const DEMO_ANALYSES: NewsAnalysis[] = [
  {
    id: 'AN-DEMO-01',
    createdAt: daysAgo(1),
    inputType: 'social',
    headline: 'Viral Post Claims Overnight Nationwide Battery Ban Takes Effect Monday',
    sourceName: 'Anonymous Social Forward (Sample Demo)',
    rawText:
      'URGENT!! Share before deleted! Officials secretly passed a total ban on all rechargeable batteries starting Monday morning. Stores will confiscate devices next week. My cousin works in transport and confirmed 100%!',
    summary:
      'A viral social media message urges readers to share an alarming claim about an immediate nationwide ban on rechargeable batteries. The text provides no statute number, agency name, official statement, or publication date.',
    verdict: 'Insufficient evidence',
    certaintyNote:
      'This assessment reflects missing verifiable references inside the submitted text. It does not prove the absence of local regulatory proposals—external primary government records must be checked.',
    evidenceBasis: 'Supplied text only',
    signals: [
      {
        dimension: 'Sensational or misleading language',
        level: 'High Concern',
        observation: 'Uses all-caps urgency ("URGENT!!") and double exclamation marks to pressure sharing.',
      },
      {
        dimension: 'Emotional manipulation',
        level: 'High Concern',
        observation: 'Frames the claim as a secret threat ("Share before deleted!") to bypass critical reading.',
      },
      {
        dimension: 'Missing context',
        level: 'High Concern',
        observation: 'No country, municipality, agency name, or specific battery category is named.',
      },
      {
        dimension: 'Unsupported factual claims',
        level: 'High Concern',
        observation: 'Relies on an anonymous personal acquaintance ("my cousin") instead of citable evidence.',
      },
      {
        dimension: 'Contradictory information',
        level: 'Low Concern',
        observation: 'Internally consistent story line, though lacking verifiable anchors.',
      },
      {
        dimension: 'Suspicious source characteristics',
        level: 'High Concern',
        observation: 'No accountable author, editorial masthead, or verifiable origin.',
      },
      {
        dimension: 'Missing publication dates',
        level: 'High Concern',
        observation: 'Uses relative term "Monday" with no calendar date or year.',
      },
      {
        dimension: 'Potentially misleading headlines',
        level: 'Moderate Concern',
        observation: 'Summary overstates "total ban" without policy scope or exceptions.',
      },
      {
        dimension: 'Unverifiable statistics',
        level: 'Moderate Concern',
        observation: 'Claims "confirmed 100%" rhetorically without measurable evidence.',
      },
      {
        dimension: 'Claims that require additional evidence',
        level: 'High Concern',
        observation: 'Legal enactment claims require official gazette or ministry documentation.',
      },
    ],
    claims: [
      {
        claim: 'Officials passed a total ban on all rechargeable batteries starting Monday.',
        assessment: 'Insufficient evidence',
        supportingEvidence: 'None supplied beyond an anonymous forward.',
        contradictingEvidence: 'No external records were queried in this offline sample.',
        missingContext: 'Jurisdiction, bill number, date, and regulatory agency.',
      },
    ],
    suspiciousStatements: [
      'Share before deleted!',
      'My cousin works in transport and confirmed 100%!',
    ],
    missingInformation: [
      'Official legislation or regulatory bulletin',
      'Named government authority or jurisdiction',
      'Exact publication date',
    ],
    sourceReliabilityAssessment:
      'Unattributed social media forward; cannot be assessed for editorial accountability without locating the original publisher.',
    suggestedVerificationSteps: [
      'Search official national regulatory or energy agency press releases.',
      'Look for reporting from established independent newsrooms citing the actual rule text.',
      'Check whether the message is an older recycling notice taken out of context.',
    ],
    reasoningExplanation:
      'The text displays multiple classic urgency and attribution-gap patterns: anonymous insider sourcing, missing dates, and calls to share immediately. Because language cues alone never prove falsity, this sample is classified as "Insufficient evidence" pending official primary-source lookup.',
    finalAssessmentWithUncertainty:
      'Insufficient evidence to confirm the claim based on the supplied text alone. Verify against official regulatory bulletins before sharing.',
    isDemo: true,
    bookmarked: true,
  },
  {
    id: 'AN-DEMO-02',
    createdAt: daysAgo(3),
    inputType: 'article',
    headline: 'Municipal Transit Report Projects 18% Shorter Commutes After Signal Upgrades',
    sourceName: 'Metro Civic Press (Sample Demo)',
    rawText:
      'According to a 2026 pilot evaluation covering 14 intersections published by the City Mobility Department, adaptive traffic signals reduced average morning bus delays by 18 percent during a six-week trial. Independent analysts noted that seasonal traffic variations were not yet modeled.',
    summary:
      'A local news report summarizes a six-week adaptive traffic signal pilot across 14 intersections and explicitly notes a methodological limitation raised by independent analysts regarding seasonal variations.',
    verdict: 'Mixed or partially supported',
    certaintyNote:
      'The report shows transparent attribution and notes uncertainty, yet independent review of the underlying municipal dataset is still required before generalizing the 18% figure citywide.',
    evidenceBasis: 'Supplied text only',
    signals: [
      {
        dimension: 'Sensational or misleading language',
        level: 'Low Concern',
        observation: 'Measured, neutral phrasing with bounded scope.',
      },
      {
        dimension: 'Emotional manipulation',
        level: 'Low Concern',
        observation: 'No fear-mongering or urgent sharing cues.',
      },
      {
        dimension: 'Missing context',
        level: 'Moderate Concern',
        observation: 'Baseline travel times and weather conditions during the trial are omitted.',
      },
      {
        dimension: 'Unsupported factual claims',
        level: 'Low Concern',
        observation: 'Attributes the pilot findings to a named department and notes caveats.',
      },
      {
        dimension: 'Contradictory information',
        level: 'Low Concern',
        observation: 'Consistent throughout the excerpt.',
      },
      {
        dimension: 'Suspicious source characteristics',
        level: 'Not Assessable',
        observation: 'Real domain reputation cannot be evaluated from an excerpt alone.',
      },
      {
        dimension: 'Missing publication dates',
        level: 'Low Concern',
        observation: 'Year 2026 and six-week pilot period are referenced.',
      },
      {
        dimension: 'Potentially misleading headlines',
        level: 'Moderate Concern',
        observation: 'Headline says "shorter commutes" broadly whereas body specifies bus delays at 14 intersections.',
      },
      {
        dimension: 'Unverifiable statistics',
        level: 'Moderate Concern',
        observation: 'Raw dataset link not provided in this excerpt.',
      },
      {
        dimension: 'Claims that require additional evidence',
        level: 'Moderate Concern',
        observation: 'Long-term seasonal effectiveness remains unmeasured.',
      },
    ],
    claims: [
      {
        claim: 'Adaptive traffic signals reduced morning bus delays by 18% across 14 intersections.',
        assessment: 'Mixed or partially supported',
        supportingEvidence: 'Attributed to a six-week City Mobility Department pilot evaluation.',
        contradictingEvidence: 'No contradicting data in the excerpt; analysts cite missing seasonal controls.',
        missingContext: 'Exact raw baseline minutes and year-round traffic data.',
      },
    ],
    suspiciousStatements: ['Headline compresses "bus delays at 14 intersections" into "shorter commutes".'],
    missingInformation: ['Link to the raw PDF dataset', 'Baseline delay figures before the trial'],
    sourceReliabilityAssessment:
      'Editorial tone appears balanced and acknowledges limitations, though independent verification requires inspecting the published municipal PDF.',
    suggestedVerificationSteps: [
      'Locate the City Mobility Department pilot evaluation report.',
      'Compare headline scope against the actual measured metric (bus delay vs. all commutes).',
    ],
    reasoningExplanation:
      'Unlike sensational viral posts, this sample cites a timeframe, sample size, and an analyst caveat. However, its headline slightly broadens the scope of the measured metric, earning a careful "Mixed or partially supported" classification until primary documents are inspected.',
    finalAssessmentWithUncertainty:
      'Reasonably attributed report with one headline-scope discrepancy and an unverified underlying dataset. Suitable for follow-up against public records.',
    isDemo: true,
  },
  {
    id: 'AN-DEMO-03',
    createdAt: daysAgo(5),
    inputType: 'headline',
    headline: 'Study Proves Drinking Warm Salt Water Every Morning Prevents All Seasonal Illnesses',
    sourceName: 'Daily Wellness Blog (Sample Demo)',
    rawText:
      'New study proves drinking one cup of warm salt water every morning gives 100% immunity from all colds, flu, and viral infections. Doctors do not want you to know!',
    summary:
      'A wellness blog post claims a single morning beverage provides total immunity from seasonal viral illnesses and frames medical professionals as concealing the remedy.',
    verdict: 'Contradicted by available evidence',
    certaintyNote:
      'Absolute biological claims like "100% immunity from all viral infections" conflict with established consensus in immunology, though readers should always consult official public health guidance for nuance.',
    evidenceBasis: 'Supplied text only',
    signals: [
      {
        dimension: 'Sensational or misleading language',
        level: 'High Concern',
        observation: 'Uses absolute medical claim ("proves", "100% immunity").',
      },
      {
        dimension: 'Emotional manipulation',
        level: 'High Concern',
        observation: 'Uses conspiracy framing ("Doctors do not want you to know!").',
      },
      {
        dimension: 'Missing context',
        level: 'High Concern',
        observation: 'Omits study authors, journal, sample size, and peer-review status.',
      },
      {
        dimension: 'Unsupported factual claims',
        level: 'High Concern',
        observation: 'No link or citation to the referenced "new study".',
      },
      {
        dimension: 'Contradictory information',
        level: 'High Concern',
        observation: 'Contradicts standard medical understanding of viral transmission and salt intake risks.',
      },
      {
        dimension: 'Suspicious source characteristics',
        level: 'High Concern',
        observation: 'Conspiratorial health framing without clinical authorship.',
      },
      {
        dimension: 'Missing publication dates',
        level: 'High Concern',
        observation: 'No date of study or article publication.',
      },
      {
        dimension: 'Potentially misleading headlines',
        level: 'High Concern',
        observation: 'Headline asserts guaranteed prevention.',
      },
      {
        dimension: 'Unverifiable statistics',
        level: 'High Concern',
        observation: '"100% immunity" lacks clinical trial evidence.',
      },
      {
        dimension: 'Claims that require additional evidence',
        level: 'High Concern',
        observation: 'Medical efficacy claims require peer-reviewed clinical trials.',
      },
    ],
    claims: [
      {
        claim: 'Warm salt water grants 100% immunity from colds and flu.',
        assessment: 'Contradicted by available evidence',
        supportingEvidence: 'None provided in the post.',
        contradictingEvidence:
          'Salt-water gargling may soothe sore throat symptoms, but public health bodies do not recognize oral salt water as preventing viral infections.',
        missingContext: 'Excessive sodium intake poses health risks for individuals with hypertension.',
      },
    ],
    suspiciousStatements: ['100% immunity from all colds, flu, and viral infections', 'Doctors do not want you to know!'],
    missingInformation: ['Study citation / DOI', 'Clinical trial methodology', 'Medical safety warnings'],
    sourceReliabilityAssessment:
      'High-risk health claim format using absolute guarantees and conspiratorial rhetoric.',
    suggestedVerificationSteps: [
      'Cross-check with WHO, CDC, or national health ministry guidance on respiratory illnesses.',
      'Search peer-reviewed medical databases (e.g., PubMed) to see if any related study exists.',
    ],
    reasoningExplanation:
      'While warm salt-water gargles are a common comfort measure, claiming complete immunity from all viral infections is unsupported and contradicts established clinical evidence. Missing study citations and conspiracy framing reinforce the need for authoritative health-agency verification.',
    finalAssessmentWithUncertainty:
      'Strongly contradicted by established public health knowledge regarding viral prevention. Do not rely on unverified social health remedies.',
    isDemo: true,
  },
];

export const DEMO_REPORTS: InvestigationReport[] = [
  {
    id: 'TT-2026-001',
    createdAt: daysAgo(1),
    updatedAt: daysAgo(0),
    headline: 'Viral Post Claims Overnight Nationwide Battery Ban Takes Effect Monday',
    sourceName: 'Anonymous Social Forward',
    excerpt: 'Claims officials secretly banned all rechargeable batteries starting Monday with device confiscations.',
    category: 'Policy & Regulation',
    workflowStatus: 'Under Investigation',
    factualVerdict: 'Insufficient evidence',
    evidenceLinks: [],
    comments: [
      {
        id: 'cmt-1',
        author: 'Exhibition Desk',
        role: 'admin',
        text: 'Sample case queued to illustrate separating workflow status from factual verdict.',
        createdAt: daysAgo(1),
      },
    ],
    flagged: true,
    analysisId: 'AN-DEMO-01',
    submittedBy: 'Sample Exhibition Seed',
    isDemo: true,
    bookmarked: true,
  },
  {
    id: 'TT-2026-002',
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
    headline: 'Municipal Transit Report Projects 18% Shorter Commutes After Signal Upgrades',
    sourceName: 'Metro Civic Press',
    excerpt: 'Headline broadens a 14-intersection bus-delay pilot into general citywide commute savings.',
    category: 'Civic & Infrastructure',
    workflowStatus: 'Evidence Found',
    factualVerdict: 'Mixed or partially supported',
    evidenceLinks: [],
    comments: [],
    analysisId: 'AN-DEMO-02',
    submittedBy: 'Sample Exhibition Seed',
    isDemo: true,
  },
  {
    id: 'TT-2026-003',
    createdAt: daysAgo(5),
    updatedAt: daysAgo(4),
    headline: 'Study Proves Drinking Warm Salt Water Every Morning Prevents All Seasonal Illnesses',
    sourceName: 'Daily Wellness Blog',
    excerpt: 'Promises 100% viral immunity with no study citation or peer-reviewed clinical evidence.',
    category: 'Health & Science',
    workflowStatus: 'Contradicted',
    factualVerdict: 'Contradicted by available evidence',
    evidenceLinks: ['https://www.who.int'],
    comments: [
      {
        id: 'cmt-2',
        author: 'Exhibition Desk',
        role: 'admin',
        text: 'Sample demonstration dossier highlighting absolute-claim health misinformation.',
        createdAt: daysAgo(4),
      },
    ],
    approvedByAdmin: true,
    analysisId: 'AN-DEMO-03',
    submittedBy: 'Sample Exhibition Seed',
    isDemo: true,
  },
  {
    id: 'TT-2026-004',
    createdAt: daysAgo(6),
    updatedAt: daysAgo(5),
    headline: 'Resurfaced 2019 Storm Photo Shared as Current City Flood Emergency',
    sourceName: 'Unverified Repost Account',
    excerpt: 'Out-of-context archival photograph circulated during light seasonal rainfall.',
    category: 'Media & Imagery',
    workflowStatus: 'Needs Human Review' as never, // normalized below
    factualVerdict: 'Needs human verification',
    evidenceLinks: [],
    comments: [],
    flagged: true,
    submittedBy: 'Sample Exhibition Seed',
    isDemo: true,
  },
  {
    id: 'TT-2026-005',
    createdAt: daysAgo(8),
    updatedAt: daysAgo(7),
    headline: 'National Weather Service Confirms Annual Monsoon Outlook Window',
    sourceName: 'Official Meteorological Bulletin',
    excerpt: 'Direct bulletin outlining historical averages and seasonal forecast uncertainty ranges.',
    category: 'Science & Climate',
    workflowStatus: 'Verified',
    factualVerdict: 'Supported by available evidence',
    evidenceLinks: ['https://public.wmo.int'],
    comments: [],
    approvedByAdmin: true,
    submittedBy: 'Sample Exhibition Seed',
    isDemo: true,
  },
].map((r) => ({
  ...r,
  workflowStatus:
    (r.workflowStatus as string) === 'Needs Human Review' ? 'New Report' : r.workflowStatus,
})) as InvestigationReport[];

export interface LearningModule {
  id: string;
  number: string;
  title: string;
  summary: string;
  duration: string;
  points: string[];
  example: {
    label: string;
    bad: string;
    good: string;
  };
}

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'what-is-fake-news',
    number: '01',
    title: 'What Is Fake News?',
    summary:
      'Understanding the difference between genuine reporting errors, opinion journalism, satire, and deliberate disinformation.',
    duration: '4 min read',
    points: [
      'Misinformation is false or misleading information shared without malicious intent.',
      'Disinformation is deliberately fabricated or distorted content created to deceive or profit.',
      'Malinformation uses real facts stripped of context to cause harm or mislead.',
      'Always evaluate intent, evidence, and publisher accountability separately.',
    ],
    example: {
      label: 'Distinguishing Satire vs. Fabrication',
      bad: 'Treating a clearly labeled comedy headline as breaking civic news.',
      good: 'Checking the "About" page and masthead to verify whether the outlet publishes satire.',
    },
  },
  {
    id: 'types-of-misinformation',
    number: '02',
    title: 'Types of Misinformation',
    summary:
      'Recognizing the seven recurring formats identified by media-literacy researchers worldwide.',
    duration: '5 min read',
    points: [
      'False Connection: when headlines or captions do not match the body content.',
      'False Context: real images or quotes republished with an invented date or location.',
      'Manipulated Content: genuine media altered to change meaning or omit facts.',
      'Fabricated Content: entirely invented stories with no factual basis.',
    ],
    example: {
      label: 'Context Shifts',
      bad: 'Sharing a five-year-old protest photo alongside a headline about "tonight."',
      good: 'Running a reverse image search to locate the earliest published appearance.',
    },
  },
  {
    id: 'misleading-headlines',
    number: '03',
    title: 'How Misleading Headlines Work',
    summary:
      'Why emotional hooks, question marks, and missing qualifiers cause readers to form wrong conclusions before reading paragraph one.',
    duration: '3 min read',
    points: [
      'Clickbait headlines amplify fear, outrage, or disbelief to trigger instant sharing.',
      'Watch for scope inflation: changing "small pilot study" into "scientists prove."',
      'Always read at least the first three paragraphs and check for hedging words like "may" or "early."',
    ],
    example: {
      label: 'Scope Inflation',
      bad: '"Coffee Causes Memory Loss Forever!"',
      good: '"Small Observational Study Explores Link Between High Caffeine Intake and Sleep Quality."',
    },
  },
  {
    id: 'unreliable-sources',
    number: '04',
    title: 'Identifying Unreliable Sources',
    summary:
      'Practical lateral-reading steps journalists use to evaluate who actually owns, funds, and edits a website.',
    duration: '4 min read',
    points: [
      'Use lateral reading: open a new tab and search what independent observers say about the outlet.',
      'Look for transparent bylines, physical editorial contacts, and visible corrections policies.',
      'Beware lookalike domain names ending in unusual suffixes mimicking established papers.',
    ],
    example: {
      label: 'Vertical vs. Lateral Reading',
      bad: 'Trusting a site simply because it has a professional logo and sleek dark design.',
      good: 'Leaving the site briefly to verify its history across independent reference sources.',
    },
  },
  {
    id: 'verify-images',
    number: '05',
    title: 'How to Verify Images & Media',
    summary:
      'Honest methods—and real limitations—when inspecting photographs, screenshots, and social media graphics.',
    duration: '5 min read',
    points: [
      'Check visible landmarks, street signs, license plates, shadows, and weather clues.',
      'Use reverse image search to find when and where a photo first appeared online.',
      'Remember: human visual inspection and general AI chatbots cannot guarantee whether an image is AI-generated.',
    ],
    example: {
      label: 'Screenshot Claims',
      bad: 'Assuming a screenshot of a quote or tweet proves the person posted it.',
      good: 'Checking the official account archive directly before sharing a screenshot.',
    },
  },
  {
    id: 'manipulated-statistics',
    number: '06',
    title: 'Recognizing Manipulated Statistics',
    summary:
      'How relative percentages, truncated Y-axes, and tiny sample sizes distort otherwise real numbers.',
    duration: '4 min read',
    points: [
      'Ask "percent of what?"—a 100% increase from 2 cases to 4 cases sounds larger than it is.',
      'Inspect chart axes: graphs that do not start at zero can visually exaggerate minor shifts.',
      'Distinguish correlation (two trends moving together) from proven causation.',
    ],
    example: {
      label: 'Absolute vs. Relative Risk',
      bad: '"New habit doubles rare risk by 100%!" (without baseline numbers)',
      good: '"Baseline incidence moved from 0.1% to 0.2% in a 10-year cohort."',
    },
  },
  {
    id: 'media-literacy-checklist',
    number: '07',
    title: 'The SIFT Verification Habit',
    summary:
      'A four-step everyday workflow you can apply in under 60 seconds before forwarding any breaking story.',
    duration: '3 min read',
    points: [
      'Stop: Pause before sharing anything that triggers strong anger, fear, or triumph.',
      'Investigate the source: Who created this claim and what is their track record?',
      'Find better coverage: Search independent newsrooms covering the exact same event.',
      'Trace claims to original context: Follow links back to primary data, transcripts, or official filings.',
    ],
    example: {
      label: 'Pause Before Sharing',
      bad: 'Forwarding a breaking rumor "just in case it turns out to be true."',
      good: 'Taking 30 seconds to search two independent sources first.',
    },
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Definitions',
    question: 'What distinguishes disinformation from misinformation?',
    options: [
      'Disinformation is always written in all caps.',
      'Disinformation is created and shared with the deliberate intent to deceive.',
      'Misinformation only occurs on printed newspapers.',
      'There is no difference between the two terms.',
    ],
    correctIndex: 1,
    explanation:
      'Both involve inaccurate or misleading content, but disinformation is intentionally designed to mislead, whereas misinformation can be shared mistakenly.',
  },
  {
    id: 'q2',
    topic: 'Source Evaluation',
    question: 'What is "lateral reading" when checking an unfamiliar news website?',
    options: [
      'Reading the website footer from left to right.',
      'Checking the font size and graphic quality of the homepage.',
      'Opening new tabs to search what independent sources say about the outlet.',
      'Counting how many advertisements appear next to the article.',
    ],
    correctIndex: 2,
    explanation:
      'Professional fact-checkers leave an unfamiliar site quickly to look up its reputation, ownership, and corrections record using independent sources.',
  },
  {
    id: 'q3',
    topic: 'Headlines',
    question: 'A post says "Share before deleted! 100% confirmed by my cousin!" What should you conclude?',
    options: [
      'It is definitely 100% false and can never be investigated.',
      'It contains urgency pressure and lacks verifiable sourcing, so independent checking is needed.',
      'Personal anecdotes are reliable enough to skip primary sources.',
      'All-caps warnings confirm official government censorship.',
    ],
    correctIndex: 1,
    explanation:
      'Urgency language and anonymous attribution are warning signs to pause and verify—not automatic proof of falsity on their own.',
  },
  {
    id: 'q4',
    topic: 'Statistics',
    question: 'Why should you inspect the Y-axis on a news chart showing a dramatic spike?',
    options: [
      'Because charts must always use red lines.',
      'Because a truncated axis (not starting at zero) can make small changes look huge.',
      'Because Y-axes only show dates.',
      'Because bar charts cannot display percentages.',
    ],
    correctIndex: 1,
    explanation:
      'Starting a bar chart axis at 95 instead of 0 exaggerates a minor 2-point difference into a visually massive jump.',
  },
  {
    id: 'q5',
    topic: 'Visual Verification',
    question: 'Which statement about AI-based image verification is most accurate?',
    options: [
      'Any chatbot can guarantee with 100% accuracy whether a photo is AI-generated.',
      'Visual inspection plus reverse image search helps evaluate context, though certainty is often limited.',
      'Screenshots of social media posts can never be edited.',
      'Blurry images are automatically proof of forgery.',
    ],
    correctIndex: 1,
    explanation:
      'Honest verification checks context, visible clues, and prior online appearances via reverse search while acknowledging technical limitations.',
  },
  {
    id: 'q6',
    topic: 'Evidence & AI',
    question: 'How should you interpret an AI detector verdict of "Insufficient evidence"?',
    options: [
      'The article is confirmed true.',
      'The article is confirmed completely fake.',
      'Available information does not yet allow a reliable verdict; external verification is needed.',
      'The server encountered a fatal hardware error.',
    ],
    correctIndex: 2,
    explanation:
      'When neither supporting nor contradicting evidence is available, stating uncertainty is more honest and accurate than guessing.',
  },
  {
    id: 'q7',
    topic: 'Context',
    question: 'A real 2018 flood photograph is reposted today with the caption "Flooding happening right now!" What type of misinformation is this?',
    options: [
      'False context',
      'Peer-reviewed science',
      'Satire parody',
      'Editorial transparency',
    ],
    correctIndex: 0,
    explanation:
      'The image itself is authentic, but pairing it with a false time or location creates false context.',
  },
  {
    id: 'q8',
    topic: 'Workflow',
    question: 'In TruthTrack AI, why are workflow statuses (e.g., "Under Investigation") kept separate from factual verdicts?',
    options: [
      'To make tables wider.',
      'Because tracking an inquiry step is distinct from stating whether evidence supports or contradicts a claim.',
      'Because closed reports are always true.',
      'Because verified claims cannot have comments.',
    ],
    correctIndex: 1,
    explanation:
      'An investigation can be "Closed" as inconclusive, or "Under Investigation" while evidence is still being gathered.',
  },
];
