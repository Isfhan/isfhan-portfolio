"use client";

import { useEffect, useState, useRef } from 'react';

interface Particle {
    id: number;
    x: number;
    y: number;
    size: number;
    color: string;
    opacity: number;
    velocity: { x: number; y: number };
}

const MouseFollower = () => {
    const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);
    const [particles, setParticles] = useState<Particle[]>([]);
    const particleIdRef = useRef(0);
    const animationFrameRef = useRef<number>();

    const colors = ['#FFD700', '#9945FF', '#14F195', '#FF6B9D', '#00D4FF'];

    useEffect(() => {
        let lastParticleTime = 0;
        const particleInterval = 20; // Create particles every 20ms (more frequent!)

        const handleMouseMove = (e: MouseEvent) => {
            setCursorPosition({ x: e.clientX, y: e.clientY });

            // Create MULTIPLE particles on mouse move for more pops!
            const currentTime = Date.now();
            if (currentTime - lastParticleTime > particleInterval) {
                const particlesToCreate = 3; // Create 3 particles at once!
                const newParticles: Particle[] = [];

                for (let i = 0; i < particlesToCreate; i++) {
                    const angle = (Math.PI * 2 * i) / particlesToCreate;
                    const speed = Math.random() * 3 + 2;

                    newParticles.push({
                        id: particleIdRef.current++,
                        x: e.clientX,
                        y: e.clientY,
                        size: Math.random() * 10 + 6, // Larger particles
                        color: colors[Math.floor(Math.random() * colors.length)],
                        opacity: 1,
                        velocity: {
                            x: Math.cos(angle) * speed,
                            y: Math.sin(angle) * speed,
                        },
                    });
                }

                setParticles((prev) => [...prev, ...newParticles]);
                lastParticleTime = currentTime;
            }

            // Check if hovering over interactive elements
            const target = e.target as HTMLElement;
            const isInteractive =
                target.tagName === 'A' ||
                target.tagName === 'BUTTON' ||
                target.closest('a') !== null ||
                target.closest('button') !== null ||
                target.classList.contains('cursor-pointer');
            setIsHovering(isInteractive);
        };

        const animateParticles = () => {
            setParticles((prev) => {
                return prev
                    .map((particle) => ({
                        ...particle,
                        x: particle.x + particle.velocity.x,
                        y: particle.y + particle.velocity.y,
                        velocity: {
                            x: particle.velocity.x * 0.98, // Slow down over time
                            y: particle.velocity.y * 0.98,
                        },
                        opacity: particle.opacity - 0.015, // Slower fade for longer trails
                    }))
                    .filter((particle) => particle.opacity > 0);
            });

            animationFrameRef.current = requestAnimationFrame(animateParticles);
        };

        window.addEventListener('mousemove', handleMouseMove);
        animationFrameRef.current = requestAnimationFrame(animateParticles);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, []);

    return (
        <>
            {/* Custom Cursor */}
            <div
                className="pointer-events-none fixed z-[9999] mix-blend-difference transition-transform duration-100"
                style={{
                    left: `${cursorPosition.x}px`,
                    top: `${cursorPosition.y}px`,
                    transform: `translate(-50%, -50%) scale(${isHovering ? 1.5 : 1})`,
                }}
            >
                {/* Outer ring */}
                <div
                    className={`border-2 rounded-full transition-all duration-300 ${isHovering ? 'border-white w-12 h-12' : 'border-brutal-yellow w-8 h-8'
                        }`}
                />
                {/* Inner dot */}
                <div
                    className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ${isHovering ? 'bg-white w-2 h-2' : 'bg-brutal-cyan w-1.5 h-1.5'
                        }`}
                />
            </div>

            {/* Particle Trail */}
            <div className="pointer-events-none fixed inset-0 z-[9998]">
                {particles.map((particle) => (
                    <div
                        key={particle.id}
                        className="absolute rounded-full"
                        style={{
                            left: `${particle.x}px`,
                            top: `${particle.y}px`,
                            width: `${particle.size}px`,
                            height: `${particle.size}px`,
                            backgroundColor: particle.color,
                            opacity: particle.opacity,
                            transform: 'translate(-50%, -50%)',
                            boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
                        }}
                    />
                ))}
            </div>
        </>
    );
};

export default MouseFollower;
