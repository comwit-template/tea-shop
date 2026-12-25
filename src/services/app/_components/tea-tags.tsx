"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ALL_PRODUCTS } from "@/lib/shopping";
import { useCatalog } from "@/services/app/state/catalog";
import { Paper } from "./tea-tag";

const LENGTHS = [0.5, 1, 0.15, 0.75, 0.3, 0.9];

/** 선물 묶음에 든 차. 짧은 실에 이름표만 매단다. 파는 차와 이름이 같으면 그 차로 이어진다. */
export function TeaTags({ names, label }: { names: string[]; label: string }) {
  const items = useCatalog((s) => s.list.suspend(ALL_PRODUCTS)).data.items;
  if (!names.length) return null;
  return (
    <ul className="qk-hang" aria-label={label}>
      {names.map((name, index) => {
        const tea = items.find((item) => item.name === name);
        return (
          <li
            key={name}
            style={
              { "--length": LENGTHS[index % LENGTHS.length] } as CSSProperties
            }
          >
            <i className="qk-string" aria-hidden="true" />
            {tea ? (
              <Link className="qk-tag" href={`/products/${tea.id}`}>
                <Paper name={name} />
              </Link>
            ) : (
              <span className="qk-tag">
                <Paper name={name} />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
