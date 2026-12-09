const docs = (label, path) => ({
  label,
  url: 'https://code.claude.com/docs/en/' + path,
});

const sources = {
  overview: docs('Claude Code overview', 'overview'),
  models: docs('Model configuration', 'model-config'),
  permissions: docs('Permission modes', 'permission-modes'),
  context: docs('The context window', 'context-window'),
  memory: docs('Project instructions and memory', 'memory'),
  practices: docs('Claude Code best practices', 'best-practices'),
  commands: docs('Built-in commands', 'commands'),
  keyboard: docs('Terminal keyboard shortcuts', 'interactive-mode'),
  cli: docs('CLI reference', 'cli-reference'),
  checkpoints: docs('Checkpointing and rewind', 'checkpointing'),
  costs: docs('Token usage and costs', 'costs'),
  caching: docs('Prompt caching', 'prompt-caching'),
  subagents: docs('Create custom subagents', 'sub-agents'),
  skills: docs('Extend Claude with skills', 'skills'),
  hooks: docs('Automate actions with hooks', 'hooks-guide'),
  hooksReference: docs('Hooks reference', 'hooks'),
  workflow: docs('Common workflows', 'common-workflows'),
};

export const chapters = [
  {
    id: 'models',
    label: 'Models',
    title: 'Choose the right model',
    intro: 'Match the model and reasoning effort to the work in front of you, from a small rename to an architecture decision.',
    sections: [
      {
        heading: 'Plan, build, or make a quick edit',
        body: [
          'Use Opus when a design decision, stubborn bug, or broad refactor needs deeper reasoning. Start with Sonnet for most implementation. Try Haiku for quick, tightly scoped work you can verify easily.',
          'The `opusplan` alias uses Opus in plan mode and switches to Sonnet for execution. Press `Shift+Tab` until the terminal shows plan mode, or start there with the command below. Available models and modes vary by provider and organization settings.',
        ],
        code: 'claude --model opusplan --permission-mode plan',
        language: 'shell',
      },
      {
        heading: 'Switch model and tune effort',
        body: [
          'Open the model picker with `/model`. Press `Enter` in the picker to save a default, or `s` to keep the choice for this session. You can also set `--model` at launch, pass `ANTHROPIC_MODEL=sonnet`, or set `"model": "sonnet"` in settings.',
          'On supported models, try `/effort low` for routine edits and `/effort high` when edge cases need more attention. Levels and defaults vary by model, and managed settings can cap your options. The next message uses the new effort level.',
          'Aliases can resolve to different versions across providers. Use a full model ID when you need to reproduce a specific model choice. The picker may also offer Fable for long, complex tasks.',
        ],
        code: '/model sonnet\n/effort high',
        language: 'text',
      },
    ],
    takeaway: 'Start with Sonnet for routine implementation. Give difficult decisions a dedicated planning pass and verify the result.',
    sources: [sources.models, sources.permissions],
  },
  {
    id: 'context',
    label: 'Context',
    title: 'Work within the context window',
    intro: 'A session has a finite working space. Instructions, turns, file reads, and tool results all take up room.',
    sections: [
      {
        heading: 'Give each detail a home',
        body: [
          'Keep repository-wide facts in `CLAUDE.md`, directory-specific guidance in scoped rules, and reusable procedures in skills. Put the current goal, exact error, and acceptance check in the prompt.',
          'Point to a specific file or function with a reference such as `@src/auth/login.ts`. A reference can help Claude find the right input quickly, and file content it reads still counts toward context. Share the shortest log excerpt that preserves the error and its cause.',
        ],
      },
      {
        heading: 'Measure growth, then make room',
        body: [
          'Run `/context` to see what occupies the window. Claude Code can compact automatically when space runs low. A focused `/compact` gives you a say in which decisions and open questions survive the summary.',
          'For work that spans several sessions, record the plan, files changed, and next action in `PLAN.md`. In a fresh session, ask Claude to read the plan and continue from the recorded step.',
        ],
        code: '/context\n/compact Keep the agreed plan, files changed, and failing test names.',
        language: 'text',
      },
    ],
    takeaway: 'Supply enough evidence for the next decision. Check the window when the session has collected large tool outputs or several rounds of exploration.',
    sources: [sources.context, sources.memory, sources.practices],
  },
  {
    id: 'memory',
    label: 'CLAUDE.md',
    title: 'Design project instructions',
    intro: 'Place each instruction where Claude needs it. Shared essentials load at launch. Local rules and procedures can wait until the work calls for them.',
    sections: [
      {
        heading: 'Keep the root file lean',
        body: [
          'Aim to stay under 200 lines per `CLAUDE.md`. Record the stack, exact test and lint commands, cross-project conventions, and what to retain during compaction. General rules without `paths:` load at startup as well.',
          'Use a gitignored `CLAUDE.local.md` for private project preferences and `~/.claude/CLAUDE.md` for your cross-project defaults. An import such as `@docs/api.md` loads with its parent file, so use imports for organization. Block-level HTML comments are stripped before the file enters context.',
        ],
        code: '# Project\nTypeScript monorepo with React, Node, and Postgres.\n\n# Commands\n- Install: pnpm install\n- Test: pnpm test\n- One test file: pnpm vitest run <file>\n- Lint: pnpm lint\n- Dev: pnpm dev\n\n# Working agreements\n- Use pnpm.\n- Run lint and relevant tests before reporting completion.\n- Plan first for changes across three or more modules.\n\n# Compact instructions\nRetain decisions, changed files, open work, and failing tests.',
        language: 'markdown',
      },
      {
        heading: 'Scope conventions to the files they govern',
        body: [
          'Put path-specific conventions in `.claude/rules/` with a `paths:` field. A nested file such as `src/payments/CLAUDE.md` loads on demand as Claude accesses that directory. A playbook such as deployment belongs in `.claude/skills/deploy/SKILL.md`.',
          'Give separate rules to frontend, API, database, and tests when their conventions differ. Patterns such as `src/web/**`, `prisma/**`, and `**/*.test.ts` keep local conventions close to the work.',
        ],
        code: '---\npaths:\n  - "src/api/**/*.ts"\n---\n# API rules\n- Keep handlers in routes and business logic in services.\n- Validate input with the existing Zod schemas.\n- Report failures through AppError.\n- Add endpoint tests in tests/api/.',
        language: 'markdown',
      },
      {
        heading: 'Check what Claude loaded',
        body: [
          'Run `/init` to draft a starting file and `/memory` to inspect the files. The Memory files section of `/context all` helps confirm what loaded at launch. Use `/doctor prompt-audit` to review stale or conflicting instructions. The audit subcommand requires Claude Code v2.1.283 or later.',
          'Use a hook or CI check when a requirement needs to be enforced. Keep the reasoning behind the requirement in the project instructions.',
        ],
      },
    ],
    takeaway: 'Put essentials in the root, conventions with their files, procedures in skills, and enforcement in hooks or CI.',
    sources: [sources.memory, sources.context, sources.skills, sources.commands],
  },
  {
    id: 'prompts',
    label: 'Prompts',
    title: 'Write a verifiable brief',
    intro: 'Describe the change in terms Claude can inspect and you can verify. The five-part brief gives the model a clear starting point and a concrete finish line.',
    sections: [
      {
        heading: 'Name the outcome and the evidence',
        body: [
          'Start with the goal. Name the relevant files, then explain what happens today. Add constraints such as an unchanged data schema or a dependency you need to reuse. Finish with the tests, observable behavior, or output that confirms success.',
          'For larger changes, ask Claude to plan the work before editing. Explain why a constraint exists, point to an example to follow, and ask Claude to surface ambiguities with consequences for the implementation.',
        ],
        code: 'Goal: Fix login for email addresses containing uppercase letters.\nWhere: @src/auth/login.ts, validateUser().\nContext: The lowercase form signs in successfully. The uppercase form returns 500.\nConstraints: Preserve the database schema and public API.\nDone when: Existing auth tests pass and an uppercase-email regression test passes.\nPlan first. Wait for review before editing.',
        language: 'text',
      },
      {
        heading: 'Turn product behavior into a test',
        body: [
          'Describe the threshold, time window, and expected response. Give Claude one change at a time and direct it to a nearby implementation or test when you have one.',
        ],
        code: 'Goal: Rate-limit failed login attempts.\nWhere: @src/routes/auth.ts and @tests/auth.test.ts.\nContext: Failed attempts should be counted in a 15-minute window.\nConstraints: Reuse the Redis client in src/lib/redis.ts. Keep dependencies unchanged.\nDone when: The fifth failed attempt from one IP within 15 minutes returns 429. Tests cover expiry and an independent IP. Lint and auth tests pass.',
        language: 'text',
      },
    ],
    takeaway: 'A strong prompt tells Claude what to change, where to look, and how to prove that the change works.',
    sources: [sources.practices, sources.workflow],
  },
  {
    id: 'sessions',
    label: 'Sessions',
    title: 'Steer a running session',
    intro: 'Keep the useful history, start a clean conversation, or go back to a checkpoint. Each command preserves something different.',
    sections: [
      {
        heading: 'Compact for continuity',
        body: [
          '`/compact` summarizes the current conversation to free context. It takes a model request, and fine detail can be lost. Focus the summary on decisions, modified files, verification results, and next steps.',
          'Claude Code re-reads the project-root `CLAUDE.md` after compaction. Nested and path-scoped instructions can load again as their files become relevant. Write durable decisions to a file when you need the exact wording to survive.',
        ],
        code: '/compact Keep the approved plan, changed files, and failing tests. Drop logs and dead ends.',
        language: 'text',
      },
      {
        heading: 'Clear for a different task',
        body: [
          '`/clear` opens a new conversation while your working files stay as they are. Use `/clear checkout-fix` to name the previous conversation, or run `/rename checkout-fix` before clearing. Open the picker with `/resume` to return later.',
        ],
        code: '/rename checkout-fix\n/clear\n/resume checkout-fix',
        language: 'text',
      },
      {
        heading: 'Rewind a wrong turn',
        body: [
          'Press `Esc` to interrupt work. Open the checkpoint menu with `/rewind` or two presses of `Esc` at an empty prompt. Choose whether to restore the conversation, tracked files, or both.',
          'Files changed exclusively through shell commands may fall outside checkpoint tracking. Restoring a tracked file can also discard later edits made outside Claude. Check the diff before restoring and keep durable history in Git.',
        ],
      },
    ],
    takeaway: 'Compact to continue. Clear to switch tasks. Rewind when you need to recover an earlier point.',
    sources: [sources.commands, sources.memory, sources.checkpoints, sources.keyboard],
  },
  {
    id: 'tokens',
    label: 'Token usage',
    title: 'Spend tokens deliberately',
    intro: 'The length of your prompt is only one input. Count the history, file reads, tool output, generated text, and reasoning behind a task.',
    sections: [
      {
        heading: 'Start with the biggest contributors',
        body: [
          'Use `/context` to find what fills the window and `/usage` to inspect session cost, plan limits, or activity depending on your setup. If the usage footer offers an `f` shortcut, it applies supported suggestions. Other suggestions still require a command.',
          'Keep startup instructions concise, scope rules, and load skill procedures on demand. Ask for the failing test and a short excerpt. Choose a model and effort level suited to the work, and check `/mcp` for integrations you can disable when they are irrelevant.',
        ],
      },
      {
        heading: 'Separate context size from cost',
        body: [
          'Claude Code sends the active context with each model request. Prompt caching lets the provider reuse an eligible unchanged prefix. Cache reads, cache writes, uncached input, and output can carry different rates. A model switch or an expired cache can change what gets reused. On API billing, reasoning counts toward output usage.',
          'Use the calculator to explore how assumptions change an estimate. Your actual usage also depends on cache behavior, model and plan, tool calls, and parallel or scheduled work. Agent teams run several independent contexts, so usage can grow with the number of active teammates and the duration of their work.',
        ],
      },
    ],
    takeaway: 'Measure before optimizing. Reduce irrelevant input and rework, then tune model choice, effort, and delegation.',
    sources: [sources.costs, sources.caching, sources.context, sources.models],
  },
  {
    id: 'subagents',
    label: 'Subagents',
    title: 'Delegate bounded work',
    intro: 'Give a helper a well-scoped task and a return format. Its detailed exploration can stay in its own context.',
    sections: [
      {
        heading: 'Keep each investigation independent',
        body: [
          'A subagent can inspect a module, analyze test output, or summarize a log in a separate context. The parent receives the result rather than every tool call. A fork can start with a copy of the parent conversation when an investigation needs that background.',
          'Say what the helper should inspect and what it should return. For example, ask one agent for relevant files and another for test failures with file and line references. Reconcile their summaries before editing shared code.',
        ],
      },
      {
        heading: 'Assign a narrower toolset and model',
        body: [
          'Store project agents in `.claude/agents/`. Use `model: haiku` for a small supported investigation, or `model: inherit` to explicitly use the parent model. Invocation settings or policy can affect an agent’s effective model. Built-in agents can have their own defaults.',
          'Limit tools to the work the agent needs. Separate worktrees are useful when independent agents must edit overlapping areas of a repository.',
        ],
        code: '---\nname: failure-triage\ndescription: Summarize existing test logs with failing cases and file locations.\ntools: Read, Grep, Glob\nmodel: haiku\n---\nFind the earliest failing assertion. Return the test name, file and line,\nand a short excerpt that explains the failure.',
        language: 'markdown',
      },
    ],
    takeaway: 'Delegate self-contained investigations and keep the evidence behind each result easy to check.',
    sources: [sources.subagents, sources.context, sources.costs],
  },
  {
    id: 'automation',
    label: 'Skills & hooks',
    title: 'Automate recurring work',
    intro: 'A skill gives Claude a procedure. A hook runs an action when a matching event occurs.',
    sections: [
      {
        heading: 'Package a procedure as a skill',
        body: [
          'Put a repeatable procedure in `.claude/skills/<name>/SKILL.md`. Claude can use a skill’s description to decide when it applies and load the full instructions when invoked. Add `disable-model-invocation: true` when you want the user to trigger a procedure explicitly.',
          'A codebase-overview skill can map key modules and list where to look first. Keep each skill focused so it contributes only the instructions the workflow needs.',
        ],
        code: '---\nname: deploy\ndescription: Run the approved staging or production release procedure.\ndisable-model-invocation: true\n---\n1. Run pnpm lint and pnpm test. Stop if either fails.\n2. Confirm the target and record the release version.\n3. Run pnpm build.\n4. Run pnpm deploy:staging for staging. Ask for confirmation before pnpm deploy:prod.\n5. Verify the deployed version and report its URL.',
        language: 'markdown',
      },
      {
        heading: 'Run checks at known events',
        body: [
          'A `PreToolUse` hook can validate or rewrite selected tool calls before execution. A `PostToolUse` hook can run a formatter after `Edit` or `Write`. This example belongs in `.claude/settings.json` and calls a project script you provide. Use `/hooks` to inspect the active configuration.',
          'The costs guide includes a Bash hook that trims selected test output to the last 100 lines. When adapting it, retain the test exit status and preserve the first relevant failure so the shortened output stays actionable.',
        ],
        code: JSON.stringify({
          hooks: {
            PostToolUse: [
              {
                matcher: 'Edit|Write',
                hooks: [
                  {
                    type: 'command',
                    command: '"$CLAUDE_PROJECT_DIR"/scripts/check-edited-file.sh',
                  },
                ],
              },
            ],
          },
        }, null, 2),
        language: 'json',
      },
    ],
    takeaway: 'Choose skills for reusable judgment and hooks when a known event should reliably run a check.',
    sources: [sources.skills, sources.hooks, sources.hooksReference, sources.costs],
  },
  {
    id: 'workflow',
    label: 'Workflow',
    title: 'Run a daily workflow',
    intro: 'Follow one task from first evidence to a verified diff. The same loop works for a small fix or a broader change with an approved plan.',
    sections: [
      {
        heading: 'Scope and plan',
        body: [
          'Use `/clear` for an unrelated task. Put the goal, file references, observed behavior, constraints, and acceptance checks into one brief. For a deeper change, select `/model opusplan` and enter plan mode.',
          'Review the proposed approach before approving it. Check the intended edit sites, test strategy, and assumptions that would change the implementation.',
        ],
      },
      {
        heading: 'Build, verify, and hand off',
        body: [
          'Ask Claude to implement the approved change and run the narrowest meaningful check first. Inspect the diff and then run the broader tests or lint the change calls for. Verify behavior in the running application when the fix is user-facing.',
          'Use `/compact` if the same task is getting long. Once the work is verified, commit it and name the session if you will revisit it. Start a fresh conversation for the next task.',
        ],
        code: 'git status --short\ngit diff --check\npnpm vitest run tests/auth.test.ts\npnpm lint',
        language: 'shell',
      },
    ],
    takeaway: 'Review the plan, check the diff, and confirm the behavior you named at the start.',
    sources: [sources.workflow, sources.practices, sources.permissions, sources.overview],
  },
  {
    id: 'commands',
    label: 'Commands',
    title: 'Find the right command',
    intro: 'Search by task or command name. Use slash commands inside Claude Code, launch flags in your shell, and shortcuts in the terminal.',
    sections: [],
    takeaway: 'Use the exact command form for the surface where you are working.',
    sources: [sources.commands, sources.keyboard, sources.cli],
  },
  {
    id: 'faq',
    label: 'FAQ',
    title: 'Questions from real sessions',
    intro: 'Use these examples when you need to decide what to load, when to start fresh, or how to recover from a wrong turn.',
    sections: [],
    takeaway: 'When behavior depends on model, provider, or client version, check the linked documentation for your setup.',
    sources: [sources.overview, sources.practices],
  },
];

export const commands = [
  {
    command: '/model',
    description: 'Open the model picker. Enter saves a new default, while s applies the pick to this session.',
    category: 'Models',
    example: '/model opusplan',
    source: sources.models,
  },
  {
    command: '/effort',
    description: 'Adjust adaptive reasoning on supported models. Available levels vary with model and settings.',
    category: 'Models',
    example: '/effort high',
    source: sources.models,
  },
  {
    command: 'claude --model sonnet',
    description: 'Start a terminal session with the Sonnet alias.',
    category: 'Models',
    example: 'ANTHROPIC_MODEL=sonnet claude',
    source: sources.models,
  },
  {
    command: '/context',
    description: 'See a breakdown of the tokens occupying the active context window.',
    category: 'Context',
    example: '/context all',
    source: sources.commands,
  },
  {
    command: '/usage',
    description: 'Inspect usage and cost information available for your account or provider.',
    category: 'Context',
    source: sources.costs,
  },
  {
    command: '/compact',
    description: 'Summarize the conversation so you can continue the same task with more context space.',
    category: 'Context',
    example: '/compact Keep the accepted plan, changed files, and remaining tests.',
    source: sources.commands,
  },
  {
    command: '/clear',
    description: 'Start a new conversation. Your source files stay as they are.',
    category: 'Sessions',
    example: '/clear checkout-fix',
    source: sources.commands,
  },
  {
    command: '/rename',
    description: 'Give the current session a name you can recognize in the resume picker.',
    category: 'Sessions',
    example: '/rename checkout-fix',
    source: sources.commands,
  },
  {
    command: '/resume',
    description: 'Reopen a saved conversation by name or ID, or open the picker.',
    category: 'Sessions',
    example: '/resume checkout-fix',
    source: sources.commands,
  },
  {
    command: '/rewind',
    description: 'Open the checkpoint menu to restore tracked edits, rewind conversation history, or do both.',
    category: 'Sessions',
    source: sources.checkpoints,
  },
  {
    command: '/plan',
    description: 'Enter plan mode. Add a prompt to begin planning the requested change.',
    category: 'Workflow',
    example: '/plan Trace the checkout failure and propose the smallest fix.',
    source: sources.permissions,
  },
  {
    command: 'claude --permission-mode plan',
    description: 'Launch Claude Code in plan mode from your shell.',
    category: 'Workflow',
    example: 'claude --model opusplan --permission-mode plan',
    source: sources.cli,
  },
  {
    command: '/init',
    description: 'Generate starter project instructions from the repository.',
    category: 'Configuration',
    source: sources.memory,
  },
  {
    command: '/memory',
    description: 'Inspect and edit the instruction and memory files Claude Code uses.',
    category: 'Configuration',
    source: sources.memory,
  },
  {
    command: '/doctor prompt-audit',
    description: 'Audit project instructions for stale guidance and conflicts. Requires Claude Code v2.1.283 or later.',
    category: 'Configuration',
    example: '/doctor prompt-audit .claude/rules',
    source: sources.memory,
  },
  {
    command: '/mcp',
    description: 'Manage connected MCP servers and disable integrations you are finished using.',
    category: 'Configuration',
    example: '/mcp disable example-server',
    source: sources.commands,
  },
  {
    command: '/hooks',
    description: 'Inspect hook events and matchers configured in the current session.',
    category: 'Configuration',
    source: sources.hooks,
  },
  {
    command: '/agents',
    description: 'Manage custom subagent definitions.',
    category: 'Configuration',
    source: sources.subagents,
  },
  {
    command: 'Shift+Tab',
    description: 'Cycle terminal permission modes until the desired mode is shown.',
    category: 'Keyboard',
    source: sources.permissions,
  },
  {
    command: 'Esc',
    description: 'Interrupt Claude’s current operation and return control to the prompt.',
    category: 'Keyboard',
    source: sources.keyboard,
  },
  {
    command: 'Esc Esc',
    description: 'Open the checkpoint menu from an empty terminal prompt.',
    category: 'Keyboard',
    source: sources.checkpoints,
  },
];

export const faqs = [
  {
    question: 'When is Opus worth using?',
    answer: 'Give Opus work that benefits from a deeper planning or debugging pass. Start routine implementation with Sonnet. The `opusplan` alias lets the permission mode drive that transition, subject to model availability.',
    example: '/model opusplan',
    source: sources.models,
  },
  {
    question: 'Do imports make CLAUDE.md cheaper?',
    answer: 'Imports make a file easier to maintain. Each imported file enters context alongside the file that imports it. A path-scoped rule or nested `CLAUDE.md` can keep local instructions out of unrelated tasks.',
    example: '---\npaths:\n  - "src/api/**/*.ts"\n---\nValidate request bodies with the existing schemas.',
    source: sources.memory,
  },
  {
    question: 'Should I compact or clear this conversation?',
    answer: 'Use `/compact` when you still need the decisions made in this task. Use `/clear` when you are changing tasks. For a long handoff where wording matters, record exact decisions and open work in a file.',
    example: '/compact Keep the API contract, modified files, and failing tests.',
    source: sources.commands,
  },
  {
    question: 'Why did Claude miss a project instruction?',
    answer: 'Look for the file in Memory files, verify that its path scope matched, and check for conflicting instructions. Turn broad guidance into something observable. Use a CI check or an appropriate hook for a rule that must be enforced.',
    example: '/context all\n/doctor prompt-audit',
    source: sources.memory,
  },
  {
    question: 'Why is usage high when I typed very little?',
    answer: 'A short request can trigger several model calls, large file reads or test output, and generated reasoning. Repeated requests may reuse cached context. Scheduled runs and delegated work can also contribute to account usage.',
    example: '/context\n/usage',
    source: sources.costs,
  },
  {
    question: 'Will rewind undo everything the session did?',
    answer: 'Rewind can restore the transcript and tracked files. Shell-only changes to files Claude’s editing tools never touched, along with remote side effects like a deployment, need separate recovery. Save valuable local edits and inspect the checkpoint before restoring.',
    example: '/rewind',
    source: sources.checkpoints,
  },
  {
    question: 'When should I use a skill instead of a hook?',
    answer: 'Use a skill for a procedure that involves decisions, such as a release checklist. Use a hook to run a fixed action when an event occurs, such as checking a file after it is edited.',
    example: '/deploy\n/hooks',
    source: sources.hooks,
  },
];

export const glossary = [
  {
    term: 'Token',
    definition: 'A unit of text the model processes. Depending on the tokenizer, a token can be a word, part of a word, a space, or punctuation.',
    example: 'An error log can take up many more tokens than the prompt that requested it.',
  },
  {
    term: 'Context window',
    definition: 'The finite working space available to the model, including instructions, prompts, tool results, and the active conversation.',
    example: 'Run `/context` after reading several files to see their share of the window.',
  },
  {
    term: 'Compaction',
    definition: 'Summarizing conversation history to free space while continuing the same session.',
    example: '`/compact Keep the approved plan and failing tests.`',
  },
  {
    term: 'Prompt cache',
    definition: 'Storage for eligible, unchanged input prefixes the provider can reuse on later requests.',
    example: 'Stable project instructions and tool definitions can contribute to a reusable prefix.',
  },
  {
    term: 'CLAUDE.md',
    definition: 'A Markdown file that supplies instructions or project information to Claude Code.',
    example: 'A root file can tell Claude that the project uses pnpm and which command runs tests.',
  },
  {
    term: 'Path-scoped rule',
    definition: 'An instruction matched to specific files using a glob in YAML frontmatter.',
    example: 'A rule for `src/api/**/*.ts` can cover only TypeScript files under the API directory.',
  },
  {
    term: 'Model alias',
    definition: 'A short name Claude Code resolves to a model or model-selection behavior.',
    example: '`sonnet` chooses a Sonnet model. `opusplan` picks a model based on the permission mode.',
  },
  {
    term: 'Effort',
    definition: 'A model setting that adjusts how much adaptive reasoning Claude can use where supported.',
    example: 'Use `/effort` to inspect available levels for the active model.',
  },
  {
    term: 'Plan mode',
    definition: 'A permission mode in which Claude explores the project and presents a plan for review before source edits.',
    example: '`claude --permission-mode plan`',
  },
  {
    term: 'Checkpoint',
    definition: 'A restore point for changes Claude Code tracks in the current conversation.',
    example: 'The `/rewind` menu lets you select an earlier point.',
  },
  {
    term: 'Subagent',
    definition: 'A delegated helper with a separate context and configurable tools, instructions, and model.',
    example: 'A triage subagent reads noisy test logs and reports the relevant failures.',
  },
  {
    term: 'Skill',
    definition: 'A folder with a `SKILL.md` file that packages reusable instructions and optional supporting resources.',
    example: 'An explicitly invoked `/deploy` skill can provide release steps.',
  },
  {
    term: 'Hook',
    definition: 'A configured action tied to a Claude Code lifecycle event.',
    example: 'A `PostToolUse` hook can check files after an edit.',
  },
  {
    term: 'MCP',
    definition: 'Model Context Protocol. It connects Claude Code to tools and data exposed by an MCP server.',
    example: 'A server can provide tools for looking up issues in a project tracker.',
  },
];
