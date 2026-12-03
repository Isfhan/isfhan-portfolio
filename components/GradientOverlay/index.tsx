"use client";

const GradientOverlay = () => {
    return (
        <>
            {/* Main gradient overlay */}
            <div
                className="fixed inset-0 pointer-events-none"
                style={{
                    zIndex: -25,
                    background: `
                        radial-gradient(circle at 20% 20%, rgba(153, 69, 255, 0.08) 0%, transparent 50%),
                        radial-gradient(circle at 80% 80%, rgba(255, 215, 0, 0.06) 0%, transparent 50%),
                        radial-gradient(circle at 50% 50%, rgba(20, 241, 149, 0.05) 0%, transparent 70%),
                        linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.02) 100%)
                    `,
                }}
            />

            {/* Animated gradient orbs */}
            <div className="fixed inset-0 pointer-events-none" style={{ zIndex: -24 }}>
                <div
                    className="absolute w-96 h-96 rounded-full blur-3xl opacity-20 animate-pulse"
                    style={{
                        top: '10%',
                        left: '10%',
                        background: 'radial-gradient(circle, rgba(153, 69, 255, 0.3) 0%, transparent 70%)',
                        animation: 'float 20s ease-in-out infinite',
                    }}
                />
                <div
                    className="absolute w-96 h-96 rounded-full blur-3xl opacity-20 animate-pulse"
                    style={{
                        bottom: '10%',
                        right: '10%',
                        background: 'radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%)',
                        animation: 'float 25s ease-in-out infinite reverse',
                        animationDelay: '5s',
                    }}
                />
                <div
                    className="absolute w-96 h-96 rounded-full blur-3xl opacity-15 animate-pulse"
                    style={{
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        background: 'radial-gradient(circle, rgba(20, 241, 149, 0.3) 0%, transparent 70%)',
                        animation: 'float 30s ease-in-out infinite',
                        animationDelay: '10s',
                    }}
                />
            </div>

            {/* CSS for animations */}
            <style jsx>{`
                @keyframes float {
                    0%, 100% {
                        transform: translate(0, 0) scale(1);
                    }
                    33% {
                        transform: translate(30px, -30px) scale(1.1);
                    }
                    66% {
                        transform: translate(-20px, 20px) scale(0.9);
                    }
                }
            `}</style>
        </>
    );
};

export default GradientOverlay;
