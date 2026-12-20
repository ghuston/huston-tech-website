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
import { fitnessHeaderDefinition } from "./fitness/header/definition.ts";
import { fitnessHeroDefinition } from "./fitness/hero/definition.ts";
import { fitnessBoardDefinition } from "./fitness/board/definition.ts";
import { fitnessDawnDefinition } from "./fitness/dawn/definition.ts";
import { fitnessRoomDefinition } from "./fitness/room/definition.ts";
import { fitnessStepsDefinition } from "./fitness/steps/definition.ts";
import { fitnessCoachesDefinition } from "./fitness/coaches/definition.ts";
import { fitnessPricesDefinition } from "./fitness/prices/definition.ts";
import { fitnessVisitDefinition } from "./fitness/visit/definition.ts";
import { fitnessQuestionsDefinition } from "./fitness/questions/definition.ts";
import { fitnessBookDefinition } from "./fitness/book/definition.ts";
import { fitnessFooterDefinition } from "./fitness/footer/definition.ts";

import { homeServicesHeaderDefinition } from "./home-services/header/definition.ts";
import { homeServicesHeroDefinition } from "./home-services/hero/definition.ts";
import { homeServicesChooserDefinition } from "./home-services/chooser/definition.ts";
import { homeServicesGalleryDefinition } from "./home-services/gallery/definition.ts";
import { homeServicesStepsDefinition } from "./home-services/steps/definition.ts";
import { homeServicesShowroomDefinition } from "./home-services/showroom/definition.ts";
import { homeServicesTrustDefinition } from "./home-services/trust/definition.ts";
import { homeServicesWarrantyDefinition } from "./home-services/warranty/definition.ts";
import { homeServicesFaqDefinition } from "./home-services/faq/definition.ts";
import { homeServicesEstimateDefinition } from "./home-services/estimate/definition.ts";
import { homeServicesFooterDefinition } from "./home-services/footer/definition.ts";
import { engineeringHeaderDefinition } from "./engineering/header/definition.ts";
import { engineeringHeroDefinition } from "./engineering/hero/definition.ts";
import { engineeringBandDefinition } from "./engineering/band/definition.ts";
import { engineeringServicesDefinition } from "./engineering/services/definition.ts";
import { engineeringProcessDefinition } from "./engineering/process/definition.ts";
import { engineeringProjectsDefinition } from "./engineering/projects/definition.ts";
import { engineeringEngineerDefinition } from "./engineering/engineer/definition.ts";
import { engineeringChecklistDefinition } from "./engineering/checklist/definition.ts";
import { engineeringProposalDefinition } from "./engineering/proposal/definition.ts";
import { engineeringFooterDefinition } from "./engineering/footer/definition.ts";
import { bakeryHeaderDefinition } from "./bakery/header/definition.ts";
import { bakeryHeroDefinition } from "./bakery/hero/definition.ts";
import { bakeryBakeDefinition } from "./bakery/bake/definition.ts";
import { bakeryMenuDefinition } from "./bakery/menu/definition.ts";
import { bakeryHoursDefinition } from "./bakery/hours/definition.ts";
import { bakeryOrderDefinition } from "./bakery/order/definition.ts";
import { bakeryPeopleDefinition } from "./bakery/people/definition.ts";
import { bakeryQuestionsDefinition } from "./bakery/questions/definition.ts";
import { bakeryFooterDefinition } from "./bakery/footer/definition.ts";

import { workshopsHeaderDefinition } from "./workshops/header/definition.ts";
import { workshopsHeroDefinition } from "./workshops/hero/definition.ts";
import { workshopsClassesDefinition } from "./workshops/classes/definition.ts";
import { workshopsBookDefinition } from "./workshops/book/definition.ts";
import { workshopsGiftDefinition } from "./workshops/gift/definition.ts";
import { workshopsStepsDefinition } from "./workshops/steps/definition.ts";
import { workshopsStudioDefinition } from "./workshops/studio/definition.ts";
import { workshopsQuestionsDefinition } from "./workshops/questions/definition.ts";
import { workshopsFooterDefinition } from "./workshops/footer/definition.ts";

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
  homeServicesChooserDefinition,
  homeServicesGalleryDefinition,
  homeServicesStepsDefinition,
  homeServicesShowroomDefinition,
  homeServicesTrustDefinition,
  homeServicesWarrantyDefinition,
  homeServicesFaqDefinition,
  homeServicesEstimateDefinition,
  homeServicesFooterDefinition,
];


const fitness: AnyBlockDefinition[] = [
  fitnessHeaderDefinition,
  fitnessHeroDefinition,
  fitnessBoardDefinition,
  fitnessRoomDefinition,
  fitnessDawnDefinition,
  fitnessStepsDefinition,
  fitnessCoachesDefinition,
  fitnessPricesDefinition,
  fitnessVisitDefinition,
  fitnessQuestionsDefinition,
  fitnessBookDefinition,
  fitnessFooterDefinition,
];


const engineering: AnyBlockDefinition[] = [
  engineeringHeaderDefinition,
  engineeringHeroDefinition,
  engineeringBandDefinition,
  engineeringServicesDefinition,
  engineeringProcessDefinition,
  engineeringProjectsDefinition,
  engineeringEngineerDefinition,
  engineeringChecklistDefinition,
  engineeringProposalDefinition,
  engineeringFooterDefinition,
];

const workshops: AnyBlockDefinition[] = [
  workshopsHeaderDefinition,
  workshopsHeroDefinition,
  workshopsClassesDefinition,
  workshopsBookDefinition,
  workshopsGiftDefinition,
  workshopsStepsDefinition,
  workshopsStudioDefinition,
  workshopsQuestionsDefinition,
  workshopsFooterDefinition,
];

const bakery: AnyBlockDefinition[] = [
  bakeryHeaderDefinition,
  bakeryHeroDefinition,
  bakeryBakeDefinition,
  bakeryMenuDefinition,
  bakeryHoursDefinition,
  bakeryOrderDefinition,
  bakeryPeopleDefinition,
  bakeryQuestionsDefinition,
  bakeryFooterDefinition,
];

export const demoBlockDefinitions: AnyBlockDefinition[] = [...shared, ...therapy, ...fitness, ...homeServices, ...engineering, ...workshops, ...bakery];
