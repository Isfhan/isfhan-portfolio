"use client";

import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function EnhancedParticleField() {
    const pointsRef = useRef<THREE.Points>(null);
    const linesRef = useRef<THREE.LineSegments>(null);
    const mousePos = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

    // Create particles with better distribution
    const { positions, colors, velocities } = useMemo(() => {
        const count = 200; // Optimized count
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);

        const colorPalette = [
            new THREE.Color('#CC9900'), // Dark Gold
            new THREE.Color('#6B2FB5'), // Dark Purple
            new THREE.Color('#0FA878'), // Dark Cyan
            new THREE.Color('#E0447D'), // Dark Pink
            new THREE.Color('#0088CC'), // Dark Blue
        ];

        for (let i = 0; i < count; i++) {
            // Better distribution - spread across viewport
            positions[i * 3] = (Math.random() - 0.5) * 40; // x
            positions[i * 3 + 1] = (Math.random() - 0.5) * 40; // y
            positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 10; // z

            // Varied velocities
            velocities[i * 3] = (Math.random() - 0.5) * 0.03;
            velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.03;
            velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.015;

            // Assign colors
            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }

        return { positions, colors, velocities };
    }, []);

    useEffect(() => {
        const handleMouseMove = (event: MouseEvent) => {
            mousePos.current.targetX = (event.clientX / window.innerWidth) * 2 - 1;
            mousePos.current.targetY = -(event.clientY / window.innerHeight) * 2 + 1;
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useFrame((state) => {
        if (!pointsRef.current) return;

        const time = state.clock.getElapsedTime();
        const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;

        // Smooth mouse follow
        mousePos.current.x += (mousePos.current.targetX - mousePos.current.x) * 0.05;
        mousePos.current.y += (mousePos.current.targetY - mousePos.current.y) * 0.05;

        // Animate particles
        for (let i = 0; i < positions.length / 3; i++) {
            const i3 = i * 3;

            // Flowing wave motion
            positions[i3] += velocities[i3];
            positions[i3 + 1] += velocities[i3 + 1] + Math.sin(time * 0.5 + positions[i3]) * 0.008;
            positions[i3 + 2] += velocities[i3 + 2];

            // Add circular rotation
            const angle = Math.atan2(positions[i3 + 1], positions[i3]);
            positions[i3] += Math.cos(angle + time * 0.1) * 0.01;
            positions[i3 + 1] += Math.sin(angle + time * 0.1) * 0.01;

            // Mouse interaction - attraction/repulsion
            const dx = positions[i3] - mousePos.current.x * 15;
            const dy = positions[i3 + 1] - mousePos.current.y * 15;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 8) {
                const force = (8 - distance) / 8;
                if (distance < 4) {
                    positions[i3] += (dx / distance) * force * 0.15; // Repel
                    positions[i3 + 1] += (dy / distance) * force * 0.15;
                } else {
                    positions[i3] -= (dx / distance) * force * 0.08; // Attract
                    positions[i3 + 1] -= (dy / distance) * force * 0.08;
                }
            }

            // Boundary wrapping
            if (positions[i3] > 20) positions[i3] = -20;
            if (positions[i3] < -20) positions[i3] = 20;
            if (positions[i3 + 1] > 20) positions[i3 + 1] = -20;
            if (positions[i3 + 1] < -20) positions[i3 + 1] = 20;
            if (positions[i3 + 2] > -5) positions[i3 + 2] = -35;
            if (positions[i3 + 2] < -35) positions[i3 + 2] = -5;
        }

        pointsRef.current.geometry.attributes.position.needsUpdate = true;

        // Update connecting lines
        if (linesRef.current) {
            const linePositions: number[] = [];
            const maxDistance = 5;

            for (let i = 0; i < positions.length / 3; i++) {
                for (let j = i + 1; j < positions.length / 3; j++) {
                    const dx = positions[i * 3] - positions[j * 3];
                    const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
                    const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
                    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

                    if (distance < maxDistance) {
                        linePositions.push(
                            positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
                            positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
                        );
                    }
                }
            }

            const lineGeometry = new THREE.BufferGeometry();
            lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
            linesRef.current.geometry = lineGeometry;
        }

        // Gentle overall rotation
        pointsRef.current.rotation.z = Math.sin(time * 0.1) * 0.05;
    });

    return (
        <>
            {/* Particles */}
            <points ref={pointsRef}>
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={positions.length / 3}
                        array={positions}
                        itemSize={3}
                    />
                    <bufferAttribute
                        attach="attributes-color"
                        count={colors.length / 3}
                        array={colors}
                        itemSize={3}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={0.2}
                    vertexColors
                    transparent
                    opacity={1.0}
                    sizeAttenuation
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                />
            </points>

            {/* Connecting lines */}
            <lineSegments ref={linesRef}>
                <bufferGeometry />
                <lineBasicMaterial
                    color="#6B2FB5"
                    transparent
                    opacity={0.3}
                    blending={THREE.AdditiveBlending}
                />
            </lineSegments>
        </>
    );
}

const ParticleBackground = () => {
    return (
        <div className="fixed inset-0 pointer-events-none" style={{ zIndex: -20 }}>
            <Canvas
                camera={{ position: [0, 0, 15], fov: 75 }}
                gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
                style={{ background: 'transparent' }}
            >
                <EnhancedParticleField />
            </Canvas>
        </div>
    );
};

export default ParticleBackground;
