import {
  onDelete,
  onEnter,
  onHeader,
  onLeft,
  onRight,
  onSpace,
} from "./keybinds";
import { getCaretPosition } from "../utils";
import type Block from "./Block";
import type React from "react";

type HandleKeydownProps = {
  event: React.KeyboardEvent<HTMLDivElement>;
  currLevel: number;
  blocks: Block[];
  setBlocks: React.Dispatch<React.SetStateAction<Block[]>>;
  inputRefs: React.RefObject<(HTMLDivElement | null)[]>;
  index: number;
  editor: any;
};

export default function handleKeyDown({
  blocks,
  setBlocks,
  event,
  currLevel,
  inputRefs,
  index,
  editor,
}: HandleKeydownProps) {
  const currentInputText = inputRefs.current[index]?.innerText as string;
  const currCursorPosition = getCaretPosition(inputRefs.current[index]);

  const prevBlockLength = blocks[currLevel - 1]?.data.text.length;
  const nextBlockLength = blocks[currLevel + 1]?.data.text.length;

  const inputs = {
    editor,
    currentInputText,
    inputRefs,
    index,
    blocks,
    setBlocks,
    currLevel,
    event,
  };
  console.log(event.key, currLevel);
  switch (event.key) {
    // key movements
    case "ArrowUp":
      event.preventDefault();
      editor.moveFocusUp(
        currLevel,
        inputRefs,
        prevBlockLength,
        currCursorPosition,
      );
      break;

    case "ArrowDown":
      event.preventDefault();
      editor.moveFocusDown(
        currLevel,
        inputRefs,
        nextBlockLength,
        currCursorPosition,
      );
      break;

    case "ArrowLeft":
      onLeft({
        ...inputs,
      });
      break;

    case "ArrowRight":
      onRight({
        ...inputs,
      });
      break;
    case "Backspace":
      onDelete({
        ...inputs,
      });
      break;

    // key presses
    case "Enter":
      event.preventDefault();
      onEnter({
        ...inputs,
      });
      break;

    case "#":
      console.log("onHeader");
      onHeader({
        ...inputs,
      });
      break;

    case " ":
      // event.preventDefault();
      onSpace({
        ...inputs,
        event,
      });
      break;

    default:
      // No-op here; onInput will sync text to state.
      break;
  }
}
