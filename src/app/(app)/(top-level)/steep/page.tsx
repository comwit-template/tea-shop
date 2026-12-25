import { buildMetadata } from "@/lib/seo";
import { storefrontText as text } from "@/lib/ui-text";
import Steep from "@/services/app/page/steep";

export const metadata = buildMetadata({
  title: text.pages.steep,
  description:
    "차를 고르면 알맞은 물 온도와 시간이 맞춰져요. 휴대폰을 켜 두면 다 우린 때를 알려 드려요.",
  path: "/steep",
});

export default function Page() {
  return <Steep />;
}
