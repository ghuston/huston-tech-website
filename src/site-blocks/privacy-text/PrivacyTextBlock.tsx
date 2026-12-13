import { Container } from "@/components/hl/Container";
import { TextLink } from "@/components/hl/TextLink";
import { Text } from "@/components/ui/Text";
import { Marked } from "@/edit-mode/Marked";
import { BUSINESS_KEY } from "@/edit-mode/doc-keys";
import { docMark, field } from "@/edit-mode/markers";
import { getBusiness } from "@/lib/settings";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { privacyTextDefinition } from "./definition";

export function PrivacyTextBlock({ content }: BlockProps<ContentOf<typeof privacyTextDefinition.fields>>) {
  const email = getBusiness().email.trim();
  return (
    <section>
      <Container>
        <div className="max-w-measure space-y-5 text-body">
          <p>
            <Marked mark={field("/body")}>{content.body}</Marked>{" "}
            {email ? (
              <span {...docMark(BUSINESS_KEY)}>
                <TextLink inline href={`mailto:${email}`} mark={field("/email")}>
                  {email}
                </TextLink>
              </span>
            ) : null}
            . <Marked mark={field("/lastUpdated")}>
              <Text>{content.lastUpdated}</Text>
            </Marked>
          </p>
        </div>
      </Container>
    </section>
  );
}
