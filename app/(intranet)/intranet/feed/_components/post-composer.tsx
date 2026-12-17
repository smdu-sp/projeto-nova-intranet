/** @format */

"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Bold, Heading, ImageIcon, Megaphone, Send, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { EmployeeAvatar } from "../../_components/shared/employee-avatar";
import {
  IntranetPostImageSize,
  IntranetPublicationType,
} from "../../_types/intranet";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const imageSizeOptions: { value: IntranetPostImageSize; label: string }[] = [
  { value: "small", label: "Pequena" },
  { value: "medium", label: "Média" },
  { value: "large", label: "Grande" },
];
const imageSizeClasses: Record<IntranetPostImageSize, string> = {
  small: "max-w-xs",
  medium: "max-w-xl",
  large: "w-full",
};

function serializeEditorContent(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent ?? "").replace(/\u200B/g, "");
  }

  if (!(node instanceof HTMLElement)) {
    return "";
  }

  if (node.tagName === "BR") {
    return "\n";
  }
 
  const content = Array.from(node.childNodes)
    .map(serializeEditorContent)
    .join("");

  if (node.hasAttribute("data-post-title")) {
    let title = content.replace(/\u200B/g, "").replace(/^\n+|\n+$/g, "");
    while (title.startsWith("##") && title.endsWith("##")) {
      title = title.slice(2, -2);
    }
    return title ? `##${title}##` : "";
  }

  if (node.tagName === "B" || node.tagName === "STRONG") {
    return content ? `**${content}**` : "";
  }

  if (node.tagName === "DIV" || node.tagName === "P") {
    return content ? `${content}\n` : "";
  }

  return content;
}

interface PostComposerProps {
  onPublish: (
    text: string,
    type: IntranetPublicationType,
    image?: { src: string; width: number; height: number },
    imageSize?: IntranetPostImageSize,
  ) => void;
}

export function PostComposer({ onPublish }: PostComposerProps) {
  const [text, setText] = useState("");
  const [type, setType] = useState<IntranetPublicationType>("comum");
  const [image, setImage] = useState<{
    name: string;
    src: string;
    width: number;
    height: number;
  } | null>(null);
  const [imageSize, setImageSize] = useState<IntranetPostImageSize>("large");
  const [titleMode, setTitleMode] = useState(false);
  const [boldMode, setBoldMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const canPublish = text.trim().length > 0 || image !== null;

  function handleEditorInput() {
    if (!editorRef.current) {
      return;
    }

    setText(serializeEditorContent(editorRef.current).replace(/\n$/, ""));
    setBoldMode(document.queryCommandState("bold"));
  }

  function syncBoldMode() {
    if (editorRef.current?.contains(window.getSelection()?.anchorNode ?? null)) {
      setBoldMode(document.queryCommandState("bold"));
    }
  }

  function handleToggleBold() {
    editorRef.current?.focus();
    document.execCommand("bold");
    syncBoldMode();
  }

  function handleToggleTitle() {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection) {
      return;
    }

    let range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    if (!range || !editor.contains(range.commonAncestorContainer)) {
      editor.focus();
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }

    const selectedTitle =
      selection.anchorNode instanceof Element
        ? selection.anchorNode.closest("[data-post-title]")
        : selection.anchorNode?.parentElement?.closest("[data-post-title]");

    if (titleMode) {
      const activeTitle =
        selectedTitle && editor.contains(selectedTitle)
          ? selectedTitle
          : editor.querySelector("[data-post-title]:last-child");
      const normalText = document.createElement("span");
      normalText.dataset.postNormal = "true";
      normalText.textContent = "\u200B";

      if (activeTitle?.parentNode) {
        activeTitle.after(normalText);
      } else {
        editor.append(normalText);
      }

      const caret = document.createRange();
      caret.setStart(normalText.firstChild!, 1);
      caret.collapse(true);
      selection.removeAllRanges();
      selection.addRange(caret);
      setTitleMode(false);
      handleEditorInput();
      return;
    }

    if (selectedTitle && editor.contains(selectedTitle)) {
      setTitleMode(true);
      return;
    }

    const title = document.createElement("span");
    title.dataset.postTitle = "true";
    title.style.fontSize = "1.5em";
    title.style.fontWeight = "400";

    if (range.collapsed) {
      title.textContent = "\u200B";
      range.insertNode(title);
      range.setStart(title.firstChild!, 1);
      range.collapse(true);
    } else {
      title.append(range.extractContents());
      range.insertNode(title);
      range.selectNodeContents(title);
    }

    selection.removeAllRanges();
    selection.addRange(range);
    setTitleMode(true);
    handleEditorInput();
  }

  function handleEditorKeyDown(
    event: React.KeyboardEvent<HTMLDivElement>,
  ) {
    if (event.key !== "Enter") {
      return;
    }

    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) {
      return;
    }

    const anchor = selection?.anchorNode;
    const activeTitle =
      anchor instanceof Element
        ? anchor.closest("[data-post-title]")
        : anchor?.parentElement?.closest("[data-post-title]");

    if (activeTitle && editor.contains(activeTitle)) {
      event.preventDefault();
      const range = selection.getRangeAt(0);
      range.deleteContents();

      const trailingRange = document.createRange();
      trailingRange.selectNodeContents(activeTitle);
      trailingRange.setStart(range.endContainer, range.endOffset);
      const trailingContent = trailingRange.extractContents();

      const lineBreak = document.createElement("br");
      const normalText = document.createElement("span");
      normalText.dataset.postNormal = "true";
      normalText.append(trailingContent, document.createTextNode("\u200B"));
      activeTitle.after(lineBreak, normalText);

      const caret = document.createRange();
      caret.setStart(
        normalText.lastChild!,
        normalText.lastChild!.textContent!.length - 1,
      );
      caret.collapse(true);
      selection.removeAllRanges();
      selection.addRange(caret);
      setTitleMode(false);
      handleEditorInput();
      return;
    }

    event.preventDefault();
    const range = selection.getRangeAt(0);
    range.deleteContents();
    const lineBreak = document.createElement("br");
    const nextText = document.createTextNode("\u200B");
    range.insertNode(lineBreak);
    range.setStartAfter(lineBreak);
    range.insertNode(nextText);
    const caret = document.createRange();
    caret.setStart(nextText, 1);
    caret.collapse(true);
    selection.removeAllRanges();
    selection.addRange(caret);
    if (titleMode) {
      setTitleMode(false);
    }
    handleEditorInput();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = text.trim();

    if (!content && !image) {
      return;
    }

    onPublish(
      content,
      type,
      image
        ? { src: image.src, width: image.width, height: image.height }
        : undefined,
      image ? imageSize : undefined,
    );
    setText("");
    setType("comum");
    setImage(null);
    setImageSize("large");
    setTitleMode(false);
    setBoldMode(false);
    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Selecione uma imagem JPG, PNG, WEBP ou GIF.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("A imagem deve ter no máximo 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        toast.error("Não foi possível carregar a imagem.");
        return;
      }

      const src = reader.result;
      const imageElement = new window.Image();
      imageElement.onload = () => {
        setImage({
          name: file.name,
          src,
          width: imageElement.naturalWidth,
          height: imageElement.naturalHeight,
        });
        setImageSize("large");
      };
      imageElement.onerror = () => {
        toast.error("Não foi possível carregar a imagem.");
      };
      imageElement.src = src;
    };
    reader.onerror = () => {
      toast.error("Não foi possível carregar a imagem.");
    };
    reader.readAsDataURL(file);
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <EmployeeAvatar name="Voce" className="size-11" />
            <div
              ref={editorRef}
              role="textbox"
              aria-label="Texto da publicação"
              aria-multiline="true"
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Compartilhe uma novidade com a intranet..."
              className="min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm leading-relaxed outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 empty:before:pointer-events-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]"
              onInput={handleEditorInput}
              onKeyDown={handleEditorKeyDown}
              onKeyUp={syncBoldMode}
              onMouseUp={syncBoldMode}
              onPaste={(event) => {
                event.preventDefault();
                document.execCommand(
                  "insertText",
                  false,
                  event.clipboardData.getData("text/plain"),
                );
                handleEditorInput();
              }}
            />
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={boldMode ? "secondary" : "outline"}
              size="sm"
              aria-label="Negrito"
              title="Negrito"
              aria-pressed={boldMode}
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleToggleBold}
            >
              <Bold />
              Negrito
            </Button>
            <Button
              type="button"
              variant={titleMode ? "secondary" : "outline"}
              size="sm"
              aria-label="Título"
              title="Título"
              aria-pressed={titleMode}
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleToggleTitle}
            >
              <Heading />
              Título
            </Button>
            <Button
              type="button"
              variant={type === "comunicado" ? "secondary" : "outline"}
              size="sm"
              aria-pressed={type === "comunicado"}
              onClick={() =>
                setType((currentType) =>
                  currentType === "comunicado" ? "comum" : "comunicado",
                )
              }
            >
              <Megaphone />
              Comunicado
            </Button>
            <Button
              type="button"
              variant={image ? "secondary" : "outline"}
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon />
              {image ? "Trocar imagem" : "Imagem"}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              className="hidden"
              aria-label="Selecionar imagem para a publicação"
              onChange={handleImageChange}
            />
          </div>

          {image && (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Tamanho da imagem:
                </span>
                {imageSizeOptions.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={
                      imageSize === option.value ? "secondary" : "outline"
                    }
                    size="sm"
                    aria-pressed={imageSize === option.value}
                    onClick={() => setImageSize(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
              <div
                className={`relative max-h-[480px] overflow-hidden rounded-lg border bg-muted ${imageSizeClasses[imageSize]}`}
              >
                <Image
                  src={image.src}
                  alt={`Prévia da imagem ${image.name}`}
                  width={image.width}
                  height={image.height}
                  unoptimized
                  className="h-auto max-h-[480px] w-full object-contain"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute right-2 top-2"
                  aria-label="Remover imagem"
                  onClick={() => {
                    setImage(null);
                    setImageSize("large");
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                >
                  <X />
                </Button>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="justify-end">
          <Button type="submit" size="sm" disabled={!canPublish}>
            <Send />
            Publicar
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
