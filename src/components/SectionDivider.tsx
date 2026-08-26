import React from "react";

interface SectionDividerProps {
  sectionNumber: string;
  sectionName: string;
  centerText: string;
  rightText: string;
}

export default function SectionDivider({ sectionNumber, sectionName, centerText, rightText }: SectionDividerProps) {
  return (
    <footer className="w-full py-4 border-t border-[var(--border-footer)]">
      <div className="grid grid-cols-3 items-center gap-4 text-[var(--text-footer)] font-mono text-xs uppercase tracking-widest">
        <span className="text-left">{sectionNumber} // {sectionName}</span>
        <span className="text-center">{centerText}</span>
        <span className="text-right">{rightText}</span>
      </div>
    </footer>
  );
}
