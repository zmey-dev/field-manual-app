import React, { useState } from 'react';

interface AccordionItem {
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
}

export default function Accordion({ items, allowMultiple = false }: AccordionProps) {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const toggle = (index: number) => {
    setOpenItems(prev => {
      const next = new Set(allowMultiple ? prev : []);
      if (prev.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <div className="space-y-2">
      {items.map((item, index) => {
        const isOpen = openItems.has(index);
        return (
          <div key={index} className="border border-warmGray-100 rounded-calm overflow-hidden">
            <button
              onClick={() => toggle(index)}
              className="w-full flex items-center justify-between px-5 py-4 text-left bg-white hover:bg-warmGray-50 transition-colors"
              aria-expanded={isOpen}
            >
              <span className="font-medium text-warmGray-800">{item.title}</span>
              <svg
                className={`w-5 h-5 text-warmGray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {isOpen && (
              <div className="px-5 py-4 bg-warmGray-50/50 border-t border-warmGray-100 fade-in">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
