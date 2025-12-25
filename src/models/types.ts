/**
 * Core data models for the Movie Concept Agent
 * Based on PRD specifications
 */

export type CharacterRole = 'protagonist' | 'antagonist' | 'supporting' | 'minor';

export interface Relationship {
  characterId: string;
  characterName: string;
  relationshipType: string;
  description: string;
}

export interface Character {
  id: string;
  name: string;
  role: CharacterRole;
  description: string;
  backstory: string;
  goals: string[];
  arc: string;
  relationships: Relationship[];
}

export interface Beat {
  name: string;
  description: string;
  characters: string[];
}

export interface Act {
  number: 1 | 2 | 3;
  description: string;
  beats: Beat[];
}

export interface Subplot {
  id: string;
  name: string;
  description: string;
  characters: string[];
  resolution: string;
}

export interface Theme {
  name: string;
  description: string;
  manifestation: string;
}

export interface Setting {
  timePeriod: string;
  location: string;
  worldRules: string[];
  atmosphere: string;
}

export interface Plot {
  premise: string;
  centralConflict: string;
  acts: Act[];
  subplots: Subplot[];
}

export interface MovieConcept {
  id: string;
  createdAt: Date;
  updatedAt: Date;

  // Core concept
  title?: string;
  logline?: string;
  genre: string[];
  tone: string[];

  // World
  setting: Setting;

  // Characters
  characters: Character[];

  // Plot
  plot: Plot;

  // Themes
  themes: Theme[];

  // Metadata
  targetAudience?: string;
  comparables?: string[];
  estimatedRuntime?: string;
}

// Conversation state tracking
export type ConversationPhase =
  | 'initial_idea'
  | 'genre_tone'
  | 'world_building'
  | 'character_development'
  | 'plot_structure'
  | 'theme_exploration'
  | 'refinement'
  | 'deliverable_generation';

export interface ConversationState {
  phase: ConversationPhase;
  conceptId: string;
  completedPhases: ConversationPhase[];
  currentQuestionIndex: number;
  userPreferences: {
    detailLevel: 'minimal' | 'moderate' | 'detailed';
    toneMatching: 'casual' | 'professional' | 'adaptive';
  };
}

// Deliverable types
export type DeliverableType =
  | 'logline'
  | 'synopsis'
  | 'extended_synopsis'
  | 'character_profile'
  | 'world_bible'
  | 'beat_sheet';

export interface Deliverable {
  type: DeliverableType;
  content: string;
  generatedAt: Date;
}

// Agent message types
export interface AgentMessage {
  role: 'agent' | 'user';
  content: string;
  timestamp: Date;
  metadata?: {
    phase?: ConversationPhase;
    suggestions?: string[];
    options?: string[];
  };
}

// Creative suggestion
export interface CreativeSuggestion {
  category: 'trope' | 'twist' | 'archetype' | 'theme' | 'what_if';
  content: string;
  relevance: string;
}
