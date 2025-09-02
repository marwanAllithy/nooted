import type Block from "@/lib/Editor/Block";
import type { BlockType } from "@/types";

type Props = {
  id: number;
  level: number;
  type: BlockType.COLUMN;
  data: { blocks: Block[] };
};

export default function Column({}: Props) {
  return (
    <div className="flex flex-col">{/* Render column content here */}</div>
  );
}
