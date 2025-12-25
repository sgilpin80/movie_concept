/**
 * Deliverable Generator Component
 * Generates formatted outputs like loglines, synopses, character profiles, etc.
 */

import {
  MovieConcept,
  Character,
  DeliverableType,
  Deliverable
} from '../models/types';

export interface GenerationOptions {
  includeMetadata?: boolean;
  format?: 'plain' | 'markdown' | 'html';
  detailLevel?: 'brief' | 'standard' | 'detailed';
}

export class DeliverableGenerator {
  private defaultOptions: GenerationOptions = {
    includeMetadata: true,
    format: 'markdown',
    detailLevel: 'standard'
  };

  generate(
    concept: MovieConcept,
    type: DeliverableType,
    options?: GenerationOptions
  ): Deliverable {
    const opts = { ...this.defaultOptions, ...options };

    let content: string;
    switch (type) {
      case 'logline':
        content = this.generateLogline(concept, opts);
        break;
      case 'synopsis':
        content = this.generateSynopsis(concept, opts);
        break;
      case 'extended_synopsis':
        content = this.generateExtendedSynopsis(concept, opts);
        break;
      case 'character_profile':
        content = this.generateCharacterProfiles(concept, opts);
        break;
      case 'world_bible':
        content = this.generateWorldBible(concept, opts);
        break;
      case 'beat_sheet':
        content = this.generateBeatSheet(concept, opts);
        break;
      default:
        throw new Error(`Unknown deliverable type: ${type}`);
    }

    return {
      type,
      content,
      generatedAt: new Date()
    };
  }

  generateAll(
    concept: MovieConcept,
    options?: GenerationOptions
  ): Map<DeliverableType, Deliverable> {
    const types: DeliverableType[] = [
      'logline',
      'synopsis',
      'extended_synopsis',
      'character_profile',
      'world_bible',
      'beat_sheet'
    ];

    const deliverables = new Map<DeliverableType, Deliverable>();
    types.forEach(type => {
      deliverables.set(type, this.generate(concept, type, options));
    });

    return deliverables;
  }

  private generateLogline(
    concept: MovieConcept,
    options: GenerationOptions
  ): string {
    // If logline already exists, return it formatted
    if (concept.logline) {
      return this.formatLogline(concept.logline, concept, options);
    }

    // Generate logline from available elements
    const protagonist = concept.characters.find(c => c.role === 'protagonist');
    const antagonist = concept.characters.find(c => c.role === 'antagonist');

    const elements: string[] = [];

    if (protagonist) {
      elements.push(
        `${this.describeCharacterBriefly(protagonist)}`
      );
    } else {
      elements.push('A protagonist');
    }

    elements.push('must');

    if (concept.plot.centralConflict) {
      elements.push(this.extractGoalFromConflict(concept.plot.centralConflict));
    } else if (protagonist?.goals.length) {
      elements.push(protagonist.goals[0].toLowerCase());
    } else {
      elements.push('[achieve their goal]');
    }

    if (antagonist || concept.plot.centralConflict) {
      elements.push('while facing');
      if (antagonist) {
        elements.push(this.describeCharacterBriefly(antagonist));
      } else {
        elements.push('[opposing forces]');
      }
    }

    const logline = elements.join(' ').replace(/\s+/g, ' ').trim() + '.';
    return this.formatLogline(logline, concept, options);
  }

  private formatLogline(
    logline: string,
    concept: MovieConcept,
    options: GenerationOptions
  ): string {
    if (options.format === 'markdown') {
      let output = `# Logline\n\n`;
      if (concept.title) {
        output += `**${concept.title}**\n\n`;
      }
      output += `> ${logline}\n`;
      if (options.includeMetadata && concept.genre.length > 0) {
        output += `\n*Genre: ${concept.genre.join(', ')}*`;
        if (concept.tone.length > 0) {
          output += ` | *Tone: ${concept.tone.join(', ')}*`;
        }
      }
      return output;
    }
    return logline;
  }

  private generateSynopsis(
    concept: MovieConcept,
    options: GenerationOptions
  ): string {
    const sections: string[] = [];

    // Title and setup
    if (options.format === 'markdown') {
      sections.push(`# Synopsis${concept.title ? `: ${concept.title}` : ''}\n`);
    }

    // Opening paragraph - setting and protagonist
    const protagonist = concept.characters.find(c => c.role === 'protagonist');
    let opening = '';

    if (concept.setting.location || concept.setting.timePeriod) {
      opening += `In ${concept.setting.location || 'a world'}`;
      if (concept.setting.timePeriod) {
        opening += ` during ${concept.setting.timePeriod}`;
      }
      opening += ', ';
    }

    if (protagonist) {
      opening += `${protagonist.name}, ${protagonist.description.toLowerCase()},`;
      if (protagonist.backstory) {
        opening += ` ${this.summarizeBackstory(protagonist.backstory)}`;
      }
    }

    if (opening) {
      sections.push(opening.trim());
    }

    // Premise and conflict
    if (concept.plot.premise) {
      sections.push(`\n${concept.plot.premise}`);
    }

    if (concept.plot.centralConflict) {
      sections.push(`\nThe central conflict arises as ${concept.plot.centralConflict.toLowerCase()}`);
    }

    // Antagonist introduction
    const antagonist = concept.characters.find(c => c.role === 'antagonist');
    if (antagonist) {
      sections.push(
        `\n${protagonist?.name || 'The protagonist'} must face ${antagonist.name}, ${antagonist.description.toLowerCase()}.`
      );
    }

    // Plot overview from acts
    if (concept.plot.acts.length > 0) {
      concept.plot.acts.forEach(act => {
        if (act.description) {
          sections.push(`\n${act.description}`);
        }
      });
    }

    // Themes mention
    if (concept.themes.length > 0 && options.detailLevel !== 'brief') {
      const themeNames = concept.themes.map(t => t.name).join(' and ');
      sections.push(`\nAt its heart, this is a story about ${themeNames.toLowerCase()}.`);
    }

    // Metadata footer
    if (options.includeMetadata && options.format === 'markdown') {
      sections.push('\n---');
      sections.push(`*Genre: ${concept.genre.join(', ') || 'TBD'}*`);
      if (concept.comparables?.length) {
        sections.push(`*Comparables: ${concept.comparables.join(', ')}*`);
      }
    }

    return sections.join('\n');
  }

  private generateExtendedSynopsis(
    concept: MovieConcept,
    options: GenerationOptions
  ): string {
    const sections: string[] = [];

    if (options.format === 'markdown') {
      sections.push(`# Extended Synopsis${concept.title ? `: ${concept.title}` : ''}\n`);
    }

    // World and setting
    sections.push('## The World\n');
    if (concept.setting.location) {
      sections.push(`**Setting:** ${concept.setting.location}`);
    }
    if (concept.setting.timePeriod) {
      sections.push(`**Time Period:** ${concept.setting.timePeriod}`);
    }
    if (concept.setting.atmosphere) {
      sections.push(`\n${concept.setting.atmosphere}`);
    }
    if (concept.setting.worldRules.length > 0) {
      sections.push('\n**World Rules:**');
      concept.setting.worldRules.forEach(rule => {
        sections.push(`- ${rule}`);
      });
    }

    // Characters
    sections.push('\n## Characters\n');
    const sortedCharacters = [...concept.characters].sort((a, b) => {
      const order = { protagonist: 0, antagonist: 1, supporting: 2, minor: 3 };
      return order[a.role] - order[b.role];
    });

    sortedCharacters.forEach(char => {
      sections.push(`### ${char.name} (${char.role})\n`);
      sections.push(char.description);
      if (char.backstory) {
        sections.push(`\n**Backstory:** ${char.backstory}`);
      }
      if (char.goals.length > 0) {
        sections.push(`\n**Goals:** ${char.goals.join('; ')}`);
      }
      if (char.arc) {
        sections.push(`\n**Arc:** ${char.arc}`);
      }
      sections.push('');
    });

    // Plot
    sections.push('## Story\n');

    if (concept.plot.premise) {
      sections.push(`**Premise:** ${concept.plot.premise}\n`);
    }

    if (concept.plot.centralConflict) {
      sections.push(`**Central Conflict:** ${concept.plot.centralConflict}\n`);
    }

    // Detailed act breakdowns
    if (concept.plot.acts.length > 0) {
      concept.plot.acts.forEach(act => {
        sections.push(`### Act ${act.number}\n`);
        sections.push(act.description);

        if (act.beats.length > 0) {
          sections.push('\n**Key Beats:**');
          act.beats.forEach(beat => {
            sections.push(`- **${beat.name}:** ${beat.description}`);
          });
        }
        sections.push('');
      });
    }

    // Subplots
    if (concept.plot.subplots.length > 0) {
      sections.push('### Subplots\n');
      concept.plot.subplots.forEach(subplot => {
        sections.push(`**${subplot.name}:** ${subplot.description}`);
        if (subplot.resolution) {
          sections.push(`*Resolution: ${subplot.resolution}*`);
        }
        sections.push('');
      });
    }

    // Themes
    if (concept.themes.length > 0) {
      sections.push('## Themes\n');
      concept.themes.forEach(theme => {
        sections.push(`### ${theme.name}\n`);
        sections.push(theme.description);
        if (theme.manifestation) {
          sections.push(`\n*How it manifests:* ${theme.manifestation}`);
        }
        sections.push('');
      });
    }

    // Metadata
    if (options.includeMetadata) {
      sections.push('---\n');
      sections.push('## Project Information\n');
      sections.push(`**Genre:** ${concept.genre.join(', ') || 'TBD'}`);
      sections.push(`**Tone:** ${concept.tone.join(', ') || 'TBD'}`);
      if (concept.targetAudience) {
        sections.push(`**Target Audience:** ${concept.targetAudience}`);
      }
      if (concept.comparables?.length) {
        sections.push(`**Comparables:** ${concept.comparables.join(', ')}`);
      }
      if (concept.estimatedRuntime) {
        sections.push(`**Estimated Runtime:** ${concept.estimatedRuntime}`);
      }
    }

    return sections.join('\n');
  }

  private generateCharacterProfiles(
    concept: MovieConcept,
    options: GenerationOptions
  ): string {
    const sections: string[] = [];

    if (options.format === 'markdown') {
      sections.push(`# Character Profiles${concept.title ? `: ${concept.title}` : ''}\n`);
    }

    if (concept.characters.length === 0) {
      return sections.join('') + '\n*No characters defined yet.*';
    }

    // Group by role
    const roleGroups: Record<string, Character[]> = {
      protagonist: [],
      antagonist: [],
      supporting: [],
      minor: []
    };

    concept.characters.forEach(char => {
      roleGroups[char.role].push(char);
    });

    // Output each group
    Object.entries(roleGroups).forEach(([role, characters]) => {
      if (characters.length === 0) return;

      const roleTitle = role.charAt(0).toUpperCase() + role.slice(1) + 's';
      sections.push(`## ${roleTitle}\n`);

      characters.forEach(char => {
        sections.push(`### ${char.name}\n`);

        if (options.format === 'markdown') {
          sections.push('| Attribute | Details |');
          sections.push('|-----------|---------|');
          sections.push(`| **Role** | ${char.role} |`);
          sections.push(`| **Description** | ${char.description} |`);

          if (char.backstory) {
            sections.push(`| **Backstory** | ${char.backstory} |`);
          }

          if (char.goals.length > 0) {
            sections.push(`| **Goals** | ${char.goals.join('<br>')} |`);
          }

          if (char.arc) {
            sections.push(`| **Character Arc** | ${char.arc} |`);
          }
        } else {
          sections.push(`Role: ${char.role}`);
          sections.push(`Description: ${char.description}`);
          if (char.backstory) sections.push(`Backstory: ${char.backstory}`);
          if (char.goals.length > 0) sections.push(`Goals: ${char.goals.join(', ')}`);
          if (char.arc) sections.push(`Arc: ${char.arc}`);
        }

        // Relationships
        if (char.relationships.length > 0) {
          sections.push('\n**Relationships:**');
          char.relationships.forEach(rel => {
            sections.push(`- *${rel.characterName}*: ${rel.relationshipType} - ${rel.description}`);
          });
        }

        sections.push('');
      });
    });

    return sections.join('\n');
  }

  private generateWorldBible(
    concept: MovieConcept,
    options: GenerationOptions
  ): string {
    const sections: string[] = [];

    if (options.format === 'markdown') {
      sections.push(`# World Bible${concept.title ? `: ${concept.title}` : ''}\n`);
    }

    // Setting Overview
    sections.push('## Setting Overview\n');

    if (concept.setting.location) {
      sections.push(`### Location\n${concept.setting.location}\n`);
    }

    if (concept.setting.timePeriod) {
      sections.push(`### Time Period\n${concept.setting.timePeriod}\n`);
    }

    if (concept.setting.atmosphere) {
      sections.push(`### Atmosphere & Tone\n${concept.setting.atmosphere}\n`);
    }

    // World Rules
    if (concept.setting.worldRules.length > 0) {
      sections.push('## World Rules & Logic\n');
      sections.push('The following rules govern how this world operates:\n');
      concept.setting.worldRules.forEach((rule, i) => {
        sections.push(`${i + 1}. ${rule}`);
      });
      sections.push('');
    }

    // Genre Conventions
    if (concept.genre.length > 0) {
      sections.push('## Genre Framework\n');
      sections.push(`This story operates within the ${concept.genre.join('/')} genre framework.\n`);

      if (concept.tone.length > 0) {
        sections.push(`**Tonal Approach:** ${concept.tone.join(', ')}\n`);
      }
    }

    // Key Locations (derived from character locations or setting)
    sections.push('## Key Locations\n');
    if (concept.setting.location) {
      sections.push(`- **Primary Setting:** ${concept.setting.location}`);
    }
    sections.push('*Add specific locations as the story develops*\n');

    // Cultural/Social Elements
    sections.push('## Society & Culture\n');
    sections.push('*Define the social structures, cultural norms, and power dynamics of this world*\n');

    // Visual Style
    sections.push('## Visual Style\n');
    if (concept.setting.atmosphere) {
      sections.push(`Based on the atmosphere: ${concept.setting.atmosphere}\n`);
    }
    sections.push('*Describe the visual aesthetic, color palette, and cinematographic approach*\n');

    // Comparables
    if (concept.comparables && concept.comparables.length > 0) {
      sections.push('## Reference Films\n');
      concept.comparables.forEach(comp => {
        sections.push(`- ${comp}`);
      });
      sections.push('');
    }

    return sections.join('\n');
  }

  private generateBeatSheet(
    concept: MovieConcept,
    options: GenerationOptions
  ): string {
    const sections: string[] = [];

    if (options.format === 'markdown') {
      sections.push(`# Beat Sheet${concept.title ? `: ${concept.title}` : ''}\n`);
    }

    // Genre and logline header
    if (concept.genre.length > 0) {
      sections.push(`**Genre:** ${concept.genre.join(', ')}`);
    }
    if (concept.logline) {
      sections.push(`**Logline:** ${concept.logline}`);
    }
    sections.push('');

    // Check if we have acts defined
    if (concept.plot.acts.length === 0) {
      sections.push('## Structure Template\n');
      sections.push('*No acts defined yet. Here is a template to fill in:*\n');

      // Provide template
      const template = [
        { act: 1, beats: ['Opening Image', 'Setup', 'Theme Stated', 'Catalyst', 'Debate', 'Break into Two'] },
        { act: 2, beats: ['B Story', 'Fun and Games', 'Midpoint', 'Bad Guys Close In', 'All Is Lost', 'Dark Night of the Soul'] },
        { act: 3, beats: ['Break into Three', 'Finale', 'Final Image'] }
      ];

      template.forEach(({ act, beats }) => {
        sections.push(`### Act ${act}\n`);
        beats.forEach(beat => {
          sections.push(`- **${beat}:** *[To be developed]*`);
        });
        sections.push('');
      });

      return sections.join('\n');
    }

    // Generate from actual acts
    concept.plot.acts.forEach(act => {
      sections.push(`## Act ${act.number}\n`);

      if (act.description) {
        sections.push(`*${act.description}*\n`);
      }

      if (act.beats.length > 0) {
        act.beats.forEach(beat => {
          sections.push(`### ${beat.name}\n`);
          sections.push(beat.description);
          if (beat.characters.length > 0) {
            sections.push(`\n*Characters:* ${beat.characters.join(', ')}`);
          }
          sections.push('');
        });
      } else {
        sections.push('*Beats to be developed*\n');
      }
    });

    // Subplots section
    if (concept.plot.subplots.length > 0) {
      sections.push('## Subplots\n');
      concept.plot.subplots.forEach(subplot => {
        sections.push(`### ${subplot.name}\n`);
        sections.push(subplot.description);
        if (subplot.characters.length > 0) {
          sections.push(`\n*Characters involved:* ${subplot.characters.join(', ')}`);
        }
        if (subplot.resolution) {
          sections.push(`\n*Resolution:* ${subplot.resolution}`);
        }
        sections.push('');
      });
    }

    return sections.join('\n');
  }

  // Helper methods
  private describeCharacterBriefly(character: Character): string {
    // Extract a brief descriptor
    const desc = character.description.toLowerCase();
    if (desc.length <= 30) return desc;

    // Try to get first meaningful phrase
    const firstClause = desc.split(/[,.]/)[ 0];
    if (firstClause.length <= 40) return firstClause;

    return desc.substring(0, 30) + '...';
  }

  private extractGoalFromConflict(conflict: string): string {
    // Try to extract actionable goal from conflict description
    const lower = conflict.toLowerCase();

    // Look for common patterns
    if (lower.includes('must')) {
      const mustIndex = lower.indexOf('must');
      return conflict.substring(mustIndex + 5).split(/[,.]/)[ 0].trim();
    }

    if (lower.includes('needs to')) {
      const needsIndex = lower.indexOf('needs to');
      return conflict.substring(needsIndex + 9).split(/[,.]/)[ 0].trim();
    }

    // Default: return a shortened version
    return conflict.length > 50 ? conflict.substring(0, 50) + '...' : conflict;
  }

  private summarizeBackstory(backstory: string): string {
    // Get first sentence or first 100 characters
    const firstSentence = backstory.split('.')[0];
    if (firstSentence.length <= 100) {
      return firstSentence.toLowerCase().trim() + '.';
    }
    return backstory.substring(0, 97).trim() + '...';
  }
}
