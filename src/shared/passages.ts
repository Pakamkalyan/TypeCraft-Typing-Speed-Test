import type { Difficulty } from './types.ts';

export interface PassageItem {
  id: string;
  difficulty: Difficulty;
  text: string;
}

export const PASSAGES: Record<Difficulty, PassageItem[]> = {
  easy: [
    {
      id: 'easy-1',
      difficulty: 'easy',
      text: 'The morning sun came up over the quiet hills and filled the whole valley with soft warm light. Birds sang in the tall green trees while a cool breeze moved across the open grass. It was the kind of simple day that made everyone slow down, smile, and enjoy the fresh air. Taking a short walk down the stone path by the river helped clear the mind and brought a gentle sense of calm before the busy afternoon began.',
    },
    {
      id: 'easy-2',
      difficulty: 'easy',
      text: 'Good habits grow one small step at a time when you practice each day with focus and patience. Start by keeping your hands light on the keys and looking at the words on the screen instead of looking down. Slow and steady work always wins over rushing through a task and fixing errors later. In just a few short weeks, your fingers will learn where every letter lives and typing will feel natural and easy.',
    },
    {
      id: 'easy-3',
      difficulty: 'easy',
      text: 'Our small corner bakery opens its wooden door at six every morning with the sweet smell of warm bread. Friends stop by for a hot cup of coffee, a fresh muffin, and a quick chat before heading off to work. The baker always keeps a jar of water with yellow flowers near the front window. Even on rainy days, that bright little room feels safe, cozy, and full of good cheer for the whole town.',
    },
    {
      id: 'easy-4',
      difficulty: 'easy',
      text: 'Reading a good book on a quiet evening is one of the best ways to rest your eyes and learn new ideas. You can travel to far places, meet clever people, and see the world through fresh eyes without leaving your favorite chair. Turn off loud noises, pour a glass of cold water, and let the story carry you away. Each page builds your focus and helps you think clearly about the world around you.',
    },
    {
      id: 'easy-5',
      difficulty: 'easy',
      text: 'A clean desk helps you stay sharp and get more done with far less stress during the day. Keep only the things you really need right in front of you, such as a notebook, a pen, and a lamp with soft light. When your space is neat and open, your thoughts feel lighter and it is much easier to begin the next task. Small choices like putting items back in their place can make your whole week run smoothly.',
    },
    {
      id: 'easy-6',
      difficulty: 'easy',
      text: 'The ocean waves rolled onto the wide sandy beach in a soft and steady rhythm under the blue sky. Children ran along the edge of the cool water while small white clouds drifted slowly above the sea. Someone built a tall sand castle near the rocks and placed a flat shell on top like a tiny flag. As the afternoon grew late, the sky turned gold and pink over the calm water.',
    },
    {
      id: 'easy-7',
      difficulty: 'easy',
      text: 'Cooking a simple meal at home brings people together around the table after a long day at school or work. Wash the fresh tomatoes, chop a bit of green onion, and warm a spoon of olive oil in the pan. Even basic food tastes rich and bright when you take your time and share it with people you care about. When dinner is done, the laughter and stories linger long after the plates are clear.',
    },
  ],
  medium: [
    {
      id: 'med-1',
      difficulty: 'medium',
      text: 'Thoughtful design rarely announces itself with loud colors or unnecessary decoration; instead, it guides your attention quietly from one decision to the next. Every margin, font weight, and subtle transition serves a clear purpose, removing friction so you can concentrate entirely on the task at hand. When craft and utility work in harmony, software stops feeling like a rigid machine and begins to feel like a dependable extension of your own thinking.',
    },
    {
      id: 'med-2',
      difficulty: 'medium',
      text: 'Developing true typing fluency is less about frantic bursts of speed and far more about cultivating an even, unhurried cadence. Whenever you stumble over an unfamiliar letter sequence, resist the urge to hammer the backspace key in frustration; relax your shoulders, notice the exact finger transition, and resume a steady rhythm. Over hundreds of deliberate sessions, accuracy becomes automatic, and genuine speed emerges naturally as a quiet side effect of precision.',
    },
    {
      id: 'med-3',
      difficulty: 'medium',
      text: 'Across centuries of urban history, the most memorable public spaces have balanced lively movement with pockets of genuine stillness. A shaded bench beneath a mature oak tree, a narrow stone footbridge, or a modest courtyard fountain invites strangers to pause for a few unscheduled minutes. Cities flourish not merely because of their towering steel skylines or transit corridors, but because their everyday streets make room for curiosity, conversation, and unhurried rest.',
    },
    {
      id: 'med-4',
      difficulty: 'medium',
      text: 'Modern teams often confuse constant motion with meaningful progress, filling calendars with back-to-back updates while leaving scarce hours for uninterrupted reflection. Yet the breakthroughs that reshape a product usually arrive during quiet mornings spent testing a single stubborn assumption. Protecting deep focus requires clear boundaries: turning off noisy alerts, writing concise notes before scheduling meetings, and trusting colleagues with the space to solve difficult problems thoughtfully.',
    },
    {
      id: 'med-5',
      difficulty: 'medium',
      text: 'Autumn arrives in the mountain towns with crisp mornings, woodsmoke drifting over slate rooftops, and sudden bursts of amber across the maple ridges. Hikers trade thin summer shirts for wool sweaters and carry thermoses of spiced tea along winding gravel trails. By late afternoon, long golden shadows stretch across the valley floor, reminding travelers to pack their cameras, double-check their lanterns, and return comfortably before dusk settles in.',
    },
    {
      id: 'med-6',
      difficulty: 'medium',
      text: 'When exploring an unfamiliar craft, beginners frequently admire the effortless confidence of experienced practitioners while overlooking years of quiet repetition. Behind every fluid piano passage, crisp photograph, or balanced ceramic bowl lies a notebook filled with imperfect drafts and patient adjustments. Embracing those modest early attempts is essential; curiosity keeps you coming back to the workbench, while honest feedback gently sharpens every future effort.',
    },
    {
      id: 'med-7',
      difficulty: 'medium',
      text: 'Great writing thrives on clarity, rhythm, and respect for the reader. Short sentences sharpen key conclusions, while longer phrases connect subtle ideas with warmth and nuance. Before publishing an essay or sending an important message, read it aloud from start to finish: your ear will immediately catch awkward repetitions, bloated qualifiers, and clumsy leaps in logic that a hurried silent glance might easily overlook.',
    },
  ],
  hard: [
    {
      id: 'hard-1',
      difficulty: 'hard',
      text: 'Extraordinary precision emerges from the disciplined synthesis of cognitive anticipation, tactile feedback, and rhythmic restraint. Rather than reacting impulsively to isolated glyphs, accomplished typists perceive entire syntactic clusters—prepositions, suffixes, and punctuation cadences—translating abstract thought into fluid mechanical execution. Consequently, cultivating high-velocity accuracy necessitates deliberate deceleration whenever complex diacritics, asymmetrical finger reaches, or compound technical terminology momentarily disrupt established neuromuscular pathways.',
    },
    {
      id: 'hard-2',
      difficulty: 'hard',
      text: 'Contemporary distributed architectures grapple relentlessly with an inescapable triad of constraints: latency, consistency, and fault tolerance. Whenever geographically dispersed replicas exchange asynchronous state mutations across unpredictable wide-area networks, transient partitions inevitably threaten deterministic ordering. Engineers therefore employ idempotent request identifiers, monotonic logical clocks, and meticulously structured quorum protocols—safeguarding transactional integrity without sacrificing the responsive, near-instantaneous experience demanded by discerning users.',
    },
    {
      id: 'hard-3',
      difficulty: 'hard',
      text: 'Architectural minimalism, frequently misconstrued as sterile austerity, actually demands an extraordinarily rigorous orchestration of proportion, acoustic dampening, and diurnal illumination. Consider how raw travertine absorbs harsh midday glare while brushed brass hardware registers the subtle choreography of human touch across decades. Removing ornamental excess forces every structural junction, shadow reveal, and cantilevered staircase to justify its existence with uncompromising geometric clarity and enduring emotional resonance.',
    },
    {
      id: 'hard-4',
      difficulty: 'hard',
      text: 'Throughout the history of empirical inquiry, paradigm shifts have rarely unfolded through linear accumulation alone; instead, persistent anomalies gradually eroded prevailing theoretical frameworks until bold reinterpretations became unavoidable. Thinkers who dared examine inconvenient measurements—oscillations in planetary orbits, inexplicable diffraction bands, or subtle thermodynamic discrepancies—demonstrated that intellectual humility, paired with methodical skepticism, remains humanity\'s sharpest instrument for separating comforting conjecture from verifiable truth.',
    },
    {
      id: 'hard-5',
      difficulty: 'hard',
      text: 'Lexicographers documenting rapidly evolving vernaculars face an exhilarating yet perpetually Sisyphean undertaking: preserving etymological lineage while honoring contemporaneous nuance. Borrowed idioms migrate seamlessly across digital ecosystems, acquiring ironic inflections, specialized jargon, and compressed orthography within mere months. Compiling an authoritative lexicon therefore requires balancing scholarly rigor against linguistic vitality—acknowledging that language behaves less like a fossilized monument than an ever-shifting, living archipelago.',
    },
    {
      id: 'hard-6',
      difficulty: 'hard',
      text: 'Sustainable ecological restoration transcends simplistic reforestation campaigns by acknowledging intricate subterranean networks of mycorrhizal fungi, microbial decomposition, and seasonal hydrological fluctuations. Reintroducing indigenous flora without simultaneously rehabilitating compacted topsoil, pollinator corridors, and watershed equilibrium often yields fragile monocultures vulnerable to climatic volatility. Truly resilient landscapes emerge when stewardship patiently aligns human intervention with centuries-old evolutionary interdependencies.',
    },
    {
      id: 'hard-7',
      difficulty: 'hard',
      text: 'Master typographers evaluate negative space with the same exacting scrutiny devoted to serifs, ascenders, and optical kerning adjustments. The counterforms nested within lowercase glyphs, the generous rhythm between consecutive baselines, and the harmonious tension separating display headlines from dense analytical prose collectively govern cognitive legibility. When these calibrated proportions succeed seamlessly, readers remain completely immersed in ideas—oblivious to the meticulous visual engineering facilitating effortless comprehension.',
    },
  ],
};

export function pickRandomPassage(difficulty: Difficulty, excludeId?: string): PassageItem {
  const list = PASSAGES[difficulty];
  const candidates = excludeId ? list.filter((item) => item.id !== excludeId) : list;
  const pool = candidates.length > 0 ? candidates : list;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}
