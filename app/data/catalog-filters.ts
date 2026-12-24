import type { Opportunity, StudyFocus } from './opportunities';

// Keep a date-only listing available until its calendar day ends in Canada.
export function catalogToday(now = new Date()) {
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  return ['year', 'month', 'day'].map((part) => date.find(({ type }) => type === part)?.value).join('-');
}

export function hasPassedDeadline(opportunity: Opportunity, today: string) {
  return opportunity.deadline.kind === 'date'
    && Boolean(opportunity.deadline.date && opportunity.deadline.date < today);
}

export function matchesProvince(opportunity: Opportunity, province: string) {
  if (province === 'Online / worldwide') {
    return opportunity.province === province || opportunity.locationMode !== 'Canada';
  }
  return opportunity.province === province;
}

export function matchesStudyFocus(opportunity: Opportunity, focus: StudyFocus) {
  return opportunity.studyFocus.includes(focus) || opportunity.studyFocus.includes('Any field');
}
