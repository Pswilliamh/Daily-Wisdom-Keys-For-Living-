import type { DailySlot, HarvestFruit } from '../types/wisdom';

export const TWELVE_FRUITS: HarvestFruit[] = [
  {
    id: 1,
    week: 1,
    slot: 'morning',
    slotTimeDefault: '08:00',
    slotLabel: 'Morning Drop (08:00 · Area of Insight)',
    dimension: 'Insight',
    dimensionSubtitle: 'Mental Order & First Principles',
    name: 'Firstfruit — Foundation',
    shortName: 'Foundation',
    botanicalName: 'Golden Fig of Foundation',
    focus: 'Clarity, first principles & mental order',
    archetypeBook: 'The Almanack of Naval Ravikant / You Are Not So Smart',
    builderQuote:
      'Seek wealth, not money or status. Wealth is having assets that earn while you sleep. You will not get rich renting out your time.',
    builderAuthor: 'Naval Ravikant · The Almanack of Naval Ravikant',
    scriptureRef: 'Proverbs 24:3–4 & Matthew 7:24–25',
    scriptureText:
      'By wisdom a house is built, and through understanding it is established; through knowledge its rooms are filled with rare and beautiful treasures.',
    historicalRef: 'Marcus Vitruvius Pollio (De Architectura, c. 15 BC)',
    historicalNote:
      'Codified the triad of enduring construction—firmitas (structural footing), utilitas (utility), and venustas (beauty)—demonstrating that no superstructure survives an unexamined foundation.',
    bearFruit:
      'Audit your primary goal today: replace one borrowed status pursuit with one compounding first principle you truly own.',
  },
  {
    id: 2,
    week: 1,
    slot: 'afternoon',
    slotTimeDefault: '13:00',
    slotLabel: 'Afternoon Drop (13:00 · Area of Responsibility)',
    dimension: 'Responsibility',
    dimensionSubtitle: 'Systems, Discipline & Resource Mastery',
    name: 'Secondfruit — Stewardship',
    shortName: 'Stewardship',
    botanicalName: 'Olive Cluster of Stewardship',
    focus: 'Systems, discipline & resource mastery',
    archetypeBook: 'Principles: Life and Work',
    builderQuote:
      'Pain + Reflection = Progress. View your life and work as a machine you can step back from, diagnose objectively, and refine.',
    builderAuthor: 'Ray Dalio · Principles: Life and Work',
    scriptureRef: 'Luke 16:10',
    scriptureText:
      'Whoever can be trusted with very little can also be trusted with much, and whoever is dishonest with very little will also be dishonest with much.',
    historicalRef: 'Sextus Julius Frontinus (De Aquaeductu, 97 AD)',
    historicalNote:
      "Appointed Rome's Water Commissioner, Frontinus metered every aqueduct branch, eliminated unauthorized leaks, and established accountable stewardship so clean water reached every neighborhood.",
    bearFruit:
      'Inspect one recurring bottleneck in your work or budget without emotion and install a written checklist to govern it.',
  },
  {
    id: 3,
    week: 1,
    slot: 'evening',
    slotTimeDefault: '20:00',
    slotLabel: 'Evening Drop (20:00 · Area of Maturity)',
    dimension: 'Maturity',
    dimensionSubtitle: 'Physical Wellness, Rhythm & Sustainable Energy',
    name: 'Thirdfruit — Vitality',
    shortName: 'Vitality',
    botanicalName: 'Pomegranate of Vitality',
    focus: 'Physical wellness, rhythm & sustainable energy',
    archetypeBook: 'Atomic Habits & Circadian Mastery',
    builderQuote:
      'You do not rise to the level of your goals. You fall to the level of your systems.',
    builderAuthor: 'James Clear · Atomic Habits',
    scriptureRef: '1 Corinthians 6:19–20',
    scriptureText:
      'Do you not know that your bodies are temples of the Holy Spirit, who is in you, whom you have received from God? Therefore honor God with your bodies.',
    historicalRef: 'The Rule of Saint Benedict (c. 516 AD)',
    historicalNote:
      'Organized monastic life into an enduring 24-hour rhythm of prayer, manual work, sacred study, and restorative sleep (ora et labora), preserving human vitality across turbulent centuries.',
    bearFruit:
      "Power down glowing feeds 45 minutes before bed tonight, drink clean water, and prepare tomorrow's morning light and movement.",
  },
  {
    id: 4,
    week: 2,
    slot: 'morning',
    slotTimeDefault: '08:00',
    slotLabel: 'Morning Drop (08:00 · Area of Insight)',
    dimension: 'Insight',
    dimensionSubtitle: 'Truth-Seeking, Bias Removal & Clear Judgment',
    name: 'Fourthfruit — Discernment',
    shortName: 'Discernment',
    botanicalName: 'Citrus Prism of Discernment',
    focus: 'Truth-seeking, bias removal & clear judgment',
    archetypeBook: "You Are Not So Smart / Poor Charlie's Almanack",
    builderQuote:
      'You are a storytelling animal that rationalizes choices after the fact. Recognizing your own blind spots is the true beginning of clear judgment.',
    builderAuthor: 'David McRaney & Charlie Munger · Cognitive Clarity',
    scriptureRef: '1 Kings 3:9 & Proverbs 18:17',
    scriptureText:
      'So give your servant a discerning heart to govern your people and to distinguish between right and wrong.',
    historicalRef: 'Socratic Dialectic (Athens, 5th Century BC)',
    historicalNote:
      'Socrates systematically questioned unexamined premises (elenchus) in the agora, separating rigorous truth from flattering rhetoric and herd consensus.',
    bearFruit:
      "Before committing to today's key decision, write down two realistic ways your preferred assumption could be wrong.",
  },
  {
    id: 5,
    week: 2,
    slot: 'afternoon',
    slotTimeDefault: '13:00',
    slotLabel: 'Afternoon Drop (13:00 · Area of Responsibility)',
    dimension: 'Responsibility',
    dimensionSubtitle: 'Antifragility, Adaptation & Calm Under Pressure',
    name: 'Fifthfruit — Resilience',
    shortName: 'Resilience',
    botanicalName: 'Cedar Cone of Resilience',
    focus: 'Antifragility, adaptation & calm under pressure',
    archetypeBook: 'Antifragile',
    builderQuote:
      'Wind extinguishes a candle and energizes fire. Likewise with randomness, uncertainty, and chaos: you want to be the fire and wish for the wind.',
    builderAuthor: 'Nassim Nicholas Taleb · Antifragile',
    scriptureRef: 'Proverbs 24:16 & James 1:2–4',
    scriptureText:
      'For though the righteous fall seven times, they rise again, but the wicked stumble when calamity strikes.',
    historicalRef: 'The Venetian Arsenale & Naval Redundancy (12th–16th Century)',
    historicalNote:
      'Venice maintained standardized spare hulls, rigging, and modular assembly lines so sudden storms or maritime losses triggered rapid fleet renewal rather than systemic collapse.',
    bearFruit:
      'Locate one fragile single point of failure in your income, data, or schedule and build one durable margin or backup today.',
  },
  {
    id: 6,
    week: 2,
    slot: 'evening',
    slotTimeDefault: '20:00',
    slotLabel: 'Evening Drop (20:00 · Area of Maturity)',
    dimension: 'Maturity',
    dimensionSubtitle: 'Building, Architecture & High-Leverage Output',
    name: 'Sixthfruit — Creation',
    shortName: 'Creation',
    botanicalName: 'Almond Blossom of Creation',
    focus: 'Building, architecture & high-leverage output',
    archetypeBook: 'Zero to One / The Creative Act',
    builderQuote:
      'Every moment in business happens only once. Creating genuinely new value moves the world from 0 to 1.',
    builderAuthor: 'Peter Thiel · Zero to One',
    scriptureRef: 'Genesis 1:27 & Exodus 31:3–5',
    scriptureText:
      'I have filled him with the Spirit of God, with wisdom, with understanding, with knowledge and with all kinds of skills—to make artistic designs.',
    historicalRef: 'Cathedral Master Masons (Chartres & Reims, 12th–13th Century)',
    historicalNote:
      'Master builders aligned geometric precision, flying buttress load paths, and multi-decade craftsmanship so stone sanctuaries stood as durable offerings of order and beauty.',
    bearFruit:
      'Protect 45 uninterrupted minutes to build one original artifact, system, or written blueprint rather than passively scrolling.',
  },
  {
    id: 7,
    week: 3,
    slot: 'morning',
    slotTimeDefault: '08:00',
    slotLabel: 'Morning Drop (08:00 · Area of Insight)',
    dimension: 'Insight',
    dimensionSubtitle: 'Rest, Inner Alignment & Emotional Equilibrium',
    name: 'Seventhfruit — Stillness',
    shortName: 'Stillness',
    botanicalName: 'Lotus Calyx of Stillness',
    focus: 'Rest, inner alignment & emotional equilibrium',
    archetypeBook: 'Meditations / The Tao Te Ching',
    builderQuote:
      'You have power over your mind—not outside events. Realize this, and you will find strength.',
    builderAuthor: 'Marcus Aurelius · Meditations',
    scriptureRef: 'Psalm 46:10 & Isaiah 30:15',
    scriptureText:
      'In repentance and rest is your salvation, in quietness and trust is your strength.',
    historicalRef: 'The Desert Fathers (Apophthegmata Patrum, 4th Century)',
    historicalNote:
      'Practitioners withdrew from imperial noise to quiet cells, discovering that stillness lets muddy water settle until truth becomes clear.',
    bearFruit:
      'Begin or reset your day with 10 quiet minutes free of notifications—let urgency settle before choosing your top priority.',
  },
  {
    id: 8,
    week: 3,
    slot: 'afternoon',
    slotTimeDefault: '13:00',
    slotLabel: 'Afternoon Drop (13:00 · Area of Responsibility)',
    dimension: 'Responsibility',
    dimensionSubtitle: 'Trust, Leadership, Family & Community Harmony',
    name: 'Eighthfruit — Relationships',
    shortName: 'Relationships',
    botanicalName: 'Twin Vine Cluster of Relationships',
    focus: 'Trust, leadership, family & community harmony',
    archetypeBook: 'Thinking in Systems & Relational Stewardship',
    builderQuote:
      'Purposes are deduced from behavior, not from rhetoric or stated goals. A system reveals what it truly values by what it consistently produces.',
    builderAuthor: 'Donella Meadows · Thinking in Systems',
    scriptureRef: 'Proverbs 27:17 & Ecclesiastes 4:9–10',
    scriptureText:
      'As iron sharpens iron, so one person sharpens another. Two are better than one, because they have a good return for their labor.',
    historicalRef: 'Roman Fides & Hanseatic Merchant Covenants (13th Century)',
    historicalNote:
      'Enduring trade networks thrived when written ledgers were anchored by sworn faithfulness (fides), mutual accountability, and trusted word.',
    bearFruit:
      'Send one specific note of encouragement to a family member, partner, or teammate and take one concrete action to lighten their load.',
  },
  {
    id: 9,
    week: 3,
    slot: 'evening',
    slotTimeDefault: '20:00',
    slotLabel: 'Evening Drop (20:00 · Area of Maturity)',
    dimension: 'Maturity',
    dimensionSubtitle: 'Bold Execution, Conviction & Overcoming Fear',
    name: 'Ninthfruit — Courage',
    shortName: 'Courage',
    botanicalName: 'Lionheart Acorn of Courage',
    focus: 'Bold execution, conviction & overcoming fear',
    archetypeBook: "Shoe Dog / Man's Search for Meaning",
    builderQuote:
      'The cowards never started and the weak died along the way. That leaves us—keep going without stopping.',
    builderAuthor: 'Phil Knight · Shoe Dog',
    scriptureRef: 'Joshua 1:9 & 2 Timothy 1:7',
    scriptureText:
      'Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.',
    historicalRef: "Ernest Shackleton's Endurance Rescue (1914–1917)",
    historicalNote:
      'After pack ice crushed his ship, Shackleton navigated an open 22-foot boat 800 miles across the stormy Southern Ocean, bringing every single crewmember home alive.',
    bearFruit:
      'Name the one faithful step or honest conversation you have been avoiding and initiate the first irreversible action today.',
  },
  {
    id: 10,
    week: 4,
    slot: 'morning',
    slotTimeDefault: '08:00',
    slotLabel: 'Morning Drop (08:00 · Area of Insight)',
    dimension: 'Insight',
    dimensionSubtitle: 'Value Exchange, Service & Lifting Others',
    name: 'Tenthfruit — Generosity',
    shortName: 'Generosity',
    botanicalName: 'Honeycomb Sheaf of Generosity',
    focus: 'Value exchange, service & lifting others',
    archetypeBook: 'The Psychology of Money & Value-as-Service',
    builderQuote:
      'Controlling your time is the highest dividend money pays—and true abundance is measured by what you freely circulate to lift others.',
    builderAuthor: 'Morgan Housel · The Psychology of Money',
    scriptureRef: 'Proverbs 11:24–25 & 2 Corinthians 9:6–8',
    scriptureText:
      'A generous person will prosper; whoever refreshes others will be refreshed.',
    historicalRef: 'The Basiliad of Caesarea (369 AD)',
    historicalNote:
      "Basil the Great transformed voluntary Christian generosity (koinonia) into a permanent civic campus—building one of history's first public hospitals, orphanages, and traveler hospices.",
    bearFruit:
      'Share one hard-earned insight, warm introduction, or practical resource today with zero expectation of repayment.',
  },
  {
    id: 11,
    week: 4,
    slot: 'afternoon',
    slotTimeDefault: '13:00',
    slotLabel: 'Afternoon Drop (13:00 · Area of Responsibility)',
    dimension: 'Responsibility',
    dimensionSubtitle: 'Long-Horizon Vision & Multi-Generational Design',
    name: 'Eleventhfruit — Legacy',
    shortName: 'Legacy',
    botanicalName: 'Perennial Date Palm of Legacy',
    focus: 'Long-horizon vision, multi-generational design',
    archetypeBook: 'The Sovereign Individual / The Outsiders',
    builderQuote:
      'Great capital allocators and builders think in decades, resisting short-term applause to compound durable freedom for those who follow.',
    builderAuthor: 'William Thorndike & James Dale Davidson · Long-Horizon Blueprints',
    scriptureRef: 'Proverbs 13:22 & Psalm 145:4',
    scriptureText:
      "A good person leaves an inheritance for their children's children, and one generation commends your works to another.",
    historicalRef: 'The Great Law of Peace (Haudenosaunee) & Royal Library of Alexandria',
    historicalNote:
      'Paired multi-generational governance—weighing decisions against the seventh generation—with deliberate preservation of accumulated human knowledge for unborn descendants.',
    bearFruit:
      'Write down one enduring principle, skill, or system standard you want still bearing fruit 25 years from today.',
  },
  {
    id: 12,
    week: 4,
    slot: 'evening',
    slotTimeDefault: '20:00',
    slotLabel: 'Evening Drop (20:00 · Sovereign Source & Wholeness)',
    dimension: 'Maturity',
    dimensionSubtitle: 'God as the Sovereign Source of Life, Wisdom & Truth',
    name: 'Twelfthfruit — Wholeness (Sovereign Source)',
    shortName: 'Wholeness · Source',
    botanicalName: 'Crown Fruit of the Tree of Life',
    focus: 'God as the Ultimate, Sovereign Source of all life, wisdom, and truth',
    archetypeBook: 'Tree of Life Architecture & AI Cycles',
    builderQuote:
      'Data centers, books, and AI are merely irrigation channels—never the deity. All clean wisdom flows downstream from the Sovereign Creator into living fruit for human healing.',
    builderAuthor: 'William Hardrick · Tree of Life Architecture & AI Cycles',
    scriptureRef: 'Revelation 22:1–2 & Genesis 2:10',
    scriptureText:
      'Then the angel showed me the river of the water of life, as clear as crystal, flowing from the throne of God and of the Lamb down the middle of the great street of the city. On each side of the river stood the tree of life, bearing twelve crops of fruit, yielding its fruit every month. And the leaves of the tree are for the healing of the nations. (Rev 22:1–2) · A river watering the garden flowed from Eden; from there it was separated into four headwaters. (Gen 2:10)',
    historicalRef: 'Edenic Headwaters & New Jerusalem Sacred Cosmology',
    historicalNote:
      "From Genesis 2 to Revelation 22, biblical sacred architecture places the Sanctuary at the cosmic springhead—teaching every generation that the river of wisdom originates with God alone, watering earth's systems for the healing of the nations.",
    bearFruit:
      'Close the month in reverent gratitude: acknowledge God as the Sovereign Source of every truth and tool in your life, and dedicate your harvest to healing and service.',
  },
];

export function getWeekFromDay(day: number): 1 | 2 | 3 | 4 {
  if (day <= 7) return 1;
  if (day <= 14) return 2;
  if (day <= 21) return 3;
  return 4;
}

export function getFruitsForWeek(weekNum: 1 | 2 | 3 | 4): HarvestFruit[] {
  return TWELVE_FRUITS.filter((f) => f.week === weekNum);
}

export function getFruitForDayAndSlot(day: number, slot: DailySlot): HarvestFruit {
  const week = getWeekFromDay(day);
  return (
    TWELVE_FRUITS.find((f) => f.week === week && f.slot === slot) || TWELVE_FRUITS[0]
  );
}
