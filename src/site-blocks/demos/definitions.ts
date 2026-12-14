// The demo blocks (docs/demos.md): the shared ones, then each demo's own. Import-free apart from relative .ts imports.
// A demo moves as one folder: delete its two lines here (and in components.tsx) and its CSS line in demos.css.
import type { AnyBlockDefinition } from "../../blocks/schema.ts";
import { demoFormDefinition } from "./shared/demo-form/definition.ts";
import { demoRibbonDefinition } from "./shared/demo-ribbon/definition.ts";
import { therapyAboutDefinition } from "./therapy/about/definition.ts";
import { therapyContactDefinition } from "./therapy/contact/definition.ts";
import { therapyFeesDefinition } from "./therapy/fees/definition.ts";
import { therapyFooterDefinition } from "./therapy/footer/definition.ts";
import { therapyHeaderDefinition } from "./therapy/header/definition.ts";
import { therapyHeroDefinition } from "./therapy/hero/definition.ts";
import { therapyLetterDefinition } from "./therapy/letter/definition.ts";
import { therapyMomentsDefinition } from "./therapy/moments/definition.ts";
import { therapyQuestionsDefinition } from "./therapy/questions/definition.ts";
import { therapyStepsDefinition } from "./therapy/steps/definition.ts";

import { homeServicesHeaderDefinition } from "./home-services/header/definition.ts";
import { homeServicesHeroDefinition } from "./home-services/hero/definition.ts";
import { homeServicesLeadDefinition } from "./home-services/lead/definition.ts";
import { homeServicesRoomDefinition } from "./home-services/room/definition.ts";
import { homeServicesStepsDefinition } from "./home-services/steps/definition.ts";
import { homeServicesShowroomDefinition } from "./home-services/showroom/definition.ts";
import { homeServicesTrustDefinition } from "./home-services/trust/definition.ts";
import { homeServicesWarrantyDefinition } from "./home-services/warranty/definition.ts";
import { homeServicesFaqDefinition } from "./home-services/faq/definition.ts";
import { homeServicesEstimateDefinition } from "./home-services/estimate/definition.ts";
import { homeServicesFooterDefinition } from "./home-services/footer/definition.ts";

const shared: AnyBlockDefinition[] = [demoRibbonDefinition, demoFormDefinition];

const therapy: AnyBlockDefinition[] = [
  therapyHeaderDefinition,
  therapyHeroDefinition,
  therapyMomentsDefinition,
  therapyLetterDefinition,
  therapyStepsDefinition,
  therapyAboutDefinition,
  therapyFeesDefinition,
  therapyQuestionsDefinition,
  therapyContactDefinition,
  therapyFooterDefinition,
];

const homeServices: AnyBlockDefinition[] = [
  homeServicesHeaderDefinition,
  homeServicesHeroDefinition,
  homeServicesLeadDefinition,
  homeServicesRoomDefinition,
  homeServicesStepsDefinition,
  homeServicesShowroomDefinition,
  homeServicesTrustDefinition,
  homeServicesWarrantyDefinition,
  homeServicesFaqDefinition,
  homeServicesEstimateDefinition,
  homeServicesFooterDefinition,
];

export const demoBlockDefinitions: AnyBlockDefinition[] = [...shared, ...therapy, ...homeServices];
