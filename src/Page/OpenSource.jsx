"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiCheck, FiCode, FiDatabase } from "react-icons/fi";
import OpenSourceHero from "../Component/OpenSourceHero";
import OpenSourceStats from "../Component/OpenSourceStats";
import OpenSourceFeatures from "../Component/OpenSourceFeatures";

const PROJECTS = [
  {
    id: "react-flexi-datatable",
    label: "react-flexi-datatable",
    badge: "v1.0.5",
    icon: FiCode,
  },
  {
    id: "db-compare-studio",
    label: "DB Compare Studio",
    badge: "Multi-DB",
    icon: FiDatabase,
  },
];

export default function OpenSource() {
  const [toastMessage, setToastMessage] = useState("");
  const [activeProject, setActiveProject] = useState("react-flexi-datatable");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 2500);
  };

  return (
    <div className="w-full min-h-screen bg-sky-50 text-slate-800 text-base text-left font-sans pb-20 overflow-x-hidden">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 bg-[#0F2648] text-white px-5 py-3 rounded-xl shadow-xl border border-sky-500/30 flex items-center gap-2 text-sm font-medium"
          >
            <FiCheck className="text-emerald-400 text-lg" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Open Source Project Switcher */}
      <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24 2xl:px-32 pt-6 sm:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-100 pb-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-500">
            <span>Open Source Projects</span>
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-700">
              {PROJECTS.length}
            </span>
          </div>

          <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-blue-100 bg-white p-1.5 shadow-sm">
            {PROJECTS.map((project) => {
              const Icon = project.icon;
              const isActive = activeProject === project.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setActiveProject(project.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-[#0B2144] text-white shadow-sm"
                      : "text-slate-600 hover:bg-sky-50 hover:text-[#0B2144]"
                  }`}
                >
                  <Icon
                    className={`text-sm ${
                      isActive ? "text-sky-300" : "text-blue-500"
                    }`}
                  />
                  <span>{project.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? "bg-[#183460] text-sky-200"
                        : "bg-blue-50 text-blue-600"
                    }`}
                  >
                    {project.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-width Open Source Hero Section */}
      <OpenSourceHero activeProject={activeProject} />

      {/* Stats and Feature Explorer */}
      <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24 2xl:px-32 space-y-12 pt-8">
        <OpenSourceStats activeProject={activeProject} />
        <OpenSourceFeatures activeProject={activeProject} />
      </div>
    </div>
  );
}
