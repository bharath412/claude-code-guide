import { Component, lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { AudioLines, Box, CircleGauge, Pause, Play, RotateCw, Workflow, Zap } from 'lucide-react';
import './scene.css';

const ModelScene = lazy(() => import('./ModelScene.jsx'));

const models = [
  {
    id: 'opus',
    name: 'Opus',
    role: 'Complex reasoning',
    icon: Workflow,
    fit: 'Untangle a design decision or plan a cross-module refactor.',
    example: 'Map the data flow first. Identify the migration boundaries, test gaps, and rollout risks.',
    metrics: [[3, 'Deep'], [1, 'Moderate'], [1, 'Higher cost']],
  },
  {
    id: 'sonnet',
    name: 'Sonnet',
    role: 'Everyday coding',
    icon: Box,
    fit: 'Implement a bounded feature, extend tests, or fix a well-described bug.',
    example: 'Add the empty state in the billing view, preserve the API contract, and run the focused tests.',
    metrics: [[2, 'Strong'], [2, 'Fast'], [2, 'Midrange']],
  },
  {
    id: 'haiku',
    name: 'Haiku',
    role: 'Quick, scoped work',
    icon: Zap,
    fit: 'Handle narrow lookups, straightforward edits, or high-volume classification.',
    example: 'Group these test failures by the first file in each stack trace.',
    metrics: [[1, 'Focused'], [3, 'Fastest'], [3, 'Lower cost']],
  },
];

const dimensions = ['Reasoning depth', 'Response speed', 'Cost efficiency'];

function allowWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function useSceneVisibility(stageRef) {
  const [visible, setVisible] = useState(false);
  const [started, setStarted] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedData = window.matchMedia('(prefers-reduced-data: reduce)');
    const network = navigator.connection;
    const documentActive = () => document.visibilityState === 'visible';
    let intersecting = false;
    let supportsWebGL;

    function sync() {
      const useStatic = reduceMotion.matches || reducedData.matches || network?.saveData;
      if (useStatic) {
        setAllowed(false);
        setVisible(false);
        return;
      }

      if (intersecting && documentActive()) {
        supportsWebGL ??= allowWebGL();
        setAllowed(supportsWebGL);
        setStarted(supportsWebGL);
        setVisible(supportsWebGL);
      } else {
        setVisible(false);
      }
    }

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
          intersecting = entry.isIntersecting;
          sync();
        }, { threshold: 0.12 })
      : null;

    if (observer) {
      observer.observe(stage);
    } else {
      intersecting = true;
      sync();
    }

    reduceMotion.addEventListener('change', sync);
    reducedData.addEventListener('change', sync);
    network?.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer?.disconnect();
      reduceMotion.removeEventListener('change', sync);
      reducedData.removeEventListener('change', sync);
      network?.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [stageRef]);

  return { visible, load: started && allowed };
}

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function ModelStage({ model }) {
  const stageRef = useRef(null);
  const { visible, load } = useSceneVisibility(stageRef);
  const [spinning, setSpinning] = useState(true);
  const [angle, setAngle] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const showCanvas = load && !failed;
  const stageLabel = useId();

  return (
    <figure className="model-stage" ref={stageRef} aria-labelledby={stageLabel}>
      <div className="model-stage-grid" aria-hidden="true" />
      <div
        className="model-emblem"
        data-model={model.id}
        data-hidden={showCanvas && ready}
        aria-hidden="true"
      >
        <span className="model-orbit model-orbit-outer" />
        <span className="model-orbit model-orbit-inner" />
        <model.icon size={76} strokeWidth={1.1} />
      </div>
      {showCanvas && (
        <div className="model-canvas" aria-hidden="true" data-ready={ready}>
          <SceneBoundary onFail={() => setFailed(true)}>
            <Suspense fallback={null}>
              <ModelScene
                model={model.id}
                active={visible}
                spinning={spinning}
                angle={angle}
                onReady={setReady}
                onFail={() => setFailed(true)}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      <figcaption className="model-stage-caption">
        <span id={stageLabel}><span className="model-stage-mark" /><span>{model.name} form</span></span>
        {showCanvas && ready && (
          <span className="model-stage-controls">
            <button
              type="button"
              aria-label={spinning ? 'Pause 3D rotation' : 'Play 3D rotation'}
              title={spinning ? 'Pause 3D rotation' : 'Play 3D rotation'}
              onClick={() => setSpinning((value) => !value)}
            >
              {spinning ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            </button>
            <button
              type="button"
              aria-label="Rotate model by 45 degrees"
              title="Rotate model by 45 degrees"
              onClick={() => setAngle((value) => (value + Math.PI / 4) % (Math.PI * 2))}
            >
              <RotateCw size={15} aria-hidden="true" />
            </button>
          </span>
        )}
      </figcaption>
    </figure>
  );
}

function CapabilityProfile({ model }) {
  return (
    <dl className="model-indicators">
      {dimensions.map((dimension, index) => {
        const [level, value] = model.metrics[index];
        return (
          <div className="model-indicator" key={dimension}>
            <dt>{dimension}</dt>
            <dd>
              <span className="model-indicator-scale" aria-hidden="true">
                {[1, 2, 3].map((tick) => <span key={tick} data-filled={tick <= level} />)}
              </span>
              <span>{value}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function ModelLab() {
  const [selected, setSelected] = useState('sonnet');
  const [hydrated, setHydrated] = useState(false);
  const groupName = useId();
  const model = models.find((option) => option.id === selected);

  useEffect(() => setHydrated(true), []);

  return (
    <div className="model-lab">
      <fieldset className="model-options">
        <legend className="model-visually-hidden">Choose a model family</legend>
        {models.map((option) => (
          <label key={option.id} className="model-option">
            <input
              type="radio"
              name={groupName}
              value={option.id}
              checked={selected === option.id}
              onChange={() => setSelected(option.id)}
            />
            <span className="model-option-face">
              <option.icon size={20} strokeWidth={1.5} aria-hidden="true" />
              <span><strong>{option.name}</strong><small>{option.role}</small></span>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="model-inspector">
        <ModelStage model={model} />
        <div className="model-details">
          <div className="model-verdict" aria-live="polite" aria-atomic="true">
            <CircleGauge size={18} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <h4>When to pick {model.name}</h4>
              <p>{model.fit}</p>
            </div>
          </div>
          <CapabilityProfile model={model} />
          <div className="model-example">
            <AudioLines size={18} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <h4>Try a request like this</h4>
              <p>{model.example}</p>
            </div>
          </div>
        </div>
      </div>
      <p className="model-note">Profiles describe typical family tradeoffs. Compare versions, account availability, and usage in the <a href="https://code.claude.com/docs/en/model-config">model configuration docs</a>.</p>
      <details className="model-static-compare" hidden={hydrated}>
        <summary>Compare all model families</summary>
        <dl>
          {models.map((option) => <div key={option.id}><dt>{option.name}</dt><dd>{option.fit}</dd></div>)}
        </dl>
      </details>
    </div>
  );
}
