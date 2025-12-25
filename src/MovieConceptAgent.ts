/**
 * Movie Concept Agent
 * Main orchestrator class that coordinates all components to help users develop movie concepts
 */

import {
  MovieConcept,
  ConversationPhase,
  DeliverableType,
  Deliverable,
  AgentMessage
} from './models/types';
import {
  KnowledgeBase,
  ConceptStateStore,
  DeliverableGenerator,
  ConversationManager,
  ConceptGap,
  ConversationResponse
} from './components';

export interface AgentConfig {
  enableSuggestions?: boolean;
  autoAdvance?: boolean;
  detailLevel?: 'minimal' | 'moderate' | 'detailed';
}

export interface AgentSession {
  id: string;
  startedAt: Date;
  lastActivity: Date;
  concept: MovieConcept;
  messageCount: number;
}

export class MovieConceptAgent {
  private knowledgeBase: KnowledgeBase;
  private conceptStore: ConceptStateStore;
  private deliverableGenerator: DeliverableGenerator;
  private conversationManager: ConversationManager;
  private config: AgentConfig;
  private sessionStarted: Date;
  private isActive: boolean;

  constructor(config?: AgentConfig, existingConcept?: Partial<MovieConcept>) {
    this.config = {
      enableSuggestions: true,
      autoAdvance: true,
      detailLevel: 'moderate',
      ...config
    };

    // Initialize components
    this.knowledgeBase = new KnowledgeBase();
    this.conceptStore = new ConceptStateStore(existingConcept);
    this.deliverableGenerator = new DeliverableGenerator();
    this.conversationManager = new ConversationManager(
      this.conceptStore,
      this.knowledgeBase
    );

    this.sessionStarted = new Date();
    this.isActive = true;
  }

  /**
   * Start a new conversation session
   */
  start(): ConversationResponse {
    return this.conversationManager.getOpeningMessage();
  }

  /**
   * Process user input and return a response
   */
  chat(userInput: string): ConversationResponse {
    if (!this.isActive) {
      return {
        message: 'Session has ended. Please start a new session.',
        phase: this.conversationManager.getCurrentPhase(),
        conceptUpdated: false,
        canProceed: false
      };
    }

    // Check for special commands
    const command = this.parseCommand(userInput);
    if (command) {
      return this.handleCommand(command);
    }

    // Process normal input
    return this.conversationManager.processInput(userInput);
  }

  /**
   * Parse special commands from user input
   */
  private parseCommand(input: string): string | null {
    const trimmed = input.trim().toLowerCase();
    const commands = [
      'help', 'status', 'summary', 'gaps', 'skip', 'back',
      'generate', 'export', 'restart', 'quit', 'end'
    ];

    if (trimmed.startsWith('/')) {
      const cmd = trimmed.slice(1).split(' ')[0];
      if (commands.includes(cmd)) {
        return trimmed.slice(1);
      }
    }

    // Also check for natural language commands
    if (trimmed === 'help' || trimmed === '?') return 'help';
    if (trimmed.startsWith('show me ') || trimmed.startsWith('what is ')) return 'status';
    if (trimmed.includes('generate') && trimmed.includes('logline')) return 'generate logline';
    if (trimmed.includes('generate') && trimmed.includes('synopsis')) return 'generate synopsis';
    if (trimmed.includes('generate') && trimmed.includes('all')) return 'generate all';

    return null;
  }

  /**
   * Handle special commands
   */
  private handleCommand(command: string): ConversationResponse {
    const parts = command.split(' ');
    const cmd = parts[0];
    const args = parts.slice(1);

    switch (cmd) {
      case 'help':
        return this.getHelpResponse();

      case 'status':
        return this.getStatusResponse();

      case 'summary':
        return this.getSummaryResponse();

      case 'gaps':
        return this.getGapsResponse();

      case 'skip':
        return this.skipPhase(args[0] as ConversationPhase | undefined);

      case 'back':
        return this.goBack();

      case 'generate':
        return this.handleGenerate(args);

      case 'export':
        return this.handleExport();

      case 'restart':
        return this.restart();

      case 'quit':
      case 'end':
        return this.endSession();

      default:
        return {
          message: `Unknown command: ${cmd}. Type /help for available commands.`,
          phase: this.conversationManager.getCurrentPhase(),
          conceptUpdated: false,
          canProceed: true
        };
    }
  }

  private getHelpResponse(): ConversationResponse {
    const helpText = `
**Available Commands:**

- **/help** - Show this help message
- **/status** - Show current concept progress
- **/summary** - Show a summary of your concept
- **/gaps** - Show areas that need more development
- **/skip [phase]** - Skip to a specific phase
- **/back** - Go back to the previous phase
- **/generate [type]** - Generate a deliverable (logline, synopsis, character_profile, world_bible, beat_sheet, all)
- **/export** - Export your concept as JSON
- **/restart** - Start over with a new concept
- **/quit** - End the session

**Phases:** initial_idea, genre_tone, world_building, character_development, plot_structure, theme_exploration, refinement, deliverable_generation

You can also just chat naturally - I'll guide you through the process!
    `.trim();

    return {
      message: helpText,
      phase: this.conversationManager.getCurrentPhase(),
      conceptUpdated: false,
      canProceed: true
    };
  }

  private getStatusResponse(): ConversationResponse {
    const phase = this.conversationManager.getCurrentPhase();
    const completed = this.conversationManager.getCompletedPhases();
    const completion = this.conversationManager.getCompletionPercentage();
    const concept = this.conceptStore.getConcept();

    let status = `
**Current Status**

- **Phase:** ${this.formatPhase(phase)}
- **Completed Phases:** ${completed.map(p => this.formatPhase(p)).join(', ') || 'None yet'}
- **Concept Completion:** ${completion}%

**Quick Overview:**
- Title: ${concept.title || 'Not set'}
- Genre: ${concept.genre.join(', ') || 'Not set'}
- Characters: ${concept.characters.length} defined
- Acts developed: ${concept.plot.acts.length}/3
    `.trim();

    return {
      message: status,
      phase,
      conceptUpdated: false,
      canProceed: true
    };
  }

  private getSummaryResponse(): ConversationResponse {
    const concept = this.conceptStore.getConcept();

    let summary = `
**Concept Summary${concept.title ? `: ${concept.title}` : ''}**

**Genre/Tone:** ${concept.genre.join(', ') || 'TBD'} | ${concept.tone.join(', ') || 'TBD'}

**Setting:** ${concept.setting.location || 'TBD'}${concept.setting.timePeriod ? ` (${concept.setting.timePeriod})` : ''}

**Premise:** ${concept.plot.premise || 'Not yet defined'}

**Characters:**
${concept.characters.map(c => `- ${c.name} (${c.role}): ${c.description.substring(0, 50)}${c.description.length > 50 ? '...' : ''}`).join('\n') || '- None defined yet'}

**Central Conflict:** ${concept.plot.centralConflict || 'Not yet defined'}

**Themes:** ${concept.themes.map(t => t.name).join(', ') || 'Not yet explored'}
    `.trim();

    return {
      message: summary,
      phase: this.conversationManager.getCurrentPhase(),
      conceptUpdated: false,
      canProceed: true
    };
  }

  private getGapsResponse(): ConversationResponse {
    const gaps = this.conversationManager.getGaps();

    if (gaps.length === 0) {
      return {
        message: 'Your concept is well-developed! No major gaps identified.',
        phase: this.conversationManager.getCurrentPhase(),
        conceptUpdated: false,
        canProceed: true
      };
    }

    const critical = gaps.filter(g => g.severity === 'critical');
    const important = gaps.filter(g => g.severity === 'important');
    const optional = gaps.filter(g => g.severity === 'optional');

    let gapText = '**Areas to Develop:**\n\n';

    if (critical.length > 0) {
      gapText += '**Critical:**\n';
      critical.forEach(g => {
        gapText += `- ${g.area} > ${g.field}: ${g.suggestion}\n`;
      });
      gapText += '\n';
    }

    if (important.length > 0) {
      gapText += '**Important:**\n';
      important.forEach(g => {
        gapText += `- ${g.area} > ${g.field}: ${g.suggestion}\n`;
      });
      gapText += '\n';
    }

    if (optional.length > 0) {
      gapText += '**Optional:**\n';
      optional.forEach(g => {
        gapText += `- ${g.area} > ${g.field}: ${g.suggestion}\n`;
      });
    }

    return {
      message: gapText.trim(),
      phase: this.conversationManager.getCurrentPhase(),
      conceptUpdated: false,
      canProceed: true
    };
  }

  private skipPhase(targetPhase?: ConversationPhase): ConversationResponse {
    if (!targetPhase) {
      // Skip to next phase
      const phases: ConversationPhase[] = [
        'initial_idea', 'genre_tone', 'world_building', 'character_development',
        'plot_structure', 'theme_exploration', 'refinement', 'deliverable_generation'
      ];
      const currentIndex = phases.indexOf(this.conversationManager.getCurrentPhase());
      if (currentIndex < phases.length - 1) {
        targetPhase = phases[currentIndex + 1];
      } else {
        return {
          message: "You're already at the final phase.",
          phase: this.conversationManager.getCurrentPhase(),
          conceptUpdated: false,
          canProceed: true
        };
      }
    }

    return this.conversationManager.skipToPhase(targetPhase);
  }

  private goBack(): ConversationResponse {
    const phases: ConversationPhase[] = [
      'initial_idea', 'genre_tone', 'world_building', 'character_development',
      'plot_structure', 'theme_exploration', 'refinement', 'deliverable_generation'
    ];
    const currentIndex = phases.indexOf(this.conversationManager.getCurrentPhase());

    if (currentIndex > 0) {
      return this.conversationManager.skipToPhase(phases[currentIndex - 1]);
    }

    return {
      message: "You're at the beginning - can't go back further.",
      phase: this.conversationManager.getCurrentPhase(),
      conceptUpdated: false,
      canProceed: true
    };
  }

  private handleGenerate(args: string[]): ConversationResponse {
    const typeArg = args.join(' ').toLowerCase().replace(/[_\s]+/g, '_');

    const typeMap: Record<string, DeliverableType> = {
      logline: 'logline',
      synopsis: 'synopsis',
      extended_synopsis: 'extended_synopsis',
      extended: 'extended_synopsis',
      character_profile: 'character_profile',
      characters: 'character_profile',
      character_profiles: 'character_profile',
      world_bible: 'world_bible',
      world: 'world_bible',
      beat_sheet: 'beat_sheet',
      beats: 'beat_sheet'
    };

    if (typeArg === 'all') {
      const concept = this.conceptStore.getConcept();
      const allDeliverables = this.deliverableGenerator.generateAll(concept);

      let output = '**Generated Deliverables:**\n\n';
      allDeliverables.forEach((deliverable, type) => {
        output += `---\n${deliverable.content}\n\n`;
      });

      return {
        message: output,
        phase: this.conversationManager.getCurrentPhase(),
        conceptUpdated: false,
        canProceed: true
      };
    }

    const deliverableType = typeMap[typeArg];
    if (!deliverableType) {
      return {
        message: `Unknown deliverable type. Available: logline, synopsis, extended_synopsis, character_profile, world_bible, beat_sheet, all`,
        phase: this.conversationManager.getCurrentPhase(),
        conceptUpdated: false,
        canProceed: true
      };
    }

    const concept = this.conceptStore.getConcept();
    const deliverable = this.deliverableGenerator.generate(concept, deliverableType);

    return {
      message: deliverable.content,
      phase: this.conversationManager.getCurrentPhase(),
      conceptUpdated: false,
      canProceed: true
    };
  }

  private handleExport(): ConversationResponse {
    const json = this.conceptStore.export();

    return {
      message: `**Exported Concept (JSON):**\n\`\`\`json\n${json}\n\`\`\``,
      phase: this.conversationManager.getCurrentPhase(),
      conceptUpdated: false,
      canProceed: true
    };
  }

  private restart(): ConversationResponse {
    // Create new stores
    this.conceptStore = new ConceptStateStore();
    this.conversationManager = new ConversationManager(
      this.conceptStore,
      this.knowledgeBase
    );
    this.sessionStarted = new Date();

    return this.start();
  }

  private endSession(): ConversationResponse {
    this.isActive = false;
    const completion = this.conversationManager.getCompletionPercentage();
    const concept = this.conceptStore.getConcept();

    let farewell = `
**Session Ended**

Thank you for developing your movie concept with me!

**Final Status:**
- Completion: ${completion}%
- Characters created: ${concept.characters.length}
- Phases completed: ${this.conversationManager.getCompletedPhases().length}/8

${concept.title ? `**Working Title:** ${concept.title}` : ''}

Your concept has been preserved. You can export it using /export before closing.
    `.trim();

    return {
      message: farewell,
      phase: this.conversationManager.getCurrentPhase(),
      conceptUpdated: false,
      canProceed: false
    };
  }

  private formatPhase(phase: ConversationPhase): string {
    return phase
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  // Public API for external access
  getConcept(): MovieConcept {
    return this.conceptStore.getConcept();
  }

  getSession(): AgentSession {
    return {
      id: this.conceptStore.getConcept().id,
      startedAt: this.sessionStarted,
      lastActivity: new Date(),
      concept: this.conceptStore.getConcept(),
      messageCount: this.conversationManager.getMessageHistory().length
    };
  }

  getMessageHistory(): AgentMessage[] {
    return this.conversationManager.getMessageHistory();
  }

  generateDeliverable(type: DeliverableType): Deliverable {
    return this.deliverableGenerator.generate(this.conceptStore.getConcept(), type);
  }

  generateAllDeliverables(): Map<DeliverableType, Deliverable> {
    return this.deliverableGenerator.generateAll(this.conceptStore.getConcept());
  }

  // Import an existing concept
  importConcept(json: string): ConversationResponse {
    try {
      this.conceptStore.import(json);
      return {
        message: 'Concept imported successfully! Use /status to see the current state.',
        phase: this.conversationManager.getCurrentPhase(),
        conceptUpdated: true,
        canProceed: true
      };
    } catch (error) {
      return {
        message: `Failed to import concept: ${error instanceof Error ? error.message : 'Unknown error'}`,
        phase: this.conversationManager.getCurrentPhase(),
        conceptUpdated: false,
        canProceed: true
      };
    }
  }

  isSessionActive(): boolean {
    return this.isActive;
  }
}
