import type { Post } from "./types";
import { post as rajasthanMortgageStampDutyCalculator2026 } from "./rajasthan-mortgage-stamp-duty-calculator-2026";
import { post as msmeStampDutyConcessionRajasthan } from "./msme-stamp-duty-concession-rajasthan";
import { post as payStampDutyOnlineEgrasRajasthan } from "./pay-stamp-duty-online-egras-rajasthan";
import { post as documentsRequiredMortgageRegistrationRajasthan } from "./documents-required-mortgage-registration-rajasthan";
import { post as furtherChargeAdditionalLoanStampDutyRajasthan } from "./further-charge-additional-loan-stamp-duty-rajasthan";
import { post as rajasthanMortgageStampDutyNotificationsCirculars } from "./rajasthan-mortgage-stamp-duty-notifications-circulars";

export const POSTS: Post[] = [
  rajasthanMortgageStampDutyCalculator2026,
  msmeStampDutyConcessionRajasthan,
  payStampDutyOnlineEgrasRajasthan,
  documentsRequiredMortgageRegistrationRajasthan,
  furtherChargeAdditionalLoanStampDutyRajasthan,
  rajasthanMortgageStampDutyNotificationsCirculars,
].sort((a, b) => b.meta.date.localeCompare(a.meta.date));

export function getPostBySlug(slug: string): Post | undefined {
  return POSTS.find((p) => p.meta.slug === slug);
}

export function getFeaturedPost(): Post | undefined {
  return POSTS.find((p) => p.meta.featured) ?? POSTS[0];
}

export type { Post, PostMeta, PostFaqItem } from "./types";
