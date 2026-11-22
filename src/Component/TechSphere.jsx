"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuRotate3D, LuSparkles, LuMaximize2 } from "react-icons/lu";

/**
 * 3D Interactive Tech Stack Sphere / Globe Component
 * - 3D Wireframe sphere rendered via high-performance HTML5 Canvas
 * - Orbiting floating skill pill badges with 3D depth, perspective, and lighting
 * - Mouse drag & mobile touch swipe with momentum inertia
 * - Auto-rotation with hover deceleration
 * - IntersectionObserver to pause when out of view
 */
export default function TechSphere({ skillsData = [] }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameId = useRef(null);
  const isVisibleRef = useRef(true);

  // Flatten skills from categories if provided, with their category info
  const allSkills = useMemo(() => {
    if (!skillsData || skillsData.length === 0) return [];
    const list = [];
    skillsData.forEach((cat) => {
      cat.skills.forEach((skill) => {
        list.push({
          ...skill,
          category: cat.title,
          categoryIcon: cat.icon,
        });
      });
    });
    return list;
  }, [skillsData]);

  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 700, height: 600 });

  // 3D physics state stored in refs for 60fps loop without re-triggering React renders
  const stateRef = useRef({
    rotX: 0.15,
    rotY: 0.25,
    velX: 0.002,
    velY: 0.003,
    targetVelX: 0.002,
    targetVelY: 0.003,
    lastMouseX: 0,
    lastMouseY: 0,
    isMouseDown: false,
    hovered: false,
    radius: 205,
    wireframeRadius: 150,
    isMobile: false,
  });

  // Calculate Fibonacci sphere 3D positions for all skills
  const skillsWithCoords = useMemo(() => {
    const total = allSkills.length;
    if (total === 0) return [];

    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    return allSkills.map((skill, i) => {
      // Fibonacci distribution across the sphere
      const theta = 2 * Math.PI * i / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / total);

      // Base unit sphere coordinates (radius = 1)
      const x0 = Math.sin(phi) * Math.cos(theta);
      const y0 = Math.cos(phi);
      const z0 = Math.sin(phi) * Math.sin(theta);

      return {
        ...skill,
        id: `${skill.name}-${i}`,
        basePos: { x: x0, y: y0, z: z0 },
      };
    });
  }, [allSkills]);

  // Keep responsive radius synchronized with container size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth || 700;
        const isMobile = w < 520;
        const isTablet = w >= 520 && w < 768;

        // Container height: mobile 420px, tablet 490px, desktop 580px
        const h = isMobile ? 420 : isTablet ? 490 : 580;
        setDimensions({ width: w, height: h });

        // Radius: on mobile (~340-360px width), a radius of 95px leaves ~75px margin on left and right!
        // This ensures even the widest badge ("Jupyter Notebook" / "Visual Studio") NEVER overflows the container!
        const baseRadius = isMobile
          ? Math.round(Math.min(w * 0.26, 100))
          : isTablet
          ? 145
          : 205;

        stateRef.current.radius = baseRadius;
        stateRef.current.wireframeRadius = Math.round(baseRadius * 0.74);
        stateRef.current.isMobile = isMobile;
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Window-level mouseup/touchend listener to safely release drag outside container
  useEffect(() => {
    const handleGlobalUp = () => {
      if (stateRef.current.isMouseDown) {
        stateRef.current.isMouseDown = false;
        setIsDragging(false);
      }
    };

    window.addEventListener("mouseup", handleGlobalUp);
    window.addEventListener("touchend", handleGlobalUp);
    return () => {
      window.removeEventListener("mouseup", handleGlobalUp);
      window.removeEventListener("touchend", handleGlobalUp);
    };
  }, []);

  // Performance: Pause animation when scrolled out of view
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Main 3D Animation & Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Generate wireframe sphere longitude and latitude geometry points
    const latLines = 10;
    const lonLines = 16;
    const segmentsPerLine = 32;

    const latCircles = [];
    for (let i = 1; i < latLines; i++) {
      const lat = (Math.PI * i) / latLines - Math.PI / 2;
      const r = Math.cos(lat);
      const y = Math.sin(lat);
      const points = [];
      for (let j = 0; j <= segmentsPerLine; j++) {
        const lon = (2 * Math.PI * j) / segmentsPerLine;
        points.push({
          x: r * Math.cos(lon),
          y: y,
          z: r * Math.sin(lon),
        });
      }
      latCircles.push(points);
    }

    const lonMeridians = [];
    for (let i = 0; i < lonLines; i++) {
      const lon = (2 * Math.PI * i) / lonLines;
      const points = [];
      for (let j = 0; j <= segmentsPerLine; j++) {
        const lat = (Math.PI * j) / segmentsPerLine - Math.PI / 2;
        points.push({
          x: Math.cos(lat) * Math.cos(lon),
          y: Math.sin(lat),
          z: Math.cos(lat) * Math.sin(lon),
        });
      }
      lonMeridians.push(points);
    }

    // Geodesic triangulation cross-links for the high-tech mesh look in the screenshot
    const meshDots = [];
    for (let i = 1; i < latLines; i += 2) {
      const lat = (Math.PI * i) / latLines - Math.PI / 2;
      const r = Math.cos(lat);
      const y = Math.sin(lat);
      for (let j = 0; j < lonLines; j += 2) {
        const lon = (2 * Math.PI * j) / lonLines;
        meshDots.push({
          x: r * Math.cos(lon),
          y: y,
          z: r * Math.sin(lon),
        });
      }
    }

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      if (!isVisibleRef.current) {
        animFrameId.current = requestAnimationFrame(render);
        return;
      }

      const state = stateRef.current;
      const dpr = window.devicePixelRatio || 1;
      const width = dimensions.width;
      const height = dimensions.height;

      // Handle canvas resolution
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Physics update
      if (!state.isMouseDown) {
        // Friction decay towards idle drift
        state.velX += (state.targetVelX - state.velX) * 0.04;
        state.velY += (state.targetVelY - state.velY) * 0.04;
      }

      // If hovering a skill, gently slow down rotation
      const speedFactor = state.hovered ? 0.2 : 1.0;
      state.rotX += state.velX * speedFactor;
      state.rotY += state.velY * speedFactor;

      const cosX = Math.cos(state.rotX);
      const sinX = Math.sin(state.rotX);
      const cosY = Math.cos(state.rotY);
      const sinY = Math.sin(state.rotY);

      // 3D rotation projection function
      const project = (p, radius) => {
        // Rotate around Y-axis
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;

        // Rotate around X-axis
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const R = radius;
        const x3 = x1 * R;
        const y3 = y2 * R;
        const z3 = z2 * R;

        // Camera perspective
        const perspective = 850;
        const rawScale = perspective / (perspective - z3);
        const maxScale = state.isMobile ? 1.08 : 1.22;
        const scale = Math.min(maxScale, Math.max(0.68, rawScale));
        const screenX = width / 2 + x3 * scale;
        const screenY = height / 2 + y3 * scale;

        return {
          x: screenX,
          y: screenY,
          z: z3,
          scale: scale,
          alpha: (z3 + R) / (2 * R), // 0 in far back, 1 in front
        };
      };

      // 1. Draw glowing wireframe globe
      const wfRadius = state.wireframeRadius;

      // Draw latitude circles
      latCircles.forEach((circle) => {
        ctx.beginPath();
        let started = false;
        let avgZ = 0;

        for (let k = 0; k < circle.length; k++) {
          const pt = project(circle[k], wfRadius);
          avgZ += pt.z;
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        }
        avgZ /= circle.length;
        const normZ = (avgZ + wfRadius) / (2 * wfRadius);
        const strokeAlpha = Math.max(0.06, normZ * 0.35);

        ctx.strokeStyle = `rgba(14, 165, 233, ${strokeAlpha})`;
        ctx.lineWidth = normZ > 0.5 ? 1.0 : 0.6;
        ctx.stroke();
      });

      // Draw longitude meridians
      lonMeridians.forEach((meridian) => {
        ctx.beginPath();
        let started = false;
        let avgZ = 0;

        for (let k = 0; k < meridian.length; k++) {
          const pt = project(meridian[k], wfRadius);
          avgZ += pt.z;
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        }
        avgZ /= meridian.length;
        const normZ = (avgZ + wfRadius) / (2 * wfRadius);
        const strokeAlpha = Math.max(0.05, normZ * 0.3);

        ctx.strokeStyle = `rgba(6, 182, 212, ${strokeAlpha})`;
        ctx.lineWidth = normZ > 0.5 ? 0.9 : 0.5;
        ctx.stroke();
      });

      // Draw glowing intersection points on the wireframe mesh
      meshDots.forEach((dot) => {
        const pt = project(dot, wfRadius);
        if (pt.z > -wfRadius * 0.5) {
          const dotAlpha = Math.max(0.1, pt.alpha * 0.75);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(1, 1.8 * pt.scale), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(56, 189, 248, ${dotAlpha})`;
          ctx.shadowColor = "#38bdf8";
          ctx.shadowBlur = 6;
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        }
      });

      ctx.restore();

      // 2. Update DOM skill pill positions
      const skillRadius = state.radius;
      skillsWithCoords.forEach((skill) => {
        const el = document.getElementById(`skill-tag-${skill.id}`);
        if (!el) return;

        const pt = project(skill.basePos, skillRadius);
        const isHovered = hoveredSkill === skill.name;

        // Front vs back visibility
        const isBack = pt.z < -skillRadius * 0.6;
        const normZ = (pt.z + skillRadius) / (2 * skillRadius); // 0 (back) to 1 (front)

        // Depth perspective calculation
        const scaleVal = isHovered
          ? pt.scale * 1.12
          : Math.max(state.isMobile ? 0.65 : 0.72, pt.scale * (state.isMobile ? 0.9 : 0.96));
        const opacityVal = isHovered
          ? 1
          : isBack
          ? Math.max(0.25, normZ * 0.55)
          : Math.min(1, Math.max(0.45, normZ * 1.05));

        // Contained local z-index (strictly 1 to 25, never leaks outside container)
        const zIndexVal = isHovered ? 25 : Math.round(normZ * 18) + 1;

        el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0px) translate(-50%, -50%) scale(${scaleVal})`;
        el.style.opacity = opacityVal;
        el.style.zIndex = zIndexVal;
        el.style.filter = "none";
      });

      animFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      isRunning = false;
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
    };
  }, [dimensions, skillsWithCoords, hoveredSkill]);

  /* ================= Interactive Drag Handlers ================= */
  const handleMouseDown = (e) => {
    stateRef.current.isMouseDown = true;
    stateRef.current.lastMouseX = e.clientX;
    stateRef.current.lastMouseY = e.clientY;
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!stateRef.current.isMouseDown) return;
    const deltaX = e.clientX - stateRef.current.lastMouseX;
    const deltaY = e.clientY - stateRef.current.lastMouseY;

    stateRef.current.rotY += deltaX * 0.005;
    stateRef.current.rotX -= deltaY * 0.005;

    // Set momentary velocity so it keeps spinning smoothly after release
    stateRef.current.velY = deltaX * 0.003;
    stateRef.current.velX = -deltaY * 0.003;

    stateRef.current.lastMouseX = e.clientX;
    stateRef.current.lastMouseY = e.clientY;
  };

  const handleMouseUp = () => {
    stateRef.current.isMouseDown = false;
    setIsDragging(false);
  };

  // Touch Support for Mobile / Tablets
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      stateRef.current.isMouseDown = true;
      stateRef.current.lastMouseX = e.touches[0].clientX;
      stateRef.current.lastMouseY = e.touches[0].clientY;
      setIsDragging(true);
    }
  };

  const handleTouchMove = (e) => {
    if (!stateRef.current.isMouseDown || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - stateRef.current.lastMouseX;
    const deltaY = e.touches[0].clientY - stateRef.current.lastMouseY;

    stateRef.current.rotY += deltaX * 0.006;
    stateRef.current.rotX -= deltaY * 0.006;

    stateRef.current.velY = deltaX * 0.0035;
    stateRef.current.velX = -deltaY * 0.0035;

    stateRef.current.lastMouseX = e.touches[0].clientX;
    stateRef.current.lastMouseY = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    stateRef.current.isMouseDown = false;
    setIsDragging(false);
  };

  return (
    <div className="w-full flex flex-col items-center select-none overflow-hidden px-2 sm:px-0">
      {/* ===== Main 3D Sphere Display Window ===== */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative w-full max-w-5xl rounded-2xl sm:rounded-3xl overflow-hidden border border-sky-950/60 shadow-2xl transition-all duration-300 isolate z-0 transform-gpu ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        } bg-gradient-to-b from-[#070e1e] via-[#040814] to-[#02050d]`}
        style={{
          height: `${dimensions.height}px`,
          WebkitMaskImage: "-webkit-radial-gradient(white, black)",
          transform: "translate3d(0, 0, 0)",
          clipPath: "inset(0 round 1rem)",
          boxShadow:
            "0 25px 60px -15px rgba(2, 6, 23, 0.9), inset 0 0 80px rgba(14, 165, 233, 0.05)",
        }}
      >
        {/* Deep Space Background Atmosphere */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Central Radial Cyan Glow behind Globe */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(14,165,233,0.18)_0%,_rgba(6,182,212,0.06)_40%,_transparent_75%)]" />

          {/* Subtle Grid Lines matching screenshot */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          {/* Ambient Corner Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_45%,_#02050d_95%)]" />
        </div>

        {/* Top Hint Bar */}
        <div className="absolute top-3 sm:top-4 left-4 sm:left-6 right-4 sm:right-6 flex items-center justify-between text-xs text-slate-400 z-10 pointer-events-none">
          <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-900/80 border border-slate-800/80 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full backdrop-blur-md">
            <LuRotate3D className="text-cyan-400 text-xs sm:text-sm animate-spin-slow" />
            <span className="font-medium text-slate-300 text-[11px] sm:text-xs">
              Interactive 3D Sphere
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-slate-400/80 bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-800/60">
            <LuSparkles className="text-cyan-400 text-xs" />
            <span>Click & Drag to rotate in 3D</span>
          </div>
        </div>

        {/* 3D Wireframe Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* 3D Orbiting Skill Pill Badges */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {skillsWithCoords.map((skill) => (
            <div
              key={skill.id}
              id={`skill-tag-${skill.id}`}
              onMouseEnter={() => {
                setHoveredSkill(skill.name);
                stateRef.current.hovered = true;
              }}
              onMouseLeave={() => {
                setHoveredSkill(null);
                stateRef.current.hovered = false;
              }}
              className="absolute top-0 left-0 pointer-events-auto will-change-transform transition-colors duration-200 cursor-pointer group"
              style={{
                transformOrigin: "center center",
              }}
            >
              <div
                className={`flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3.5 sm:py-1.5 md:px-4 md:py-2 rounded-full border transition-all duration-300 backdrop-blur-md ${
                  hoveredSkill === skill.name
                    ? "bg-[#0b1933] border-cyan-400 text-cyan-200 shadow-[0_0_20px_rgba(6,182,212,0.6)]"
                    : "bg-[#091222]/90 border-slate-700/70 text-slate-100 shadow-[0_4px_16px_rgba(0,0,0,0.4)] group-hover:border-cyan-500/80 group-hover:text-white"
                }`}
              >
                {/* Tech Icon */}
                <span
                  className={`text-xs sm:text-base md:text-lg transition-transform duration-200 ${
                    hoveredSkill === skill.name ? "scale-110" : ""
                  } ${skill.color || "text-cyan-400"}`}
                >
                  {skill.icon}
                </span>

                {/* Tech Label */}
                <span className="font-semibold text-[10px] sm:text-xs md:text-sm tracking-wide whitespace-nowrap">
                  {skill.name}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Hint */}
        <div className="absolute bottom-3 sm:bottom-4 inset-x-0 flex justify-center items-center pointer-events-none z-10 px-4">
          <p className="text-[10px] sm:text-xs text-slate-400/90 bg-[#070e1e]/85 border border-slate-800/80 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full backdrop-blur-md shadow-lg text-center">
            Hover to pause • Drag freely to inspect stack
          </p>
        </div>
      </div>
    </div>
  );
}
