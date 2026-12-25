"use client";
import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Textarea } from "@/lib/components/ui/textarea";
import { TextField } from "@/lib/components/ui/text-field";
import type { ProductDetail, ProductInput } from "@/lib/commerce";
import { brewColor, STRENGTH_DEPTH } from "@/lib/steep";
import { ImageField } from "@/services/admin/_components";

type Table = ProductDetail["table"];
type Steep = NonNullable<ProductDetail["steep"]>;
const tableToText = ({ columns, rows }: Table) =>
  [columns, ...rows]
    .filter((row) => row.length)
    .map((row) => row.join("\t"))
    .join("\n");
/** 엑셀에서 붙여 넣은 탭이 있으면 탭으로, 없으면 쉼표로 나눈다(1,000 같은 숫자를 지킨다). */
const textToTable = (text: string): Pick<Table, "columns" | "rows"> => {
  const separator = text.includes("\t") ? "\t" : ",";
  const [columns = [], ...rows] = text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => line.split(separator).map((cell) => cell.trim()));
  return { columns, rows };
};
const replace = <T,>(items: T[], index: number, patch: Partial<T>) =>
  items.map((item, i) => (i === index ? { ...item, ...patch } : item));
const without = <T,>(items: T[], index: number) =>
  items.filter((_, i) => i !== index);
function swap<T>(items: T[], index: number, other: number) {
  const next = [...items];
  [next[index], next[other]] = [next[other], next[index]];
  return next;
}

/** 물을 처음 적을 때의 값. */
const NEW_STEEP: Steep = {
  temperature: 90,
  light: 60,
  normal: 120,
  strong: 180,
  color: "#d9b25a",
  water: "물 200ml",
  amount: "티백 1개",
};

/** 상세페이지 본문: 영어 이름, 우리는 방법과 물색, 잎, 맛, 카페인, 선물에 든 차, 큰 사진과 글, 상품 정보, 표, 안내. 비운 칸은 화면에 나오지 않는다. */
export function DetailEditor({
  draft,
  onChange,
}: {
  draft: ProductInput;
  onChange(draft: ProductInput): void;
}) {
  const { scenes, swatches, facts, table, notice } = draft.detail;
  const { label, steep, leaf, tastes, caffeine, teas } = draft.detail;
  const [tableText, setTableText] = useState(() => tableToText(table));
  const [teaText, setTeaText] = useState(() => teas.join(", "));
  const update = (patch: Partial<ProductDetail>) =>
    onChange({ ...draft, detail: { ...draft.detail, ...patch } });
  const optionValues = [
    ...new Set(
      draft.skus.flatMap((sku) => sku.options.map((option) => option.value)),
    ),
  ].filter((value) => value && !swatches.some((s) => s.value === value));

  return (
    <div className="space-y-8">
      <TextField
        label="영어 이름"
        helperText="상세에서 상품명 아래에 작게 나옵니다."
      >
        <Input
          value={label}
          maxLength={30}
          placeholder="light oolong"
          onChange={(event) => update({ label: event.target.value })}
        />
      </TextField>

      <Group title="우리는 방법">
        {steep ? (
          <SteepFields
            steep={steep}
            onChange={(patch) => update({ steep: { ...steep, ...patch } })}
            onRemove={() => update({ steep: null })}
          />
        ) : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => update({ steep: NEW_STEEP })}
          >
            물 온도와 시간 적기
          </Button>
        )}
        <p className="text-body-sm text-muted-foreground">
          적어 두면 첫 화면의 실에 걸 수 있고, 당기면 이 시간과 물색으로
          우러납니다. 다구나 선물처럼 우리지 않는 상품은 비워 두세요.
        </p>
      </Group>

      <TextField label="마른 잎" helperText="생김새를 한두 문장으로 적습니다.">
        <Textarea
          rows={2}
          maxLength={200}
          value={leaf}
          onChange={(event) => update({ leaf: event.target.value })}
        />
      </TextField>

      <Group title="맛">
        {tastes.map((item, index) => (
          <div key={index} className="grid grid-cols-[1fr_2fr_auto] gap-3">
            <Input
              aria-label={`맛 ${index + 1} 이름`}
              placeholder="향"
              maxLength={20}
              value={item.name}
              onChange={(event) =>
                update({
                  tastes: replace(tastes, index, { name: event.target.value }),
                })
              }
              required
            />
            <Input
              aria-label={`맛 ${index + 1} 설명`}
              placeholder="한 문장"
              maxLength={120}
              value={item.text}
              onChange={(event) =>
                update({
                  tastes: replace(tastes, index, { text: event.target.value }),
                })
              }
            />
            <IconButton
              label={`맛 ${index + 1} 제거`}
              onClick={() => update({ tastes: without(tastes, index) })}
            >
              <Trash2 />
            </IconButton>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={tastes.length >= 6}
          onClick={() =>
            update({ tastes: [...tastes, { name: "", text: "" }] })
          }
        >
          맛 추가
        </Button>
        <p className="text-body-sm text-muted-foreground">
          다이어트, 해독, 숙면, 면역처럼 효능으로 읽히는 말은 일반 식품에 쓸 수
          없습니다(식품표시광고법). 맛과 향만 적어 주세요.
        </p>
      </Group>

      <TextField
        label="카페인"
        helperText="한 잔에 든 양을 시험 성적서대로 적습니다. 비우면 나오지 않습니다."
      >
        <Input
          value={caffeine}
          maxLength={120}
          onChange={(event) => update({ caffeine: event.target.value })}
        />
      </TextField>

      <TextField
        label="묶음에 든 차"
        helperText="선물 묶음에만 적습니다. 쉼표로 나누고, 파는 차와 이름이 같으면 그 차로 이어집니다."
      >
        <Input
          value={teaText}
          placeholder="세작, 맑은 우롱, 홍차"
          onChange={(event) => {
            setTeaText(event.target.value);
            update({
              teas: event.target.value
                .split(",")
                .map((name) => name.trim())
                .filter(Boolean)
                .slice(0, 24),
            });
          }}
        />
      </TextField>

      <Group title="큰 사진과 글">
        {scenes.map((scene, index) => (
          <div key={scene.image.url + index} className="flex gap-4">
            <img
              src={scene.image.thumb ?? scene.image.url}
              width={scene.image.width}
              height={scene.image.height}
              alt=""
              className="h-28 w-auto rounded-control"
            />
            <div className="flex-1 space-y-2">
              <Input
                aria-label={`사진 ${index + 1} 제목`}
                placeholder="제목"
                maxLength={60}
                value={scene.title}
                onChange={(event) =>
                  update({
                    scenes: replace(scenes, index, {
                      title: event.target.value,
                    }),
                  })
                }
              />
              <Textarea
                aria-label={`사진 ${index + 1} 글`}
                placeholder="한두 문장"
                rows={2}
                maxLength={300}
                value={scene.text}
                onChange={(event) =>
                  update({
                    scenes: replace(scenes, index, {
                      text: event.target.value,
                    }),
                  })
                }
              />
            </div>
            <div className="flex flex-col">
              <IconButton
                label={`사진 ${index + 1} 위로`}
                disabled={index === 0}
                onClick={() =>
                  update({ scenes: swap(scenes, index, index - 1) })
                }
              >
                <ArrowUp />
              </IconButton>
              <IconButton
                label={`사진 ${index + 1} 아래로`}
                disabled={index === scenes.length - 1}
                onClick={() =>
                  update({ scenes: swap(scenes, index, index + 1) })
                }
              >
                <ArrowDown />
              </IconButton>
              <IconButton
                label={`사진 ${index + 1} 제거`}
                onClick={() => update({ scenes: without(scenes, index) })}
              >
                <Trash2 />
              </IconButton>
            </div>
          </div>
        ))}
        <ImageField
          label="사진 추가"
          helperText="위에서부터 순서대로 나옵니다. 최대 12장입니다."
          disabled={scenes.length >= 12}
          onImage={(image) =>
            update({ scenes: [...scenes, { image, title: "", text: "" }] })
          }
        />
      </Group>

      <Group title="옵션별 색과 사진">
        {swatches.map((swatch, index) => (
          <div key={swatch.value} className="flex flex-wrap items-center gap-2">
            <Input
              bare
              type="color"
              aria-label={`${swatch.value} 색`}
              className="size-9 cursor-pointer rounded-control"
              value={swatch.color ?? "#ffffff"}
              onChange={(event) =>
                update({
                  swatches: replace(swatches, index, {
                    color: event.target.value,
                  }),
                })
              }
            />
            <span className="min-w-20 text-body">{swatch.value}</span>
            {draft.images.map((image, photo) => (
              <Button
                key={image.url}
                type="button"
                variant="plain"
                size="none"
                aria-label={`${swatch.value}에 상품 이미지 ${photo + 1} 연결`}
                aria-pressed={swatch.image === image.url}
                className="rounded-control border-2 border-transparent opacity-50 aria-pressed:border-primary aria-pressed:opacity-100"
                onClick={() =>
                  update({
                    swatches: replace(swatches, index, {
                      image: swatch.image === image.url ? undefined : image.url,
                    }),
                  })
                }
              >
                <img
                  src={image.thumb ?? image.url}
                  alt=""
                  className="size-10 rounded-control object-cover"
                />
              </Button>
            ))}
            <IconButton
              label={`${swatch.value} 제거`}
              onClick={() => update({ swatches: without(swatches, index) })}
            >
              <Trash2 />
            </IconButton>
          </div>
        ))}
        {optionValues.length > 0 && swatches.length < 20 ? (
          <div className="flex flex-wrap gap-2">
            {optionValues.map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => update({ swatches: [...swatches, { value }] })}
              >
                {value} 추가
              </Button>
            ))}
          </div>
        ) : null}
        <p className="text-body-sm text-muted-foreground">
          SKU 옵션 값을 고르면 그 옵션을 선택했을 때 연결한 사진이 나옵니다.
        </p>
      </Group>

      <Group title="상품 정보">
        {facts.map((fact, index) => (
          <div key={index} className="grid grid-cols-[1fr_2fr_auto] gap-3">
            <Input
              aria-label={`정보 ${index + 1} 이름`}
              placeholder="원재료와 원산지"
              maxLength={30}
              value={fact.name}
              onChange={(event) =>
                update({
                  facts: replace(facts, index, { name: event.target.value }),
                })
              }
              required
            />
            <Input
              aria-label={`정보 ${index + 1} 내용`}
              placeholder="포장에 적힌 그대로"
              maxLength={200}
              value={fact.value}
              onChange={(event) =>
                update({
                  facts: replace(facts, index, { value: event.target.value }),
                })
              }
              required
            />
            <IconButton
              label={`정보 ${index + 1} 제거`}
              onClick={() => update({ facts: without(facts, index) })}
            >
              <Trash2 />
            </IconButton>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={facts.length >= 20}
          onClick={() => update({ facts: [...facts, { name: "", value: "" }] })}
        >
          정보 추가
        </Button>
      </Group>

      <Group title="표">
        <TextField label="표 제목">
          <Input
            placeholder="다시 우릴 때"
            maxLength={40}
            value={table.title}
            onChange={(event) =>
              update({ table: { ...table, title: event.target.value } })
            }
          />
        </TextField>
        <TextField
          label="표 내용"
          helperText="첫 줄은 항목 이름, 다음 줄부터 값입니다. 엑셀에서 복사해 붙여 넣거나 쉼표로 나눠 적으세요."
        >
          <Textarea
            rows={5}
            placeholder={"우리는 차례, 시간\n첫 번째, 2분\n두 번째, 1분"}
            value={tableText}
            onChange={(event) => {
              setTableText(event.target.value);
              update({
                table: { ...table, ...textToTable(event.target.value) },
              });
            }}
          />
        </TextField>
      </Group>

      <TextField label="맨 아래 안내" helperText="비우면 나오지 않습니다.">
        <Input
          value={notice}
          maxLength={300}
          onChange={(event) => update({ notice: event.target.value })}
        />
      </TextField>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-title-md">{title}</h3>
      {children}
    </section>
  );
}

const TIMES = [
  ["light", "옅게"],
  ["normal", "보통"],
  ["strong", "진하게"],
] as const;

function SteepFields({
  steep,
  onChange,
  onRemove,
}: {
  steep: Steep;
  onChange(patch: Partial<Steep>): void;
  onRemove(): void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <TextField label="물 온도(도)">
          <Input
            type="number"
            min={4}
            max={100}
            required
            value={steep.temperature}
            onChange={(event) =>
              onChange({ temperature: Number(event.target.value) })
            }
          />
        </TextField>
        {TIMES.map(([key, name]) => (
          <TextField key={key} label={`${name}(초)`}>
            <Input
              type="number"
              min={5}
              max={3600}
              required
              value={steep[key]}
              onChange={(event) =>
                onChange({ [key]: Number(event.target.value) })
              }
            />
          </TextField>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Input
          bare
          type="color"
          aria-label="물색"
          className="size-9 cursor-pointer rounded-control"
          value={steep.color}
          onChange={(event) => onChange({ color: event.target.value })}
        />
        {TIMES.map(([key, name]) => (
          <span key={key} className="flex items-center gap-2 text-body-sm">
            <i
              aria-hidden="true"
              className="size-9 rounded-control"
              style={{
                background: `rgb(${brewColor(steep.color, STRENGTH_DEPTH[key]).join(" ")})`,
              }}
            />
            {name}
          </span>
        ))}
      </div>
      <p className="text-body-sm text-muted-foreground">
        보통으로 다 우려 흰 잔에 따른 물색을 고르세요. 옅게와 진하게는 저절로
        정해집니다.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="물의 양">
          <Input
            maxLength={40}
            value={steep.water}
            onChange={(event) => onChange({ water: event.target.value })}
          />
        </TextField>
        <TextField label="차의 양">
          <Input
            maxLength={40}
            value={steep.amount}
            onChange={(event) => onChange({ amount: event.target.value })}
          />
        </TextField>
      </div>
      <Button type="button" size="sm" variant="ghost" onClick={onRemove}>
        우리는 방법 지우기
      </Button>
    </div>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick(): void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
