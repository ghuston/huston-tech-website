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

export const demoBlockDefinitions: AnyBlockDefinition[] = [...shared, ...therapy];
