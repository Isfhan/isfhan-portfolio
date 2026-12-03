"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Animated Gradient Mesh - A morphing, iridescent blob
function GradientBlob() {
    const meshRef = useRef<THREE.Mesh>(null);
    const materialRef = useRef<THREE.ShaderMaterial>(null);

    // Custom shader for animated gradient effect
    const shaderMaterial = useMemo(() => {
        return new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                colorA: { value: new THREE.Color('#FFD700') }, // Yellow
                colorB: { value: new THREE.Color('#9945FF') }, // Purple
                colorC: { value: new THREE.Color('#14F195') }, // Cyan
                colorD: { value: new THREE.Color('#FF6B9D') }, // Pink
            },
            vertexShader: `
                uniform float time;
                varying vec2 vUv;
                varying vec3 vPosition;
                
                void main() {
                    vUv = uv;
                    vPosition = position;
                    
                    // Morphing animation
                    vec3 pos = position;
                    float displacement = sin(position.x * 2.0 + time) * 
                                       cos(position.y * 2.0 + time * 0.5) * 
                                       sin(position.z * 2.0 + time * 0.3) * 0.15;
                    pos += normal * displacement;
                    
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 colorA;
                uniform vec3 colorB;
                uniform vec3 colorC;
                uniform vec3 colorD;
                varying vec2 vUv;
                varying vec3 vPosition;
                
                void main() {
                    // Animated gradient mixing
                    float mixValue1 = sin(vUv.x * 3.14 + time * 0.5) * 0.5 + 0.5;
                    float mixValue2 = cos(vUv.y * 3.14 + time * 0.3) * 0.5 + 0.5;
                    
                    vec3 color1 = mix(colorA, colorB, mixValue1);
                    vec3 color2 = mix(colorC, colorD, mixValue2);
                    vec3 finalColor = mix(color1, color2, sin(time * 0.2) * 0.5 + 0.5);
                    
                    // Add some shine
                    float fresnel = pow(1.0 - abs(dot(normalize(vPosition), vec3(0.0, 0.0, 1.0))), 2.0);
                    finalColor += fresnel * 0.2;
                    
                    gl_FragColor = vec4(finalColor, 0.8);
                }
            `,
            transparent: true,
        });
    }, []);

    useFrame((state) => {
        if (!meshRef.current || !materialRef.current) return;
        const time = state.clock.getElapsedTime();

        // Update shader time
        materialRef.current.uniforms.time.value = time;

        // Slow rotation
        meshRef.current.rotation.x = time * 0.15;
        meshRef.current.rotation.y = time * 0.2;
        meshRef.current.rotation.z = time * 0.1;

        // Gentle floating
        meshRef.current.position.y = Math.sin(time * 0.5) * 0.3;
    });

    return (
        <mesh ref={meshRef} scale={3}>
            <icosahedronGeometry args={[1, 20]} />
            <primitive object={shaderMaterial} ref={materialRef} attach="material" />
        </mesh>
    );
}

// Particle swarm that orbits around
function ParticleSwarm() {
    const particlesRef = useRef<THREE.Points>(null);

    const particles = useMemo(() => {
        const count = 100;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        const colorPalette = [
            new THREE.Color('#FFD700'),
            new THREE.Color('#9945FF'),
            new THREE.Color('#14F195'),
            new THREE.Color('#FF6B9D'),
            new THREE.Color('#00D4FF'),
        ];

        for (let i = 0; i < count; i++) {
            // Distribute particles in a sphere
            const radius = 4 + Math.random() * 2;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);

            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }

        return { positions, colors };
    }, []);

    useFrame((state) => {
        if (!particlesRef.current) return;
        const time = state.clock.getElapsedTime();

        particlesRef.current.rotation.y = time * 0.1;
        particlesRef.current.rotation.x = Math.sin(time * 0.2) * 0.3;
    });

    return (
        <points ref={particlesRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={particles.positions.length / 3}
                    array={particles.positions}
                    itemSize={3}
                />
                <bufferAttribute
                    attach="attributes-color"
                    count={particles.colors.length / 3}
                    array={particles.colors}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.08}
                vertexColors
                transparent
                opacity={0.6}
                sizeAttenuation
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

const HeroOrb3D = () => {
    return (
        <div className="absolute inset-0 pointer-events-none opacity-30" style={{ zIndex: 0 }}>
            <Canvas
                camera={{ position: [0, 0, 8], fov: 50 }}
                gl={{ antialias: true, alpha: true }}
                style={{ background: 'transparent' }}
            >
                <ambientLight intensity={0.3} />
                <directionalLight position={[5, 5, 5]} intensity={0.8} />
                <pointLight position={[-5, -5, -5]} intensity={0.5} color="#9945FF" />
                <pointLight position={[5, -5, 5]} intensity={0.5} color="#FFD700" />

                <GradientBlob />
                <ParticleSwarm />
            </Canvas>
        </div>
    );
};

export default HeroOrb3D;
