import React from "react";
import { Code2, Database } from "lucide-react";
import { FaJava } from "react-icons/fa";
import {
  SiReact,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiMysql,
  SiMongodb,
  SiTailwindcss,
  SiVite,
  SiGit,
  SiGithub,
  SiPython
} from "react-icons/si";

export interface SkillIconMeta {
  component: React.ComponentType<{ className?: string }>;
  color: string;
}

const ICON_MAP: Record<string, SkillIconMeta> = {
  java: { component: FaJava, color: '#F89820' },
  javascript: { component: SiJavascript, color: '#F7DF1E' },
  js: { component: SiJavascript, color: '#F7DF1E' },
  python: { component: SiPython, color: '#3776AB' },
  html: { component: SiHtml5, color: '#E34F26' },
  html5: { component: SiHtml5, color: '#E34F26' },
  css: { component: SiCss, color: '#1572B6' },
  css3: { component: SiCss, color: '#1572B6' },
  react: { component: SiReact, color: '#61DAFB' },
  reactjs: { component: SiReact, color: '#61DAFB' },
  node: { component: SiNodedotjs, color: '#339933' },
  nodejs: { component: SiNodedotjs, color: '#339933' },
  express: { component: SiExpress, color: '#7F7F7F' },
  postgresql: { component: SiPostgresql, color: '#4169E1' },
  postgres: { component: SiPostgresql, color: '#4169E1' },
  mysql: { component: SiMysql, color: '#4479A1' },
  mongodb: { component: SiMongodb, color: '#47A248' },
  mongo: { component: SiMongodb, color: '#47A248' },
  tailwind: { component: SiTailwindcss, color: '#06B6D4' },
  tailwindcss: { component: SiTailwindcss, color: '#06B6D4' },
  vite: { component: SiVite, color: '#646CFF' },
  git: { component: SiGit, color: '#F05032' },
  github: { component: SiGithub, color: '#6e5494' },
  sql: { component: Database, color: '#00758F' },
};

const FALLBACK: SkillIconMeta = {
  component: Code2,
  color: '#3b82f6',
};

export function getSkillIconMeta(iconString: string): SkillIconMeta {
  const normalized = iconString.toLowerCase().trim();
  return ICON_MAP[normalized] || FALLBACK;
}

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
