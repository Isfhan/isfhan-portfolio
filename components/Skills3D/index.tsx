"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text3D, Center, Float } from '@react-three/drei';
import * as THREE from 'three';

interface Skill3DTextProps {
    text: string;
    position: [number, number, number];
    color: string;
    size?: number;
}

function Skill3DText({ text, position, color, size = 0.3 }: Skill3DTextProps) {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (!meshRef.current) return;
        const time = state.clock.getElapsedTime();
        meshRef.current.rotation.y = Math.sin(time * 0.5) * 0.2;
    });

    return (
        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.3}>
            <mesh ref={meshRef} position={position}>
                <Center>
                    <Text3D
                        font="/fonts/helvetiker_regular.typeface.json"
                        size={size}
                        height={0.2}
                        curveSegments={12}
                        bevelEnabled
                        bevelThickness={0.02}
                        bevelSize={0.02}
                        bevelOffset={0}
                        bevelSegments={5}
                    >
                        {text}
                        <meshStandardMaterial color={color} metalness={0.5} roughness={0.2} />
                    </Text3D>
                </Center>
            </mesh>
        </Float>
    );
}

interface Skills3DSceneProps {
    skills: string[];
}

const Skills3DScene = ({ skills }: Skills3DSceneProps) => {
    const colors = ['#FFD700', '#9945FF', '#14F195', '#FF6B9D', '#7FFF00'];

    const skillPositions = useMemo(() => {
        return skills.slice(0, 15).map((_, index) => {
            const angle = (index / 15) * Math.PI * 2;
            const radius = 3 + Math.random() * 2;
            const x = Math.cos(angle) * radius;
            const y = (Math.random() - 0.5) * 4;
            const z = Math.sin(angle) * radius;
            return [x, y, z] as [number, number, number];
        });
    }, [skills]);

    return (
        <>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            <pointLight position={[-10, -10, -10]} intensity={0.5} color="#FFD700" />

            {skills.slice(0, 15).map((skill, index) => (
                <Skill3DText
                    key={skill}
                    text={skill}
                    position={skillPositions[index]}
                    color={colors[index % colors.length]}
                    size={0.15 + Math.random() * 0.1}
                />
            ))}
        </>
    );
};

interface Skills3DProps {
    skills: string[];
}

const Skills3D = ({ skills }: Skills3DProps) => {
    return (
        <div className="relative w-full h-96 bg-black/5 rounded-lg border-2 border-black overflow-hidden">
            <Canvas
                camera={{ position: [0, 0, 8], fov: 60 }}
                gl={{ antialias: true }}
            >
                <Skills3DScene skills={skills} />
            </Canvas>
        </div>
    );
};

export default Skills3D;
