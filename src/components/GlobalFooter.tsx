import React from "react";

interface GlobalFooterProps {
  sectionNumber?: string;
  sectionName?: string;
  centerText?: string;
  rightText?: string;
}

export default function GlobalFooter({ 
  sectionNumber = "09", 
  sectionName = "CONTACT SECTION", 
  centerText = "LET'S BUILD SOMETHING MEANINGFUL", 
  rightText = "GET IN TOUCH" 
}: GlobalFooterProps) {
  return (
    <footer className="w-full py-4 border-t border-[var(--border-footer)] bg-[var(--background-app)] relative z-10 -mx-4 sm:-mx-8 lg:-mx-12 px-4 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-3 items-center gap-4 text-[var(--text-footer)] font-mono text-xs uppercase tracking-widest">
        <span className="text-left">{sectionNumber} // {sectionName}</span>
        <span className="text-center">{centerText}</span>
        <span className="text-right">{rightText}</span>
      </div>
    </footer>
  );
}
