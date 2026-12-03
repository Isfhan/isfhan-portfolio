"use client";

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Grid3D() {
    const gridRef = useRef<THREE.GridHelper>(null);

    useFrame((state) => {
        if (!gridRef.current) return;
        const time = state.clock.getElapsedTime();

        // Animate the grid position - smooth flowing
        gridRef.current.position.z = (time * 2) % 20 - 10;
    });

    return (
        <>
            <gridHelper ref={gridRef} args={[50, 50, '#14F195', '#FFD700']} rotation={[0, 0, 0]} />
            <gridHelper args={[50, 50, '#FFD700', '#14F195']} rotation={[0, 0, 0]} position={[0, 0, -20]} />
            <gridHelper args={[50, 50, '#14F195', '#FFD700']} rotation={[0, 0, 0]} position={[0, 0, -40]} />
        </>
    );
}

const PerspectiveGrid = () => {
    return (
        <div className="fixed inset-0 pointer-events-none opacity-[0.06]" style={{ zIndex: -10 }}>
            <Canvas
                camera={{ position: [0, 10, 0], fov: 75, rotation: [-Math.PI / 2.5, 0, 0] }}
                gl={{ antialias: true, alpha: true }}
                style={{ background: 'transparent' }}
            >
                <Grid3D />
            </Canvas>
        </div>
    );
};

export default PerspectiveGrid;
