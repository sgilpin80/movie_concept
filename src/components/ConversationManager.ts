/**
 * Conversation Manager Component
 * Handles user interaction, manages conversation flow, and determines next questions
 */

import {
  ConversationPhase,
  ConversationState,
  AgentMessage,
  CreativeSuggestion,
  CharacterRole
} from '../models/types';
import { ConceptStateStore, ConceptGap } from './ConceptStateStore';
import { KnowledgeBase } from './KnowledgeBase';

export interface Question {
  id: string;
  phase: ConversationPhase;
  prompt: string;
  followUp?: string;
  options?: string[];
  suggestionsEnabled: boolean;
  required: boolean;
}

export interface ConversationResponse {
  message: string;
  suggestions?: CreativeSuggestion[];
  options?: string[];
  phase: ConversationPhase;
  conceptUpdated: boolean;
  canProceed: boolean;
  nextQuestionHint?: string;
}

export class ConversationManager {
  private state: ConversationState;
  private conceptStore: ConceptStateStore;
  private knowledgeBase: KnowledgeBase;
  private messageHistory: AgentMessage[];
  private questions: Map<ConversationPhase, Question[]>;

  constructor(
    conceptStore: ConceptStateStore,
    knowledgeBase: KnowledgeBase
  ) {
    this.conceptStore = conceptStore;
    this.knowledgeBase = knowledgeBase;
    this.messageHistory = [];
    this.questions = new Map();
    this.state = this.initializeState();
    this.initializeQuestions();
  }

  private initializeState(): ConversationState {
    return {
      phase: 'initial_idea',
      conceptId: this.conceptStore.getConcept().id,
      completedPhases: [],
      currentQuestionIndex: 0,
      userPreferences: {
        detailLevel: 'moderate',
        toneMatching: 'adaptive'
      }
    };
  }

  private initializeQuestions(): void {
    // Initial idea phase questions
    this.questions.set('initial_idea', [
      {
        id: 'idea_seed',
        phase: 'initial_idea',
        prompt: "Welcome! I'm here to help you develop your movie concept. Tell me about your idea - it can be as simple as a single sentence or as detailed as you'd like.",
        suggestionsEnabled: false,
        required: true
      },
      {
        id: 'idea_clarify',
        phase: 'initial_idea',
        prompt: "That's an interesting premise! Can you tell me more about what excites you most about this idea?",
        suggestionsEnabled: true,
        required: false
      }
    ]);

    // Genre/tone phase
    this.questions.set('genre_tone', [
      {
        id: 'genre_select',
        phase: 'genre_tone',
        prompt: 'What genre(s) do you see this story falling into?',
        followUp: "You can choose multiple genres if it's a genre blend.",
        options: this.knowledgeBase.getGenreNames().map(g => g.charAt(0).toUpperCase() + g.slice(1)),
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'tone_select',
        phase: 'genre_tone',
        prompt: 'What tone are you envisioning for this story?',
        options: [
          'Light and fun',
          'Dark and serious',
          'Campy/self-aware',
          'Gritty and realistic',
          'Whimsical and magical',
          'Suspenseful and tense',
          'Heartwarming',
          'Satirical'
        ],
        suggestionsEnabled: true,
        required: true
      }
    ]);

    // World building phase
    this.questions.set('world_building', [
      {
        id: 'time_period',
        phase: 'world_building',
        prompt: 'When does your story take place?',
        options: [
          'Contemporary/present day',
          'Near future',
          'Distant future',
          'Historical period',
          'Timeless/undefined',
          'Multiple time periods'
        ],
        suggestionsEnabled: false,
        required: true
      },
      {
        id: 'location',
        phase: 'world_building',
        prompt: 'Where does your story primarily take place?',
        followUp: 'This can be a specific city, a type of location, or a fictional place.',
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'atmosphere',
        phase: 'world_building',
        prompt: 'Describe the atmosphere or visual style you envision.',
        followUp: 'Think about colors, lighting, mood - what would this movie feel like to watch?',
        suggestionsEnabled: true,
        required: false
      },
      {
        id: 'world_rules',
        phase: 'world_building',
        prompt: 'Are there any special rules or unique elements in this world?',
        followUp: 'For example: magic systems, technology, social structures, or supernatural elements.',
        suggestionsEnabled: true,
        required: false
      }
    ]);

    // Character development phase
    this.questions.set('character_development', [
      {
        id: 'protagonist_intro',
        phase: 'character_development',
        prompt: "Let's develop your protagonist. Who is your main character?",
        followUp: 'Tell me about them - their name, who they are, and what makes them interesting.',
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'protagonist_situation',
        phase: 'character_development',
        prompt: "What's their situation at the start of the story?",
        followUp: 'What are they doing, what do they want, and what are they missing?',
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'antagonist_intro',
        phase: 'character_development',
        prompt: "Now let's talk about the antagonist. Who or what opposes your protagonist?",
        followUp: 'This could be a person, an organization, a force of nature, or even an internal struggle.',
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'antagonist_motivation',
        phase: 'character_development',
        prompt: 'What motivates your antagonist? What do they want and why?',
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'supporting_characters',
        phase: 'character_development',
        prompt: 'Are there any important supporting characters?',
        followUp: 'Think about allies, mentors, love interests, or other key figures.',
        suggestionsEnabled: true,
        required: false
      }
    ]);

    // Plot structure phase
    this.questions.set('plot_structure', [
      {
        id: 'central_conflict',
        phase: 'plot_structure',
        prompt: 'What is the central conflict of your story?',
        followUp: 'What must your protagonist overcome or achieve?',
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'act_one',
        phase: 'plot_structure',
        prompt: 'How does the story begin? What happens in Act 1 to set things in motion?',
        followUp: "Describe the setup and the inciting incident that disrupts your protagonist's world.",
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'act_two',
        phase: 'plot_structure',
        prompt: 'What happens in Act 2? How do complications arise and stakes escalate?',
        followUp: 'This is often the longest act - think about obstacles, revelations, and character growth.',
        suggestionsEnabled: true,
        required: true
      },
      {
        id: 'midpoint',
        phase: 'plot_structure',
        prompt: 'Is there a major midpoint shift or revelation?',
        followUp: 'Many stories have a significant turn at the midpoint that raises the stakes or changes the game.',
        suggestionsEnabled: true,
        required: false
      },
      {
        id: 'act_three',
        phase: 'plot_structure',
        prompt: 'How does the story climax and resolve in Act 3?',
        followUp: 'Describe the final confrontation and how things end.',
        suggestionsEnabled: true,
        required: true
      }
    ]);

    // Theme exploration phase
    this.questions.set('theme_exploration', [
      {
        id: 'core_theme',
        phase: 'theme_exploration',
        prompt: 'What themes or deeper messages does your story explore?',
        followUp: "What would you want audiences to think about or feel after watching?",
        suggestionsEnabled: true,
        required: false
      },
      {
        id: 'theme_manifestation',
        phase: 'theme_exploration',
        prompt: 'How do these themes manifest in your plot and characters?',
        suggestionsEnabled: true,
        required: false
      }
    ]);

    // Refinement phase
    this.questions.set('refinement', [
      {
        id: 'review_concept',
        phase: 'refinement',
        prompt: "Let's review what we've developed. Is there any area you'd like to explore further or change?",
        options: [
          'The protagonist needs more depth',
          'The antagonist could be stronger',
          'The plot needs more conflict',
          'The world needs more development',
          'I want to add themes',
          'Everything looks good!'
        ],
        suggestionsEnabled: true,
        required: false
      },
      {
        id: 'comparables',
        phase: 'refinement',
        prompt: 'What existing movies would you compare this to?',
        followUp: "Often described as 'X meets Y' - what's your version?",
        suggestionsEnabled: true,
        required: false
      },
      {
        id: 'title',
        phase: 'refinement',
        prompt: 'Do you have a working title in mind?',
        suggestionsEnabled: true,
        required: false
      }
    ]);

    // Deliverable generation phase
    this.questions.set('deliverable_generation', [
      {
        id: 'select_deliverable',
        phase: 'deliverable_generation',
        prompt: 'What would you like me to generate for you?',
        options: [
          'Logline (one-sentence summary)',
          'Synopsis (250-500 words)',
          'Extended Synopsis (detailed plot)',
          'Character Profiles',
          'World Bible',
          'Beat Sheet',
          'Generate all'
        ],
        suggestionsEnabled: false,
        required: true
      }
    ]);
  }

  // Get the opening message
  getOpeningMessage(): ConversationResponse {
    const question = this.questions.get('initial_idea')?.[0];
    if (!question) {
      return {
        message: "Welcome! Tell me about your movie idea.",
        phase: 'initial_idea',
        conceptUpdated: false,
        canProceed: true
      };
    }

    this.addMessage('agent', question.prompt);

    return {
      message: question.prompt,
      phase: this.state.phase,
      conceptUpdated: false,
      canProceed: true
    };
  }

  // Process user input and return response
  processInput(userInput: string): ConversationResponse {
    // Record user message
    this.addMessage('user', userInput);

    // Get current phase questions
    const phaseQuestions = this.questions.get(this.state.phase) || [];
    const currentQuestion = phaseQuestions[this.state.currentQuestionIndex];

    // Process the input based on current phase
    const processingResult = this.processBasedOnPhase(userInput, currentQuestion);

    // Determine next question or phase
    const nextStep = this.determineNextStep();

    // Build response
    const response: ConversationResponse = {
      message: this.buildResponseMessage(processingResult, nextStep),
      phase: this.state.phase,
      conceptUpdated: processingResult.updated,
      canProceed: true,
      suggestions: this.generateSuggestions(),
      options: nextStep.question?.options
    };

    // Record agent response
    this.addMessage('agent', response.message, {
      phase: this.state.phase,
      suggestions: response.suggestions?.map(s => s.content),
      options: response.options
    });

    return response;
  }

  private processBasedOnPhase(
    input: string,
    currentQuestion?: Question
  ): { updated: boolean; acknowledgment: string } {
    const lowerInput = input.toLowerCase().trim();

    switch (this.state.phase) {
      case 'initial_idea':
        // Capture the initial premise
        this.conceptStore.setPremise(input);
        return {
          updated: true,
          acknowledgment: this.generateAcknowledgment(input)
        };

      case 'genre_tone':
        if (currentQuestion?.id === 'genre_select') {
          const genres = this.extractGenres(input);
          if (genres.length > 0) {
            this.conceptStore.setGenres(genres);
            return {
              updated: true,
              acknowledgment: `${genres.join('/')} - great choice!`
            };
          }
        } else if (currentQuestion?.id === 'tone_select') {
          const tones = this.extractTones(input);
          if (tones.length > 0) {
            this.conceptStore.setTone(tones);
            return {
              updated: true,
              acknowledgment: `That tone will work perfectly for this story.`
            };
          }
        }
        return { updated: false, acknowledgment: '' };

      case 'world_building':
        return this.processWorldBuilding(input, currentQuestion);

      case 'character_development':
        return this.processCharacterDevelopment(input, currentQuestion);

      case 'plot_structure':
        return this.processPlotStructure(input, currentQuestion);

      case 'theme_exploration':
        return this.processThemeExploration(input, currentQuestion);

      case 'refinement':
        return this.processRefinement(input, currentQuestion);

      case 'deliverable_generation':
        // This is handled separately by the agent
        return { updated: false, acknowledgment: '' };

      default:
        return { updated: false, acknowledgment: '' };
    }
  }

  private processWorldBuilding(
    input: string,
    question?: Question
  ): { updated: boolean; acknowledgment: string } {
    if (!question) return { updated: false, acknowledgment: '' };

    switch (question.id) {
      case 'time_period':
        this.conceptStore.setTimePeriod(input);
        return { updated: true, acknowledgment: `Setting the story in ${input}.` };

      case 'location':
        this.conceptStore.setLocation(input);
        return { updated: true, acknowledgment: `${input} - that's a great setting for this story.` };

      case 'atmosphere':
        this.conceptStore.setAtmosphere(input);
        return { updated: true, acknowledgment: 'That atmosphere will really set the mood.' };

      case 'world_rules':
        if (input.toLowerCase() !== 'no' && input.toLowerCase() !== 'none') {
          const rules = input.split(/[,;]/).map(r => r.trim()).filter(r => r);
          rules.forEach(rule => this.conceptStore.addWorldRule(rule));
          return { updated: true, acknowledgment: 'Interesting world rules established.' };
        }
        return { updated: false, acknowledgment: "No special rules - keeping it grounded." };

      default:
        return { updated: false, acknowledgment: '' };
    }
  }

  private processCharacterDevelopment(
    input: string,
    question?: Question
  ): { updated: boolean; acknowledgment: string } {
    if (!question) return { updated: false, acknowledgment: '' };

    switch (question.id) {
      case 'protagonist_intro':
        // Try to extract name and create character
        const protName = this.extractCharacterName(input) || 'Protagonist';
        this.conceptStore.addCharacter({
          name: protName,
          role: 'protagonist',
          description: input,
          backstory: '',
          goals: [],
          arc: '',
          relationships: []
        });
        return {
          updated: true,
          acknowledgment: `${protName} sounds like a compelling protagonist!`
        };

      case 'protagonist_situation':
        const protagonist = this.conceptStore.getCharactersByRole('protagonist')[0];
        if (protagonist) {
          const goals = this.extractGoals(input);
          this.conceptStore.updateCharacter(protagonist.id, {
            backstory: input,
            goals
          });
        }
        return { updated: true, acknowledgment: "That's a solid setup for your protagonist." };

      case 'antagonist_intro':
        const antName = this.extractCharacterName(input) || 'Antagonist';
        this.conceptStore.addCharacter({
          name: antName,
          role: 'antagonist',
          description: input,
          backstory: '',
          goals: [],
          arc: '',
          relationships: []
        });
        return {
          updated: true,
          acknowledgment: `${antName} will create great conflict!`
        };

      case 'antagonist_motivation':
        const antagonist = this.conceptStore.getCharactersByRole('antagonist')[0];
        if (antagonist) {
          const goals = this.extractGoals(input);
          this.conceptStore.updateCharacter(antagonist.id, {
            backstory: input,
            goals
          });
        }
        return { updated: true, acknowledgment: 'Strong motivation makes for a compelling antagonist.' };

      case 'supporting_characters':
        if (input.toLowerCase() !== 'no' && input.toLowerCase() !== 'none') {
          // Try to extract multiple characters
          const suppName = this.extractCharacterName(input) || 'Supporting Character';
          this.conceptStore.addCharacter({
            name: suppName,
            role: 'supporting',
            description: input,
            backstory: '',
            goals: [],
            arc: '',
            relationships: []
          });
          return { updated: true, acknowledgment: `${suppName} will add depth to the story.` };
        }
        return { updated: false, acknowledgment: 'Keeping it focused on the core characters.' };

      default:
        return { updated: false, acknowledgment: '' };
    }
  }

  private processPlotStructure(
    input: string,
    question?: Question
  ): { updated: boolean; acknowledgment: string } {
    if (!question) return { updated: false, acknowledgment: '' };

    switch (question.id) {
      case 'central_conflict':
        this.conceptStore.setCentralConflict(input);
        return { updated: true, acknowledgment: "That's a strong central conflict." };

      case 'act_one':
        this.conceptStore.updateAct(1, { description: input });
        return { updated: true, acknowledgment: 'Great setup for Act 1.' };

      case 'act_two':
        this.conceptStore.updateAct(2, { description: input });
        return { updated: true, acknowledgment: 'Act 2 is taking shape nicely.' };

      case 'midpoint':
        // Add as a beat in Act 2
        const concept = this.conceptStore.getConcept();
        const act2 = concept.plot.acts.find(a => a.number === 2);
        if (act2) {
          const beats = [...act2.beats, { name: 'Midpoint', description: input, characters: [] }];
          this.conceptStore.updateAct(2, { beats });
        }
        return { updated: true, acknowledgment: 'That midpoint will really raise the stakes.' };

      case 'act_three':
        this.conceptStore.updateAct(3, { description: input });
        return { updated: true, acknowledgment: 'Powerful resolution for Act 3.' };

      default:
        return { updated: false, acknowledgment: '' };
    }
  }

  private processThemeExploration(
    input: string,
    question?: Question
  ): { updated: boolean; acknowledgment: string } {
    if (!question) return { updated: false, acknowledgment: '' };

    switch (question.id) {
      case 'core_theme':
        // Extract themes from input
        const themes = this.extractThemes(input);
        themes.forEach(theme => {
          this.conceptStore.addTheme({
            name: theme,
            description: input,
            manifestation: ''
          });
        });
        return { updated: true, acknowledgment: 'Those themes will give your story depth.' };

      case 'theme_manifestation':
        // Update existing themes with manifestation
        const concept = this.conceptStore.getConcept();
        concept.themes.forEach(theme => {
          this.conceptStore.updateTheme(theme.name, { manifestation: input });
        });
        return { updated: true, acknowledgment: "Beautiful way to weave in your themes." };

      default:
        return { updated: false, acknowledgment: '' };
    }
  }

  private processRefinement(
    input: string,
    question?: Question
  ): { updated: boolean; acknowledgment: string } {
    if (!question) return { updated: false, acknowledgment: '' };

    switch (question.id) {
      case 'review_concept':
        const lower = input.toLowerCase();
        if (lower.includes('looks good') || lower.includes('everything')) {
          return { updated: false, acknowledgment: "Great! Your concept is coming together." };
        }
        // Route back to appropriate phase
        if (lower.includes('protagonist')) {
          this.state.phase = 'character_development';
          this.state.currentQuestionIndex = 0;
        } else if (lower.includes('antagonist')) {
          this.state.phase = 'character_development';
          this.state.currentQuestionIndex = 2;
        } else if (lower.includes('plot') || lower.includes('conflict')) {
          this.state.phase = 'plot_structure';
          this.state.currentQuestionIndex = 0;
        } else if (lower.includes('world')) {
          this.state.phase = 'world_building';
          this.state.currentQuestionIndex = 0;
        } else if (lower.includes('theme')) {
          this.state.phase = 'theme_exploration';
          this.state.currentQuestionIndex = 0;
        }
        return { updated: false, acknowledgment: "Let's revisit that area." };

      case 'comparables':
        const comparables = input.split(/meets|and|,/).map(c => c.trim()).filter(c => c);
        this.conceptStore.setComparables(comparables);
        return { updated: true, acknowledgment: 'Great comparables - helps position the story.' };

      case 'title':
        if (input.toLowerCase() !== 'no' && input.toLowerCase() !== 'not yet') {
          this.conceptStore.setTitle(input);
          return { updated: true, acknowledgment: `"${input}" - love it!` };
        }
        return { updated: false, acknowledgment: 'No problem, the title can come later.' };

      default:
        return { updated: false, acknowledgment: '' };
    }
  }

  private determineNextStep(): {
    advance: boolean;
    question?: Question;
    phaseComplete: boolean;
  } {
    const phaseQuestions = this.questions.get(this.state.phase) || [];

    // Check if there are more questions in current phase
    if (this.state.currentQuestionIndex < phaseQuestions.length - 1) {
      this.state.currentQuestionIndex++;
      return {
        advance: false,
        question: phaseQuestions[this.state.currentQuestionIndex],
        phaseComplete: false
      };
    }

    // Phase complete, move to next phase
    if (!this.state.completedPhases.includes(this.state.phase)) {
      this.state.completedPhases.push(this.state.phase);
    }

    const nextPhase = this.getNextPhase();
    if (nextPhase) {
      this.state.phase = nextPhase;
      this.state.currentQuestionIndex = 0;
      const nextQuestions = this.questions.get(nextPhase) || [];
      return {
        advance: true,
        question: nextQuestions[0],
        phaseComplete: true
      };
    }

    return { advance: false, phaseComplete: true };
  }

  private getNextPhase(): ConversationPhase | null {
    const phaseOrder: ConversationPhase[] = [
      'initial_idea',
      'genre_tone',
      'world_building',
      'character_development',
      'plot_structure',
      'theme_exploration',
      'refinement',
      'deliverable_generation'
    ];

    const currentIndex = phaseOrder.indexOf(this.state.phase);
    if (currentIndex < phaseOrder.length - 1) {
      return phaseOrder[currentIndex + 1];
    }
    return null;
  }

  private buildResponseMessage(
    processing: { updated: boolean; acknowledgment: string },
    nextStep: { advance: boolean; question?: Question; phaseComplete: boolean }
  ): string {
    const parts: string[] = [];

    // Add acknowledgment if we processed something
    if (processing.acknowledgment) {
      parts.push(processing.acknowledgment);
    }

    // Add transition if moving to new phase
    if (nextStep.advance && nextStep.question) {
      parts.push('\n');
      parts.push(this.getPhaseTransition(this.state.phase));
    }

    // Add next question
    if (nextStep.question) {
      parts.push('\n');
      parts.push(nextStep.question.prompt);
      if (nextStep.question.followUp) {
        parts.push(nextStep.question.followUp);
      }
    } else if (nextStep.phaseComplete && this.state.phase === 'deliverable_generation') {
      parts.push("\nYour concept is complete! What would you like me to generate?");
    }

    return parts.join(' ').trim();
  }

  private getPhaseTransition(phase: ConversationPhase): string {
    const transitions: Record<ConversationPhase, string> = {
      initial_idea: "Great start!",
      genre_tone: "Now let's nail down the genre and tone.",
      world_building: "Time to build your world.",
      character_development: "Let's bring your characters to life.",
      plot_structure: "Now for the plot structure.",
      theme_exploration: "Let's explore the deeper themes.",
      refinement: "Let's refine and polish your concept.",
      deliverable_generation: "Ready to generate your deliverables!"
    };
    return transitions[phase] || '';
  }

  private generateSuggestions(): CreativeSuggestion[] {
    const suggestions: CreativeSuggestion[] = [];
    const concept = this.conceptStore.getConcept();

    if (concept.genre.length > 0) {
      // Add genre-specific suggestions
      concept.genre.forEach(genre => {
        const tropes = this.knowledgeBase.suggestTropesForGenre(genre);
        if (tropes.length > 0) {
          suggestions.push({
            category: 'trope',
            content: tropes[Math.floor(Math.random() * tropes.length)],
            relevance: `Common in ${genre} films`
          });
        }
      });

      // Add thematic suggestions
      const themes = this.knowledgeBase.suggestThemesForGenre(concept.genre[0]);
      if (themes.length > 0) {
        const theme = themes[Math.floor(Math.random() * themes.length)];
        suggestions.push({
          category: 'theme',
          content: theme.theme,
          relevance: theme.description
        });
      }
    }

    // Limit to 3 suggestions
    return suggestions.slice(0, 3);
  }

  private generateAcknowledgment(input: string): string {
    const responses = [
      "That's an intriguing premise!",
      "I love the concept!",
      "What a great starting point!",
      "That's a story I'd want to see!",
      "Interesting idea!"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Helper extraction methods
  private extractGenres(input: string): string[] {
    const genreNames = this.knowledgeBase.getGenreNames();
    const found: string[] = [];
    const lowerInput = input.toLowerCase();

    genreNames.forEach(genre => {
      if (lowerInput.includes(genre.toLowerCase())) {
        found.push(genre.charAt(0).toUpperCase() + genre.slice(1));
      }
    });

    return found.length > 0 ? found : [input.trim()];
  }

  private extractTones(input: string): string[] {
    return input.split(/[,;]/).map(t => t.trim()).filter(t => t);
  }

  private extractCharacterName(input: string): string | null {
    // Look for patterns like "named X", "called X", or capitalized names
    const namedMatch = input.match(/(?:named?|called?)\s+([A-Z][a-z]+)/i);
    if (namedMatch) return namedMatch[1];

    // Look for a capitalized word that might be a name
    const words = input.split(/\s+/);
    for (const word of words) {
      if (/^[A-Z][a-z]+$/.test(word) && word.length > 2) {
        return word;
      }
    }

    return null;
  }

  private extractGoals(input: string): string[] {
    const goals: string[] = [];
    const lowerInput = input.toLowerCase();

    // Look for goal-indicating phrases
    const goalPatterns = [
      /wants?\s+to\s+([^,.]+)/gi,
      /needs?\s+to\s+([^,.]+)/gi,
      /trying\s+to\s+([^,.]+)/gi,
      /goal\s+is\s+to?\s*([^,.]+)/gi,
      /dreams?\s+of\s+([^,.]+)/gi
    ];

    goalPatterns.forEach(pattern => {
      const matches = lowerInput.matchAll(pattern);
      for (const match of matches) {
        if (match[1]) {
          goals.push(match[1].trim());
        }
      }
    });

    return goals.length > 0 ? goals : [input.split('.')[0].trim()];
  }

  private extractThemes(input: string): string[] {
    const knownThemes = this.knowledgeBase.getAllThematicPatterns().map(t => t.theme.toLowerCase());
    const found: string[] = [];
    const lowerInput = input.toLowerCase();

    knownThemes.forEach(theme => {
      if (lowerInput.includes(theme)) {
        found.push(theme.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
      }
    });

    // If no known themes found, try to extract from input
    if (found.length === 0) {
      const words = input.split(/[,;]/).map(w => w.trim()).filter(w => w);
      return words.slice(0, 3);
    }

    return found;
  }

  private addMessage(
    role: 'agent' | 'user',
    content: string,
    metadata?: AgentMessage['metadata']
  ): void {
    this.messageHistory.push({
      role,
      content,
      timestamp: new Date(),
      metadata
    });
  }

  // Public accessors
  getCurrentPhase(): ConversationPhase {
    return this.state.phase;
  }

  getCompletedPhases(): ConversationPhase[] {
    return [...this.state.completedPhases];
  }

  getMessageHistory(): AgentMessage[] {
    return [...this.messageHistory];
  }

  getGaps(): ConceptGap[] {
    return this.conceptStore.identifyGaps();
  }

  getCompletionPercentage(): number {
    return this.conceptStore.getCompletionPercentage();
  }

  // Skip to a specific phase
  skipToPhase(phase: ConversationPhase): ConversationResponse {
    this.state.phase = phase;
    this.state.currentQuestionIndex = 0;

    const phaseQuestions = this.questions.get(phase) || [];
    const question = phaseQuestions[0];

    const message = question
      ? `${this.getPhaseTransition(phase)} ${question.prompt}${question.followUp ? ' ' + question.followUp : ''}`
      : `Moving to ${phase} phase.`;

    return {
      message,
      phase,
      conceptUpdated: false,
      canProceed: true,
      options: question?.options
    };
  }

  // Get current question for external handling
  getCurrentQuestion(): Question | undefined {
    const phaseQuestions = this.questions.get(this.state.phase) || [];
    return phaseQuestions[this.state.currentQuestionIndex];
  }
}
