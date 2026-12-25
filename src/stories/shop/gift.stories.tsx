/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import Gift from "@/services/app/page/gift";
import { sampleStore } from "../fixtures";

const meta = {
  title: "쇼핑몰/선물 묶음",
  parameters: {
    nextjs: { navigation: { pathname: "/gift" } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <TopLevelLayout>
      <Gift />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = { name: "견본 상점" };
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
