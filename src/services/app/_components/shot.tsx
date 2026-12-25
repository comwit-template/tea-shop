import { cn } from "@/lib/utils/cn";
import type { ImageAsset } from "@/lib/image";

/** 상품 사진. 차는 1:1, 선물은 4:5 처럼 사진이 가진 비율 그대로 놓는다. */
export function Shot({
  image,
  eager,
  full,
  className,
}: {
  image: ImageAsset | null | undefined;
  eager?: boolean;
  /** 작은 사진 대신 원본을 쓴다. 큰 자리에만. */
  full?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("qk-shot", className)} aria-hidden="true">
      {image && (
        <img
          src={full ? image.url : (image.thumb ?? image.url)}
          width={image.width}
          height={image.height}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      )}
    </span>
  );
}

/** 장바구니와 주문의 작은 사진. */
export const Thumb = ({ image }: { image: ImageAsset | null | undefined }) => (
  <Shot image={image} className="qk-thumb" />
);
