import React from "react";

interface SectionDividerProps {
  sectionNumber: string;
  sectionName: string;
  centerText: string;
  rightText: string;
}

export default function SectionDivider({ sectionNumber, sectionName, centerText, rightText }: SectionDividerProps) {
  return (
    <footer className="mt-auto mb-4 py-3 border-t border-[var(--border-footer)]">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-[var(--text-footer)] font-mono text-xs uppercase tracking-widest">
        <span>{sectionNumber} // {sectionName}</span>
        <span>{centerText}</span>
        <span className="text-right">{rightText}</span>
      </div>
    </footer>
  );
}
