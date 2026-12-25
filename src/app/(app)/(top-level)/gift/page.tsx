import { buildMetadata } from "@/lib/seo";
import { storefrontText as text } from "@/lib/ui-text";
import Gift from "@/services/app/page/gift";

export const metadata = buildMetadata({
  title: text.pages.gift,
  description:
    "세 가지, 여섯 가지, 열두 가지 차를 종이나 무명 보자기로 싸 드려요.",
  path: "/gift",
});

export default function Page() {
  return <Gift />;
}
