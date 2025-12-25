/**
 * Knowledge Base Component
 * Contains genre conventions, story structure templates, character archetypes, and thematic patterns
 */

export interface GenreInfo {
  name: string;
  conventions: string[];
  commonTropes: string[];
  audienceExpectations: string[];
  structureNotes: string;
}

export interface StoryStructure {
  name: string;
  description: string;
  beats: { name: string; description: string; actNumber: 1 | 2 | 3 }[];
}

export interface CharacterArchetype {
  name: string;
  description: string;
  commonTraits: string[];
  arcPatterns: string[];
  examples: string[];
}

export interface ThematicPattern {
  theme: string;
  description: string;
  manifestations: string[];
  genreAffinity: string[];
}

export class KnowledgeBase {
  private genres: Map<string, GenreInfo>;
  private structures: Map<string, StoryStructure>;
  private archetypes: Map<string, CharacterArchetype>;
  private thematicPatterns: Map<string, ThematicPattern>;

  constructor() {
    this.genres = new Map();
    this.structures = new Map();
    this.archetypes = new Map();
    this.thematicPatterns = new Map();
    this.initializeKnowledge();
  }

  private initializeKnowledge(): void {
    this.initializeGenres();
    this.initializeStructures();
    this.initializeArchetypes();
    this.initializeThematicPatterns();
  }

  private initializeGenres(): void {
    const genreData: GenreInfo[] = [
      {
        name: 'Action',
        conventions: [
          'Fast-paced sequences with physical conflict',
          'Clear hero vs villain dynamic',
          'High stakes with life-or-death situations',
          'Spectacular set pieces and stunts',
          'Resolution through physical confrontation'
        ],
        commonTropes: [
          'The chosen one',
          'Race against time',
          'Revenge mission',
          'One-man army',
          'Reluctant hero',
          'Vehicle chase sequences'
        ],
        audienceExpectations: [
          'Adrenaline-pumping sequences',
          'Clear good vs evil',
          'Satisfying villain defeat',
          'Hero transformation or proving'
        ],
        structureNotes: 'Often front-loads action hook, builds to massive third act climax'
      },
      {
        name: 'Comedy',
        conventions: [
          'Humor derived from situation, character, or dialogue',
          'Misunderstandings and escalating complications',
          'Fish-out-of-water scenarios',
          'Comic timing and payoffs',
          'Happy or ironic endings'
        ],
        commonTropes: [
          'Mistaken identity',
          'Odd couple pairing',
          'The straight man and the fool',
          'Running gags',
          'Comedic misunderstanding',
          'The bumbling authority figure'
        ],
        audienceExpectations: [
          'Consistent laughs throughout',
          'Likeable characters despite flaws',
          'Satisfying resolution',
          'Memorable comedic moments'
        ],
        structureNotes: 'Comedy often subverts traditional beats for laughs, but maintains emotional core'
      },
      {
        name: 'Drama',
        conventions: [
          'Character-driven narrative',
          'Emotional depth and complexity',
          'Realistic conflicts and consequences',
          'Internal transformation arcs',
          'Meaningful themes explored through character'
        ],
        commonTropes: [
          'Family secrets revealed',
          'Coming of age',
          'Redemption arc',
          'Sacrifice for others',
          'Confronting the past',
          'Forbidden relationship'
        ],
        audienceExpectations: [
          'Emotional catharsis',
          'Complex, believable characters',
          'Meaningful resolution',
          'Performances to connect with'
        ],
        structureNotes: 'Character arcs drive plot; external events catalyze internal change'
      },
      {
        name: 'Horror',
        conventions: [
          'Atmosphere of dread and tension',
          'Threat that seems insurmountable',
          'Isolation of protagonists',
          'Rules that govern the threat',
          'Building suspense with release'
        ],
        commonTropes: [
          'Final girl/survivor',
          'Haunted location',
          'Don\'t go in there!',
          'The skeptic who dies first',
          'Evil awakened by transgression',
          'False security before attack'
        ],
        audienceExpectations: [
          'Genuine scares and tension',
          'Creative threat/monster',
          'Some characters to root for',
          'Satisfying (or disturbing) conclusion'
        ],
        structureNotes: 'Slow build in Act 1, escalating terror in Act 2, survival climax in Act 3'
      },
      {
        name: 'Sci-Fi',
        conventions: [
          'Speculative technology or science',
          'Exploration of "what if" scenarios',
          'World with consistent internal rules',
          'Commentary on current society',
          'Sense of wonder or discovery'
        ],
        commonTropes: [
          'First contact',
          'Time travel paradox',
          'AI consciousness',
          'Dystopian society',
          'Space exploration',
          'Technology gone wrong'
        ],
        audienceExpectations: [
          'Imaginative world-building',
          'Logical internal consistency',
          'Thought-provoking concepts',
          'Visual spectacle'
        ],
        structureNotes: 'Balance world-building exposition with character journey; rules established early'
      },
      {
        name: 'Romance',
        conventions: [
          'Central love story drives plot',
          'Obstacles keeping lovers apart',
          'Emotional intimacy development',
          'Satisfying romantic conclusion',
          'Chemistry between leads'
        ],
        commonTropes: [
          'Enemies to lovers',
          'Fake relationship becomes real',
          'Love triangle',
          'Second chance romance',
          'Forbidden love',
          'Meet cute'
        ],
        audienceExpectations: [
          'Swoon-worthy moments',
          'Believable chemistry',
          'Emotional payoff',
          'Happy or emotionally satisfying ending'
        ],
        structureNotes: 'Meet in Act 1, obstacles and growth in Act 2, declaration/union in Act 3'
      },
      {
        name: 'Thriller',
        conventions: [
          'Sustained suspense and tension',
          'High stakes personal danger',
          'Plot twists and revelations',
          'Protagonist solving a mystery/threat',
          'Cat and mouse dynamics'
        ],
        commonTropes: [
          'Unreliable narrator',
          'The twist ending',
          'Conspiracy uncovered',
          'Wrong person accused',
          'Trapped with the killer',
          'Red herring suspects'
        ],
        audienceExpectations: [
          'Edge-of-seat tension',
          'Surprising but logical twists',
          'Intelligent protagonist',
          'Satisfying revelation'
        ],
        structureNotes: 'Mystery established early, clues planted, major twist often late Act 2 or midpoint'
      },
      {
        name: 'Horror-Comedy',
        conventions: [
          'Balances scares with laughs',
          'Self-aware genre elements',
          'Horror situations with comedic characters',
          'Tension release through humor',
          'Often subverts horror expectations'
        ],
        commonTropes: [
          'Genre-savvy characters',
          'Bumbling protagonist survives',
          'Comic villain or monster',
          'Absurd escalation',
          'Parody of horror conventions',
          'Unlikely hero saves the day'
        ],
        audienceExpectations: [
          'Fun and entertaining',
          'Creative scares with humor',
          'Likeable characters',
          'Satisfying blend of genres'
        ],
        structureNotes: 'Comedic setup establishes tone before horror elements; balance maintained throughout'
      },
      {
        name: 'Fantasy',
        conventions: [
          'Magical or supernatural elements',
          'Richly imagined world',
          'Quest or journey narrative',
          'Good vs evil conflict',
          'Hero\'s transformation'
        ],
        commonTropes: [
          'The chosen one',
          'Magical mentor',
          'Dark lord antagonist',
          'Magical artifact',
          'Hidden heritage revealed',
          'Fellowship of diverse allies'
        ],
        audienceExpectations: [
          'Immersive world-building',
          'Epic scope',
          'Satisfying hero journey',
          'Magical wonder'
        ],
        structureNotes: 'Often follows Hero\'s Journey closely; world-building woven through action'
      },
      {
        name: 'Mystery',
        conventions: [
          'Central puzzle to solve',
          'Clues planted fairly',
          'Detective or investigator protagonist',
          'Red herrings and misdirection',
          'Logical solution revealed'
        ],
        commonTropes: [
          'Locked room mystery',
          'The least likely suspect',
          'Amateur sleuth',
          'Gathering of suspects',
          'Hidden clue in plain sight',
          'The detective\'s deduction scene'
        ],
        audienceExpectations: [
          'Fair play with clues',
          'Satisfying solution',
          'Engaging puzzle',
          'Clever detective'
        ],
        structureNotes: 'Mystery established in Act 1, investigation in Act 2, revelation and resolution in Act 3'
      }
    ];

    genreData.forEach(genre => {
      this.genres.set(genre.name.toLowerCase(), genre);
    });
  }

  private initializeStructures(): void {
    const structures: StoryStructure[] = [
      {
        name: 'Three-Act Structure',
        description: 'The classic Hollywood structure dividing story into setup, confrontation, and resolution',
        beats: [
          { name: 'Opening Image', description: 'Visual that sets tone and shows the "before" state', actNumber: 1 },
          { name: 'Setup', description: 'Establish protagonist, world, and status quo', actNumber: 1 },
          { name: 'Theme Stated', description: 'Someone states the theme/lesson (often unrecognized by protagonist)', actNumber: 1 },
          { name: 'Catalyst/Inciting Incident', description: 'Event that disrupts status quo and sets story in motion', actNumber: 1 },
          { name: 'Debate', description: 'Protagonist hesitates or debates whether to engage with the problem', actNumber: 1 },
          { name: 'Break into Two', description: 'Protagonist commits to the journey, entering the new world', actNumber: 1 },
          { name: 'B Story', description: 'Secondary story begins, often the love story or friendship', actNumber: 2 },
          { name: 'Fun and Games', description: 'The promise of the premise - what we came to see', actNumber: 2 },
          { name: 'Midpoint', description: 'Major shift - false victory or false defeat, stakes are raised', actNumber: 2 },
          { name: 'Bad Guys Close In', description: 'External and internal pressures mount', actNumber: 2 },
          { name: 'All Is Lost', description: 'Lowest point, often involving a death (literal or symbolic)', actNumber: 2 },
          { name: 'Dark Night of the Soul', description: 'Protagonist processes loss and finds inner strength', actNumber: 2 },
          { name: 'Break into Three', description: 'Solution discovered, protagonist ready for final battle', actNumber: 3 },
          { name: 'Finale', description: 'Protagonist confronts antagonist using lessons learned', actNumber: 3 },
          { name: 'Final Image', description: 'Mirror of opening image showing transformation', actNumber: 3 }
        ]
      },
      {
        name: 'Hero\'s Journey',
        description: 'Joseph Campbell\'s mythic structure following a hero through transformation',
        beats: [
          { name: 'Ordinary World', description: 'Hero in their normal environment before adventure', actNumber: 1 },
          { name: 'Call to Adventure', description: 'Hero receives invitation to enter the special world', actNumber: 1 },
          { name: 'Refusal of the Call', description: 'Hero hesitates or refuses the challenge', actNumber: 1 },
          { name: 'Meeting the Mentor', description: 'Hero encounters guide who provides wisdom or tools', actNumber: 1 },
          { name: 'Crossing the Threshold', description: 'Hero commits and enters the special world', actNumber: 1 },
          { name: 'Tests, Allies, Enemies', description: 'Hero faces challenges and builds relationships', actNumber: 2 },
          { name: 'Approach to the Inmost Cave', description: 'Hero prepares for major challenge', actNumber: 2 },
          { name: 'Ordeal', description: 'Hero faces greatest fear or most difficult challenge', actNumber: 2 },
          { name: 'Reward', description: 'Hero gains what they sought (object, knowledge, power)', actNumber: 2 },
          { name: 'The Road Back', description: 'Hero begins journey back to ordinary world', actNumber: 3 },
          { name: 'Resurrection', description: 'Final test where hero must prove transformation', actNumber: 3 },
          { name: 'Return with the Elixir', description: 'Hero returns changed, bringing gift to world', actNumber: 3 }
        ]
      },
      {
        name: 'Five-Act Structure',
        description: 'Classical dramatic structure with exposition, rising action, climax, falling action, and resolution',
        beats: [
          { name: 'Exposition', description: 'Introduce characters, setting, and initial situation', actNumber: 1 },
          { name: 'Rising Action', description: 'Complications and conflicts develop, tension builds', actNumber: 2 },
          { name: 'Climax', description: 'Turning point of highest tension and conflict', actNumber: 2 },
          { name: 'Falling Action', description: 'Consequences of climax unfold', actNumber: 3 },
          { name: 'Resolution', description: 'Conflicts resolved, new equilibrium established', actNumber: 3 }
        ]
      }
    ];

    structures.forEach(structure => {
      this.structures.set(structure.name.toLowerCase(), structure);
    });
  }

  private initializeArchetypes(): void {
    const archetypes: CharacterArchetype[] = [
      {
        name: 'The Hero',
        description: 'The protagonist who embarks on a journey and undergoes transformation',
        commonTraits: ['Courage', 'Determination', 'Moral compass', 'Growth mindset', 'Sacrifice'],
        arcPatterns: [
          'From ordinary to extraordinary',
          'Reluctant hero answers the call',
          'Tragic hero with fatal flaw',
          'Anti-hero with questionable methods'
        ],
        examples: ['Luke Skywalker', 'Frodo Baggins', 'Katniss Everdeen', 'Neo']
      },
      {
        name: 'The Mentor',
        description: 'The wise guide who teaches and equips the hero',
        commonTraits: ['Wisdom', 'Experience', 'Patience', 'Hidden knowledge', 'Sacrifice for student'],
        arcPatterns: [
          'Dies to motivate hero',
          'Has own dark past',
          'Passes the torch',
          'Was once a hero themselves'
        ],
        examples: ['Obi-Wan Kenobi', 'Gandalf', 'Mr. Miyagi', 'Morpheus']
      },
      {
        name: 'The Shadow/Villain',
        description: 'The antagonist who opposes the hero and represents the dark side',
        commonTraits: ['Power', 'Cunning', 'Obsession', 'Dark motivation', 'Mirror to hero'],
        arcPatterns: [
          'Fallen hero',
          'Believes they\'re righteous',
          'Corrupted by power',
          'Tragic backstory'
        ],
        examples: ['Darth Vader', 'Thanos', 'The Joker', 'Hannibal Lecter']
      },
      {
        name: 'The Ally/Sidekick',
        description: 'The loyal companion who supports the hero on their journey',
        commonTraits: ['Loyalty', 'Complementary skills', 'Comic relief', 'Grounding influence', 'Bravery'],
        arcPatterns: [
          'Proves unexpected courage',
          'Saves hero at crucial moment',
          'Provides what hero lacks',
          'Has own parallel journey'
        ],
        examples: ['Samwise Gamgee', 'Ron Weasley', 'Han Solo', 'Donkey']
      },
      {
        name: 'The Love Interest',
        description: 'The romantic connection who often represents what the hero fights for',
        commonTraits: ['Emotional connection', 'Challenges hero', 'Own agency', 'Stakes elevation', 'Growth catalyst'],
        arcPatterns: [
          'Equals who challenge each other',
          'Opposites attract',
          'Second chance at love',
          'Love that must be earned'
        ],
        examples: ['Princess Leia', 'Trinity', 'Elizabeth Bennet', 'Jack and Rose']
      },
      {
        name: 'The Trickster',
        description: 'The chaotic character who questions authority and brings humor',
        commonTraits: ['Wit', 'Mischief', 'Unpredictability', 'Hidden depth', 'Catalyst for change'],
        arcPatterns: [
          'Reveals truth through chaos',
          'Unexpected loyalty',
          'Agent of necessary change',
          'Comic but crucial role'
        ],
        examples: ['Loki', 'Captain Jack Sparrow', 'The Cheshire Cat', 'Timon and Pumbaa']
      },
      {
        name: 'The Threshold Guardian',
        description: 'Characters who test the hero before they can proceed',
        commonTraits: ['Obstacle', 'Testing', 'Hidden ally potential', 'Gate-keeping', 'Transformation catalyst'],
        arcPatterns: [
          'Becomes ally after test',
          'Represents hero\'s fears',
          'Guards literal or symbolic threshold',
          'Mirror of hero\'s doubts'
        ],
        examples: ['The bouncers', 'The skeptical authority', 'Rivals who become friends']
      },
      {
        name: 'The Herald',
        description: 'The character who announces the need for change and sets events in motion',
        commonTraits: ['Messenger', 'Catalyst', 'Often mysterious', 'Single clear purpose', 'Truth-teller'],
        arcPatterns: [
          'Delivers call to adventure',
          'Appears at crucial moments',
          'Represents the stakes',
          'May be antagonist or ally'
        ],
        examples: ['R2-D2\'s message', 'Hagrid', 'The dying soldier with a message']
      }
    ];

    archetypes.forEach(archetype => {
      this.archetypes.set(archetype.name.toLowerCase(), archetype);
    });
  }

  private initializeThematicPatterns(): void {
    const patterns: ThematicPattern[] = [
      {
        theme: 'Good vs Evil',
        description: 'The eternal struggle between moral opposites',
        manifestations: [
          'Hero must defeat dark force',
          'Internal battle for soul',
          'Corruption of innocence',
          'Redemption of the fallen'
        ],
        genreAffinity: ['Fantasy', 'Action', 'Horror', 'Thriller']
      },
      {
        theme: 'Coming of Age',
        description: 'The journey from innocence to experience',
        manifestations: [
          'Loss of childhood',
          'First love',
          'Confronting adult realities',
          'Finding identity'
        ],
        genreAffinity: ['Drama', 'Comedy', 'Romance', 'Adventure']
      },
      {
        theme: 'Love Conquers All',
        description: 'The power of love to overcome obstacles',
        manifestations: [
          'Sacrifice for loved one',
          'Love across divides',
          'Love as redemption',
          'Family bonds triumph'
        ],
        genreAffinity: ['Romance', 'Drama', 'Fantasy', 'Family']
      },
      {
        theme: 'Identity and Self-Discovery',
        description: 'The search for authentic self',
        manifestations: [
          'Hidden heritage revealed',
          'Rejecting false identity',
          'Accepting true nature',
          'Breaking from expectations'
        ],
        genreAffinity: ['Drama', 'Sci-Fi', 'Fantasy', 'Coming-of-Age']
      },
      {
        theme: 'Power and Corruption',
        description: 'How power changes people and systems',
        manifestations: [
          'Rise and fall of the powerful',
          'Corrupting influence of power',
          'Resistance against tyranny',
          'Cost of ambition'
        ],
        genreAffinity: ['Drama', 'Thriller', 'Sci-Fi', 'Political']
      },
      {
        theme: 'Sacrifice and Redemption',
        description: 'Giving up something precious for a greater good',
        manifestations: [
          'Ultimate sacrifice for others',
          'Redemption through action',
          'Letting go of what we want',
          'Second chances earned'
        ],
        genreAffinity: ['Drama', 'Action', 'War', 'Superhero']
      },
      {
        theme: 'Humanity vs Technology',
        description: 'The tension between human nature and technological progress',
        manifestations: [
          'AI consciousness questions',
          'Loss of humanity to technology',
          'Technology as salvation or doom',
          'What makes us human'
        ],
        genreAffinity: ['Sci-Fi', 'Thriller', 'Horror', 'Dystopian']
      },
      {
        theme: 'Nature vs Civilization',
        description: 'The conflict between natural world and human society',
        manifestations: [
          'Return to nature',
          'Environmental destruction consequences',
          'Wild vs tamed self',
          'Harmony or conflict with nature'
        ],
        genreAffinity: ['Adventure', 'Drama', 'Sci-Fi', 'Fantasy']
      },
      {
        theme: 'Death and Mortality',
        description: 'Coming to terms with the finite nature of life',
        manifestations: [
          'Facing own mortality',
          'Loss of loved ones',
          'Legacy and meaning',
          'Fear of death overcome'
        ],
        genreAffinity: ['Drama', 'Horror', 'War', 'Thriller']
      },
      {
        theme: 'Justice and Revenge',
        description: 'The difference between seeking justice and taking revenge',
        manifestations: [
          'Cycle of vengeance',
          'Cost of revenge',
          'Justice vs the law',
          'Forgiveness as power'
        ],
        genreAffinity: ['Thriller', 'Action', 'Drama', 'Western']
      }
    ];

    patterns.forEach(pattern => {
      this.thematicPatterns.set(pattern.theme.toLowerCase(), pattern);
    });
  }

  // Public access methods
  getGenre(name: string): GenreInfo | undefined {
    return this.genres.get(name.toLowerCase());
  }

  getAllGenres(): GenreInfo[] {
    return Array.from(this.genres.values());
  }

  getGenreNames(): string[] {
    return Array.from(this.genres.keys());
  }

  getStructure(name: string): StoryStructure | undefined {
    return this.structures.get(name.toLowerCase());
  }

  getAllStructures(): StoryStructure[] {
    return Array.from(this.structures.values());
  }

  getArchetype(name: string): CharacterArchetype | undefined {
    return this.archetypes.get(name.toLowerCase());
  }

  getAllArchetypes(): CharacterArchetype[] {
    return Array.from(this.archetypes.values());
  }

  getThematicPattern(theme: string): ThematicPattern | undefined {
    return this.thematicPatterns.get(theme.toLowerCase());
  }

  getAllThematicPatterns(): ThematicPattern[] {
    return Array.from(this.thematicPatterns.values());
  }

  // Suggestion methods
  suggestTropesForGenre(genreName: string): string[] {
    const genre = this.getGenre(genreName);
    return genre?.commonTropes || [];
  }

  suggestThemesForGenre(genreName: string): ThematicPattern[] {
    const genre = this.getGenre(genreName);
    if (!genre) return [];

    return Array.from(this.thematicPatterns.values())
      .filter(pattern =>
        pattern.genreAffinity.some(g =>
          g.toLowerCase() === genreName.toLowerCase()
        )
      );
  }

  suggestArchetypesForRole(role: 'protagonist' | 'antagonist' | 'supporting'): CharacterArchetype[] {
    const roleArchetypeMap: Record<string, string[]> = {
      protagonist: ['the hero', 'the trickster'],
      antagonist: ['the shadow/villain', 'the threshold guardian'],
      supporting: ['the mentor', 'the ally/sidekick', 'the love interest', 'the herald', 'the trickster']
    };

    const archetypeNames = roleArchetypeMap[role] || [];
    return archetypeNames
      .map(name => this.getArchetype(name))
      .filter((a): a is CharacterArchetype => a !== undefined);
  }

  getBeatsForStructure(structureName: string): { name: string; description: string; actNumber: 1 | 2 | 3 }[] {
    const structure = this.getStructure(structureName);
    return structure?.beats || [];
  }
}
