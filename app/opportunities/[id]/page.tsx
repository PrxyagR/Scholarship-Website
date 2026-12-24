/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getOpportunityCost,
  getOpportunityFormat,
  getOpportunityStatus,
  opportunities,
} from '../../data/opportunities';
import { typeMeta } from '../../components/opportunity-card';
import { SaveOpportunityButton } from '../../components/save-opportunity-button';
import { Eyebrow, SiteFooter, SiteHeader, displayDate } from '../../components/site-chrome';
import { MapleWatermark, MapleLeafIcon } from '../../components/brand-motif';
import { getSavedOpportunityState } from '@/lib/saved-opportunities';
import { getPublishedRoleOpportunities } from '@/lib/role-submissions';
import { catalogToday, hasPassedDeadline } from '../../data/catalog-filters';

export const dynamic = 'force-dynamic';

type OpportunityPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return opportunities.map((opportunity) => ({ id: opportunity.id }));
}

export async function generateMetadata({ params }: OpportunityPageProps): Promise<Metadata> {
  const { id } = await params;
  const catalog = [...opportunities, ...(await getPublishedRoleOpportunities())];
  const opportunity = catalog.find((item) => item.id === id);

  if (!opportunity) {
    return {
      title: 'Opportunity not found | MaplePath',
      description: 'This MaplePath opportunity could not be found.',
    };
  }

  const title = `${opportunity.title} | MaplePath`;
  return {
    title,
    description: opportunity.summary,
    alternates: { canonical: `/opportunities/${id}` },
    openGraph: {
      title,
      description: opportunity.summary,
      type: 'article',
      images: [],
    },
    twitter: {
      card: 'summary',
      title,
      description: opportunity.summary,
      images: [],
    },
  };
}

export default async function OpportunityDetailPage({ params }: OpportunityPageProps) {
  const { id } = await params;
  const catalog = [...opportunities, ...(await getPublishedRoleOpportunities())];
  const opportunity = catalog.find((item) => item.id === id);

  if (!opportunity) notFound();

  const deadlinePassed = hasPassedDeadline(opportunity, catalogToday());
  const meta = typeMeta[opportunity.type];
  const { user, savedIds } = await getSavedOpportunityState();

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="detail-page-container">
        {/* Back Link */}
        <a className="detail-back-link" href="/opportunities">
          <span aria-hidden="true">←</span> Back to all opportunities
        </a>

        <div className="detail-layout-grid">
          {/* Main Content */}
          <div className="detail-main-content relative overflow-hidden">
            <MapleWatermark className="right-0 top-0 w-80 h-96 text-[var(--spruce-primary)]" opacity={0.04} />
            <div className="card-top-row relative z-10" style={{ justifyContent: 'flex-start', gap: '8px' }}>
              <span className={`card-type-badge ${meta.badgeClass}`}>
                <span aria-hidden="true">{meta.icon}</span>
                {meta.label}
              </span>
              {opportunity.featured && (
                <span className="card-featured-pill">Featured</span>
              )}
              <div className="card-top-actions">
                <SaveOpportunityButton
                  opportunityId={opportunity.id}
                  opportunityTitle={opportunity.title}
                  initialSaved={savedIds.includes(opportunity.id)}
                  isAuthenticated={Boolean(user)}
                  returnTo={`/opportunities/${opportunity.id}`}
                />
              </div>
            </div>

            <h1>{opportunity.title}</h1>
            <p className="detail-provider-heading">{opportunity.provider}</p>

            <p className="detail-lead-summary">{opportunity.summary}</p>

            {/* Metadata 3-Box Row */}
            <div className="detail-meta-cards-row">
              <div className="detail-meta-col">
                <span className="detail-meta-label">Location / Access</span>
                <span className="detail-meta-value">{opportunity.locationLabel}</span>
                <span className="detail-meta-hint">
                  {opportunity.city} · {opportunity.province}
                </span>
              </div>
              <div className="detail-meta-col">
                <span className="detail-meta-label">Grade Eligibility</span>
                <span className="detail-meta-value">Grades {opportunity.grades.join(' · ')}</span>
                <span className="detail-meta-hint">Canadian high school students</span>
              </div>
              <div className="detail-meta-col">
                <span className="detail-meta-label">Application Timeline</span>
                <span className="detail-meta-value">{opportunity.deadline.label}</span>
                <span className="detail-meta-hint">
                  {opportunity.deadline.kind === 'rolling'
                    ? 'Rolling review cycle'
                    : 'Check official page for exact cutoff'}{' '}
                  · {getOpportunityStatus(opportunity, deadlinePassed)} · {getOpportunityCost(opportunity)} · {getOpportunityFormat(opportunity)}
                </span>
              </div>
            </div>

            {/* Eligibility Section */}
            <div className="detail-section-block">
              <Eyebrow>Eligibility & Requirements</Eyebrow>
              <p className="detail-eligibility-text">{opportunity.eligibility}</p>
            </div>

            {/* Study Focus Section */}
            <div className="detail-section-block">
              <Eyebrow>Field of Study</Eyebrow>
              <div className="card-tags-row" style={{ marginTop: '8px' }}>
                {opportunity.studyFocus.map((focus) => (
                  <span className="card-focus-tag" key={focus}>
                    {focus}
                  </span>
                ))}
              </div>
            </div>

            {/* Apply Action Box */}
            <div className="detail-apply-box">
              <a
                className="primary-button"
                href={opportunity.applyUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open official application page for ${opportunity.title}`}
              >
                Open official program page <span aria-hidden="true">↗</span>
              </a>
              <p className="detail-apply-disclaimer">
                {deadlinePassed
                  ? 'The listed deadline has passed. Check the organizer’s page for another application cycle.'
                  : 'Confirm the current rules, deadline, and registration instructions on the organizer’s website.'}
              </p>
              {opportunity.eligibilityUrl && opportunity.eligibilityUrl !== opportunity.applyUrl ? (
                <a className="text-link" href={opportunity.eligibilityUrl} target="_blank" rel="noreferrer">
                  Read official eligibility rules <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="detail-sidebar-wrap">
            <div className="detail-sidebar-card">
              <span className="eyebrow" style={{ marginBottom: '8px' }}>
                Verification checks
              </span>
              <div className="sidebar-check-item">
                <span className="sidebar-check-icon" aria-hidden="true">
                  ✓
                </span>
                <div>
                  <strong>Direct Official Link</strong>
                  <span>Links to verified organizer portal</span>
                </div>
              </div>
              {opportunity.travelRequired ? (
                <div className="sidebar-check-item">
                  <span className="sidebar-check-icon" aria-hidden="true">✈</span>
                  <div>
                    <strong>Travel note</strong>
                    <span>Travel may be required for a finalist event or placement.</span>
                  </div>
                </div>
              ) : null}
              <div className="sidebar-check-item">
                <span className="sidebar-check-icon flex items-center justify-center text-[var(--maple-primary)]" aria-hidden="true">
                  <MapleLeafIcon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <strong>Canada Accessible</strong>
                  <span>{opportunity.locationLabel}</span>
                </div>
              </div>
              <div className="sidebar-check-item">
                <span className="sidebar-check-icon" aria-hidden="true">
                  ✓
                </span>
                <div>
                  <strong>Recently Reviewed</strong>
                  <span>Verified {displayDate(opportunity.lastVerified)}</span>
                </div>
              </div>
            </div>

            <div className="detail-sidebar-card" style={{ background: 'var(--paper-subtle)' }}>
              <span className="eyebrow" style={{ marginBottom: '8px' }}>
                Helpful Tips
              </span>
              <p style={{ fontSize: '13px', color: 'var(--ink-soft)', lineHeight: 1.55 }}>
                Bookmark the official link and calendar the deadline early. If a school nomination or teacher reference is required, reach out to your counselor at least 3 weeks before the cutoff date.
              </p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
