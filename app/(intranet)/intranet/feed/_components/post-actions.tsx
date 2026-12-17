/** @format */

"use client";

import { useState } from "react";
import { Heart, Lightbulb, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IntranetPost, IntranetReaction } from "../../_types/intranet";

interface PostActionsProps {
  post: IntranetPost;
  onReaction?: (reaction: IntranetReaction) => void;
}

const reactions: {
  type: IntranetReaction;
  label: string;
  Icon: typeof ThumbsUp;
  activeClass: string;
}[] = [
  {
    type: "like",
    label: "Gostei",
    Icon: ThumbsUp,
    activeClass: "text-blue-600",
  },
  {
    type: "love",
    label: "Amei",
    Icon: Heart,
    activeClass: "text-rose-600",
  },
  {
    type: "genius",
    label: "Genial",
    Icon: Lightbulb,
    activeClass: "text-amber-500",
  },
];

export function PostActions({ post, onReaction }: PostActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedReaction = reactions.find(
    ({ type }) => type === post.myReaction,
  );
  const MainIcon = selectedReaction?.Icon ?? ThumbsUp;

  function handleReaction(type: IntranetReaction) {
    onReaction?.(type);
    setIsOpen(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-t pt-3">
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsOpen(false);
          }
        }}
      >
        {isOpen && (
          <div
            role="group"
            aria-label="Escolha uma reação"
            className="absolute bottom-full left-0 z-10 mb-2 flex gap-1 rounded-full border bg-background p-1.5 shadow-lg"
          >
            {reactions.map(({ type, label, Icon, activeClass }) => (
              <Button
                key={type}
                type="button"
                variant="ghost"
                size="icon"
                aria-label={label}
                aria-pressed={post.myReaction === type}
                title={label}
                className={`rounded-full transition-transform hover:scale-125 ${
                  post.myReaction === type ? activeClass : ""
                }`}
                onClick={() => handleReaction(type)}
              >
                <Icon
                  className={
                    post.myReaction === type && type === "love"
                      ? "fill-current"
                      : ""
                  }
                />
              </Button>
            ))}
          </div>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={
            selectedReaction
              ? `Reação selecionada: ${selectedReaction.label}`
              : "Reagir à publicação"
          }
          aria-expanded={isOpen}
          aria-haspopup="true"
          className={selectedReaction?.activeClass}
          onClick={() => setIsOpen((open) => !open)}
        >
          <MainIcon
            className={
              selectedReaction?.type === "love" ? "fill-current" : ""
            }
          />
          {selectedReaction?.label ?? "Reagir"}
        </Button>
      </div>
    </div>
  );
}
