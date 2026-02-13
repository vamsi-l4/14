import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Memory Messages
const MESSAGES = [
  'February 1 - SORRY\nI should have listened',
  'February 2 - SORRY\nFor taking you for granted',
  'February 3 - SORRY\nIt was about feeling chosen',
  'February 4 - SORRY\nI forgot what matters',
  'February 5 - SORRY\nYou deserved better',
  'February 6 - SORRY\nFor the moments I missed',
  'February 7 - SORRY\nAnd I realized you left',
  'February 8 - SORRY\nYou wanted attention',
  'February 9 - SORRY\nFor not seeing your pain',
  'February 10 - SORRY\nI broke your trust',
  'February 11 - SORRY\nFor unspoken words',
  'February 12 - SORRY\nYou were always enough',
  'February 13 - SORRY\nI lost the best of me',
  'February 14 - SORRY\nRemember we laughed here'
];

export default function MemoryCitySimple() {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    mountRef.current.appendChild(renderer.domElement);

    // Gradient sky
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
    scene.fog = new THREE.Fog('#C7254E', 20, 80);

    // Lights
    scene.add(new THREE.AmbientLight('#ff69b4', 0.4));
    const dirLight = new THREE.DirectionalLight('#ffb3d9', 1.2);
    dirLight.position.set(10, 50, 10);
    dirLight.castShadow = true;
    scene.add(dirLight);
    scene.add(new THREE.PointLight('#ff1493', 2, 50));

    // Angel
    const angel = new THREE.Group();
    const bodyGeo = new THREE.CapsuleGeometry(0.3, 1.2);
    const bodyMat = new THREE.MeshStandardMaterial({ 
      color: '#ffd4e5', 
      emissive: '#ff69b4', 
      emissiveIntensity: 0.3 
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    angel.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25), bodyMat);
    head.position.y = 0.9;
    head.castShadow = true;
    angel.add(head);

    const wingGeo = new THREE.ConeGeometry(1.5, 3, 16);
    const wingMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#ffb3d9',
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.85
    });

    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-0.4, 0.3, 0);
    leftWing.rotation.z = 0.5;
    leftWing.castShadow = true;
    angel.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(0.4, 0.3, 0);
    rightWing.rotation.z = -0.5;
    rightWing.castShadow = true;
    angel.add(rightWing);

    angel.position.set(0, 15, -30);
    scene.add(angel);

    // Buildings
    const screens = [];
    let msgIdx = 0;

    for (let x = -40; x <= 40; x += 8) {
      for (let z = -60; z <= 20; z += 8) {
        const h = 8 + Math.random() * 20;
        const w = 3 + Math.random() * 2;
        const d = 3 + Math.random() * 2;

        const building = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          new THREE.MeshStandardMaterial({
            color: '#1a0520',
            metalness: 0.9,
            roughness: 0.1,
            emissive: '#ff1493',
            emissiveIntensity: 0.1
          })
        );
        building.position.set(x + (Math.random() - 0.5) * 2, h / 2, z);
        building.castShadow = true;
        building.receiveShadow = true;
        scene.add(building);

        const edges = new THREE.EdgesGeometry(building.geometry);
        const line = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({ color: '#ff1493' })
        );
        line.position.copy(building.position);
        scene.add(line);

        if (Math.random() > 0.3 && msgIdx < MESSAGES.length) {
          const screenMat = new THREE.MeshStandardMaterial({
            color: '#ff69b4',
            emissive: '#ff1493',
            emissiveIntensity: 0.7,
            transparent: true,
            opacity: 0.9
          });
          
          const screen = new THREE.Mesh(
            new THREE.PlaneGeometry(w * 0.8, h * 0.4),
            screenMat
          );
          screen.position.set(
            building.position.x,
            building.position.y + h * 0.3,
            building.position.z + d / 2 + 0.1
          );
          scene.add(screen);

          const light = new THREE.PointLight('#ff1493', 3, 8);
          light.position.copy(screen.position);
          light.position.z += 1;
          scene.add(light);

          screens.push({ mat: screenMat, idx: msgIdx });
          msgIdx++;
        }
      }
    }

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({
        color: '#1a0520',
        metalness: 0.8,
        roughness: 0.2,
        emissive: '#4a0a2e',
        emissiveIntensity: 0.2
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    scene.add(ground);

    // Particles
    const particleCount = 400;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = Math.random() * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

      const c = new THREE.Color();
      c.setHSL(Math.random() * 0.1 + 0.9, 1, 0.7);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(particles);

    camera.position.set(0, 20, -20);

    // Animation
    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.016;

      const t = time * 0.15;
      angel.position.x = Math.sin(t * 0.3) * 8;
      angel.position.y = 15 + Math.sin(t * 0.5) * 2;
      angel.position.z = -30 + t * 3;
      angel.rotation.y = Math.sin(t * 0.2) * 0.1;

      leftWing.rotation.z = Math.sin(time * 3) * 0.3 + 0.5;
      rightWing.rotation.z = -Math.sin(time * 3) * 0.3 - 0.5;

      const targetX = angel.position.x;
      const targetY = angel.position.y + 5;
      const targetZ = angel.position.z - 12;
      camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.01);
      camera.lookAt(angel.position);

      screens.forEach(({ mat, idx }) => {
        mat.emissiveIntensity = 0.7 + Math.sin(time * 2 + idx) * 0.2;
      });

      const particlePos = particles.geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        particlePos[i * 3 + 1] += Math.sin(time + i) * 0.01;
        if (particlePos[i * 3 + 1] > 50) particlePos[i * 3 + 1] = 0;
      }
      particles.geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }
    animate();

    // Resize
    function onResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      mountRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div data-testid="memory-city-canvas" style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      <div style={{
        position: 'absolute',
        bottom: '40px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: '#fff',
        fontFamily: 'Playfair Display, serif',
        fontSize: '28px',
        fontWeight: 700,
        textShadow: '0 0 20px rgba(255,20,147,0.8)',
        pointerEvents: 'none'
      }}>
        Memory City
      </div>
    </div>
  );
}
