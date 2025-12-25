/**
 * Concept State Store Component
 * Tracks all developed concept elements, maintains version history, and identifies gaps
 */

import { v4 as uuidv4 } from 'uuid';
import {
  MovieConcept,
  Character,
  Act,
  Theme,
  Setting,
  Plot,
  Subplot,
  ConversationPhase,
  CharacterRole
} from '../models/types';

export interface ConceptSnapshot {
  timestamp: Date;
  concept: MovieConcept;
  description: string;
}

export interface ConceptGap {
  area: string;
  field: string;
  severity: 'critical' | 'important' | 'optional';
  suggestion: string;
}

export class ConceptStateStore {
  private concept: MovieConcept;
  private history: ConceptSnapshot[];
  private maxHistorySize: number;

  constructor(existingConcept?: Partial<MovieConcept>) {
    this.history = [];
    this.maxHistorySize = 50;
    this.concept = this.initializeConcept(existingConcept);
    this.saveSnapshot('Initial concept created');
  }

  private initializeConcept(existing?: Partial<MovieConcept>): MovieConcept {
    const now = new Date();
    return {
      id: existing?.id || uuidv4(),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      title: existing?.title,
      logline: existing?.logline,
      genre: existing?.genre || [],
      tone: existing?.tone || [],
      setting: existing?.setting || {
        timePeriod: '',
        location: '',
        worldRules: [],
        atmosphere: ''
      },
      characters: existing?.characters || [],
      plot: existing?.plot || {
        premise: '',
        centralConflict: '',
        acts: [],
        subplots: []
      },
      themes: existing?.themes || [],
      targetAudience: existing?.targetAudience,
      comparables: existing?.comparables || [],
      estimatedRuntime: existing?.estimatedRuntime
    };
  }

  private saveSnapshot(description: string): void {
    const snapshot: ConceptSnapshot = {
      timestamp: new Date(),
      concept: JSON.parse(JSON.stringify(this.concept)),
      description
    };

    this.history.push(snapshot);

    // Trim history if exceeds max size
    if (this.history.length > this.maxHistorySize) {
      this.history = this.history.slice(-this.maxHistorySize);
    }
  }

  private updateTimestamp(): void {
    this.concept.updatedAt = new Date();
  }

  // Core concept updates
  setTitle(title: string): void {
    this.concept.title = title;
    this.updateTimestamp();
    this.saveSnapshot(`Set title to "${title}"`);
  }

  setLogline(logline: string): void {
    this.concept.logline = logline;
    this.updateTimestamp();
    this.saveSnapshot('Updated logline');
  }

  setGenres(genres: string[]): void {
    this.concept.genre = genres;
    this.updateTimestamp();
    this.saveSnapshot(`Set genres: ${genres.join(', ')}`);
  }

  addGenre(genre: string): void {
    if (!this.concept.genre.includes(genre)) {
      this.concept.genre.push(genre);
      this.updateTimestamp();
      this.saveSnapshot(`Added genre: ${genre}`);
    }
  }

  setTone(tones: string[]): void {
    this.concept.tone = tones;
    this.updateTimestamp();
    this.saveSnapshot(`Set tone: ${tones.join(', ')}`);
  }

  addTone(tone: string): void {
    if (!this.concept.tone.includes(tone)) {
      this.concept.tone.push(tone);
      this.updateTimestamp();
      this.saveSnapshot(`Added tone: ${tone}`);
    }
  }

  // Setting updates
  updateSetting(setting: Partial<Setting>): void {
    this.concept.setting = { ...this.concept.setting, ...setting };
    this.updateTimestamp();
    this.saveSnapshot('Updated setting');
  }

  setTimePeriod(timePeriod: string): void {
    this.concept.setting.timePeriod = timePeriod;
    this.updateTimestamp();
    this.saveSnapshot(`Set time period: ${timePeriod}`);
  }

  setLocation(location: string): void {
    this.concept.setting.location = location;
    this.updateTimestamp();
    this.saveSnapshot(`Set location: ${location}`);
  }

  addWorldRule(rule: string): void {
    this.concept.setting.worldRules.push(rule);
    this.updateTimestamp();
    this.saveSnapshot(`Added world rule: ${rule}`);
  }

  setAtmosphere(atmosphere: string): void {
    this.concept.setting.atmosphere = atmosphere;
    this.updateTimestamp();
    this.saveSnapshot('Updated atmosphere');
  }

  // Character management
  addCharacter(character: Omit<Character, 'id'>): string {
    const id = uuidv4();
    const newCharacter: Character = { ...character, id };
    this.concept.characters.push(newCharacter);
    this.updateTimestamp();
    this.saveSnapshot(`Added character: ${character.name}`);
    return id;
  }

  updateCharacter(characterId: string, updates: Partial<Omit<Character, 'id'>>): boolean {
    const index = this.concept.characters.findIndex(c => c.id === characterId);
    if (index === -1) return false;

    this.concept.characters[index] = {
      ...this.concept.characters[index],
      ...updates
    };
    this.updateTimestamp();
    this.saveSnapshot(`Updated character: ${this.concept.characters[index].name}`);
    return true;
  }

  removeCharacter(characterId: string): boolean {
    const index = this.concept.characters.findIndex(c => c.id === characterId);
    if (index === -1) return false;

    const removed = this.concept.characters.splice(index, 1)[0];
    this.updateTimestamp();
    this.saveSnapshot(`Removed character: ${removed.name}`);
    return true;
  }

  getCharacter(characterId: string): Character | undefined {
    return this.concept.characters.find(c => c.id === characterId);
  }

  getCharacterByName(name: string): Character | undefined {
    return this.concept.characters.find(
      c => c.name.toLowerCase() === name.toLowerCase()
    );
  }

  getCharactersByRole(role: CharacterRole): Character[] {
    return this.concept.characters.filter(c => c.role === role);
  }

  // Plot management
  setPremise(premise: string): void {
    this.concept.plot.premise = premise;
    this.updateTimestamp();
    this.saveSnapshot('Set premise');
  }

  setCentralConflict(conflict: string): void {
    this.concept.plot.centralConflict = conflict;
    this.updateTimestamp();
    this.saveSnapshot('Set central conflict');
  }

  setActs(acts: Act[]): void {
    this.concept.plot.acts = acts;
    this.updateTimestamp();
    this.saveSnapshot('Set plot acts');
  }

  updateAct(actNumber: 1 | 2 | 3, updates: Partial<Omit<Act, 'number'>>): boolean {
    const index = this.concept.plot.acts.findIndex(a => a.number === actNumber);
    if (index === -1) {
      // Create new act if doesn't exist
      this.concept.plot.acts.push({
        number: actNumber,
        description: updates.description || '',
        beats: updates.beats || []
      });
    } else {
      this.concept.plot.acts[index] = {
        ...this.concept.plot.acts[index],
        ...updates
      };
    }
    this.updateTimestamp();
    this.saveSnapshot(`Updated Act ${actNumber}`);
    return true;
  }

  addSubplot(subplot: Omit<Subplot, 'id'>): string {
    const id = uuidv4();
    const newSubplot: Subplot = { ...subplot, id };
    this.concept.plot.subplots.push(newSubplot);
    this.updateTimestamp();
    this.saveSnapshot(`Added subplot: ${subplot.name}`);
    return id;
  }

  // Theme management
  addTheme(theme: Theme): void {
    this.concept.themes.push(theme);
    this.updateTimestamp();
    this.saveSnapshot(`Added theme: ${theme.name}`);
  }

  updateTheme(themeName: string, updates: Partial<Theme>): boolean {
    const index = this.concept.themes.findIndex(
      t => t.name.toLowerCase() === themeName.toLowerCase()
    );
    if (index === -1) return false;

    this.concept.themes[index] = { ...this.concept.themes[index], ...updates };
    this.updateTimestamp();
    this.saveSnapshot(`Updated theme: ${themeName}`);
    return true;
  }

  removeTheme(themeName: string): boolean {
    const index = this.concept.themes.findIndex(
      t => t.name.toLowerCase() === themeName.toLowerCase()
    );
    if (index === -1) return false;

    this.concept.themes.splice(index, 1);
    this.updateTimestamp();
    this.saveSnapshot(`Removed theme: ${themeName}`);
    return true;
  }

  // Metadata updates
  setTargetAudience(audience: string): void {
    this.concept.targetAudience = audience;
    this.updateTimestamp();
    this.saveSnapshot(`Set target audience: ${audience}`);
  }

  setComparables(comparables: string[]): void {
    this.concept.comparables = comparables;
    this.updateTimestamp();
    this.saveSnapshot('Updated comparables');
  }

  addComparable(comparable: string): void {
    if (!this.concept.comparables) {
      this.concept.comparables = [];
    }
    this.concept.comparables.push(comparable);
    this.updateTimestamp();
    this.saveSnapshot(`Added comparable: ${comparable}`);
  }

  setEstimatedRuntime(runtime: string): void {
    this.concept.estimatedRuntime = runtime;
    this.updateTimestamp();
    this.saveSnapshot(`Set runtime: ${runtime}`);
  }

  // State retrieval
  getConcept(): MovieConcept {
    return JSON.parse(JSON.stringify(this.concept));
  }

  getHistory(): ConceptSnapshot[] {
    return [...this.history];
  }

  getLatestSnapshot(): ConceptSnapshot | undefined {
    return this.history[this.history.length - 1];
  }

  // Gap analysis
  identifyGaps(): ConceptGap[] {
    const gaps: ConceptGap[] = [];

    // Core concept gaps
    if (!this.concept.title) {
      gaps.push({
        area: 'Core',
        field: 'title',
        severity: 'important',
        suggestion: 'Consider giving your movie a working title'
      });
    }

    if (!this.concept.logline) {
      gaps.push({
        area: 'Core',
        field: 'logline',
        severity: 'important',
        suggestion: 'A logline helps crystallize the core concept'
      });
    }

    if (this.concept.genre.length === 0) {
      gaps.push({
        area: 'Core',
        field: 'genre',
        severity: 'critical',
        suggestion: 'Define at least one genre to guide development'
      });
    }

    if (this.concept.tone.length === 0) {
      gaps.push({
        area: 'Core',
        field: 'tone',
        severity: 'important',
        suggestion: 'Establishing tone helps maintain consistency'
      });
    }

    // Setting gaps
    if (!this.concept.setting.timePeriod) {
      gaps.push({
        area: 'Setting',
        field: 'timePeriod',
        severity: 'important',
        suggestion: 'When does your story take place?'
      });
    }

    if (!this.concept.setting.location) {
      gaps.push({
        area: 'Setting',
        field: 'location',
        severity: 'important',
        suggestion: 'Where does your story take place?'
      });
    }

    // Character gaps
    const protagonists = this.getCharactersByRole('protagonist');
    if (protagonists.length === 0) {
      gaps.push({
        area: 'Characters',
        field: 'protagonist',
        severity: 'critical',
        suggestion: 'Every story needs a protagonist'
      });
    }

    const antagonists = this.getCharactersByRole('antagonist');
    if (antagonists.length === 0) {
      gaps.push({
        area: 'Characters',
        field: 'antagonist',
        severity: 'important',
        suggestion: 'An antagonist creates essential conflict'
      });
    }

    // Check character completeness
    this.concept.characters.forEach(char => {
      if (!char.arc) {
        gaps.push({
          area: 'Characters',
          field: `${char.name}.arc`,
          severity: 'important',
          suggestion: `Define the arc for ${char.name}`
        });
      }
      if (char.goals.length === 0) {
        gaps.push({
          area: 'Characters',
          field: `${char.name}.goals`,
          severity: 'important',
          suggestion: `What does ${char.name} want?`
        });
      }
    });

    // Plot gaps
    if (!this.concept.plot.premise) {
      gaps.push({
        area: 'Plot',
        field: 'premise',
        severity: 'critical',
        suggestion: 'Define the core premise of your story'
      });
    }

    if (!this.concept.plot.centralConflict) {
      gaps.push({
        area: 'Plot',
        field: 'centralConflict',
        severity: 'critical',
        suggestion: 'What is the main conflict driving the story?'
      });
    }

    if (this.concept.plot.acts.length < 3) {
      gaps.push({
        area: 'Plot',
        field: 'acts',
        severity: 'important',
        suggestion: 'Develop your three-act structure'
      });
    }

    // Theme gaps
    if (this.concept.themes.length === 0) {
      gaps.push({
        area: 'Themes',
        field: 'themes',
        severity: 'optional',
        suggestion: 'Consider what deeper themes your story explores'
      });
    }

    return gaps;
  }

  getCompletionPercentage(): number {
    const fields = [
      { filled: !!this.concept.title, weight: 5 },
      { filled: !!this.concept.logline, weight: 10 },
      { filled: this.concept.genre.length > 0, weight: 10 },
      { filled: this.concept.tone.length > 0, weight: 5 },
      { filled: !!this.concept.setting.timePeriod, weight: 5 },
      { filled: !!this.concept.setting.location, weight: 5 },
      { filled: !!this.concept.setting.atmosphere, weight: 5 },
      { filled: this.getCharactersByRole('protagonist').length > 0, weight: 15 },
      { filled: this.getCharactersByRole('antagonist').length > 0, weight: 10 },
      { filled: !!this.concept.plot.premise, weight: 10 },
      { filled: !!this.concept.plot.centralConflict, weight: 10 },
      { filled: this.concept.plot.acts.length >= 3, weight: 10 }
    ];

    const totalWeight = fields.reduce((sum, f) => sum + f.weight, 0);
    const filledWeight = fields.reduce(
      (sum, f) => sum + (f.filled ? f.weight : 0),
      0
    );

    return Math.round((filledWeight / totalWeight) * 100);
  }

  getPhaseCompletion(): Record<ConversationPhase, boolean> {
    return {
      initial_idea: this.concept.genre.length > 0 && !!this.concept.plot.premise,
      genre_tone: this.concept.genre.length > 0 && this.concept.tone.length > 0,
      world_building:
        !!this.concept.setting.timePeriod &&
        !!this.concept.setting.location,
      character_development:
        this.getCharactersByRole('protagonist').length > 0 &&
        this.concept.characters.some(c => c.arc && c.goals.length > 0),
      plot_structure:
        !!this.concept.plot.centralConflict &&
        this.concept.plot.acts.length >= 3,
      theme_exploration: this.concept.themes.length > 0,
      refinement: this.getCompletionPercentage() >= 80,
      deliverable_generation: !!this.concept.logline
    };
  }

  // Undo functionality
  undo(): boolean {
    if (this.history.length <= 1) return false;

    // Remove current snapshot
    this.history.pop();
    // Restore previous state
    const previousSnapshot = this.history[this.history.length - 1];
    this.concept = JSON.parse(JSON.stringify(previousSnapshot.concept));
    return true;
  }

  // Export/Import
  export(): string {
    return JSON.stringify(this.concept, null, 2);
  }

  import(jsonString: string): void {
    const imported = JSON.parse(jsonString) as MovieConcept;
    this.concept = this.initializeConcept(imported);
    this.saveSnapshot('Imported concept from JSON');
  }
}
