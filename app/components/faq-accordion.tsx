'use client';

import { useState } from 'react';

interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

const FAQS: FaqItem[] = [
  {
    category: 'Access & Cost',
    question: 'Is MaplePath free?',
    answer:
      'Yes. Anyone can browse the directory. A free account lets you save listings, build a roadmap, and track applications. Some organizers charge a fee for their program or contest. Use the Cost filter to find free options.',
  },
  {
    category: 'Verification',
    question: 'How do you verify legitimacy and deadlines?',
    answer:
      'Listings link to the organizer and show when MaplePath last reviewed them. Check the organizer’s instructions before applying, since dates, fees, and eligibility can change.',
  },
  {
    category: 'Younger Grades',
    question: 'Are there realistic opportunities for Grade 9 and Grade 10 students?',
    answer:
      'Yes. Try the Grade 9 or Grade 10 filter to find math contests, local youth councils, and summer programs. Check any age or school requirements in the listing.',
  },
  {
    category: 'Student Tools',
    question: 'How do the Roadmap and Calendar export features work?',
    answer:
      'Sign in to build and save a roadmap. Your dashboard lets you track progress and write private notes for saved opportunities. Download an .ics file from the dashboard and import it into your calendar to add upcoming deadlines.',
  },
  {
    category: 'Submissions',
    question: 'Can student-led clubs and nonprofits list their opportunities?',
    answer:
      'Yes. Sign in and use “Suggest a role” to submit an opportunity with a link to the organizer. Suggestions stay private while they’re reviewed.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex((current) => (current === idx ? null : idx));
  };

  return (
    <div className="w-full divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] shadow-sm">
      {FAQS.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx} className="group transition-colors">
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className="flex w-full items-start justify-between gap-4 p-5 sm:p-6 text-left focus:outline-none focus-visible:bg-[var(--surface-sunken)]"
            >
              <div className="flex flex-col gap-1 pr-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--spruce-primary)]">
                  {faq.category}
                </span>
                <span className="font-serif text-base sm:text-lg font-bold text-[var(--ink-strong)] group-hover:text-[var(--maple-primary)] transition-colors">
                  {faq.question}
                </span>
              </div>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--ink-muted)] transition-all duration-200 ${
                  isOpen ? 'rotate-180 bg-[var(--spruce-primary)] text-white border-transparent' : 'group-hover:border-[var(--spruce-light)]'
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>
            {isOpen && (
              <div className="px-5 pb-6 sm:px-6 text-sm sm:text-base leading-relaxed text-[var(--ink-body)] animate-fadeIn">
                <p className="border-t border-[var(--border-subtle)]/60 pt-4">
                  {faq.answer}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
