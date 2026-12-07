"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  FaCloudArrowDown,
  FaStar,
  FaCodeFork,
  FaUsers,
  FaShieldHalved,
  FaDatabase,
  FaCodeCompare,
  FaFileZipper,
  FaFileExcel,
  FaLock,
} from "react-icons/fa6";

const STATS_BY_PROJECT = {
  "react-flexi-datatable": [
    {
      icon: FaCloudArrowDown,
      bg: "bg-sky-50",
      text: "text-sky-600",
      value: "700+",
      label: "Downloads",
    },
    {
      icon: FaStar,
      bg: "bg-amber-50",
      text: "text-amber-500",
      value: "120+",
      label: "Stars",
    },
    {
      icon: FaCodeFork,
      bg: "bg-indigo-50",
      text: "text-indigo-500",
      value: "10+",
      label: "Forks",
    },
    {
      icon: FaUsers,
      bg: "bg-blue-50",
      text: "text-blue-500",
      value: "2+",
      label: "Contributors",
    },
    {
      icon: FaShieldHalved,
      bg: "bg-emerald-50",
      text: "text-emerald-500",
      value: "MIT",
      label: "License",
    },
  ],
  "db-compare-studio": [
    {
      icon: FaDatabase,
      bg: "bg-sky-50",
      text: "text-sky-600",
      value: "6 Engines",
      label: "SQL & MongoDB",
    },
    {
      icon: FaCodeCompare,
      bg: "bg-indigo-50",
      text: "text-indigo-500",
      value: "Same & Cross",
      label: "DB Comparison",
    },
    {
      icon: FaFileZipper,
      bg: "bg-amber-50",
      text: "text-amber-500",
      value: "4 Formats",
      label: "SQL, JSON, NDJSON, ZIP",
    },
    {
      icon: FaFileExcel,
      bg: "bg-emerald-50",
      text: "text-emerald-500",
      value: "XLSX & CSV",
      label: "Report Exports",
    },
    {
      icon: FaLock,
      bg: "bg-blue-50",
      text: "text-blue-500",
      value: "100%",
      label: "Offline In-Memory",
    },
  ],
};

export default function OpenSourceStats({
  activeProject = "react-flexi-datatable",
}) {
  const stats =
    STATS_BY_PROJECT[activeProject] || STATS_BY_PROJECT["react-flexi-datatable"];

  return (
    <motion.div
      key={activeProject}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl py-6 px-6 sm:px-10 shadow-sm border border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-center"
    >
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        const isLast = idx === stats.length - 1;
        return (
          <div
            key={stat.label}
            className={`flex items-center justify-center gap-3 ${
              isLast ? "col-span-2 sm:col-span-1" : ""
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.text} flex items-center justify-center text-xl shrink-0`}
            >
              <Icon />
            </div>
            <div className="text-left">
              <div className="text-lg sm:text-xl font-bold text-slate-900">
                {stat.value}
              </div>
              <div className="text-xs text-slate-500 font-medium">
                {stat.label}
              </div>
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}
