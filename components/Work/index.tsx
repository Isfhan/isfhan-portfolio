"use client";

import { useState } from "react";
import { Briefcase, Calendar } from "lucide-react";
import { portfolioData } from "@/lib/data";

const Work = () => {
  const { work: workExperiences } = portfolioData;
  const colors = ["bg-brutal-yellow", "bg-brutal-purple", "bg-brutal-cyan", "bg-brutal-pink", "bg-brutal-green"];

  return (
    <section id="work" className="scroll-mt-20">
      <div className="mb-12 text-center">
        <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase inline-block border-b-4 border-brutal-yellow pb-2">
          Work Experience
        </h2>
      </div>

      <div className="space-y-12">
        {workExperiences.map((work, index) => {
          const colorClass = colors[index % colors.length];
          return (
            <WorkCard3D
              key={index}
              work={work}
              colorClass={colorClass}
              index={index}
            />
          );
        })}
      </div>
    </section>
  );
};

// 3D Work Card Component
interface WorkCard3DProps {
  work: typeof portfolioData.work[0];
  colorClass: string;
  index: number;
}

const WorkCard3D = ({ work, colorClass, index }: WorkCard3DProps) => {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateXValue = ((y - centerY) / centerY) * -10;
    const rotateYValue = ((x - centerX) / centerX) * 10;

    setRotateX(rotateXValue);
    setRotateY(rotateYValue);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setIsHovered(false);
  };

  return (
    <div
      className="group relative animate-fade-in-up"
      style={{
        animationDelay: `${index * 0.1}s`,
        perspective: '1000px'
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="relative bg-white border-2 border-black p-0 transition-all duration-300 ease-out cursor-pointer"
        style={{
          transform: isHovered
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02) translateZ(20px)`
            : 'rotateX(0deg) rotateY(0deg) scale(1) translateZ(0px)',
          boxShadow: isHovered
            ? `${rotateY * 2}px ${rotateX * 2}px 0px rgba(0,0,0,1), ${rotateY * 4}px ${rotateX * 4}px 0px rgba(0,0,0,0.3)`
            : '4px 4px 0px rgba(0,0,0,1)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Colored Header */}
        <div className={`${colorClass} p-4 border-b-2 border-black flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4`}>
          <h3 className="text-xl font-black text-black uppercase tracking-tight">
            {work.title}
          </h3>
          <div className="flex items-center gap-2 text-sm font-bold text-black bg-white px-3 py-1 border-2 border-black shadow-brutal-sm">
            <Calendar className="w-4 h-4" />
            {work.period}
          </div>
        </div>

        <div className="p-6">
          <p className="text-black font-medium leading-relaxed text-lg">
            {work.description}
          </p>
        </div>

        {/* 3D Depth Layer */}
        <div
          className="absolute inset-0 bg-black -z-10 transition-all duration-300"
          style={{
            transform: isHovered
              ? `translateZ(-20px) translateX(${rotateY * 0.5}px) translateY(${rotateX * 0.5}px)`
              : 'translateZ(-10px)',
            opacity: isHovered ? 0.5 : 0.3,
          }}
        />
      </div>
    </div>
  );
};

export default Work;
