import { buildMetadata } from "@/lib/seo";
import Products from "@/services/app/page/products";

export const metadata = buildMetadata({
  title: "차",
  description:
    "녹차, 우롱과 홍차, 꽃과 곡물차. 차마다 물 온도와 우리는 시간을 적어 두었어요.",
  path: "/products",
});

export default function Page() {
  return <Products />;
}
