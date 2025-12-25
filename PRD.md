# Product Requirements Document: Movie Concept Agent

## Overview

The Movie Concept Agent is an interactive AI-powered assistant designed to help users develop and refine movie concepts through guided conversation. The agent will ask thoughtful questions, provide creative suggestions, and help users flesh out their ideas into comprehensive movie concepts.

## Problem Statement

Many aspiring screenwriters, filmmakers, and creative individuals have movie ideas but struggle to develop them into fully-formed concepts. They often lack:
- A structured framework for developing ideas
- Creative feedback and suggestions
- Knowledge of genre conventions and storytelling elements
- A systematic way to capture and organize their thoughts

## Goals

1. **Enable Creative Exploration**: Help users explore and expand their initial movie ideas
2. **Provide Structure**: Guide users through key elements of movie concept development
3. **Offer Expert Knowledge**: Leverage AI capabilities to suggest genre conventions, tropes, and storytelling techniques
4. **Generate Deliverables**: Produce useful artifacts like loglines, synopses, and character profiles

## Target Users

- Aspiring screenwriters
- Film students
- Creative hobbyists with movie ideas
- Game developers seeking narrative concepts
- Content creators exploring story ideas

## Core Features

### 1. Interactive Concept Development Session

The agent will guide users through a structured conversation to develop their movie concept:

#### 1.1 Initial Idea Capture
- Accept a seed idea in any form (one sentence, paragraph, or vague concept)
- Ask clarifying questions to understand the core premise
- Identify the genre(s) and tone

#### 1.2 World Building
- Explore the setting (time period, location, world rules)
- Develop the atmosphere and visual style
- Define any unique elements or rules of the world

#### 1.3 Character Development
- Identify the protagonist and their arc
- Develop the antagonist and their motivations
- Explore supporting characters and relationships
- Define character backstories and goals

#### 1.4 Plot Structure
- Develop the central conflict
- Outline the three-act structure (or alternative structure)
- Identify key plot points and turning moments
- Explore subplots and thematic elements

#### 1.5 Theme Exploration
- Identify core themes and messages
- Discuss how themes manifest in plot and character
- Explore deeper meaning and audience takeaways

### 2. Creative Suggestions Engine

The agent will proactively offer:
- Genre-appropriate tropes and conventions
- Plot twist ideas and narrative techniques
- Character archetype variations
- Thematic depth suggestions
- "What if" scenarios to explore alternatives

### 3. Deliverable Generation

The agent will produce formatted outputs:

| Deliverable | Description |
|-------------|-------------|
| Logline | One-sentence summary of the movie (25-50 words) |
| Synopsis | Short narrative summary (250-500 words) |
| Extended Synopsis | Detailed plot summary (1000-2000 words) |
| Character Profiles | Detailed profiles for main characters |
| World Bible | Document describing the setting and rules |
| Beat Sheet | Structured outline of major plot points |

### 4. Conversation Features

#### 4.1 Memory and Context
- Maintain context throughout the conversation
- Reference previously discussed elements
- Track decisions and changes made during development

#### 4.2 Adaptive Questioning
- Adjust question depth based on user engagement
- Skip sections the user wants to defer
- Circle back to underdeveloped areas

#### 4.3 Tone Matching
- Match the user's creative energy and style
- Adapt formality based on user preferences
- Support both casual brainstorming and professional development

## User Experience Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    START SESSION                             │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  "Tell me about your movie idea - it can be as simple      │
│   as a single sentence or as detailed as you'd like."      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              INITIAL IDEA EXPLORATION                        │
│  - Clarify premise                                          │
│  - Identify genre/tone                                      │
│  - Establish scope                                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              GUIDED DEVELOPMENT                              │
│  - World building                                           │
│  - Character development                                    │
│  - Plot structure                                           │
│  - Theme exploration                                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              REFINEMENT & ITERATION                          │
│  - Review developed concept                                 │
│  - Address gaps                                             │
│  - Explore alternatives                                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              DELIVERABLE GENERATION                          │
│  - Generate requested outputs                               │
│  - Format and present                                       │
│  - Offer revisions                                          │
└─────────────────────────────────────────────────────────────┘
```

## Technical Requirements

### Agent Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      MOVIE CONCEPT AGENT                      │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────┐    ┌─────────────────┐                 │
│  │   Conversation  │    │    Knowledge    │                 │
│  │    Manager      │◄──►│      Base       │                 │
│  └────────┬────────┘    └─────────────────┘                 │
│           │                                                  │
│           ▼                                                  │
│  ┌─────────────────┐    ┌─────────────────┐                 │
│  │   Concept       │◄──►│   Deliverable   │                 │
│  │   State Store   │    │   Generator     │                 │
│  └─────────────────┘    └─────────────────┘                 │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### Core Components

1. **Conversation Manager**
   - Handles user input/output
   - Manages conversation flow and state
   - Determines next questions or actions

2. **Knowledge Base**
   - Genre conventions and tropes
   - Story structure templates
   - Character archetype information
   - Thematic patterns

3. **Concept State Store**
   - Tracks all developed concept elements
   - Maintains version history
   - Identifies gaps and underdeveloped areas

4. **Deliverable Generator**
   - Templates for each output type
   - Formatting and styling
   - Export capabilities

### Data Model

```typescript
interface MovieConcept {
  id: string;
  createdAt: Date;
  updatedAt: Date;

  // Core concept
  title?: string;
  logline?: string;
  genre: string[];
  tone: string[];

  // World
  setting: {
    timePeriod: string;
    location: string;
    worldRules: string[];
    atmosphere: string;
  };

  // Characters
  characters: Character[];

  // Plot
  plot: {
    premise: string;
    centralConflict: string;
    acts: Act[];
    subplots: Subplot[];
  };

  // Themes
  themes: Theme[];

  // Metadata
  targetAudience?: string;
  comparables?: string[];  // "X meets Y"
  estimatedRuntime?: string;
}

interface Character {
  id: string;
  name: string;
  role: 'protagonist' | 'antagonist' | 'supporting' | 'minor';
  description: string;
  backstory: string;
  goals: string[];
  arc: string;
  relationships: Relationship[];
}

interface Act {
  number: 1 | 2 | 3;
  description: string;
  beats: Beat[];
}

interface Beat {
  name: string;
  description: string;
  characters: string[];
}

interface Theme {
  name: string;
  description: string;
  manifestation: string;  // How it appears in the story
}
```

## Example Interaction

```
AGENT: Welcome! I'm here to help you develop your movie concept.
       Tell me about your idea - it can be as simple as a single
       sentence or as detailed as you'd like.

USER:  I have this idea about a chef who discovers their restaurant
       is haunted.

AGENT: I love the juxtaposition of the culinary world with the
       supernatural! Let's explore this.

       First, what tone are you envisioning? For example:
       - Horror-comedy (like "Ghostbusters" meets "Ratatouille")
       - Straight horror with cooking elements
       - Heartwarming drama with supernatural elements
       - Dark comedy

USER:  Definitely more horror-comedy, kind of campy fun.

AGENT: Great choice! The kitchen setting offers so many opportunities
       for both scares and laughs - flying knives, mysterious
       ingredients, possessed appliances...

       Let's talk about your chef. What's their situation at the
       start of the story?
       - Are they an established chef or just starting out?
       - Did they inherit this restaurant or choose it?
       - What's their relationship with cooking?

USER:  She just inherited her grandmother's restaurant. She was a
       corporate accountant who never learned to cook.

AGENT: Oh, that's a fantastic setup! A fish-out-of-water protagonist
       who has to learn cooking AND deal with ghosts. The grandmother
       connection also opens up emotional storytelling possibilities.

       Speaking of grandmother - is she one of the ghosts? That could
       create an interesting dynamic where the haunting is actually
       helpful (grandma teaching her to cook from beyond) versus
       potentially malevolent spirits.

USER:  Yes! Grandma is helping but there are also bad ghosts.

AGENT: Perfect - you've got built-in conflict! Let me summarize what
       we have so far, and then we can develop the antagonist:

       **Working Concept:**
       Genre: Horror-Comedy
       Protagonist: Former accountant who inherits grandmother's
                    haunted restaurant
       Helper: Grandmother's ghost (teaching cooking)
       Conflict: Malevolent spirits vs. learning to cook and save
                 the restaurant

       Now, let's develop the antagonist. Who or what are these bad
       ghosts, and what do they want?

       Some possibilities:
       - A rival chef who died bitter and wants the restaurant to fail
       - Ancient spirits tied to the building's dark history
       - A food critic who choked to death and now torments chefs
       - Something tied to a secret ingredient or recipe

USER:  The food critic idea is hilarious!

[Conversation continues...]
```

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Session Completion Rate | >70% | Users who complete full concept development |
| User Satisfaction | >4.5/5 | Post-session rating |
| Deliverable Quality | >80% useful | User rating of generated outputs |
| Return Usage | >50% | Users who return for additional concepts |
| Concept Completeness | >85% | Percentage of concept fields populated |

## Future Enhancements

### Phase 2
- Visual mood board generation
- Comparable movie suggestions from database
- Collaboration features for writing teams
- Export to screenplay format templates

### Phase 3
- Integration with screenplay writing tools
- AI-generated concept art suggestions
- Pitch deck generation
- Industry-standard formatting exports

## Non-Goals (v1)

- Actual screenplay writing
- Dialogue generation
- Scene-by-scene scripting
- Legal/copyright checking
- Budget estimation
- Casting suggestions

## Open Questions

1. Should the agent maintain persistent sessions across conversations?
2. What level of genre expertise should be built in vs. learned?
3. Should users be able to share/collaborate on concepts?
4. What export formats are highest priority?

## Appendix: Genre Support Matrix

| Genre | Specific Guidance | Trope Library | Structure Templates |
|-------|-------------------|---------------|---------------------|
| Action | Yes | Yes | Yes |
| Comedy | Yes | Yes | Yes |
| Drama | Yes | Yes | Yes |
| Horror | Yes | Yes | Yes |
| Sci-Fi | Yes | Yes | Yes |
| Romance | Yes | Yes | Yes |
| Thriller | Yes | Yes | Yes |
| Animation | Partial | Yes | Yes |
| Documentary | Partial | No | Yes |

---

*Document Version: 1.0*
*Last Updated: 2025-12-25*
*Author: Movie Concept Agent Team*
