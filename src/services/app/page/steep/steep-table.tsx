"use client";
import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { isTea, minuteLabel, STRENGTHS, STRENGTH_TEXT } from "@/lib/steep";

/** 차마다 물 온도와 우리는 시간. */
export function SteepTable({ products }: { products: ProductView[] }) {
  const teas = products.filter(isTea);
  if (!teas.length) return null;
  return (
    <section className="qk-times">
      <h2>물 온도와 시간</h2>
      <p>뜨거운 물에 데지 않게 조심하세요.</p>
      <table>
        <thead>
          <tr>
            <th scope="col">차</th>
            <th scope="col">물</th>
            {STRENGTHS.map((name) => (
              <th key={name} scope="col">
                {STRENGTH_TEXT[name]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {teas.map((tea) => (
            <tr key={tea.id}>
              <th scope="row">
                <Link href={`/products/${tea.id}`}>{tea.name}</Link>
              </th>
              <td>{tea.detail.steep.temperature}도</td>
              {STRENGTHS.map((name) => (
                <td key={name}>{minuteLabel(tea.detail.steep[name])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
