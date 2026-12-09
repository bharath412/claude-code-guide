import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color } from 'three';

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uAccent;
  varying vec3 vNormal;
  varying vec3 vWorld;

  float panel(vec3 ray, vec3 direction, float width, float sharpness) {
    return smoothstep(width, width + sharpness, dot(ray, normalize(direction)));
  }

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDirection = normalize(cameraPosition - vWorld);
    vec3 reflection = reflect(-viewDirection, normal);

    float key = panel(reflection, vec3(-1., 1.5, .9), .51, .1);
    float fill = panel(reflection, vec3(.1, 1., -.9), .30, .13);
    float strip = panel(reflection, vec3(.9, .4, .2), .81, .06);
    float floor = panel(reflection, vec3(.03, -1., -.3), .57, .21);
    float edge = pow(1. - max(0., dot(normal, viewDirection)), 2.3);
    float blue = panel(reflection, vec3(.2, .1, -1.), .68, .1);
    float softbox = (max(0., 1. - abs(reflection.y * 3.9 + reflection.x * .4))) * .20;

    vec3 chrome = vec3(.013, .017, .024);
    chrome += key * vec3(.79, .85, .96);
    chrome += fill * vec3(.19, .25, .35);
    chrome += strip * vec3(1.1, 1.16, 1.28);
    chrome += floor * vec3(.065, .079, .108);
    chrome += softbox;
    chrome += uAccent * (.52 * blue + .44 * edge);

    gl_FragColor = vec4(chrome, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const shapeConfig = {
  opus: { color: '#527cff', angle: -0.29, speed: 0.23 },
  sonnet: { color: '#679bff', angle: -0.42, speed: 0.31 },
  haiku: { color: '#7cb0ff', angle: -0.15, speed: 0.53 },
};

function Shape({ model, active, spinning, angle }) {
  const turntable = useRef(null);
  const timedAngle = useRef(0);
  const config = shapeConfig[model];
  const uniforms = useMemo(() => ({ uAccent: { value: new Color(config.color) } }), [config.color]);

  useFrame((_, delta) => {
    if (!turntable.current) return;
    if (spinning && active) timedAngle.current += Math.min(delta, 0.05) * config.speed;

    turntable.current.rotation.y = angle + timedAngle.current;
    turntable.current.rotation.x = config.angle;
    turntable.current.position.y = 0.10 + Math.sin(timedAngle.current * 1.8) * 0.11;
  });

  return (
    <group ref={turntable} position={[0, 0.1, 0]} rotation={[config.angle, angle, 0.25]}>
      <mesh rotation={model === 'sonnet' ? [0.48, 0.12, 0.40] : [0.12, 0.08, -0.16]}>
        {model === 'opus' && <torusKnotGeometry args={[0.84, 0.27, 112, 20, 2, 3]} />}
        {model === 'sonnet' && <torusKnotGeometry args={[0.88, 0.29, 104, 16, 2, 1]} />}
        {model === 'haiku' && <icosahedronGeometry args={[1.26, 0]} />}
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
      </mesh>
    </group>
  );
}

const orbits = [
  { radius: 1.9, rotation: [1.13, -0.25, 0.12], offset: [0, -0.05, 0] },
  { radius: 2.27, rotation: [1.34, 0.28, 0.08], offset: [0, -0.22, 0] },
  { radius: 2.53, rotation: [1.52, 0.33, 0.20], offset: [0, -0.24, 0] },
];

function Orbits() {
  return orbits.map(({ radius, rotation, offset }, index) => (
    <mesh key={radius} position={offset} rotation={rotation}>
      <torusGeometry args={[radius, 0.006, 5, 88]} />
      <meshBasicMaterial color={index === 0 ? '#5074be' : '#546889'} transparent opacity={0.65 - index * 0.13} depthWrite={false} />
    </mesh>
  ));
}

function ContextMonitor({ onReady, onFail }) {
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const viewportWidth = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);
  const failRef = useRef(onFail);
  failRef.current = onFail;

  useEffect(() => {
    camera.zoom = viewportWidth < 350 ? 0.85 : 1;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, viewportWidth]);

  useEffect(() => {
    const canvas = gl.domElement;
    function handleContextLost(event) {
      event.preventDefault();
      failRef.current();
    }
    canvas.addEventListener('webglcontextlost', handleContextLost);
    onReady(true);
    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      onReady(false);
    };
  }, [gl, onReady]);

  return null;
}

export default function ModelScene({ model, active, spinning, angle, onReady, onFail }) {
  return (
    <Canvas
      camera={{ position: [0, 1.1, 6.2], fov: 41, near: 0.1, far: 30 }}
      dpr={[1, 1.4]}
      frameloop={active && spinning ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <ContextMonitor onReady={onReady} onFail={onFail} />
      <Shape model={model} active={active} spinning={spinning} angle={angle} />
      <Orbits />
    </Canvas>
  );
}
