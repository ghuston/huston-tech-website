// The components for the demo blocks, keyed by block type (docs/demos.md). Same order as definitions.ts.
import type { BlockComponent } from "@/blocks/types";
import { DemoFormBlock } from "./shared/demo-form/DemoFormBlock";
import { DemoRibbonBlock } from "./shared/demo-ribbon/DemoRibbonBlock";
import { TherapyAboutBlock } from "./therapy/about/TherapyAboutBlock";
import { TherapyContactBlock } from "./therapy/contact/TherapyContactBlock";
import { TherapyFeesBlock } from "./therapy/fees/TherapyFeesBlock";
import { TherapyFooterBlock } from "./therapy/footer/TherapyFooterBlock";
import { TherapyHeaderBlock } from "./therapy/header/TherapyHeaderBlock";
import { TherapyHeroBlock } from "./therapy/hero/TherapyHeroBlock";
import { TherapyLetterBlock } from "./therapy/letter/TherapyLetterBlock";
import { TherapyMomentsBlock } from "./therapy/moments/TherapyMomentsBlock";
import { TherapyQuestionsBlock } from "./therapy/questions/TherapyQuestionsBlock";
import { TherapyStepsBlock } from "./therapy/steps/TherapyStepsBlock";
import { FitnessHeaderBlock } from "./fitness/header/FitnessHeaderBlock";
import { FitnessHeroBlock } from "./fitness/hero/FitnessHeroBlock";
import { FitnessBoardBlock } from "./fitness/board/FitnessBoardBlock";
import { FitnessDawnBlock } from "./fitness/dawn/FitnessDawnBlock";
import { FitnessRoomBlock } from "./fitness/room/FitnessRoomBlock";
import { FitnessStepsBlock } from "./fitness/steps/FitnessStepsBlock";
import { FitnessCoachesBlock } from "./fitness/coaches/FitnessCoachesBlock";
import { FitnessPricesBlock } from "./fitness/prices/FitnessPricesBlock";
import { FitnessVisitBlock } from "./fitness/visit/FitnessVisitBlock";
import { FitnessQuestionsBlock } from "./fitness/questions/FitnessQuestionsBlock";
import { FitnessBookBlock } from "./fitness/book/FitnessBookBlock";
import { FitnessFooterBlock } from "./fitness/footer/FitnessFooterBlock";

import { HomeServicesHeaderBlock } from "./home-services/header/HomeServicesHeaderBlock";
import { HomeServicesHeroBlock } from "./home-services/hero/HomeServicesHeroBlock";
import { HomeServicesChooserBlock } from "./home-services/chooser/HomeServicesChooserBlock";
import { HomeServicesGalleryBlock } from "./home-services/gallery/HomeServicesGalleryBlock";
import { HomeServicesStepsBlock } from "./home-services/steps/HomeServicesStepsBlock";
import { HomeServicesShowroomBlock } from "./home-services/showroom/HomeServicesShowroomBlock";
import { HomeServicesTrustBlock } from "./home-services/trust/HomeServicesTrustBlock";
import { HomeServicesWarrantyBlock } from "./home-services/warranty/HomeServicesWarrantyBlock";
import { HomeServicesFaqBlock } from "./home-services/faq/HomeServicesFaqBlock";
import { HomeServicesEstimateBlock } from "./home-services/estimate/HomeServicesEstimateBlock";
import { HomeServicesFooterBlock } from "./home-services/footer/HomeServicesFooterBlock";
import { EngineeringHeaderBlock } from "./engineering/header/EngineeringHeaderBlock";
import { EngineeringHeroBlock } from "./engineering/hero/EngineeringHeroBlock";
import { EngineeringBandBlock } from "./engineering/band/EngineeringBandBlock";
import { EngineeringServicesBlock } from "./engineering/services/EngineeringServicesBlock";
import { EngineeringProcessBlock } from "./engineering/process/EngineeringProcessBlock";
import { EngineeringProjectsBlock } from "./engineering/projects/EngineeringProjectsBlock";
import { EngineeringEngineerBlock } from "./engineering/engineer/EngineeringEngineerBlock";
import { EngineeringChecklistBlock } from "./engineering/checklist/EngineeringChecklistBlock";
import { EngineeringProposalBlock } from "./engineering/proposal/EngineeringProposalBlock";
import { EngineeringFooterBlock } from "./engineering/footer/EngineeringFooterBlock";
import { WorkshopsHeaderBlock } from "./workshops/header/WorkshopsHeaderBlock";
import { WorkshopsHeroBlock } from "./workshops/hero/WorkshopsHeroBlock";
import { WorkshopsClassesBlock } from "./workshops/classes/WorkshopsClassesBlock";
import { WorkshopsBookBlock } from "./workshops/book/WorkshopsBookBlock";
import { WorkshopsGiftBlock } from "./workshops/gift/WorkshopsGiftBlock";
import { WorkshopsStepsBlock } from "./workshops/steps/WorkshopsStepsBlock";
import { WorkshopsStudioBlock } from "./workshops/studio/WorkshopsStudioBlock";
import { WorkshopsQuestionsBlock } from "./workshops/questions/WorkshopsQuestionsBlock";
import { WorkshopsFooterBlock } from "./workshops/footer/WorkshopsFooterBlock";
import { BakeryHeaderBlock } from "./bakery/header/BakeryHeaderBlock";
import { BakeryHeroBlock } from "./bakery/hero/BakeryHeroBlock";
import { BakeryBakeBlock } from "./bakery/bake/BakeryBakeBlock";
import { BakeryMenuBlock } from "./bakery/menu/BakeryMenuBlock";
import { BakeryHoursBlock } from "./bakery/hours/BakeryHoursBlock";
import { BakeryOrderBlock } from "./bakery/order/BakeryOrderBlock";
import { BakeryPeopleBlock } from "./bakery/people/BakeryPeopleBlock";
import { BakeryQuestionsBlock } from "./bakery/questions/BakeryQuestionsBlock";
import { BakeryFooterBlock } from "./bakery/footer/BakeryFooterBlock";

export const demoBlockComponents: Record<string, BlockComponent> = {
  "demo-ribbon": DemoRibbonBlock,
  "demo-form": DemoFormBlock,
  "therapy-header": TherapyHeaderBlock,
  "therapy-hero": TherapyHeroBlock,
  "therapy-moments": TherapyMomentsBlock,
  "therapy-letter": TherapyLetterBlock,
  "therapy-steps": TherapyStepsBlock,
  "therapy-about": TherapyAboutBlock,
  "therapy-fees": TherapyFeesBlock,
  "therapy-questions": TherapyQuestionsBlock,
  "therapy-contact": TherapyContactBlock,
  "therapy-footer": TherapyFooterBlock,
  "home-services-header": HomeServicesHeaderBlock,
  "home-services-hero": HomeServicesHeroBlock,
  "home-services-chooser": HomeServicesChooserBlock,
  "home-services-gallery": HomeServicesGalleryBlock,
  "home-services-steps": HomeServicesStepsBlock,
  "home-services-showroom": HomeServicesShowroomBlock,
  "home-services-trust": HomeServicesTrustBlock,
  "home-services-warranty": HomeServicesWarrantyBlock,
  "home-services-faq": HomeServicesFaqBlock,
  "home-services-estimate": HomeServicesEstimateBlock,
  "home-services-footer": HomeServicesFooterBlock,
  "fitness-header": FitnessHeaderBlock,
  "fitness-hero": FitnessHeroBlock,
  "fitness-board": FitnessBoardBlock,
  "fitness-room": FitnessRoomBlock,
  "fitness-dawn": FitnessDawnBlock,
  "fitness-steps": FitnessStepsBlock,
  "fitness-coaches": FitnessCoachesBlock,
  "fitness-prices": FitnessPricesBlock,
  "fitness-visit": FitnessVisitBlock,
  "fitness-questions": FitnessQuestionsBlock,
  "fitness-book": FitnessBookBlock,
  "fitness-footer": FitnessFooterBlock,
  "engineering-header": EngineeringHeaderBlock,
  "engineering-hero": EngineeringHeroBlock,
  "engineering-band": EngineeringBandBlock,
  "engineering-services": EngineeringServicesBlock,
  "engineering-process": EngineeringProcessBlock,
  "engineering-projects": EngineeringProjectsBlock,
  "engineering-engineer": EngineeringEngineerBlock,
  "engineering-checklist": EngineeringChecklistBlock,
  "engineering-proposal": EngineeringProposalBlock,
  "engineering-footer": EngineeringFooterBlock,
  "workshops-header": WorkshopsHeaderBlock,
  "workshops-hero": WorkshopsHeroBlock,
  "workshops-classes": WorkshopsClassesBlock,
  "workshops-book": WorkshopsBookBlock,
  "workshops-gift": WorkshopsGiftBlock,
  "workshops-steps": WorkshopsStepsBlock,
  "workshops-studio": WorkshopsStudioBlock,
  "workshops-questions": WorkshopsQuestionsBlock,
  "workshops-footer": WorkshopsFooterBlock,
  "bakery-header": BakeryHeaderBlock,
  "bakery-hero": BakeryHeroBlock,
  "bakery-bake": BakeryBakeBlock,
  "bakery-menu": BakeryMenuBlock,
  "bakery-hours": BakeryHoursBlock,
  "bakery-order": BakeryOrderBlock,
  "bakery-people": BakeryPeopleBlock,
  "bakery-questions": BakeryQuestionsBlock,
  "bakery-footer": BakeryFooterBlock,
};
