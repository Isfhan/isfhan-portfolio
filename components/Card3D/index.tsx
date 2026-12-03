"use client";

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Card3DProps {
    color: string;
    index: number;
}

function Card3DMesh({ color, index }: Card3DProps) {
    const meshRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        if (!meshRef.current) return;

        const time = state.clock.getElapsedTime();

        // Subtle floating animation
        meshRef.current.position.y = Math.sin(time + index) * 0.1;

        // Gentle rotation
        meshRef.current.rotation.x = Math.sin(time * 0.5 + index) * 0.05;
        meshRef.current.rotation.y = Math.cos(time * 0.3 + index) * 0.05;
    });

    const colorHex = new THREE.Color(color);

    return (
        <group ref={meshRef}>
            {/* Main card plane */}
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[2, 1.2, 0.1]} />
                <meshStandardMaterial color={colorHex} metalness={0.3} roughness={0.4} />
            </mesh>

            {/* Border effect */}
            <mesh position={[0, 0, -0.06]}>
                <boxGeometry args={[2.05, 1.25, 0.01]} />
                <meshStandardMaterial color="#000000" />
            </mesh>

            {/* Shadow layer */}
            <mesh position={[0.05, -0.05, -0.08]}>
                <boxGeometry args={[2.05, 1.25, 0.01]} />
                <meshStandardMaterial color="#000000" opacity={0.3} transparent />
            </mesh>
        </group>
    );
}

export default Card3DMesh;
