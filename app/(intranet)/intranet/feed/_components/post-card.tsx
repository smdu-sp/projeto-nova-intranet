/** @format */

import Image from "next/image";
import * as React from "react";
import { Bold, Heading, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { EmployeeAvatar } from "../../_components/shared/employee-avatar";
import { IntranetPost } from "../../_types/intranet";
import type { IntranetPostImageSize } from "../../_types/intranet";
import type { IntranetReaction } from "../../_types/intranet";
import { publicationTypeMeta } from "../../_mock";
import { PostActions } from "./post-actions";

const imageSizeClasses: Record<IntranetPostImageSize, string> = {
  small: "max-w-xs",
  medium: "max-w-xl",
  large: "w-full",
};

function renderInlineText(text: string, keyPrefix: string) {
  return text.split(/(\*\*[\s\S]+?\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-${index}`}>{part.slice(2, -2)}</strong>
      );
    }

    return <span key={`${keyPrefix}-${index}`}>{part}</span>;
  });
}

function renderPostText(text: string) {
  return text.split("\n").map((line, index) => {
    return (
      <div key={index} className="min-h-[1.5em]">
        {line
          ? line.split(/(##[\s\S]*?##)/g).map((part, partIndex) => {
              const titleMatch = part.match(/^##([\s\S]*?)##$/);
              return titleMatch ? (
                <span
                  key={`title-${index}-${partIndex}`}
                  data-post-title="true"
                  className="text-xl font-normal leading-tight"
                >
                  {renderInlineText(titleMatch[1], `title-${index}-${partIndex}`)}
                </span>
              ) : (
                <span key={`text-${index}-${partIndex}`}>
                  {renderInlineText(part, `text-${index}-${partIndex}`)}
                </span>
              );
            })
          : <br />}
      </div>
    );
  });
}

interface PostCardProps {
  post: IntranetPost;
  onDelete?: () => void;
  onEdit?: (text: string) => void;
  onReaction?: (reaction: IntranetReaction) => void;
}

function serializeEditedText(node: Node): string {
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
    .map(serializeEditedText)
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

export function PostCard({ post, onDelete, onEdit, onReaction }: PostCardProps) {
  const meta = publicationTypeMeta[post.type];
  const [isEditing, setIsEditing] = React.useState(false);
  const [titleMode, setTitleMode] = React.useState(false);
  const [boldMode, setBoldMode] = React.useState(false);
  const editorRef = React.useRef<HTMLDivElement>(null);
  const hasEditedRef = React.useRef(false);

  function syncBoldMode() {
    if (
      editorRef.current?.contains(
        window.getSelection()?.anchorNode ?? null,
      )
    ) {
      setBoldMode(document.queryCommandState("bold"));
    }
  }

  function handleToggleBold() {
    editorRef.current?.focus();
    document.execCommand("bold");
    hasEditedRef.current = true;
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

    const anchor =
      selection.anchorNode instanceof Element
        ? selection.anchorNode
        : selection.anchorNode?.parentElement;
    const currentTitle = anchor?.closest("[data-post-title]");

    if (titleMode) {
      const plainText = document.createElement("span");
      plainText.textContent = "\u200B";
      if (currentTitle && editor.contains(currentTitle)) {
        currentTitle.after(plainText);
      } else {
        range.insertNode(plainText);
      }

      const caret = document.createRange();
      caret.setStart(plainText.firstChild!, 1);
      caret.collapse(true);
      selection.removeAllRanges();
      selection.addRange(caret);
      setTitleMode(false);
      hasEditedRef.current = true;
      return;
    }

    if (currentTitle && editor.contains(currentTitle)) {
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
    hasEditedRef.current = true;
  }

  function handleEditorKeyDown(
    event: React.KeyboardEvent<HTMLDivElement>,
  ) {
    if (event.key !== "Enter") {
      return;
    }

    const editor = editorRef.current;
    const selection = window.getSelection();
    const anchor =
      selection?.anchorNode instanceof Element
        ? selection.anchorNode
        : selection?.anchorNode?.parentElement;
    const title = anchor?.closest("[data-post-title]");
    if (!editor || !selection) {
      return;
    }

    if (!title || !editor.contains(title)) {
      if (titleMode) {
        setTitleMode(false);
      }
      setTitleMode(false);
      return;
    }

    event.preventDefault();
    const range = selection.getRangeAt(0);
    range.deleteContents();
    const trailingRange = document.createRange();
    trailingRange.selectNodeContents(title);
    trailingRange.setStart(range.endContainer, range.endOffset);
    const trailingContent = trailingRange.extractContents();
    const plainText = document.createElement("span");
    plainText.append(trailingContent, document.createTextNode("\u200B"));
    title.after(document.createElement("br"), plainText);

    const caret = document.createRange();
    caret.setStart(plainText.lastChild!, plainText.lastChild!.textContent!.length - 1);
    caret.collapse(true);
    selection.removeAllRanges();
    selection.addRange(caret);
    setTitleMode(false);
    hasEditedRef.current = true;
  }

  function saveEdit() {
    if (!editorRef.current || !onEdit) {
      return;
    }

    if (hasEditedRef.current) {
      onEdit(serializeEditedText(editorRef.current).trim());
    }
    hasEditedRef.current = false;
    setTitleMode(false);
    setBoldMode(false);
    setIsEditing(false);
  }

  function cancelEdit() {
    hasEditedRef.current = false;
    setTitleMode(false);
    setBoldMode(false);
    setIsEditing(false);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <EmployeeAvatar name={post.author} className="size-11" />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-base font-semibold">{post.author}</h2>
              {meta && <Badge variant="secondary">{meta.label}</Badge>}
            </div>
            <p className="text-sm text-muted-foreground">
              {post.cargo} - {post.time}
            </p>
          </div>
          {post.isOwnPost && (onEdit || onDelete) && (
            <div className="flex items-center gap-1">
              {onEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Editar publicação"
                  title="Editar publicação"
                  onClick={() => {
                    hasEditedRef.current = false;
                    setIsEditing(true);
                  }}
                >
                  <Pencil />
                </Button>
              )}
              {onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Excluir publicação"
                  title="Excluir publicação"
                  onClick={() => {
                    if (window.confirm("Deseja excluir esta publicação?")) {
                      onDelete();
                    }
                  }}
                >
                  <Trash2 />
                </Button>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isEditing ? (
          <div className="space-y-2">
            <div
              ref={editorRef}
              role="textbox"
              aria-label="Editar texto da publicação"
              aria-multiline="true"
              contentEditable
              suppressContentEditableWarning
              onInput={() => {
                hasEditedRef.current = true;
              }}
              onKeyDown={handleEditorKeyDown}
              onKeyUp={syncBoldMode}
              onMouseUp={syncBoldMode}
              className="min-h-24 rounded-md border border-input bg-transparent px-3 py-2 text-sm leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {renderPostText(post.text)}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={boldMode ? "secondary" : "outline"}
                size="sm"
                aria-label="Negrito"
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
                aria-pressed={titleMode}
                onMouseDown={(event) => event.preventDefault()}
                onClick={handleToggleTitle}
              >
                <Heading />
                Título
              </Button>
            </div>
          </div>
        ) : post.text ? (
          <div className="whitespace-pre-line text-sm leading-relaxed">
            {renderPostText(post.text)}
          </div>
        ) : null}

        {isEditing && (
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={cancelEdit}
            >
              Cancelar
            </Button>
            <Button type="button" size="sm" onClick={saveEdit}>
              Salvar
            </Button>
          </div>
        )}

        {post.image && (
          <div
            className={`max-h-[480px] overflow-hidden rounded-lg border bg-muted ${
              imageSizeClasses[post.imageSize ?? "large"]
            }`}
          >
            <Image
              src={post.image}
              alt=""
              width={typeof post.image === "string" ? 1200 : post.image.width}
              height={typeof post.image === "string" ? 675 : post.image.height}
              unoptimized={typeof post.image === "string" && post.image.startsWith("data:")}
              className="h-auto max-h-[480px] w-full object-contain"
            />
          </div>
        )}

        <PostActions post={post} onReaction={onReaction} />
      </CardContent>
    </Card>
  );
}
