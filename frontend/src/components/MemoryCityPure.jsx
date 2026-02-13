import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';

// Memory Messages for Feb 1-14
const MEMORY_MESSAGES = [
  { date: 'February 1', text: 'SORRY\nI should have\nlistened more.' },
  { date: 'February 2', text: 'SORRY\nFor taking you\nfor granted.' },
  { date: 'February 3', text: 'SORRY\nIt was about\nfeeling chosen.' },
  { date: 'February 4', text: 'SORRY\nI forgot what\nmatters most.' },
  { date: 'February 5', text: 'SORRY\nYou deserved\nbetter.' },
  { date: 'February 6', text: 'SORRY\nFor the moments\nI missed.' },
  { date: 'February 7', text: 'SORRY\nAnd I realized\nyou chose to leave.' },
  { date: 'February 8', text: 'SORRY\nYou wanted my\nattention.' },
  { date: 'February 9', text: 'SORRY\nFor not seeing\nyour pain.' },
  { date: 'February 10', text: 'SORRY\nI broke your\ntrust.' },
  { date: 'February 11', text: 'SORRY\nFor every\nunspoken word.' },
  { date: 'February 12', text: 'SORRY\nYou were always\nenough.' },
  { date: 'February 13', text: 'SORRY\nI lost the best\npart of me.' },
  { date: 'February 14', text: 'SORRY\nRemember when\nwe laughed here.' }
];

export default function MemoryCityPure() {
  const containerRef = useRef();
  const canvasRef = useRef();

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      powerPreference: 'high-performance',
      canvas: canvasRef.current
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Sky gradient background
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 2;
    skyCanvas.height = 256;
    const ctx = skyCanvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, '#6B1B4A');
    gradient.addColorStop(0.5, '#C7254E');
    gradient.addColorStop(1, '#FF4040');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 256);
    const skyTexture = new THREE.CanvasTexture(skyCanvas);
    skyTexture.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = skyTexture;

    // Fog
    scene.fog = new THREE.Fog('#C7254E', 20, 80);

    // Lighting
    const ambientLight = new THREE.AmbientLight('#ff69b4', 0.3);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight('#ffb3d9', 1);
    directionalLight.position.set(10, 50, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight('#ff1493', 2, 50);
    pointLight.position.set(0, 20, 0);
    scene.add(pointLight);

    // Create Angel
    const angelGroup = new THREE.Group();
    
    // Angel body
    const bodyGeometry = new THREE.CapsuleGeometry(0.3, 1.2, 8, 16);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: '#ffd4e5',
      emissive: '#ff69b4',
      emissiveIntensity: 0.2
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    angelGroup.add(body);

    // Angel head
    const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
    const head = new THREE.Mesh(headGeometry, bodyMaterial);
    head.position.y = 0.9;
    head.castShadow = true;
    angelGroup.add(head);

    // Wings
    const wingGeometry = new THREE.ConeGeometry(1.5, 3, 32);
    const wingMaterial = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#ffb3d9',
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });

    const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
    leftWing.position.set(-0.4, 0.3, 0);
    leftWing.rotation.z = 0.5;
    leftWing.castShadow = true;
    angelGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
    rightWing.position.set(0.4, 0.3, 0);
    rightWing.rotation.z = -0.5;
    rightWing.castShadow = true;
    angelGroup.add(rightWing);

    // Angel glow
    const angelLight = new THREE.PointLight('#ffb3d9', 2, 10);
    angelGroup.add(angelLight);

    angelGroup.position.set(0, 15, -30);
    scene.add(angelGroup);

    // Create City Buildings
    const buildings = [];
    let messageIndex = 0;

    for (let x = -40; x <= 40; x += 8) {
      for (let z = -60; z <= 20; z += 8) {
        const height = 8 + Math.random() * 20;
        const width = 3 + Math.random() * 2;
        const depth = 3 + Math.random() * 2;

        // Building
        const buildingGeometry = new THREE.BoxGeometry(width, height, depth);
        const buildingMaterial = new THREE.MeshStandardMaterial({
          color: '#1a0520',
          metalness: 0.9,
          roughness: 0.1,
          emissive: '#ff1493',
          emissiveIntensity: 0.1
        });
        const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
        building.position.set(x + (Math.random() - 0.5) * 2, height / 2, z);
        building.castShadow = true;
        building.receiveShadow = true;
        scene.add(building);

        // Neon edges
        const edges = new THREE.EdgesGeometry(buildingGeometry);
        const edgeMaterial = new THREE.LineBasicMaterial({ color: '#ff1493', linewidth: 2 });
        const wireframe = new THREE.LineSegments(edges, edgeMaterial);
        wireframe.position.copy(building.position);
        scene.add(wireframe);

        // Memory screen
        if (Math.random() > 0.3 && messageIndex < MEMORY_MESSAGES.length) {
          const screenGeometry = new THREE.PlaneGeometry(width * 0.8, height * 0.4);
          const screenMaterial = new THREE.MeshStandardMaterial({
            color: '#ff69b4',
            emissive: '#ff1493',
            emissiveIntensity: 0.6,
            transparent: true,
            opacity: 0.9
          });
          const screen = new THREE.Mesh(screenGeometry, screenMaterial);
          screen.position.set(
            building.position.x,
            building.position.y + height * 0.3,
            building.position.z + depth / 2 + 0.1
          );
          scene.add(screen);

          // Screen light
          const screenLight = new THREE.PointLight('#ff1493', 3, 8);
          screenLight.position.set(
            building.position.x,
            building.position.y + height * 0.3,
            building.position.z + depth / 2 + 1
          );
          scene.add(screenLight);

          buildings.push({ screen, screenMaterial, index: messageIndex });
          messageIndex++;
        }
      }
    }

    // Ground
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: '#1a0520',
      metalness: 0.8,
      roughness: 0.2,
      emissive: '#4a0a2e',
      emissiveIntensity: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    scene.add(ground);

    // Particles
    const particleCount = 500;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = Math.random() * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

      const color = new THREE.Color();
      color.setHSL(Math.random() * 0.1 + 0.9, 1, 0.7);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.3,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Stars
    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(2000 * 3);
    for (let i = 0; i < 2000; i++) {
      const radius = 100;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = radius * Math.cos(phi);
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({ color: '#ffffff', size: 0.5, transparent: true, opacity: 0.8 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // Post-processing
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.5, 0.4, 0.85
    );
    bloomPass.threshold = 0.2;
    bloomPass.strength = 1.5;
    bloomPass.radius = 0.8;
    composer.addPass(bloomPass);

    // Animation
    camera.position.set(0, 20, -20);
    let time = 0;

    function animate() {
      requestAnimationFrame(animate);
      time += 0.016;

      // Angel animation
      const t = time * 0.15;
      angelGroup.position.x = Math.sin(t * 0.3) * 8;
      angelGroup.position.y = 15 + Math.sin(t * 0.5) * 2;
      angelGroup.position.z = -30 + t * 3;
      angelGroup.rotation.y = Math.sin(t * 0.2) * 0.1;

      // Wing flapping
      leftWing.rotation.z = Math.sin(time * 3) * 0.3 + 0.5;
      rightWing.rotation.z = -Math.sin(time * 3) * 0.3 - 0.5;

      // Camera follows angel
      const targetX = angelGroup.position.x;
      const targetY = angelGroup.position.y + 5;
      const targetZ = angelGroup.position.z - 12;
      camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.01);
      camera.lookAt(angelGroup.position);

      // Screen pulsing
      buildings.forEach(({ screenMaterial, index }) => {
        screenMaterial.emissiveIntensity = 0.6 + Math.sin(time * 2 + index) * 0.2;
      });

      // Particle animation
      const particlePositions = particles.geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3 + 1] += Math.sin(time + i) * 0.01;
        if (particlePositions[i * 3 + 1] > 50) {
          particlePositions[i * 3 + 1] = 0;
        }
      }
      particles.geometry.attributes.position.needsUpdate = true;

      composer.render();
    }

    animate();

    // Handle resize
    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    }

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      composer.dispose();
    };
  }, []);

  return (
    <div data-testid=\"memory-city-canvas\" ref={containerRef} style={{ width: '100vw', height: '100vh', background: '#000', overflow: 'hidden' }}>
      <canvas ref={canvasRef} />
      
      {/* Memory City Text Overlays */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        overflow: 'hidden'
      }}>
        {/* Title */}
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
          fontWeight: '700'
        }}>
          Memory City
        </div>
      </div>
    </div>
  );
}
