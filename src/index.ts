/**
 * Movie Concept Agent - Entry Point
 * Interactive CLI for developing movie concepts
 */

import * as readline from 'readline';
import { MovieConceptAgent } from './MovieConceptAgent';

// Export all public APIs
export { MovieConceptAgent } from './MovieConceptAgent';
export type { AgentConfig, AgentSession } from './MovieConceptAgent';
export * from './models/types';
export * from './components';

/**
 * Run the interactive CLI
 */
async function runCLI(): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const agent = new MovieConceptAgent({
    enableSuggestions: true,
    autoAdvance: true,
    detailLevel: 'moderate'
  });

  console.log('\n' + '='.repeat(60));
  console.log('       MOVIE CONCEPT AGENT');
  console.log('       Develop your movie ideas into full concepts');
  console.log('='.repeat(60) + '\n');

  // Display initial message
  const startResponse = agent.start();
  console.log(formatOutput(startResponse.message));
  console.log();

  const prompt = (): void => {
    rl.question('You: ', (input) => {
      const trimmedInput = input.trim();

      if (!trimmedInput) {
        prompt();
        return;
      }

      // Process input
      const response = agent.chat(trimmedInput);

      console.log();
      console.log('Agent:', formatOutput(response.message));

      // Show options if available
      if (response.options && response.options.length > 0) {
        console.log('\nOptions:');
        response.options.forEach((opt, i) => {
          console.log(`  ${i + 1}. ${opt}`);
        });
      }

      // Show suggestions if available
      if (response.suggestions && response.suggestions.length > 0) {
        console.log('\nSuggestions:');
        response.suggestions.forEach(sug => {
          console.log(`  - ${sug.category}: ${sug.content}`);
        });
      }

      console.log();

      // Check if session has ended
      if (!agent.isSessionActive()) {
        console.log('\nGoodbye! Your movie concept awaits its next chapter.\n');
        rl.close();
        return;
      }

      prompt();
    });
  };

  // Handle Ctrl+C gracefully
  rl.on('close', () => {
    console.log('\n\nSession ended. Thank you for using Movie Concept Agent!\n');
    process.exit(0);
  });

  prompt();
}

/**
 * Format output text for console display
 */
function formatOutput(text: string): string {
  // Convert markdown-style formatting for terminal
  return text
    .replace(/\*\*([^*]+)\*\*/g, '\x1b[1m$1\x1b[0m')  // Bold
    .replace(/\*([^*]+)\*/g, '\x1b[3m$1\x1b[0m')      // Italic
    .replace(/`([^`]+)`/g, '\x1b[36m$1\x1b[0m')        // Code (cyan)
    .replace(/^- /gm, '  • ')                          // Bullet points
    .replace(/^(\d+)\. /gm, '  $1. ');                 // Numbered lists
}

/**
 * Programmatic usage example
 */
function exampleUsage(): void {
  const agent = new MovieConceptAgent();

  // Start the conversation
  let response = agent.start();
  console.log('Agent:', response.message);

  // Simulate user inputs
  response = agent.chat("A chef discovers their inherited restaurant is haunted");
  console.log('Agent:', response.message);

  response = agent.chat("Horror-comedy");
  console.log('Agent:', response.message);

  // Get current concept
  const concept = agent.getConcept();
  console.log('Current concept:', JSON.stringify(concept, null, 2));

  // Generate a deliverable
  const logline = agent.generateDeliverable('logline');
  console.log('Logline:', logline.content);
}

// Run CLI if this is the main module
if (require.main === module) {
  runCLI().catch(console.error);
}
