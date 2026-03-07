"use client";

import type { FC } from 'react';
import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

const ThreeJSAnimation: FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const animationFrameId = useRef<number | null>(null);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000010); // Very dark blue background
    scene.fog = new THREE.FogExp2(0x000010, 0.0008); // Subtle fog

    // Camera
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 2000);
    camera.position.z = 1000;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    currentMount.appendChild(renderer.domElement);

    // Particles
    const particlesCount = 1800;
    const particles = new THREE.Group();
    scene.add(particles);

    // Arrays to store particle objects and their data
    const particleObjects: THREE.Mesh[] = [];
    const particleData: { velocity: THREE.Vector3, originalPosition: THREE.Vector3, scale: number }[] = [];

    // Create particles with different colors and sizes - weighted toward white and blue
    const colors = [
      0xffffff, 0xffffff, 0xffffff, 0xffffff, // 4x white
      0x4488ff, 0x4488ff, 0x4488ff, // 3x blue
      0x0055cc, 0x0055cc, // 2x darker blue
      0xa0c8ff  // 1x light blue
    ];

    for (let i = 0; i < particlesCount; i++) {
      // Randomize particle properties
      const size = Math.random() * 3 + 1;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const material = new THREE.MeshBasicMaterial({ 
        color: color,
        transparent: true,
        opacity: 0 // Start with opacity 0 for entrance animation
      });
      
      const geometry = new THREE.SphereGeometry(size, 6, 6);
      const particle = new THREE.Mesh(geometry, material);
      
      // Position particles in a spherical distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = Math.random() * 800 + 200;
      
      particle.position.x = radius * Math.sin(phi) * Math.cos(theta);
      particle.position.y = radius * Math.sin(phi) * Math.sin(theta);
      particle.position.z = radius * Math.cos(phi);
      
      // Start with scale 0 for entrance animation
      particle.scale.set(0, 0, 0);
      
      particles.add(particle);
      particleObjects.push(particle);
      
      // Store original position, random velocity, and target scale
      particleData.push({
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.2,
          (Math.random() - 0.5) * 0.2,
          (Math.random() - 0.5) * 0.2
        ),
        originalPosition: particle.position.clone(),
        scale: 1 // Target scale
      });
    }

    // Create connections between particles
    const connectionsMaterial = new THREE.LineBasicMaterial({ 
      color: 0x4488ff, 
      transparent: true,
      opacity: 0, // Start with opacity 0 for entrance animation
      linewidth: 1
    });
    
    const connections: THREE.Line[] = [];
    const maxConnections = 350; // Increased connections for more density
    const maxDistance = 180; // Maximum distance for connections
    
    // Create a subset of connections based on proximity
    for (let i = 0; i < maxConnections; i++) {
      const p1Index = Math.floor(Math.random() * particleObjects.length);
      const p2Index = Math.floor(Math.random() * particleObjects.length);
      
      if (p1Index !== p2Index) {
        const p1 = particleObjects[p1Index];
        const p2 = particleObjects[p2Index];
        
        // Check if particles are close enough
        if (p1.position.distanceTo(p2.position) < maxDistance) {
          const geometry = new THREE.BufferGeometry().setFromPoints([
            p1.position,
            p2.position
          ]);
          
          const line = new THREE.Line(geometry, connectionsMaterial);
          scene.add(line);
          connections.push(line);
        }
      }
    }

    // Create a central network sphere - bigger and more prominent
    const networkSphere = createNetworkSphere(120, 0x4488ff);
    networkSphere.position.set(-250, 0, -200); // Move to the left side like in the image
    // Start with scale 0 for entrance animation
    networkSphere.scale.set(0, 0, 0);
    scene.add(networkSphere);

    // Mouse move listener
    const handleMouseMove = (event: MouseEvent) => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      animationFrameId.current = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      
      // Entrance animation for the first 3 seconds
      const entranceProgress = Math.min(elapsedTime / 3, 1);
      const easedProgress = easeOutCubic(entranceProgress);
      
      // Update opacity for the entire scene
      if (entranceProgress < 1) {
        connectionsMaterial.opacity = 0.3 * easedProgress;
        
        // Scale up the network sphere
        networkSphere.scale.set(
          easedProgress,
          easedProgress,
          easedProgress
        );
      }

      // Rotate the entire particle system
      particles.rotation.y = elapsedTime * 0.03;
      networkSphere.rotation.y = elapsedTime * 0.1;
      networkSphere.rotation.x = elapsedTime * 0.05;

      // Animate individual particles
      particleObjects.forEach((particle, index) => {
        const data = particleData[index];
        
        // Entrance animation - scale up particles gradually with delay based on index
        const particleDelay = index * 0.0001; // Stagger the animation
        const particleEntranceProgress = Math.max(0, Math.min((elapsedTime - particleDelay) / 3, 1));
        const particleEasedProgress = easeOutCubic(particleEntranceProgress);
        
        // Scale and opacity animation
        particle.scale.set(
          particleEasedProgress * data.scale,
          particleEasedProgress * data.scale,
          particleEasedProgress * data.scale
        );
        
        if (particle.material instanceof THREE.MeshBasicMaterial) {
          particle.material.opacity = 0.5 * particleEasedProgress + Math.sin(elapsedTime + index) * 0.3 * particleEasedProgress;
        }
        
        // Apply subtle movement
        particle.position.x += Math.sin(elapsedTime * 0.5 + index) * 0.3;
        particle.position.y += Math.cos(elapsedTime * 0.3 + index * 0.2) * 0.3;
      });

      // Update connections
      connections.forEach((line) => {
        const positions = line.geometry.attributes.position.array;
        // The positions array contains the coordinates of both points
        // Update the geometry to match the current particle positions
        line.geometry.attributes.position.needsUpdate = true;
      });

      // Move camera based on mouse position
      camera.position.x += (mouse.current.x * 50 - camera.position.x) * 0.05;
      camera.position.y += (-mouse.current.y * 50 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };

    // Easing function for smoother animations
    function easeOutCubic(x: number): number {
      return 1 - Math.pow(1 - x, 3);
    }

    // Helper function to create a network sphere
    function createNetworkSphere(radius: number, color: number) {
      const group = new THREE.Group();
      
      // Create sphere wireframe
      const sphereGeometry = new THREE.IcosahedronGeometry(radius, 2);
      const wireframe = new THREE.WireframeGeometry(sphereGeometry);
      const line = new THREE.LineSegments(
        wireframe,
        new THREE.LineBasicMaterial({ 
          color: color,
          transparent: true,
          opacity: 0.6
        })
      );
      group.add(line);
      
      // Add some vertices at the intersections
      const vertices = sphereGeometry.attributes.position;
      const vertexCount = vertices.count;
      
      for (let i = 0; i < vertexCount; i += Math.ceil(vertexCount / 20)) {
        const x = vertices.getX(i);
        const y = vertices.getY(i);
        const z = vertices.getZ(i);
        
        const nodeMaterial = new THREE.MeshBasicMaterial({ 
          color: 0xffffff,
          transparent: true,
          opacity: 0.9
        });
        
        const nodeGeometry = new THREE.SphereGeometry(3, 8, 8);
        const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
        node.position.set(x, y, z);
        group.add(node);
      }

      // Add some inner connections for depth
      const innerConnectionsCount = 25;
      for (let i = 0; i < innerConnectionsCount; i++) {
        const p1Index = Math.floor(Math.random() * vertexCount);
        const p2Index = Math.floor(Math.random() * vertexCount);
        
        if (p1Index !== p2Index) {
          const p1x = vertices.getX(p1Index);
          const p1y = vertices.getY(p1Index);
          const p1z = vertices.getZ(p1Index);
          
          const p2x = vertices.getX(p2Index);
          const p2y = vertices.getY(p2Index);
          const p2z = vertices.getZ(p2Index);
          
          const innerGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(p1x, p1y, p1z),
            new THREE.Vector3(p2x, p2y, p2z)
          ]);
          
          const innerLine = new THREE.Line(
            innerGeometry,
            new THREE.LineBasicMaterial({ 
              color: 0xa0c8ff, 
              transparent: true,
              opacity: 0.4
            })
          );
          
          group.add(innerLine);
        }
      }
      
      return group;
    }

    animate();

    // Fade in the entire component
    setTimeout(() => {
      setOpacity(1);
    }, 500);

    // Resize listener
    const handleResize = () => {
      if (currentMount) {
        camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      
      if (currentMount && renderer.domElement && currentMount.contains(renderer.domElement)) {
        try {
          currentMount.removeChild(renderer.domElement);
        } catch (e) {
          // Silently ignore if already removed or error occurs
        }
      }
      
      // Dispose geometries and materials
      particleObjects.forEach(particle => {
        if (particle.geometry) particle.geometry.dispose();
        if (particle.material) {
          if (Array.isArray(particle.material)) {
            particle.material.forEach(m => m.dispose());
          } else {
            particle.material.dispose();
          }
        }
      });
      
      connections.forEach(line => {
        if (line.geometry) line.geometry.dispose();
        if (line.material) {
          if (Array.isArray(line.material)) {
            line.material.forEach(m => m.dispose());
          } else {
            line.material.dispose();
          }
        }
      });
      
      // Clean up scene children
      while(scene.children.length > 0){ 
        const object = scene.children[0];
        if(object.parent) object.parent.remove(object);
        
        if ((object as THREE.Mesh).geometry) {
          (object as THREE.Mesh).geometry.dispose();
        }
        if ((object as THREE.Mesh).material) {
          if (Array.isArray((object as THREE.Mesh).material)) {
            ((object as THREE.Mesh).material as THREE.Material[]).forEach(material => material.dispose());
          } else {
            ((object as THREE.Mesh).material as THREE.Material).dispose();
          }
        }
      }
      
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 -z-10" style={{ 
    opacity,
    transition: 'opacity 1.5s ease-in-out'
  }} />;
};

export default ThreeJSAnimation;
