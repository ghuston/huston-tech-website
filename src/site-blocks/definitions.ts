// This site's own blocks. See README.md in this folder. The template ships this list empty and never changes it, so a
// template update leaves the site's blocks alone.
import type { AnyBlockDefinition } from "../blocks/schema.ts";
import { pageHeroDefinition } from "./page-hero/definition.ts";
import { closingCallDefinition } from "./closing-call/definition.ts";
import { homeHeroDefinition } from "./home-hero/definition.ts";
import { homeInstallingDefinition } from "./home-installing/definition.ts";
import { homeDoorsDefinition } from "./home-doors/definition.ts";
import { tryShowcaseDefinition } from "./try-showcase/definition.ts";
import { homeWhyDefinition } from "./home-why/definition.ts";
import { homeProofDefinition } from "./home-proof/definition.ts";
import { homeAboutDefinition } from "./home-about/definition.ts";
import { blogLinkDefinition } from "./blog-link/definition.ts";
import { homeSamplesDefinition } from "./home-samples/definition.ts";
import { contactPanelDefinition } from "./contact-panel/definition.ts";
import { contactNextDefinition } from "./contact-next/definition.ts";
import { privacyTextDefinition } from "./privacy-text/definition.ts";
import { insightsIndexDefinition } from "./insights-index/definition.ts";
import { textSectionDefinition } from "./text-section/definition.ts";
import { textStackDefinition } from "./text-stack/definition.ts";
import { dotSectionDefinition } from "./dot-section/definition.ts";
import { aboutIntroDefinition } from "./about-intro/definition.ts";
import { artSectionDefinition } from "./art-section/definition.ts";
import { processStepsDefinition } from "./process-steps/definition.ts";
import { stepListSectionDefinition } from "./step-list-section/definition.ts";
import { systemsDemoDefinition } from "./systems-demo/definition.ts";
import { sectionNavDefinition } from "./section-nav/definition.ts";
import { readingGuideDefinition } from "./reading-guide/definition.ts";
import { servicesWebsitesDefinition } from "./services-websites/definition.ts";
import { serviceListDefinition } from "./service-list/definition.ts";
import { serviceGroupsDefinition } from "./service-groups/definition.ts";
import { faqListDefinition } from "./faq-list/definition.ts";
import { caseStudiesDefinition } from "./case-studies/definition.ts";
import { agencySnapshotsDefinition } from "./agency-snapshots/definition.ts";
import { demosIndexDefinition } from "./demos-index/definition.ts";
import { appsSetupDefinition } from "./apps-setup/definition.ts";
import { pastWorkCardsDefinition } from "./past-work-cards/definition.ts";
import { textColumnsDefinition } from "./text-columns/definition.ts";
import { peoplePairDefinition } from "./people-pair/definition.ts";
import { outsideWorkDefinition } from "./outside-work/definition.ts";
import { demoBlockDefinitions } from "./demos/definitions.ts";

export const siteBlocks: AnyBlockDefinition[] = [
  pageHeroDefinition,
  closingCallDefinition,
  homeHeroDefinition,
  homeInstallingDefinition,
  homeDoorsDefinition,
  tryShowcaseDefinition,
  homeWhyDefinition,
  homeProofDefinition,
  homeAboutDefinition,
  homeSamplesDefinition,
  blogLinkDefinition,
  contactPanelDefinition,
  contactNextDefinition,
  privacyTextDefinition,
  insightsIndexDefinition,
  textSectionDefinition,
  textStackDefinition,
  dotSectionDefinition,
  aboutIntroDefinition,
  artSectionDefinition,
  processStepsDefinition,
  stepListSectionDefinition,
  systemsDemoDefinition,
  sectionNavDefinition,
  readingGuideDefinition,
  servicesWebsitesDefinition,
  serviceListDefinition,
  serviceGroupsDefinition,
  faqListDefinition,
  caseStudiesDefinition,
  agencySnapshotsDefinition,
  demosIndexDefinition,
  ...demoBlockDefinitions,
  appsSetupDefinition,
  pastWorkCardsDefinition,
  textColumnsDefinition,
  peoplePairDefinition,
  outsideWorkDefinition,
];
