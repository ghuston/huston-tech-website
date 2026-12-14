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
};
