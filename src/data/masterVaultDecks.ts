import type { TrackType, WisdomDeck, WisdomKeyItem } from '../types/wisdom';

export const TREE_OF_LIFE_HERO_IMAGE =
  '/src/assets/images/hero_tree_of_life_observatory_1795877762358.jpg';
export const SANCTUARY_HERO_IMAGE =
  '/src/assets/images/hero_sanctuary_archive_1795776727060.jpg';
export const COVER_NOT_SO_SMART_IMAGE =
  '/src/assets/images/cover_you_are_not_so_smart_1795877763551.jpg';
export const COVER_STEWARDSHIP_IMAGE =
  '/src/assets/images/cover_stoic_stewardship_1795776727025.jpg';
export const COVER_SYSTEMS_IMAGE =
  '/src/assets/images/cover_craft_of_systems_1795776728585.jpg';
export const COVER_CUSTOM_MANUSCRIPT_IMAGE =
  '/src/assets/images/cover_custom_manuscript_1795776727199.jpg';
export const COVER_STILLNESS_IMAGE =
  '/src/assets/images/cover_morning_stillness_1795782234374.jpg';
export const COVER_LEADERSHIP_IMAGE =
  '/src/assets/images/cover_everyday_leadership_1795782238079.jpg';
export const COVER_GENEROUS_TABLE_IMAGE =
  '/src/assets/images/cover_generous_table_1795782235923.jpg';
export const COVER_RESILIENT_HOPE_IMAGE =
  '/src/assets/images/cover_resilient_hope_1795782235577.jpg';

interface SeedKey {
  chapter: string;
  title: string;
  titleJa?: string;
  insight: string;
  insightJa?: string;
  action: string;
  actionJa?: string;
  topic: string;
  topicJa?: string;
}

const STAGE_PREFIXES = [
  'Core Premise',
  'First-Principles Application',
  'Systemic Habit Check',
  'Blind-Spot Audit',
  'Daily Field Practice',
  'Harvest Integration',
];

function build30KeysForBook(
  bookTitle: string,
  category: string,
  seeds: SeedKey[]
): WisdomKeyItem[] {
  return Array.from({ length: 30 }, (_, index) => {
    const day = index + 1;
    const arc_phase: 'Foundation' | 'Mechanics' | 'Fruit' =
      day <= 10 ? 'Foundation' : day <= 20 ? 'Mechanics' : 'Fruit';
    const base = seeds[index % seeds.length];
    const cyclePass = Math.floor(index / seeds.length);
    const stageTag = STAGE_PREFIXES[cyclePass % STAGE_PREFIXES.length];

    const chapterRef =
      index < seeds.length
        ? base.chapter
        : `${base.chapter} · Day ${day} ${stageTag}`;

    const keyTitleEn =
      index < seeds.length
        ? base.title
        : `${base.title} — ${stageTag}`;

    const keyTitleJa = base.titleJa || `${bookTitle} · 第${day}日`;

    const insightEn =
      index < seeds.length
        ? base.insight
        : `${base.insight} On Day ${day} of your 30-day immersion in ${bookTitle}, test how this principle holds up under real daily pressure rather than treating it as passive theory.`;

    const insightJa = base.insightJa || base.insight;
    const actionEn = base.action;
    const actionJa = base.actionJa || base.action;
    const topicEn = base.topic || category;
    const topicJa = base.topicJa || category;

    return {
      day,
      arc_phase,
      chapter_ref: chapterRef.slice(0, 120),
      key_title_en: keyTitleEn.slice(0, 200),
      key_title_ja: keyTitleJa.slice(0, 200),
      insight_en: insightEn.slice(0, 1200),
      insight_ja: insightJa.slice(0, 1200),
      action_prompt_en: actionEn.slice(0, 400),
      action_prompt_ja: actionJa.slice(0, 400),
      topic_en: topicEn.slice(0, 80),
      topic_ja: topicJa.slice(0, 80),
    };
  });
}

// 15 Rich Cognitive Bias & Self-Delusion Keys for "You Are Not So Smart" by David McRaney
const YOU_ARE_NOT_SO_SMART_SEEDS: SeedKey[] = [
  {
    chapter: 'Chapter 1 · Priming & Anchoring',
    title: 'The Narrative Engine Behind Your Choices',
    titleJa: '選択の背後にある物語エンジン',
    insight:
      'You believe you are a rational pilot weighing every decision from scratch, yet much of your behavior is nudged by unconscious cues and mental shortcuts. Then, seconds later, your conscious mind invents a plausible story to explain why you chose what you did. Wisdom begins with humble self-observation.',
    action:
      'Before defending a quick opinion today, ask: "Did I reason my way here, or am I rationalizing an impulse after the fact?"',
    topic: 'Cognitive Humility',
  },
  {
    chapter: 'Chapter 2 · Confirmation Bias',
    title: 'Collecting Allies Instead of Truth',
    titleJa: '真実ではなく味方を集める確証バイアス',
    insight:
      'Your mind naturally acts like a defense attorney rather than an impartial scientist—eagerly bookmarking evidence that flatters what you already believe while filtering out inconvenient facts. True discernment requires actively welcoming evidence that challenges your pet hypothesis.',
    action:
      'Spend five minutes searching for the strongest, most reasonable argument against your favorite plan today.',
    topic: 'Discernment',
  },
  {
    chapter: 'Chapter 3 · The Sunk Cost Fallacy',
    title: 'Refusing to Feed Yesterday’s Mistake',
    titleJa: 'サンクコスト（埋没費用）の罠を断つ',
    insight:
      'Because humans hate the pain of admitting loss more than they enjoy equivalent gains, we keep pouring fresh time, money, and emotional energy into broken projects simply because we already invested so much. Past hours are gone forever; only future utility matters.',
    action:
      'Identify one draining commitment you are only maintaining out of guilt over past investment, and give yourself permission to pivot.',
    topic: 'Stewardship',
  },
  {
    chapter: 'Chapter 4 · Survivorship Bias',
    title: 'Listening to the Silent Graveyard',
    titleJa: '生存者バイアスと見えない墓場',
    insight:
      'When we study only the visible winners—viral startups, lottery outliers, or famous risk-takers—we mistake luck for a repeatable formula while ignoring thousands of identical efforts that failed quietly. Sound architecture studies failure modes just as closely as trophies.',
    action:
      'When evaluating a success story today, ask what unseen failures shared the exact same strategy.',
    topic: 'Clear Judgment',
  },
  {
    chapter: 'Chapter 5 · The Dunning-Kruger Effect',
    title: 'The Confidence of Early Ignorance',
    titleJa: 'ダニング＝クルーガー効果と学びの謙虚さ',
    insight:
      'The less you know about a complex craft, the easier it looks—because you lack the very expertise required to recognize what is missing. As real competence grows, false certainty drops and healthy respect for nuance takes its place.',
    action:
      'In a domain where you feel 100% certain today, ask a seasoned practitioner what subtle risks beginners usually miss.',
    topic: 'Self-Awareness',
  },
  {
    chapter: 'Chapter 6 · Hindsight Bias',
    title: 'The "I Knew It All Along" Illusion',
    titleJa: '後知恵バイアス：最初から分かっていたという錯覚',
    insight:
      'Once an outcome happens, your memory quietly edits your past uncertainty so the event feels inevitable and obvious. This illusion robs you of learning because you forget how ambiguous the signals actually looked before the curtain rose.',
    action:
      'Write down your honest prediction and confidence level before a meeting or project result arrives today so you cannot rewrite it later.',
    topic: 'Honest Memory',
  },
  {
    chapter: 'Chapter 7 · The Texas Sharpshooter Fallacy',
    title: 'Painting the Target Around the Bullet Holes',
    titleJa: '弾痕の周りに的を描く錯覚',
    insight:
      'Randomness naturally clusters, yet our pattern-hungry brains see a cluster of coincidences and draw a bullseye around it after the fact, mistaking chance for destiny or causal law. Distinguish real cause-and-effect from noisy streaks.',
    action:
      'Separate one recent streak of good or bad results in your work from the underlying system quality.',
    topic: 'Pattern Clarity',
  },
  {
    chapter: 'Chapter 8 · Procrastination & Present Bias',
    title: 'Treating Your Future Self Like a Stranger',
    titleJa: '未来の自分を他人のように扱う現在バイアス',
    insight:
      'Brain scans reveal that when you think about yourself thirty days from now, you treat that person almost like a stranger—dumping the hardest chores onto "Future You" while "Present You" takes the easy dopamine reward. Kindness to your future self is the heart of discipline.',
    action:
      'Do one ten-minute setup task right now that your tomorrow-morning self will thank you for.',
    topic: 'Self-Discipline',
  },
  {
    chapter: 'Chapter 9 · The Availability Heuristic',
    title: 'Vivid Stories Over Quiet Statistics',
    titleJa: '鮮烈な物語が静かな事実を覆い隠すとき',
    insight:
      'If an example leaps easily to mind—because it was dramatic, recent, or repeated in headlines—your brain overestimates how common it actually is. Calm builders govern their focus by real base rates, not by whatever shouted loudest on a feed.',
    action:
      'Replace one anxious headline-driven worry today with a calm look at actual long-term probabilities.',
    topic: 'Emotional Equilibrium',
  },
  {
    chapter: 'Chapter 10 · Attribution Error',
    title: 'Grace for Yourself, Strictness for Others',
    titleJa: '自分には状況のせい、他人には性格のせいにする傾向',
    insight:
      'When you stumble, you blame exhaustion, traffic, or bad timing; when someone else stumbles, you blame their character. Flipping this habit—extending situational grace to others while taking ownership of your own habits—heals relationships rapidly.',
    action:
      'Give the benefit of the doubt to one person who frustrated you today, assuming unseen pressure rather than malice.',
    topic: 'Relationships',
  },
  {
    chapter: 'Chapter 11 · The Bystander Effect',
    title: 'Breaking the Freeze of Diffused Responsibility',
    titleJa: '傍観者効果を超え、最初の責任を引き受ける',
    insight:
      'The more people present during a crisis or neglected duty, the less likely any single individual is to act—each waiting for someone else to move first. Leadership is simply deciding that the buck stops with your hands.',
    action:
      'Take direct ownership of one shared problem that everyone around you has been stepping over.',
    topic: 'Responsibility',
  },
  {
    chapter: 'Chapter 12 · The Backfire Effect',
    title: 'Why Ego Treats Correction Like an Attack',
    titleJa: '訂正を攻撃と感じる防衛本能をほどく',
    insight:
      'When a belief gets tangled up with our tribal identity, factual correction triggers the same defensive alarm as a physical threat, causing us to dig in deeper. Detaching your worth from being right sets you free to grow wise.',
    action:
      'Say "That is a good point—let me rethink my view" in one conversation today without defensiveness.',
    topic: 'Teachability',
  },
  {
    chapter: 'Chapter 13 · Learned Helplessness',
    title: 'Remembering the Door Is No Longer Locked',
    titleJa: '学習性無力感の檻から踏み出す',
    insight:
      'After repeated setbacks, it is easy to conclude that effort no longer matters—even after circumstances have changed and the gate is wide open. Agency returns the moment you test a small, courageous action in the present.',
    action:
      'Retry one worthwhile goal or skill you previously wrote off as beyond your reach.',
    topic: 'Courage',
  },
  {
    chapter: 'Chapter 14 · The Halo Effect',
    title: 'Seeing Past Surface Polish',
    titleJa: 'ハロー効果：外見の光沢と実質を見分ける',
    insight:
      'When someone is eloquent, charismatic, or prestigious in one area, we unconsciously assume they are wise and trustworthy in every other area. Judge ideas by their fruit and structural truth, never by the polish of the messenger.',
    action:
      'Evaluate one proposal or tool today purely on its evidence and results, stripping away brand prestige.',
    topic: 'Truth-Seeking',
  },
  {
    chapter: 'Chapter 15 · The Illusion of Control & Humility',
    title: 'Stewarding What You Can, Releasing What You Cannot',
    titleJa: 'コントロールの幻想を手放し、託された務めに集中する',
    insight:
      'We blow on dice and fret over weather we cannot command, while neglecting the daily habits, words, and kindnesses that actually sit within our reach. Recognizing the limits of human cleverness turns arrogance into peaceful stewardship.',
    action:
      'Draw a line down a page: list what is outside your control on the left to release, and one action within your control on the right to execute.',
    topic: 'Wholeness',
  },
];

interface BookBlueprint {
  id: string;
  title: string;
  author: string;
  track: TrackType;
  category: string;
  description: string;
  coverImage: string;
  seeds: SeedKey[];
}

const BOOK_BLUEPRINTS: BookBlueprint[] = [
  // ==================== TRACK 1: MORNING (08:00 · Area of Insight) ====================
  {
    id: 'wk_000_not_so_smart',
    title: 'You Are Not So Smart',
    author: 'David McRaney',
    track: 'MORNING',
    category: 'Cognitive Clarity & Biases',
    description:
      'A 30-day diagnostic tour through cognitive biases, self-delusion, and mental blind spots so you can strip away false certainty and see truth clearly.',
    coverImage: COVER_NOT_SO_SMART_IMAGE,
    seeds: YOU_ARE_NOT_SO_SMART_SEEDS,
  },
  {
    id: 'wk_001_naval',
    title: 'The Almanack of Naval Ravikant',
    author: 'Eric Jorgenson',
    track: 'MORNING',
    category: 'Specific Knowledge & Wealth',
    description:
      'First principles on building specific knowledge, compounding leverage, and cultivating inner peace independent of external status.',
    coverImage: COVER_STEWARDSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Part I · Wealth & Leverage',
        title: 'Seek Wealth, Not Money or Status',
        insight:
          'Wealth is having assets and systems that earn and serve while you sleep. You will not gain true independence solely by renting out hours; build specific knowledge that compounds.',
        action:
          'Identify one skill or asset you are building today that continues creating value beyond hourly labor.',
        topic: 'First Principles',
      },
      {
        chapter: 'Part I · Specific Knowledge',
        title: 'Un-Trainable Curiosity',
        insight:
          'Specific knowledge is discovered by pursuing your genuine, God-given curiosity rather than chasing whatever is fashionable. If a short course can train anyone to do it, automation will eventually replace it.',
        action:
          'Write down two unique intersections of your lived experience and craft that nobody else can easily copy.',
        topic: 'Specific Knowledge',
      },
      {
        chapter: 'Part II · Judgment & Happiness',
        title: 'Desire as a Chosen Contract',
        insight:
          'Every unexamined desire is a contract you sign with yourself to remain restless until you get what you want. Choose fewer, deeper commitments so your mind stays clear and unhurried.',
        action:
          'Cancel one low-value comparison or anxious craving today to reclaim quiet mental bandwidth.',
        topic: 'Mental Order',
      },
    ],
  },
  {
    id: 'wk_002_munger',
    title: "Poor Charlie's Almanack",
    author: 'Charlie Munger',
    track: 'MORNING',
    category: 'Mental Models & Inversion',
    description:
      'Multi-disciplinary mental models and the habit of inversion—solving complex problems backward to avoid catastrophic folly.',
    coverImage: COVER_NOT_SO_SMART_IMAGE,
    seeds: [
      {
        chapter: 'Talk Four · Worldly Wisdom',
        title: 'A Latticework of Mental Models',
        insight:
          'To a person with only a hammer, every problem looks like a nail. Build a latticework of foundational models across history, mathematics, psychology, and engineering so you see reality in full dimension.',
        action:
          'Borrow one principle from outside your primary field to examine a decision on your desk today.',
        topic: 'Mental Models',
      },
      {
        chapter: 'Inversion Principle',
        title: 'Invert, Always Invert',
        insight:
          'Many hard problems are best solved backward. Instead of asking only how to succeed, ask what habits guarantee failure—and systematically remove every single one of them.',
        action:
          'List three actions that would wreck your current goal, and build a guardrail against each one today.',
        topic: 'Inversion',
      },
      {
        chapter: 'Circle of Competence',
        title: 'Know the Edge of Your Circle',
        insight:
          'Knowing what you do not know is far more useful than brilliance that wanders blindly past its boundary. Stay honest about where your true competence begins and ends.',
        action:
          'Name one area where you are guessing today and seek verifiable data before acting.',
        topic: 'Discernment',
      },
    ],
  },
  {
    id: 'wk_003_housel',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    track: 'MORNING',
    category: 'Behavior & Defining Enough',
    description:
      'Timeless lessons on why financial and personal endurance depend far more on humility, patience, and knowing "enough" than raw intelligence.',
    coverImage: COVER_GENEROUS_TABLE_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 3 · Never Enough',
        title: 'Stopping the Moving Goalpost',
        insight:
          'The hardest stewardship skill is getting the goalpost to stop moving. There is no reason to risk what you have and need for what you do not have and do not need.',
        action:
          'Write down your concrete definition of "enough" for monthly living and family peace.',
        topic: 'Contentment',
      },
      {
        chapter: 'Chapter 7 · Freedom',
        title: 'Time as the Highest Dividend',
        insight:
          'The highest form of wealth is the ability to wake up each morning and direct your hours toward meaningful work and people you love.',
        action:
          'Reclaim thirty minutes of discretionary time today from busywork and invest it in purposeful work or family.',
        topic: 'Time Stewardship',
      },
    ],
  },
  {
    id: 'wk_004_kahneman',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    track: 'MORNING',
    category: 'System 1 & System 2 Clarity',
    description:
      'Understanding the tension between fast intuitive leaps (System 1) and deliberate, disciplined verification (System 2).',
    coverImage: COVER_NOT_SO_SMART_IMAGE,
    seeds: [
      {
        chapter: 'Part I · Two Systems',
        title: 'Slow Down High-Stakes Judgment',
        insight:
          'System 1 leaps effortlessly to coherent stories from tiny fragments of data; System 2 requires deliberate pause to check base rates and missing context.',
        action:
          'Pause sixty seconds before signing off on an important judgment today and check the underlying numbers.',
        topic: 'Cognitive Clarity',
      },
      {
        chapter: 'Part III · Overconfidence',
        title: 'The Outside View Over Inside Optimism',
        insight:
          'Insiders almost always underestimate how long a project will take because they imagine a world with zero surprises. Anchor your schedule on historical reality.',
        action:
          'Add a 25% time buffer to your most important deadline this week.',
        topic: 'Realistic Planning',
      },
    ],
  },
  {
    id: 'wk_005_taleb',
    title: 'Antifragile',
    author: 'Nassim Nicholas Taleb',
    track: 'MORNING',
    category: 'Stress, Margin & Optionality',
    description:
      'Designing your mindset, schedule, and reserves so volatility and unexpected shocks make you stronger rather than breaking you.',
    coverImage: COVER_RESILIENT_HOPE_IMAGE,
    seeds: [
      {
        chapter: 'Book I · The Antifragile',
        title: 'Be the Fire, Not the Candle',
        insight:
          'Wind extinguishes a fragile candle but energizes a well-built fire. Build redundancy and optionality so challenges refine your craft rather than derailing you.',
        action:
          'Replace one brittle all-or-nothing plan today with a high-safety foundation and a low-risk experiment.',
        topic: 'Resilience',
      },
      {
        chapter: 'Via Negativa',
        title: 'Wisdom by Subtraction',
        insight:
          'We often create far more progress by removing what harms, distracts, or weakens us than by piling on new complexity.',
        action:
          'Subtract one noisy commitment or habit from your morning routine today.',
        topic: 'Simplicity',
      },
    ],
  },
  {
    id: 'wk_006_atomic',
    title: 'Atomic Habits',
    author: 'James Clear',
    track: 'MORNING',
    category: '1% Compounding Habits',
    description:
      'Tiny environmental cues and identity-based habits that compound 1% daily into enduring transformation.',
    coverImage: COVER_SYSTEMS_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 1 · Surprising Power',
        title: '1% Daily Trajectory',
        insight:
          'Habits are the compound interest of self-stewardship. Small architectural tweaks in your room and desk shape daily behavior far more reliably than bursts of motivation.',
        action:
          'Prepare one physical surface tonight so tomorrow morning’s highest-value habit is effortless to start.',
        topic: 'Habit Architecture',
      },
      {
        chapter: 'Chapter 2 · Identity Habits',
        title: 'Every Action Is a Vote',
        insight:
          'True behavior change is identity change. Every small completed promise is a vote for the kind of steward you are becoming.',
        action:
          'Complete a five-minute action today that casts a clear vote for your disciplined identity.',
        topic: 'Identity',
      },
    ],
  },
  {
    id: 'wk_007_mindset',
    title: 'Mindset: The New Psychology of Success',
    author: 'Carol Dweck',
    track: 'MORNING',
    category: 'Growth & Teachability',
    description:
      'Trading the need to look effortlessly smart for the courage to stretch, learn from friction, and grow.',
    coverImage: COVER_STILLNESS_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 2 · Inside the Mindsets',
        title: 'Learning Over Proving',
        insight:
          'A fixed mindset treats every obstacle as a verdict on your worth; a growth mindset treats friction as honest telemetry showing where to train next.',
        action:
          'Turn one recent setback into a single written lesson you can test today.',
        topic: 'Growth Mindset',
      },
    ],
  },
  {
    id: 'wk_008_creative_act',
    title: 'The Creative Act: A Way of Being',
    author: 'Rick Rubin',
    track: 'MORNING',
    category: 'Attentive Craft & Perception',
    description:
      'Cultivating quiet receptivity and wholehearted attention so you notice beauty and structural truth others walk right past.',
    coverImage: COVER_STILLNESS_IMAGE,
    seeds: [
      {
        chapter: 'Everyone Is a Creator',
        title: 'Tuning the Antenna of Attention',
        insight:
          'Creativity is not forced manufacturing; it is clearing away distraction so you can perceive patterns and truth waiting to be stewarded into form.',
        action:
          'Spend fifteen minutes observing your work or craft without judging—capture raw observations only.',
        topic: 'Creative Attention',
      },
    ],
  },
  {
    id: 'wk_009_essentialism',
    title: 'Essentialism: The Disciplined Pursuit of Less',
    author: 'Greg McKeown',
    track: 'MORNING',
    category: 'Less But Better',
    description:
      'Discerning the vital few from the trivial many so your time and energy flow into your highest contribution.',
    coverImage: COVER_STEWARDSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Part I · Essence',
        title: 'Less But Better',
        insight:
          'If you do not purposefully prioritize your life, someone else’s urgency will do it for you. Trade a dozen scattered efforts for one decisive step.',
        action:
          'Say a gracious, clear "no" to one non-essential request or distraction today.',
        topic: 'Essential Focus',
      },
    ],
  },
  {
    id: 'wk_010_deep_work',
    title: 'Deep Work',
    author: 'Cal Newport',
    track: 'MORNING',
    category: 'Undivided Concentration',
    description:
      'Protecting distraction-free blocks of cognitive depth in an economy addicted to shallow notifications.',
    coverImage: COVER_SYSTEMS_IMAGE,
    seeds: [
      {
        chapter: 'Rule #1 · Work Deeply',
        title: 'Eliminate Attention Residue',
        insight:
          'Every quick check of an inbox leaves attention residue that clouds your thinking for twenty minutes afterward. Undivided focus is both a rare craft and an act of stewardship.',
        action:
          'Block one 60-minute deep-work window today with every notification completely silenced.',
        topic: 'Deep Focus',
      },
    ],
  },

  // ==================== TRACK 2: AFTERNOON (13:00 · Area of Responsibility) ====================
  {
    id: 'wk_011_principles',
    title: 'Principles: Life and Work',
    author: 'Ray Dalio',
    track: 'AFTERNOON',
    category: 'Systems & Radical Truth',
    description:
      'Stepping back to view your work, decisions, and team as a living machine you can diagnose honestly and refine through written principles.',
    coverImage: COVER_SYSTEMS_IMAGE,
    seeds: [
      {
        chapter: 'Part II · Life Principles',
        title: 'Pain + Reflection = Progress',
        insight:
          'Every painful friction point is an invitation to inspect the machine. When you replace ego with curiosity, mistakes become blueprints for stronger systems.',
        action:
          'Diagnose one recurring bottleneck in your workflow today and write down the root-cause rule to fix it.',
        topic: 'System Diagnosis',
      },
      {
        chapter: 'Part III · Work Principles',
        title: 'Believability-Weighted Counsel',
        insight:
          'Not all opinions carry equal weight. Anchor your decisions in counsel from builders who have repeatedly borne fruit in the exact arena you are navigating.',
        action:
          'Check whether the advice guiding your current project comes from proven practitioners or loud spectators.',
        topic: 'Wise Counsel',
      },
      {
        chapter: 'The Five-Step Process',
        title: 'Never Confuse Diagnosis With Design',
        insight:
          'Jumping straight from a problem to a hasty patch hides systemic flaws. Separate root diagnosis from architectural redesign.',
        action:
          'Trace one recurring frustration back two layers before changing your checklist today.',
        topic: 'Operational Order',
      },
    ],
  },
  {
    id: 'wk_012_zero_to_one',
    title: 'Zero to One',
    author: 'Peter Thiel',
    track: 'AFTERNOON',
    category: 'Original Creation & Value',
    description:
      'Moving from horizontal copying (1 to n) to vertical invention (0 to 1) by uncovering overlooked truths and building enduring value.',
    coverImage: COVER_LEADERSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 1 · Challenge of the Future',
        title: 'Vertical Progress (0 to 1)',
        insight:
          'Copying existing playbooks only adds noise to crowded markets; creating genuinely new solutions moves a community from 0 to 1.',
        action:
          'Articulate one underserved problem in your work where you can build a tenfold clearer solution.',
        topic: 'Creation',
      },
    ],
  },
  {
    id: 'wk_013_sovereign_individual',
    title: 'The Sovereign Individual',
    author: 'Davidson & Rees-Mogg',
    track: 'AFTERNOON',
    category: 'Information Age Agency',
    description:
      'Preparing your skills, digital infrastructure, and capital stewardship for long-horizon resilience across technological transitions.',
    coverImage: COVER_LEADERSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 6 · Megapolitics of Information',
        title: 'Portable Competence & Resilience',
        insight:
          'Technological transitions reward builders who combine high-integrity character with portable skills and resilient, debt-free margin.',
        action:
          'Audit your primary tools, backups, and skill stack today for long-term independence.',
        topic: 'Resilient Agency',
      },
    ],
  },
  {
    id: 'wk_014_thinking_in_systems',
    title: 'Thinking in Systems',
    author: 'Donella Meadows',
    track: 'AFTERNOON',
    category: 'Feedback Loops & Leverage',
    description:
      'Seeing the world in stocks, flows, balancing loops, and high-leverage intervention points rather than isolated crises.',
    coverImage: COVER_SYSTEMS_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 1 · The Basics',
        title: 'Stocks, Flows & Delays',
        insight:
          'A system reveals its true purpose through its consistent behavior, not its slogans. Adjusting information flows and incentives changes outcomes faster than pushing harder.',
        action:
          'Map the primary reserve (stock), inflow, and leak (outflow) of your energy or budget today.',
        topic: 'Systems Thinking',
      },
    ],
  },
  {
    id: 'wk_015_innovators_dilemma',
    title: "The Innovator's Dilemma",
    author: 'Clayton Christensen',
    track: 'AFTERNOON',
    category: 'Simplicity & Stewardship',
    description:
      'Why established systems fail when they over-complicate their offerings, and how humble simplicity opens new frontiers.',
    coverImage: COVER_SYSTEMS_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 2 · Value Networks',
        title: 'Serve the Overlooked With Simplicity',
        insight:
          'Complex institutions often collapse under their own weight while simple, accessible tools quietly grow from the margins to serve real human needs.',
        action:
          'Identify one over-complicated process in your work and strip it down to three clear steps.',
        topic: 'Simplicity',
      },
    ],
  },
  {
    id: 'wk_016_high_output',
    title: 'High Output Management',
    author: 'Andrew Grove',
    track: 'AFTERNOON',
    category: 'Managerial Leverage',
    description:
      'Multiplying collective fruit through clear leading indicators, bottleneck removal, and disciplined teaching.',
    coverImage: COVER_LEADERSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 3 · Managerial Leverage',
        title: 'Clear the Limiting Step First',
        insight:
          'Every production flow has one limiting step—the bottleneck that sets the pace for everything else. Build your schedule around clearing that constraint first.',
        action:
          'Locate the single bottleneck holding up your project today and resolve it before touching minor tasks.',
        topic: 'Leverage',
      },
    ],
  },
  {
    id: 'wk_017_intelligent_investor',
    title: 'The Intelligent Investor',
    author: 'Benjamin Graham',
    track: 'AFTERNOON',
    category: 'Margin of Safety',
    description:
      'Governing capital and commitments with a wide margin of safety so storms never force you to sell or abandon your mission.',
    coverImage: COVER_STEWARDSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 20 · Margin of Safety',
        title: 'Never Price a Plan for Perfection',
        insight:
          'The whole secret of sound stewardship in three words is Margin of Safety—building enough cushion that unexpected storms never sink the vessel.',
        action:
          'Verify the downside buffer on your next financial or calendar commitment before saying yes.',
        topic: 'Margin of Safety',
      },
    ],
  },
  {
    id: 'wk_018_shoe_dog',
    title: 'Shoe Dog',
    author: 'Phil Knight',
    track: 'AFTERNOON',
    category: 'Builder Grit & Perseverance',
    description:
      'Honest lessons on cashflow vigilance, loyal partnerships, and persevering through decades of uncertainty to build something real.',
    coverImage: COVER_RESILIENT_HOPE_IMAGE,
    seeds: [
      {
        chapter: '1964 · Dawn of the Craft',
        title: 'Conviction Proven in Motion',
        insight:
          'Builders rarely see the entire highway at sunrise; they prove their calling one faithful mile, one honest customer, and one kept promise at a time.',
        action:
          'Deliver one tangible piece of work to a real person today rather than polishing it endlessly in private.',
        topic: 'Courageous Execution',
      },
    ],
  },
  {
    id: 'wk_019_outsiders',
    title: 'The Outsiders',
    author: 'William Thorndike',
    track: 'AFTERNOON',
    category: 'Long-Horizon Allocation',
    description:
      'How quiet, independent leaders resisted crowd applause and allocated time and resources for multi-decade fruit.',
    coverImage: COVER_STEWARDSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Introduction · Radical Rationality',
        title: 'Steward Value Over Applause',
        insight:
          'Unconventional master builders ignored short-term vanity metrics to focus relentlessly on long-term value per share and decentralized trust.',
        action:
          'Evaluate where your next hour or dollar will produce the highest five-year fruit.',
        topic: 'Long-Horizon Allocation',
      },
    ],
  },
  {
    id: 'wk_020_seven_powers',
    title: '7 Powers: The Foundations of Business Strategy',
    author: 'Hamilton Helmer',
    track: 'AFTERNOON',
    category: 'Enduring Structural Moats',
    description:
      'Pairing genuine service benefit with durable structural craft so your work stands firm across seasons.',
    coverImage: COVER_SYSTEMS_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 1 · Strategy Foundations',
        title: 'Pair Benefit With Durable Craft',
        insight:
          'Enduring strength pairs a clear gift to those you serve with deep roots—trust, craft, and switching value—that fleeting imitators cannot replicate.',
        action:
          'Name the one core strength you are deliberately compounding in your vocation this year.',
        topic: 'Strategic Craft',
      },
    ],
  },

  // ==================== TRACK 3: EVENING (20:00 · Area of Maturity & Sovereign Source) ====================
  {
    id: 'wk_021_tree_of_life',
    title: 'Tree of Life Architecture & AI Cycles',
    author: 'William Hardrick (Author Vault)',
    track: 'EVENING',
    category: 'Source → Stream → Fruit',
    description:
      'Honoring God as the Sovereign Headwater (Rev 22:1–2 · Gen 2:10) while stewarding books, systems, and AI as humble irrigation channels that bear 12 monthly fruits.',
    coverImage: COVER_STILLNESS_IMAGE,
    seeds: [
      {
        chapter: 'Foundations · Root-to-Canopy Order',
        title: 'Living Systems Over Linear Extraction',
        insight:
          'A system built on the Tree of Life grows from deep roots beside the river of life into twelve seasonal crops of fruit—circulating strength back into families and communities rather than exhausting its foundation.',
        action:
          'Examine your primary project tonight: does it return life and peace to people, or consume its own roots?',
        topic: 'Tree of Life',
      },
      {
        chapter: 'Cycles & Resonance · Conduit Alignment',
        title: 'Technology as Conduit, Never Deity',
        insight:
          'Data centers, books, and AI are merely irrigation pipes—never the springhead. All clean wisdom flows downstream from the Sovereign Creator into practical fruit for human healing.',
        action:
          'Pause in gratitude tonight to acknowledge God as the Sovereign Source behind every tool and insight you steward.',
        topic: 'Sovereign Source',
      },
      {
        chapter: 'Harvest Synthesis · Revelation 22:1–2',
        title: 'Twelve Crops of Fruit & Healing Leaves',
        insight:
          'Wisdom is never meant to sit hoarded inside a dashboard. Like the Tree of Life yielding its fruit every month beside the crystal river, real maturity is measured by generosity, wholeness, and healing service.',
        action:
          'Choose one person in your life who needs encouragement tomorrow and prepare a specific word or gift for them.',
        topic: 'Wholeness & Service',
      },
    ],
  },
  {
    id: 'wk_022_meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    track: 'EVENING',
    category: 'Inner Citadel & Equanimity',
    description:
      'Evening self-examination on governing reactions, releasing grievances, and serving the common good without fanfare.',
    coverImage: COVER_STEWARDSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Book IV · Inner Retreat',
        title: 'Order Within the Soul',
        insight:
          'Nowhere can a person find a quieter retreat than in a soul ordered around truth, humility, and duty. Release today’s noise before sleep.',
        action:
          'Forgive and release one irritation from today before closing your eyes tonight.',
        topic: 'Stillness',
      },
    ],
  },
  {
    id: 'wk_023_proverbs_rev22',
    title: 'The Book of Proverbs & Revelation 22',
    author: 'Sacred Wisdom Scripture',
    track: 'EVENING',
    category: 'Sovereign Wisdom & River of Life',
    description:
      'Sacred headwater meditations from Proverbs, Genesis 2:10, and Revelation 22:1–2 anchoring all twelve fruits in the reverence of God.',
    coverImage: COVER_GENEROUS_TABLE_IMAGE,
    seeds: [
      {
        chapter: 'Proverbs 3 & Revelation 22:1–2',
        title: 'The Crystal River & Twelve Monthly Fruits',
        insight:
          'The river of the water of life flows clear as crystal from the throne of God, nourishing the Tree of Life on both banks to yield twelve crops of fruit for the healing of the nations.',
        action:
          'Read Revelation 22:1–2 slowly tonight and commit this month’s growth to God’s wisdom.',
        topic: 'Sacred Headwaters',
      },
    ],
  },
  {
    id: 'wk_024_mans_search',
    title: "Man's Search for Meaning",
    author: 'Viktor Frankl',
    track: 'EVENING',
    category: 'Purpose & Faithful Endurance',
    description:
      'Discovering unshakeable meaning through purposeful work, love, and courageous endurance under any trial.',
    coverImage: COVER_RESILIENT_HOPE_IMAGE,
    seeds: [
      {
        chapter: 'Part I · The Last Human Freedom',
        title: 'Choose Your Attitude Under Trial',
        insight:
          'Everything can be stripped away except the freedom to choose your attitude and answer life with faithful responsibility.',
        action:
          'Name who or what is counting on your steadfastness tomorrow morning.',
        topic: 'Enduring Meaning',
      },
    ],
  },
  {
    id: 'wk_025_tao',
    title: 'Quiet Rhythm & Unhurried Water',
    author: 'Classical Contemplative Wisdom',
    track: 'EVENING',
    category: 'Unhurried Stewardship',
    description:
      'Learning from water that nourishes every root along the valley floor without striving for spotlight or applause.',
    coverImage: COVER_STILLNESS_IMAGE,
    seeds: [
      {
        chapter: 'Section 8 · Like Living Water',
        title: 'Nourish Without Striving',
        insight:
          'Living water refreshes everything it touches without boasting, settling calmly into the places others overlook.',
        action:
          'Perform one quiet act of care for your household or team without announcing it.',
        topic: 'Humble Service',
      },
    ],
  },
  {
    id: 'wk_026_seneca',
    title: 'Letters on the Stewardship of Time',
    author: 'Seneca',
    track: 'EVENING',
    category: 'Reclaiming Your Hours',
    description:
      'Guarding your days with the same intentionality you give your treasury so life is lived deeply rather than drifted through.',
    coverImage: COVER_STEWARDSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Letter I · On Saving Time',
        title: 'Hold Every Today in Both Hands',
        insight:
          'We are not given a short life, only a life easily leaked away when we guard our money fiercely yet hand our hours to anyone who asks.',
        action:
          'Identify where one unguarded hour leaked today and protect that window tomorrow.',
        topic: 'Time Wisdom',
      },
    ],
  },
  {
    id: 'wk_027_art_of_learning',
    title: 'The Art of Learning',
    author: 'Josh Waitzkin',
    track: 'EVENING',
    category: 'Depth, Oscillation & Recovery',
    description:
      'Mastering the rhythm between intense creative exertion and deep evening recovery.',
    coverImage: COVER_STILLNESS_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 11 · Making Smaller Circles',
        title: 'Deliberate Restoration',
        insight:
          'Enduring excellence is built on oscillation—waves of wholehearted focus followed by complete, unhurried recovery.',
        action:
          'Step fully out of work mode tonight at a set hour so your mind restores cleanly.',
        topic: 'Restoration',
      },
    ],
  },
  {
    id: 'wk_028_outwitting_drifting',
    title: 'Outwitting the Habit of Drifting',
    author: 'Napoleon Hill',
    track: 'EVENING',
    category: 'Definiteness of Purpose',
    description:
      'Replacing passive drifting with definite purpose, daily self-discipline, and moral courage.',
    coverImage: COVER_LEADERSHIP_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 3 · Refusing to Drift',
        title: 'Walk With Definite Purpose',
        insight:
          'Most setbacks begin not from sudden disaster, but from drifting passively through days without a clear moral and practical compass.',
        action:
          'Write one clear sentence tonight stating your primary mission for tomorrow.',
        topic: 'Definite Purpose',
      },
    ],
  },
  {
    id: 'wk_029_as_a_man_thinketh',
    title: 'As a Man Thinketh',
    author: 'James Allen',
    track: 'EVENING',
    category: 'Cultivating the Mind Garden',
    description:
      'Tending the inner garden of thought, knowing that every habitual seed eventually blossoms into character and circumstance.',
    coverImage: COVER_STILLNESS_IMAGE,
    seeds: [
      {
        chapter: 'Chapter 1 · Thought and Character',
        title: 'Tend the Inner Garden',
        insight:
          'The mind is a garden that may be intelligently cultivated or allowed to run wild—either way, it will bring forth a harvest of its own kind.',
        action:
          'Uproot one cynical thought tonight and replace it with a truthful, grateful commitment.',
        topic: 'Thought Stewardship',
      },
    ],
  },
  {
    id: 'wk_030_generous_table',
    title: 'The Generous Table & Living Legacy',
    author: 'Steward Archive',
    track: 'EVENING',
    category: 'Hospitality & Multi-Generational Fruit',
    description:
      'Turning personal growth into a welcoming table of generosity, family blessing, and multi-generational faith.',
    coverImage: COVER_GENEROUS_TABLE_IMAGE,
    seeds: [
      {
        chapter: 'Part I · Abundance That Circulates',
        title: 'Keep a Extra Chair at Your Table',
        insight:
          'Hospitality and generosity turn ordinary kitchens, teams, and notebooks into places where tired people recover hope and courage.',
        action:
          'Reach out tonight to someone who has walked through a heavy week and offer encouragement.',
        topic: 'Generosity',
      },
    ],
  },
];

export const MASTER_VAULT_DECKS: WisdomDeck[] = BOOK_BLUEPRINTS.map((bp) => ({
  id: bp.id,
  book_id: bp.id,
  title: bp.title,
  title_ja: bp.title,
  author: bp.author,
  author_ja: bp.author,
  category: bp.category,
  category_ja: bp.category,
  track: bp.track,
  description: bp.description,
  source_type: 'MASTER_VAULT',
  total_days: 30,
  coverImage: bp.coverImage,
  completedDays: [],
  keys: build30KeysForBook(bp.title, bp.category, bp.seeds),
  scrollVaultSyncedAt: '',
}));
