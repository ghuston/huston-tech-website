import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoForm } from "../../shared/on-demand";
import type { homeServicesEstimateDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function HomeServicesEstimateBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof homeServicesEstimateDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="hs-section hs-estimate-section">
      <div className="hs-wide">
        <div className="hs-estimate" data-arrive="rise">
          <div className="hs-estimate-words">
            <h2 id={headingId} className="hs-h2" {...field("/heading")}>
              {content.heading.replace(/-/g, "\u2011")}
            </h2>
            <p className="hs-p" {...field("/intro")}>
              {content.intro}
            </p>
            <p className="hs-bigphone">
              <a href={content.phone.href} {...linkProps(content.phone.href)}>
                <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
              </a>
            </p>
            <h3 className="hs-h3" {...field("/nextHeading")}>
              {content.nextHeading}
            </h3>
            <ol className="hs-next">
              {content.next.map((step, index) => (
                <li key={index} {...field(`/next/${index}/text`)}>
                  {step.text}
                </li>
              ))}
            </ol>
          </div>
          <div className="hs-estimate-card">
            <DemoForm fields={content.fields} submitLabel={content.submitLabel} successTitle={content.successTitle} successBody={content.successBody} />
          </div>
        </div>
      </div>
    </section>
  );
}
