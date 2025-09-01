import { BlockType } from "@/types";
import { getCaretPosition, sanitize, setCaretPosition } from "../utils";
import type Block from "./Block";
import { headerTypes, validSytax } from "@/constants";

type Inputs = {
  currentInputText: string;
  inputRefs: React.RefObject<(HTMLDivElement | null)[]>;
  index: number;
  blocks: Block[];
  setBlocks: any;
  currLevel: number;
  editor: any;
  event?: any;
};

// TODO: move into editor class

export function onEnter({
  currentInputText,
  inputRefs,
  index,
  blocks,
  setBlocks,
  currLevel,
  editor,
}: Inputs) {
  const cursorPosition = getCaretPosition(inputRefs.current[index]);
  const currentType = blocks[currLevel]?.type;
  const newBlockType =
    currentType === BlockType.BULLETPOINT
      ? BlockType.BULLETPOINT
      : BlockType.TEXT;

  if (currentInputText && cursorPosition == 0) {
    blocks[currLevel].data.text = "";
    editor.addBlock(
      blocks,
      setBlocks,
      newBlockType,
      sanitize(currentInputText) as string,
      currLevel,
    );
  } else if (cursorPosition != 0) {
    // TODO: split string on enter
    const inputFirstHalf =
      cursorPosition != 0
        ? currentInputText?.slice(0, cursorPosition)
        : (currentInputText as string);

    const inputSecondHalf =
      cursorPosition != 0
        ? currentInputText?.slice(cursorPosition)
        : (currentInputText as string);

    console.log("cursorPosition", cursorPosition);

    console.log("input halfs", inputFirstHalf, inputSecondHalf);

    blocks[currLevel].data.text = inputFirstHalf as string;

    editor.addBlock(
      blocks,
      setBlocks,
      newBlockType,
      inputSecondHalf as string,
      currLevel,
    );
  } else {
    editor.addBlock(blocks, setBlocks, newBlockType, "", currLevel);
  }
  setTimeout(() => {
    inputRefs?.current[currLevel + 1]?.focus();
  }, 0);
}

// TODO: preverse the cursor position

export function onDelete({
  currentInputText,
  inputRefs,
  index,
  blocks,
  setBlocks,
  editor,
  currLevel,
  event,
}: Inputs) {
  const text = sanitize(currentInputText) as string;
  const cursorPosition = getCaretPosition(inputRefs.current[index]);
  const prevRef = inputRefs.current[currLevel - 1];
  const prevBlockLength = prevRef?.innerText.length ?? 0;

  if (currLevel === 0) {
    return;
  }

  if (
    cursorPosition === 0 &&
    blocks[currLevel]?.type === BlockType.BULLETPOINT
  ) {
    event.preventDefault();
    editor.changeBlockType(setBlocks, currLevel, BlockType.TEXT, text);
    setTimeout(() => {
      inputRefs?.current[currLevel]?.focus();
      setCaretPosition(inputRefs.current[currLevel], 0);
    }, 0);
    return;
  }

  if (cursorPosition === 0 && text === "") {
    event.preventDefault();
    editor.deleteBlock(blocks, setBlocks, currLevel);
    setTimeout(() => {
      inputRefs?.current[currLevel - 1]?.focus();
    }, 0);
    return;
  }

  if (cursorPosition === 0 && text !== "") {
    event.preventDefault();

    const prevText = (blocks[currLevel - 1]?.data?.text as string) ?? "";
    const mergedPrevText = prevText + text;

    const newBlocks = blocks.map((b, i) =>
      i === currLevel - 1
        ? { ...b, data: { ...b.data, text: mergedPrevText } }
        : b,
    );

    editor.deleteBlock(newBlocks, setBlocks, currLevel);

    setTimeout(() => {
      inputRefs?.current[currLevel - 1]?.focus();
      setCaretPosition(inputRefs.current[currLevel - 1], prevBlockLength);
    }, 0);
  }
}

export function onHeader({
  editor,
  currentInputText,
  blocks,
  setBlocks,
  currLevel,
}: Inputs) {
  const text = sanitize(currentInputText) as string;
  const match = text.match(/^(#{1,6})\s?/);
  const hashCount: number = match?.[1]?.length ?? 0;

  const newType = headerTypes[hashCount] || BlockType.H1;
  if (newType) {
    const newText = text.replace(/^(#{1,6})\s?/, "");
    blocks[currLevel].data.text = newText;
    editor.changeBlockType(setBlocks, currLevel, newType);
    setBlocks([...blocks]);
  }
}

export function onSpace({
  editor,
  currentInputText,
  inputRefs,
  setBlocks,
  currLevel,
  event,
}: Inputs) {
  const raw = currentInputText ?? "";
  const match = raw.match(/^\s*(#{1,6}|-)\s*/);
  if (!match) {
    return;
  }
  const syntax = match[1];
  const removedPrefixLen = match[0].length;
  const remainder = raw.slice(removedPrefixLen);

  if (!validSytax.includes(syntax)) {
    return;
  }

  event?.preventDefault?.();

  let targetType: BlockType | undefined;
  if (syntax === "-") {
    targetType = BlockType.BULLETPOINT;
  } else if (/^#{1,6}$/.test(syntax)) {
    const hashCount = syntax.length; // 1..6
    targetType = headerTypes[hashCount - 1] || BlockType.H1;
  } else {
    return;
  }

  const oldRef = inputRefs?.current?.[currLevel] ?? null;
  const prevCaret = getCaretPosition(oldRef);
  const sanitized = sanitize(remainder) as string;
  editor.changeBlockType(setBlocks, currLevel, targetType, sanitized);

  setTimeout(() => {
    const newRef = inputRefs?.current?.[currLevel] ?? null;
    if (!newRef) return;
    newRef.focus();
    if (newRef.innerText !== sanitized) newRef.innerText = sanitized;
    const newCaret = Math.max(
      0,
      Math.min(prevCaret - removedPrefixLen, sanitized.length),
    );
    setCaretPosition(newRef, newCaret);
  }, 0);
}

export function onLeft({ inputRefs, currLevel, event, blocks }: Inputs) {
  // check if cursor is at the start of the line
  const cursorPosition = getCaretPosition(inputRefs.current[currLevel]);
  if (cursorPosition === 0 && blocks[currLevel - 1]) {
    const prevBlockLength = blocks[currLevel - 1].data.text.length;
    event.preventDefault();
    setCaretPosition(inputRefs.current[currLevel - 1], prevBlockLength);
  }
}
export function onRight({
  currentInputText,
  inputRefs,
  currLevel,
  event,
}: Inputs) {
  const currentTextLength: number = sanitize(currentInputText).length;
  const cursorPosition = getCaretPosition(inputRefs.current[currLevel]);

  // check if cursor is at the start of the line
  if (cursorPosition === currentTextLength) {
    event.preventDefault();
    setCaretPosition(inputRefs.current[currLevel + 1], 0);
  }
}
