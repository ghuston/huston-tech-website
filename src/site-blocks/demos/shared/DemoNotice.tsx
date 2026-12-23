import { chrome } from "@/content/chrome";
import { NOTICE_KEY } from "@/edit-mode/doc-keys";
import { docMark, field } from "@/edit-mode/markers";
import { Marked } from "@/edit-mode/Marked";
import { noticeToShow } from "@/lib/chrome-view";
import type { NoticeData } from "@/settings/notice";
import { siteConfig } from "../../../../site.config";

/** The sample site's own announcement: one line under the ribbon, in the demo's colors, while it has words and its last day has not passed. */
export function DemoNotice({ notice: own }: { notice: NoticeData }) {
  const notice = noticeToShow(own, siteConfig.business.timeZone, new Date());
  if (notice === null) return null;
  return (
    <section aria-label={chrome.noticeLabel} className="demo-notice" {...docMark(NOTICE_KEY)}>
      <p>
        <Marked mark={field("/text")}>{notice.text}</Marked>
      </p>
    </section>
  );
}
