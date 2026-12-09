import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import {
  Activity, Braces, ChevronDown, ChevronRight, CirclePlay, ClipboardCheck,
  FileCode2, FileText, FlaskConical, Folder, GitBranch, Layers3, Network,
  Play, Plus, RotateCcw, ScanLine, Terminal, Workflow,
} from 'lucide-react';
import { CopyButton } from './Reference.jsx';
import './labs.css';

const format = new Intl.NumberFormat('en-US');

function Frame({ title, icon: Icon, subtitle, children }) {
  const heading = useId();

  return (
    <section className="field-lab" aria-labelledby={heading}>
      <div className="lab-header">
        <h3 className="lab-title" id={heading}><Icon size={17} aria-hidden="true" />{title}</h3>
        <span className="lab-header-note">{subtitle}</span>
      </div>
      <div className="lab-inner">{children}</div>
    </section>
  );
}

function Button({ children, primary = false, ...props }) {
  return (
    <button
      type="button"
      className={`lab-button requires-js ${primary ? 'lab-button-primary' : ''}`}
      {...props}
    >
      {children}
    </button>
  );
}

function CodePanel({ title, code, label = 'Copy' }) {
  return (
    <div className="lab-code-panel">
      <div className="lab-code-header">
        <span><FileCode2 size={15} aria-hidden="true" />{title}</span>
        <CopyButton text={code} label={label === 'Copy' ? `Copy ${title}` : label} idleLabel={label} className="lab-button" />
      </div>
      <pre><code>{code}</code></pre>
    </div>
  );
}

const bucketData = [
  { name: 'System and project instructions', color: 'slate', baseline: 5200, retain: true },
  { name: 'Task prompt and decisions', color: 'blue', baseline: 1900, growth: 450, retain: true },
  { name: 'File reads and tool results', color: 'light', baseline: 3400, growth: 4900 },
  { name: 'Assistant replies', color: 'steel', baseline: 1700, growth: 1400 },
];
const contextSummary = { name: 'Compacted summary', color: 'summary', value: 2400 };
const compactedSize = bucketData.reduce((sum, bucket) => sum + (bucket.retain ? bucket.baseline : 0), contextSummary.value);
const turnSize = bucketData.reduce((sum, bucket) => sum + (bucket.growth ?? 0), 0);

function ContextLab() {
  const [turns, setTurns] = useState(0);
  const [summary, setSummary] = useState(false);
  const [status, setStatus] = useState('');
  const reducedMotion = useReducedMotion();
  const capacity = 48000;
  const buckets = bucketData.map((bucket) => {
    const baseline = summary && !bucket.retain ? 0 : bucket.baseline;
    return { ...bucket, value: baseline + turns * (bucket.growth ?? 0) };
  });

  if (summary) buckets.push(contextSummary);

  const used = buckets.reduce((sum, bucket) => sum + bucket.value, 0);
  const percent = Math.round(100 * used / capacity);
  const canCompact = turns > 0 || !summary;

  function addTurn() {
    setTurns(turns + 1);
    setStatus(`Added a turn. ${format.format(used + turnSize)} illustrative tokens are now in use.`);
  }

  function compact() {
    setSummary(true);
    setTurns(0);
    setStatus(`Compaction freed ${format.format(used - compactedSize)} illustrative tokens.`);
  }

  function reset() {
    setSummary(false);
    setTurns(0);
    setStatus('Reset the sample context window.');
  }

  return (
    <Frame title="Context window simulator" icon={Layers3} subtitle="Illustrative token counts">
      <div className="lab-context-grid">
        <div className="lab-vessel">
          <div className="lab-vessel-head">
            <span>Active context</span>
            <strong>{percent}<small>% full</small></strong>
          </div>
          <div className="lab-token-track" role="img" aria-label={`${format.format(used)} of ${format.format(capacity)} tokens used`}>
            {buckets.map(({ name, color, value }) => (
              <motion.span
                className={`lab-token-segment lab-token-${color}`}
                key={name}
                initial={false}
                animate={{ width: `${100 * value / capacity}%` }}
                transition={{ duration: reducedMotion ? 0 : 0.42, ease: 'easeOut' }}
              />
            ))}
          </div>
          <div className="lab-vessel-scale" aria-hidden="true">
            <span>0</span><span>12K</span><span>24K</span><span>36K</span><span>48K</span>
          </div>
          <p className="lab-vessel-total"><strong>{format.format(used)}</strong> used · {format.format(capacity - used)} available</p>
        </div>
        <dl className="lab-token-ledger">
          {buckets.map(({ name, color, value }) => (
            <div key={name}>
              <dt><span className={`lab-swatch lab-token-${color}`} aria-hidden="true" />{name}</dt>
              <dd>{format.format(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="lab-toolbar requires-js">
        <Button primary disabled={used + turnSize > capacity} onClick={addTurn}><Plus size={16} aria-hidden="true" /> Add a turn</Button>
        <Button disabled={!canCompact} onClick={compact}><Layers3 size={15} aria-hidden="true" /> Compact</Button>
        <Button onClick={reset}><RotateCcw size={15} aria-hidden="true" /> Reset</Button>
      </div>
      <p className="lab-caption lab-live" role="status">{status || 'Add turns to see tool output accumulate. Compact to trade older detail for a shorter summary.'}</p>
    </Frame>
  );
}

const files = {
  'CLAUDE.md': {
    path: 'CLAUDE.md',
    loading: 'Project startup',
    code: '# Project\nTypeScript workspace with React and Vitest.\n\n# Commands\n- Run pnpm lint before handing off.\n- Test changes with pnpm vitest run <file>.\n\n# Compact instructions\nKeep decisions, changed files, and failing tests.',
  },
  'CLAUDE.local.md': {
    path: 'CLAUDE.local.md',
    loading: 'Project startup · personal',
    code: '# Local preferences\n- Use http://localhost:4000 for the local API.\n- Keep summaries concise.\n\n# Keep this file outside version control.',
  },
  'frontend.md': {
    path: '.claude/rules/frontend.md',
    loading: 'When a matching web file is read',
    code: '---\npaths:\n  - "src/web/**"\n---\n# Frontend rules\n- Use function components and hooks.\n- Fetch through src/web/lib/api.ts.',
  },
  'api.md': {
    path: '.claude/rules/api.md',
    loading: 'When a matching API file is read',
    code: '---\npaths:\n  - "src/api/**/*.ts"\n---\n# API rules\n- Validate inputs with the existing schema.\n- Add coverage for new endpoints.',
  },
  'testing.md': {
    path: '.claude/rules/testing.md',
    loading: 'When a matching test is read',
    code: '---\npaths:\n  - "tests/**"\n  - "**/*.test.ts"\n---\n# Test rules\n- Use Vitest and existing fixtures.\n- Mock external services.',
  },
  'deploy/SKILL.md': {
    path: '.claude/skills/deploy/SKILL.md',
    loading: 'Full instructions on manual invocation',
    code: '---\nname: deploy\ndescription: Run release checks before deploying.\ndisable-model-invocation: true\n---\n1. Run pnpm lint and pnpm test.\n2. Run pnpm build and inspect the artifacts.\n3. Confirm the deployment target with the user.',
  },
  'payments/CLAUDE.md': {
    path: 'src/payments/CLAUDE.md',
    loading: 'When files in payments are accessed',
    code: '# Payments\nUse the existing ledger API for charge state.\nVerify changes with the payments test suite.',
  },
};

const tree = [
  { file: 'CLAUDE.md' },
  { file: 'CLAUDE.local.md' },
  { folder: '.claude', children: [
    { folder: 'rules', children: [{ file: 'frontend.md' }, { file: 'api.md' }, { file: 'testing.md' }] },
    { folder: 'skills', children: [{ file: 'deploy/SKILL.md' }] },
  ] },
  { folder: 'src', children: [{ file: 'payments/CLAUDE.md' }] },
];

const scenarios = {
  startup: { label: 'Start a session in the repo root', files: [] },
  frontend: { label: 'Read src/web/ProjectList.tsx', files: ['frontend.md'] },
  api: { label: 'Read src/api/projects.ts', files: ['api.md'] },
  tests: { label: 'Read tests/projects.test.ts', files: ['testing.md'] },
  payments: { label: 'Read src/payments/ledger.ts', files: ['payments/CLAUDE.md'] },
  skill: { label: 'Invoke /deploy', files: ['deploy/SKILL.md'] },
};

function FileTree({ entries, selected, onSelect, loaded }) {
  return (
    <ul className="lab-tree">
      {entries.map((entry) => {
        if (entry.folder) {
          return (
            <li key={entry.folder}>
              <details open>
                <summary><ChevronRight size={14} aria-hidden="true" /><Folder size={15} aria-hidden="true" />{entry.folder}</summary>
                <FileTree entries={entry.children} selected={selected} onSelect={onSelect} loaded={loaded} />
              </details>
            </li>
          );
        }

        const isLoaded = loaded.includes(entry.file);
        return (
          <li key={entry.file}>
            <button type="button" aria-pressed={selected === entry.file} onClick={() => onSelect(entry.file)}>
              <FileText size={14} aria-hidden="true" />
              <span>{entry.file}</span>
              {isLoaded && <span className="lab-loaded-marker"><span className="sr-only"> (in context)</span></span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function MemoryLab() {
  const [selected, setSelected] = useState('CLAUDE.md');
  const [scenario, setScenario] = useState('startup');
  const loaded = ['CLAUDE.md', 'CLAUDE.local.md', ...scenarios[scenario].files];
  const file = files[selected];

  function changeScope(event) {
    const value = event.target.value;
    setScenario(value);
    setSelected(scenarios[value].files[0] ?? 'CLAUDE.md');
  }

  return (
    <Frame title="Instruction file explorer" icon={Folder} subtitle="Sample project">
      <div className="lab-select-row requires-js">
        <label htmlFor="lab-memory-scenario">Simulate an action</label>
        <div className="lab-select-wrap">
          <select id="lab-memory-scenario" value={scenario} onChange={changeScope}>
            {Object.entries(scenarios).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </div>
        <span className="lab-loaded-count" role="status">{loaded.length} instruction files in context</span>
      </div>
      <div className="lab-file-grid">
        <div className="lab-file-browser">
          <span className="lab-file-root"><GitBranch size={15} aria-hidden="true" /> my-project</span>
          <FileTree entries={tree} selected={selected} onSelect={setSelected} loaded={loaded} />
        </div>
        <div className="lab-file-detail">
          <p className="lab-file-trigger">
            <span className={`lab-chip ${loaded.includes(selected) ? 'lab-chip-active' : ''}`}>{loaded.includes(selected) ? 'In context' : 'Available'}</span>
            <span>{file.loading}</span>
          </p>
          <CodePanel title={file.path} code={file.code} />
        </div>
      </div>
      <p className="lab-caption">Each action starts from the same sample startup state. The blue dots show which illustrated instruction files enter context.</p>
    </Frame>
  );
}

const promptFields = [
  { key: 'goal', label: 'Goal', placeholder: 'Describe the result in one sentence.' },
  { key: 'where', label: 'Where', placeholder: 'Name relevant files, symbols, or commands.' },
  { key: 'context', label: 'Context', placeholder: 'Explain what happens now and why it matters.' },
  { key: 'constraints', label: 'Constraints', placeholder: 'List the boundaries for the change.' },
  { key: 'done', label: 'Done when', placeholder: 'Name the test, output, or observable result.' },
];

const promptExamples = {
  empty: {
    label: 'Feature · empty project list',
    values: {
      goal: 'Show a useful empty state in the project list.',
      where: '@src/web/ProjectList.tsx and @tests/projects.test.ts',
      context: 'New workspaces currently render a blank panel when there are no projects.',
      constraints: 'Reuse the existing Button component. Keep the API unchanged.',
      done: 'The empty state shows a Create project action. Existing tests and a new empty-list test pass.',
    },
  },
  theme: {
    label: 'Bug · lost theme preference',
    values: {
      goal: 'Keep the theme preference after a page reload.',
      where: '@src/web/useTheme.ts and @tests/theme.test.ts',
      context: 'Switching to light mode works until the next reload.',
      constraints: 'Use the existing preference store and preserve the system default.',
      done: 'Tests pass for saved light mode and for the first visit with no saved preference.',
    },
  },
  blank: {
    label: 'Blank template',
    values: Object.fromEntries(promptFields.map(({ key }) => [key, ''])),
  },
};

function PromptLab() {
  const [example, setExample] = useState('empty');
  const [values, setValues] = useState(promptExamples.empty.values);
  const [planFirst, setPlanFirst] = useState(true);
  const filled = promptFields.filter(({ key }) => values[key].trim()).length;
  const output = promptFields.map(({ key, label }) => `${label}: ${values[key].trim() || '[add details]'}`).join('\n\n')
    + (planFirst ? '\n\nPlan first. Wait for my approval before editing.' : '');

  function chooseExample(event) {
    const value = event.target.value;
    setExample(value);
    setValues(promptExamples[value].values);
  }

  return (
    <Frame title="Prompt builder" icon={Braces} subtitle="Edit the five fields">
      <div className="lab-prompt-grid">
        <div className="lab-prompt-fields requires-js">
          <div className="lab-select-row">
            <label htmlFor="lab-prompt-example">Example</label>
            <div className="lab-select-wrap">
              <select id="lab-prompt-example" value={example} onChange={chooseExample}>
                {Object.entries(promptExamples).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </div>
          </div>
          {promptFields.map(({ key, label, placeholder }) => (
            <div className="lab-prompt-field" key={key}>
              <label htmlFor={`lab-prompt-${key}`}>{label}</label>
              <textarea
                id={`lab-prompt-${key}`}
                rows={2}
                placeholder={placeholder}
                value={values[key]}
                onChange={(event) => setValues({ ...values, [key]: event.target.value })}
              />
            </div>
          ))}
          <label className="lab-check-control">
            <input type="checkbox" checked={planFirst} onChange={(event) => setPlanFirst(event.target.checked)} />
            Request a plan before editing
          </label>
        </div>
        <div className="lab-prompt-output">
          <CodePanel title="Generated prompt" code={output} label="Copy prompt" />
          <p className="lab-caption" role="status">{filled} of {promptFields.length} fields completed</p>
        </div>
      </div>
    </Frame>
  );
}

const transcript = [
  { role: 'You', message: 'Show a useful empty state in the project list.' },
  { role: 'Claude', message: 'I found the existing empty-state component and will reuse it.' },
  { role: 'You', message: 'Implement it and verify with the existing tests.' },
  { role: 'Claude', message: 'I edited ProjectList.tsx. The focused test now passes.' },
];

const initialSession = { messages: transcript, file: 'Empty state added', label: 'Project list' };

function SessionLab() {
  const [session, setSession] = useState(initialSession);
  const [rewind, setRewind] = useState(false);
  const [scope, setScope] = useState('both');
  const [status, setStatus] = useState('Try a command to see how the conversation and tracked file change.');
  const reducedMotion = useReducedMotion();

  function compact() {
    const result = session.messages.includes(transcript[3])
      ? ' An earlier turn reported a passing focused test.'
      : '';
    setSession({
      ...session,
      messages: [{ role: 'Summary', message: `Reuse the existing empty-state component.${result} Tracked file state: ${session.file}.` }],
    });
    setRewind(false);
    setStatus('The long conversation was summarized. The file stayed as it was.');
  }

  function clear() {
    setSession({ ...session, messages: [], label: 'New session' });
    setRewind(false);
    setStatus('A fresh conversation opened. The file stayed as it was.');
  }

  function restore() {
    setSession({
      ...session,
      messages: scope === 'code' ? session.messages : transcript.slice(0, 2),
      file: scope === 'conversation' ? session.file : 'Original',
    });
    setRewind(false);
    const restored = { both: 'code and conversation', conversation: 'conversation', code: 'code' };
    setStatus(`Restored ${restored[scope]} to the checkpoint before the implementation turn.`);
  }

  function reset() {
    setSession(initialSession);
    setRewind(false);
    setScope('both');
    setStatus('Reset the sample session.');
  }

  return (
    <Frame title="Session checkpoint replay" icon={Terminal} subtitle="Local simulation">
      <div className="lab-session-grid">
        <div className="lab-session-screen">
          <div className="lab-screen-label"><span className="lab-signal" aria-hidden="true" /> {session.label}</div>
          <ul className="lab-transcript">
            <AnimatePresence initial={false} mode="popLayout">
              {session.messages.map(({ role, message }) => (
                <motion.li key={message} layout={!reducedMotion} initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.22 }}>
                  <span>{role}</span><p>{message}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {session.messages.length === 0 && <p className="lab-caption">Ready for the first message.</p>}
        </div>
        <div className="lab-session-file">
          <FileCode2 size={22} aria-hidden="true" />
          <strong>ProjectList.tsx</strong>
          <span>Tracked file state</span>
          <span className={`lab-chip ${session.file === initialSession.file ? 'lab-chip-active' : ''}`}>{session.file}</span>
        </div>
      </div>
      <div className="lab-toolbar requires-js">
        <Button disabled={session.messages.length < 2} onClick={compact}><code>/compact</code></Button>
        <Button disabled={session.messages.length === 0} onClick={clear}><code>/clear</code></Button>
        <Button disabled={session.label === 'New session'} aria-expanded={rewind} aria-controls="lab-rewind-options" onClick={() => setRewind(!rewind)}><code>/rewind</code></Button>
        <Button onClick={reset}><RotateCcw size={15} aria-hidden="true" /> Reset</Button>
      </div>
      <div className="lab-rewind" id="lab-rewind-options" hidden={!rewind}>
        <div>
          <strong>Before the implementation turn</strong>
          <p>Choose what to restore from this checkpoint.</p>
        </div>
        <div className="lab-select-wrap">
          <select aria-label="What to restore" value={scope} onChange={(event) => setScope(event.target.value)}>
            <option value="both">Code and conversation</option>
            <option value="conversation">Conversation only</option>
            <option value="code">Code only</option>
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </div>
        <Button primary onClick={restore}>Restore</Button>
      </div>
      <p className="lab-caption lab-live" role="status">{status}</p>
    </Frame>
  );
}

const baseline = { turns: 12, base: 3000, growth: 1750, compact: 4, summary: 1000 };
const usageInputs = [
  { key: 'turns', title: 'Turns', min: 2, max: 20, step: 1 },
  { key: 'base', title: 'Stable tokens per turn', min: 500, max: 15000, step: 500 },
  { key: 'growth', title: 'History added per turn', min: 250, max: 8000, step: 250 },
  { key: 'compact', title: 'Compact every N turns', min: 1, max: 20, step: 1 },
  { key: 'summary', title: 'Summary size in tokens', min: 250, max: 5000, step: 250 },
];

function estimates({ turns, base, growth, compact, summary }) {
  return Array.from({ length: turns }, (_, index) => ({
    full: base + index * growth,
    trimmed: base + (index >= compact ? summary + (index % compact) * growth : index * growth),
  }));
}

function TokenLab() {
  const [assumptions, setAssumptions] = useState(baseline);
  const values = estimates(assumptions);
  const max = Math.max(...values.map(({ full, trimmed }) => Math.max(full, trimmed)));
  const { full, trimmed } = values.reduce((sum, turn) => ({
    full: sum.full + turn.full,
    trimmed: sum.trimmed + turn.trimmed,
  }), { full: 0, trimmed: 0 });
  const difference = Math.round(Math.abs((trimmed - full) / full) * 100);
  const comparison = trimmed > full ? 'more' : 'fewer';

  return (
    <Frame title="Token usage calculator" icon={Activity} subtitle="Simplified input-token model">
      <div className="lab-usage-grid">
        <div className="lab-assumptions requires-js">
          {usageInputs.map(({ key, title, min, max: ceiling, step }) => (
            <div className="lab-range-field" key={key}>
              <div className="lab-range-meta">
                <label htmlFor={`lab-range-${key}`}>{title}</label>
                <span aria-hidden="true">{format.format(assumptions[key])}</span>
              </div>
              <input
                id={`lab-range-${key}`}
                type="range"
                min={min}
                max={ceiling}
                step={step}
                value={assumptions[key]}
                aria-valuetext={format.format(assumptions[key])}
                onChange={(event) => setAssumptions({ ...assumptions, [key]: Number(event.target.value) })}
              />
            </div>
          ))}
          <Button onClick={() => setAssumptions(baseline)}><RotateCcw size={15} aria-hidden="true" /> Reset assumptions</Button>
        </div>
        <figure className="lab-usage-figure">
          <figcaption><strong>Input tokens per turn</strong><span>{format.format(max)} tokens max</span></figcaption>
          <div className="lab-usage-chart" role="img" aria-label={values.map((turn, index) => `Turn ${index + 1}: ${format.format(turn.full)} full history, ${format.format(turn.trimmed)} with compaction`).join('. ')}>
            {values.map((turn, index) => (
              <div key={index} className="lab-chart-column" title={`Turn ${index + 1}: ${format.format(turn.full)} / ${format.format(turn.trimmed)} tokens`} aria-hidden="true">
                <i className="lab-chart-full" style={{ height: `${100 * turn.full / max}%` }} />
                <i className="lab-chart-trim" style={{ height: `${100 * turn.trimmed / max}%` }} />
              </div>
            ))}
          </div>
          <div className="lab-chart-axis"><span>Turn 1</span><span>Turn {assumptions.turns}</span></div>
          <div className="lab-chart-legend">
            <span><i className="lab-chart-full" /> Full history</span>
            <span><i className="lab-chart-trim" /> With compaction</span>
          </div>
          <dl className="lab-usage-totals" aria-live="polite">
            <div><dt>Full history</dt><dd>{format.format(full)}</dd></div>
            <div><dt>With compaction</dt><dd>{format.format(trimmed)}</dd></div>
            <div><dt>Difference</dt><dd>{difference === 0 ? '0%' : `${difference}% ${comparison}`}</dd></div>
          </dl>
        </figure>
      </div>
      <p className="lab-caption">Each turn includes stable context and retained history. At each interval the example replaces old history with a fixed-size summary. Output, caching, and the compaction request itself are outside this estimate.</p>
    </Frame>
  );
}

function useSequence(stages) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(-1);
  const running = step >= 0 && step < stages;

  useEffect(() => {
    if (!running || !inView) return undefined;
    const timer = window.setTimeout(() => setStep(step + 1), 820);
    return () => window.clearTimeout(timer);
  }, [inView, running, step]);

  return {
    ref, step, running, inView,
    run: () => setStep(reducedMotion ? stages : 0),
    reset: () => setStep(-1),
  };
}

const workers = [
  { name: 'Explore', icon: ScanLine, task: 'Find the list component and its current empty state.', result: 'ProjectList.tsx and EmptyState.tsx are relevant.' },
  { name: 'Test', icon: FlaskConical, task: 'Run the focused project-list test suite and report failures.', result: 'The existing list tests pass. Empty-list coverage is missing.' },
  { name: 'Review', icon: ClipboardCheck, task: 'Review the proposed change against the project conventions.', result: 'Reuse the accessible action in the existing EmptyState component.' },
];

const networkStates = [
  'Main session is assigning three scoped tasks.',
  'Each worker investigates in its own context.',
  'Workers are returning brief findings.',
  'The main session has received all three reports.',
];

function AgentLab() {
  const sequence = useSequence(3);
  const [selected, setSelected] = useState(0);
  const worker = workers[selected];

  return (
    <Frame title="Delegation network" icon={Network} subtitle="Three parallel assignments">
      <div ref={sequence.ref} className="lab-agent-grid">
        <div className={`lab-network ${sequence.inView ? 'lab-sequence-visible' : ''}`} data-phase={sequence.step}>
          <div className="lab-controller"><Terminal size={17} aria-hidden="true" /> Main session</div>
          <div className="lab-branch-root" aria-hidden="true"><i /></div>
          <div className="lab-network-branches">
            {workers.map(({ name, icon: Icon }, index) => (
              <div className="lab-branch" key={name}>
                <div className="lab-branch-line" aria-hidden="true"><i /></div>
                <button className="lab-worker" type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
                  <Icon size={18} aria-hidden="true" /><span>{name}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="lab-worker-detail">
          <span className="lab-overline">{worker.name} worker</span>
          <strong>{worker.task}</strong>
          <p>{sequence.step >= 2 ? worker.result : 'Select a worker to inspect its assignment. Run the network to see the reports return.'}</p>
        </div>
      </div>
      <div className="lab-toolbar requires-js">
        <Button primary onClick={sequence.run} disabled={sequence.running}><Play size={15} aria-hidden="true" /> Delegate tasks</Button>
        <Button onClick={sequence.reset}><RotateCcw size={15} aria-hidden="true" /> Reset</Button>
      </div>
      <p className="lab-caption lab-live" role="status">{networkStates[sequence.step] || 'The main session keeps the goal. Each worker receives a bounded assignment.'}</p>
    </Frame>
  );
}

const flows = {
  skill: {
    control: 'Run /deploy',
    options: [
      { label: 'Invoke skill', title: 'A person requests the procedure', detail: 'A manual-only skill makes the deployment checklist available as a command.', code: '/deploy' },
      { label: 'Load body', title: 'The full instructions enter context', detail: 'Claude loads the body of the named SKILL.md when it is invoked. The frontmatter controls how it can be invoked.', code: '---\nname: deploy\ndescription: Run release checks before deploying.\ndisable-model-invocation: true\n---' },
      { label: 'Run checks', title: 'Claude follows the written steps', detail: 'The skill asks Claude to run checks and report results before any deployment to a target.', code: 'pnpm lint\npnpm test\npnpm build' },
    ],
    done: 'The release checklist completed in this simulation.',
  },
  hook: {
    control: 'Simulate an edit',
    options: [
      { label: 'Tool succeeds', title: 'An edit triggers the event', detail: 'A successful tool call emits PostToolUse after the file is written.', code: '{\n  "hook_event_name": "PostToolUse",\n  "tool_name": "Edit",\n  "tool_input": { "file_path": "/workspace/my-project/src/web/ProjectList.tsx" }\n}' },
      { label: 'Matcher checks', title: 'The configured tool filter matches', detail: 'This hook registration limits the handler to Edit and Write events.', code: '{\n  "hooks": {\n    "PostToolUse": [{\n      "matcher": "Edit|Write",\n      "hooks": [{\n        "type": "command",\n        "command": "./scripts/format-edited-file"\n      }]\n    }]\n  }\n}' },
      { label: 'Hook runs', title: 'The formatter receives the event', detail: 'The command reads the JSON payload on standard input and can format the relevant file.', code: './scripts/format-edited-file' },
    ],
    done: 'The matching event reached the formatting handler in this simulation.',
  },
};

function AutomationLab() {
  const [mode, setMode] = useState('skill');
  const [selected, setSelected] = useState(0);
  const sequence = useSequence(3);
  const flow = flows[mode];
  const current = sequence.running ? sequence.step : selected;
  const detail = flow.options[current];

  function chooseMode(value) {
    setMode(value);
    setSelected(0);
    sequence.reset();
  }

  function run() {
    setSelected(2);
    sequence.run();
  }

  function inspect(index) {
    sequence.reset();
    setSelected(index);
  }

  return (
    <Frame title="Event pipeline" icon={Workflow} subtitle="On demand or automatic">
      <div ref={sequence.ref}>
        <div className="lab-automation-controls requires-js">
          <div className="lab-segmented" role="group" aria-label="Workflow type">
            <Button aria-pressed={mode === 'skill'} onClick={() => chooseMode('skill')}><FileText size={15} aria-hidden="true" /> Skill</Button>
            <Button aria-pressed={mode === 'hook'} onClick={() => chooseMode('hook')}><Activity size={15} aria-hidden="true" /> Hook</Button>
          </div>
          <Button primary disabled={sequence.running} onClick={run}><CirclePlay size={16} aria-hidden="true" /> {flow.control}</Button>
        </div>
        <ol className={`lab-pipeline ${sequence.inView ? 'lab-sequence-visible' : ''}`} data-running={sequence.running}>
          {flow.options.map(({ label }, index) => (
            <li key={label}>
              <button type="button" aria-pressed={current === index} onClick={() => inspect(index)}>
                <span>{index + 1}</span> {label}
              </button>
              {index < flow.options.length - 1 && <div className="lab-pipeline-link" aria-hidden="true"><i /></div>}
            </li>
          ))}
        </ol>
        <div className="lab-event-detail">
          <div>
            <strong>{detail.title}</strong>
            <p>{detail.detail}</p>
          </div>
          <CodePanel code={detail.code} title="Example" />
        </div>
      </div>
      <p className="lab-caption lab-live" role="status">
        {sequence.step === 3 ? flow.done : sequence.running ? flow.options[sequence.step].label : 'Choose a stage to inspect it, or run the pipeline to follow the event.'}
      </p>
    </Frame>
  );
}

const workflowSteps = [
  { id: 'prepare', title: 'Start clean', phase: 'Prepare', code: '/clear', text: 'Start a fresh session for an unrelated task. Resume a named session when you still need its earlier conversation.' },
  { id: 'plan', title: 'Define the work', phase: 'Plan', code: '/model opusplan', text: 'Set the goal, files, context, constraints, and completion criteria. Use the mode picker to select Plan when the change needs investigation.' },
  { id: 'approve', title: 'Review the proposed plan', phase: 'Approve', text: 'Confirm the boundaries, point out missing cases, and approve once the plan matches the task.' },
  { id: 'build', title: 'Implement in a narrow scope', phase: 'Build', text: 'Use the named files and existing conventions. Pause and reassess if the work expands beyond the agreed scope.' },
  { id: 'test', title: 'Verify behavior', phase: 'Test', code: 'pnpm vitest run tests/projects.test.ts', text: 'Run focused tests, inspect the diff, and verify the behavior in the app. Preserve decisions with a focused /compact if the session grows.' },
  { id: 'close', title: 'Record the result', phase: 'Close', code: '/rename project-empty-state', text: 'Review the final diff and commit if requested. Name the session if you expect to return to it.' },
];

function WorkflowLab() {
  const [active, setActive] = useState(0);
  const steps = useRef([]);
  const list = useRef(null);
  const progress = useRef(null);
  const reducedMotion = useReducedMotion();
  const nearby = useInView(list, { once: true, margin: '300px' });

  useEffect(() => {
    let cancelled = false;
    let cleanup;
    if (reducedMotion || !nearby) return undefined;

    async function connect() {
      const [animation, plugin] = await Promise.all([import('gsap'), import('gsap/dist/ScrollTrigger')]);
      if (cancelled) return;
      const gsap = animation.gsap;
      const ScrollTrigger = plugin.ScrollTrigger ?? plugin.default.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      const scope = gsap.context(() => {
        gsap.fromTo(progress.current, { scaleY: 0 }, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: list.current, start: 'top 68%', end: 'bottom 68%', scrub: 0.2 },
        });

        steps.current.forEach((item, index) => {
          ScrollTrigger.create({
            trigger: item, start: 'top 68%', end: 'bottom 68%',
            onEnter: () => setActive(index), onEnterBack: () => setActive(index),
          });
        });
      }, list.current);

      let frame = 0;
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      observer.observe(document.body);
      cleanup = () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        scope.revert();
      };
    }

    connect().catch(() => {});
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [nearby, reducedMotion]);

  function jump(event, index) {
    event.preventDefault();
    setActive(index);
    const step = steps.current[index];
    step.focus({ preventScroll: true });
    const top = step.getBoundingClientRect().top + window.scrollY - 0.655 * window.innerHeight;
    window.scrollTo({ top, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  return (
    <Frame title="Development lifecycle" icon={GitBranch} subtitle="Scroll or choose a step">
      <div className="lab-lifecycle">
        <nav className="lab-lifecycle-nav" aria-label="Lifecycle steps">
          <ol>
            {workflowSteps.map(({ id, phase }, index) => (
              <li key={id}><a href={`#lifecycle-${id}`} aria-current={index === active ? 'step' : undefined} onClick={(event) => jump(event, index)}><span>{String(index + 1).padStart(2, '0')}</span> {phase}</a></li>
            ))}
          </ol>
        </nav>
        <div className="lab-lifecycle-track" ref={list}>
          <div className="lab-lifecycle-rail" aria-hidden="true"><span ref={progress} /></div>
          <ol className="lab-lifecycle-list">
            {workflowSteps.map(({ id, title, phase, code, text }, index) => (
              <li ref={(item) => { steps.current[index] = item; }} key={id} id={`lifecycle-${id}`} className="lab-lifecycle-step" data-current={index === active} tabIndex={-1}>
                <span className="lab-milestone" aria-hidden="true" />
                <div className="lab-lifecycle-card">
                  <span className="lab-overline">{phase}</span>
                  <strong>{title}</strong>
                  <p>{text}</p>
                  {code && <code>{code}</code>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Frame>
  );
}

const labs = {
  context: ContextLab,
  memory: MemoryLab,
  prompts: PromptLab,
  sessions: SessionLab,
  tokens: TokenLab,
  subagents: AgentLab,
  automation: AutomationLab,
  workflow: WorkflowLab,
};

export function Lab({ id }) {
  const Component = labs[id];
  return Component ? <Component /> : null;
}
