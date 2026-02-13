import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Stars, Html } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

// Memory Messages for Feb 1-14
const MEMORY_MESSAGES = [
  { date: 'February 1', text: 'SORRY,\nI should have\nlistened more.' },
  { date: 'February 2', text: 'SORRY,\nFor taking you\nfor granted.' },
  { date: 'February 3', text: 'SORRY,\nIt was about\nfeeling chosen.' },
  { date: 'February 4', text: 'SORRY,\nI forgot what\nmatters most.' },
  { date: 'February 5', text: 'SORRY,\nYou deserved\nbetter.' },
  { date: 'February 6', text: 'SORRY,\nFor the moments\nI missed.' },
  { date: 'February 7', text: 'SORRY,\nAnd I realized\nyou chose to leave.' },
  { date: 'February 8', text: 'SORRY,\nYou wanted my\nattention.' },
  { date: 'February 9', text: 'SORRY,\nFor not seeing\nyour pain.' },
  { date: 'February 10', text: 'SORRY,\nI broke your\ntrust.' },
  { date: 'February 11', text: 'SORRY,\nFor every\nunspoken word.' },
  { date: 'February 12', text: 'SORRY,\nYou were always\nenough.' },
  { date: 'February 13', text: 'SORRY,\nI lost the best\npart of me.' },
  { date: 'February 14', text: 'SORRY,\nRemember when\nwe laughed here.' }
];

// Angel Character with Wings
function Angel() {
  const groupRef = useRef();
  const timeRef = useRef(0);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;
    
    // Smooth flight animation
    const t = timeRef.current * 0.15;
    groupRef.current.position.x = Math.sin(t * 0.3) * 8;
    groupRef.current.position.y = 15 + Math.sin(t * 0.5) * 2;
    groupRef.current.position.z = -30 + t * 3;
    
    // Gentle rotation
    groupRef.current.rotation.y = Math.sin(t * 0.2) * 0.1;
    
    // Wing flapping
    const leftWing = groupRef.current.children[1];
    const rightWing = groupRef.current.children[2];
    if (leftWing && rightWing) {
      leftWing.rotation.z = Math.sin(timeRef.current * 3) * 0.3 + 0.5;
      rightWing.rotation.z = -Math.sin(timeRef.current * 3) * 0.3 - 0.5;
    }
  });

  return (
    <group ref={groupRef} position={[0, 15, -30]}>
      {/* Body */}
      <mesh castShadow>
        <capsuleGeometry args={[0.3, 1.2, 8, 16]} />
        <meshStandardMaterial 
          color="#ffd4e5" 
          emissive="#ff69b4"
          emissiveIntensity={0.2}
        />
      </mesh>
      
      {/* Left Wing */}
      <mesh position={[-0.4, 0.3, 0]} rotation={[0, 0, 0.5]} castShadow>
        <coneGeometry args={[1.5, 3, 32]} />
        <meshStandardMaterial 
          color="#ffffff"
          emissive="#ffb3d9"
          emissiveIntensity={0.4}
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Right Wing */}
      <mesh position={[0.4, 0.3, 0]} rotation={[0, 0, -0.5]} castShadow>
        <coneGeometry args={[1.5, 3, 32]} />
        <meshStandardMaterial 
          color="#ffffff"
          emissive="#ffb3d9"
          emissiveIntensity={0.4}
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Head */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial 
          color="#ffd4e5"
          emissive="#ff69b4"
          emissiveIntensity={0.2}
        />
      </mesh>
      
      {/* Glow effect */}
      <pointLight intensity={2} distance={10} color="#ffb3d9" />
    </group>
  );
}

// Building with Memory Screen
function Building({ position, height, message, index }) {
  const meshRef = useRef();
  const screenRef = useRef();
  
  useFrame((state) => {
    if (screenRef.current) {
      // Pulsing glow effect
      screenRef.current.material.emissiveIntensity = 
        0.6 + Math.sin(state.clock.elapsedTime * 2 + index) * 0.2;
    }
  });

  const width = 3 + Math.random() * 2;
  const depth = 3 + Math.random() * 2;

  return (
    <group position={position}>
      {/* Main Building */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial 
          color="#1a0520"
          metalness={0.9}
          roughness={0.1}
          emissive="#ff1493"
          emissiveIntensity={0.1}
        />
      </mesh>
      
      {/* Neon Pink Outline */}
      <lineSegments>
        <edgesGeometry attach="geometry" args={[new THREE.BoxGeometry(width, height, depth)]} />
        <lineBasicMaterial attach="material" color="#ff1493" linewidth={2} />
      </lineSegments>
      
      {/* Memory Screen */}
      <mesh 
        ref={screenRef}
        position={[0, height * 0.3, depth / 2 + 0.01]}
        castShadow
      >
        <planeGeometry args={[width * 0.8, height * 0.4]} />
        <meshStandardMaterial 
          color="#ff69b4"
          emissive="#ff1493"
          emissiveIntensity={0.6}
          transparent
          opacity={0.9}
        />
      </mesh>
      
      {/* HTML Text Overlay */}
      {message && (
        <Html
          position={[0, height * 0.3, depth / 2 + 0.1]}
          center
          distanceFactor={8}
          zIndexRange={[0, 0]}
        >
          <div style={{
            width: '200px',
            textAlign: 'center',
            pointerEvents: 'none',
            userSelect: 'none',
            fontFamily: 'Playfair Display, serif'
          }}>
            <div style={{
              fontSize: '14px',
              color: '#ffffff',
              marginBottom: '8px',
              fontWeight: '600',
              textShadow: '0 0 10px rgba(255,20,147,0.8)'
            }}>
              {message.date}
            </div>
            <div style={{
              fontSize: '18px',
              color: '#ffffff',
              lineHeight: '1.3',
              fontWeight: '700',
              textShadow: '0 0 15px rgba(255,20,147,1)',
              whiteSpace: 'pre-line'
            }}>
              {message.text}
            </div>
          </div>
        </Html>
      )}
      
      {/* Couple Silhouette */}
      <group position={[0, height * 0.15, depth / 2 + 0.1]}>
        <mesh position={[-0.3, 0, 0]}>
          <capsuleGeometry args={[0.08, 0.3, 4, 8]} />
          <meshStandardMaterial color="#000000" opacity={0.6} transparent />
        </mesh>
        <mesh position={[0.3, 0, 0]}>
          <capsuleGeometry args={[0.08, 0.3, 4, 8]} />
          <meshStandardMaterial color="#000000" opacity={0.6} transparent />
        </mesh>
      </group>
      
      {/* Screen Light */}
      <pointLight 
        position={[0, height * 0.3, depth / 2 + 1]} 
        intensity={3} 
        distance={8} 
        color="#ff1493" 
      />
    </group>
  );
}

// City Grid
function CityGrid() {
  const buildings = useMemo(() => {
    const items = [];
    let messageIndex = 0;
    
    // Create grid of buildings
    for (let x = -40; x <= 40; x += 8) {
      for (let z = -60; z <= 20; z += 8) {
        const height = 8 + Math.random() * 20;
        const hasMessage = Math.random() > 0.3 && messageIndex < MEMORY_MESSAGES.length;
        
        items.push({
          position: [x + (Math.random() - 0.5) * 2, height / 2, z],
          height,
          message: hasMessage ? MEMORY_MESSAGES[messageIndex] : null,
          key: `${x}-${z}`,
          index: messageIndex
        });
        
        if (hasMessage) messageIndex++;
      }
    }
    
    return items;
  }, []);

  return (
    <>
      {buildings.map((building) => (
        <Building
          key={building.key}
          position={building.position}
          height={building.height}
          message={building.message}
          index={building.index}
        />
      ))}
    </>
  );
}

// Floating Particles (Hearts, Sparkles)
function Particles() {
  const particlesRef = useRef();
  const count = 500;

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = Math.random() * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

      const color = new THREE.Color();
      color.setHSL(Math.random() * 0.1 + 0.9, 1, 0.7);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = Math.random() * 0.5 + 0.2;
    }

    return { positions, colors, sizes };
  }, []);

  useFrame((state) => {
    if (!particlesRef.current) return;
    
    const positions = particlesRef.current.geometry.attributes.position.array;
    
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] += Math.sin(state.clock.elapsedTime + i) * 0.01;
      
      if (positions[i * 3 + 1] > 50) {
        positions[i * 3 + 1] = 0;
      }
    }
    
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={particles.colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={count}
          array={particles.sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.3}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Animated Camera
function AnimatedCamera() {
  const { camera } = useThree();
  const angelRef = useRef({ x: 0, y: 15, z: -30 });

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime * 0.15;
    
    // Update angel position reference
    angelRef.current.x = Math.sin(t * 0.3) * 8;
    angelRef.current.y = 15 + Math.sin(t * 0.5) * 2;
    angelRef.current.z = -30 + t * 3;
    
    // Camera follows angel from behind and above
    const targetX = angelRef.current.x;
    const targetY = angelRef.current.y + 5;
    const targetZ = angelRef.current.z - 12;
    
    // Smooth camera movement
    camera.position.lerp(
      new THREE.Vector3(targetX, targetY, targetZ),
      delta * 0.5
    );
    
    // Look at angel
    camera.lookAt(angelRef.current.x, angelRef.current.y, angelRef.current.z);
  });

  return null;
}

// Sky Gradient Background with Fog
function SkyGradient() {
  const { scene } = useThree();
  
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, '#6B1B4A');    // Purple top
    gradient.addColorStop(0.5, '#C7254E');  // Pink middle
    gradient.addColorStop(1, '#FF4040');    // Red bottom
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 256);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    
    scene.background = texture;
    
    // Add fog
    scene.fog = new THREE.Fog('#C7254E', 20, 80);
    
    return () => {
      texture.dispose();
      scene.fog = null;
    };
  }, [scene]);
  
  return null;
}

// Main Scene
function Scene() {
  return (
    <>
      <SkyGradient />
      <AnimatedCamera />
      
      {/* Lighting */}
      <ambientLight intensity={0.3} color="#ff69b4" />
      <directionalLight
        position={[10, 50, 10]}
        intensity={1}
        color="#ffb3d9"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[0, 20, 0]} intensity={2} color="#ff1493" distance={50} />
      
      {/* Fog */}
      <fog attach="fog" args={['#C7254E', 20, 80]} />
      
      {/* Scene Elements */}
      <Angel />
      <CityGrid />
      <Particles />
      
      {/* Stars */}
      <Stars radius={100} depth={50} count={2000} factor={2} fade speed={0.5} />
      
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial 
          color="#1a0520"
          metalness={0.8}
          roughness={0.2}
          emissive="#4a0a2e"
          emissiveIntensity={0.2}
        />
      </mesh>
    </>
  );
}

// Loading Screen
function LoadingScreen({ progress }) {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(180deg, #6B1B4A 0%, #C7254E 50%, #FF4040 100%)',
      color: '#fff',
      fontFamily: 'Playfair Display, serif',
      fontSize: '32px',
      zIndex: 1000,
      transition: 'opacity 0.5s',
      opacity: progress < 100 ? 1 : 0,
      pointerEvents: progress < 100 ? 'all' : 'none'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: '20px' }}>Loading Memory City...</div>
        <div style={{ fontSize: '18px' }}>{progress}%</div>
      </div>
    </div>
  );
}

// Main Component
export default function MemoryCity() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate loading
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div data-testid="memory-city-canvas" style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <LoadingScreen progress={progress} />
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 20, -20]} fov={60} />
        <Scene />
        
        {/* Post-processing Effects */}
        <EffectComposer>
          <Bloom 
            intensity={1.5} 
            luminanceThreshold={0.2} 
            luminanceSmoothing={0.9}
            radius={0.8}
          />
          <Vignette eskil={false} offset={0.1} darkness={0.5} />
        </EffectComposer>
      </Canvas>
      
      {/* Title Overlay */}
      <div style={{
        position: 'absolute',
        bottom: '40px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: '#fff',
        fontFamily: 'Playfair Display, serif',
        fontSize: '28px',
        textAlign: 'center',
        textShadow: '0 0 20px rgba(255, 20, 147, 0.8)',
        zIndex: 10,
        pointerEvents: 'none',
        fontWeight: '700'
      }}>
        Memory City
      </div>
    </div>
  );
}
