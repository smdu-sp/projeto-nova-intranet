/** @format */

"use client";

import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "../../_components/shared/page-header";
import { mockPosts, mockProfile } from "../../_mock";
import {
  IntranetPost,
  IntranetPostImageSize,
  IntranetPublicationType,
  IntranetReaction,
} from "../../_types/intranet";
import { PostComposer } from "./post-composer";
import { PostList } from "./post-list";

export function FeedContent() {
  const [posts, setPosts] = useState<IntranetPost[]>(mockPosts);

  function handlePublish(
    text: string,
    type: IntranetPublicationType,
    image?: { src: string; width: number; height: number },
    imageSize?: IntranetPostImageSize,
  ) {
    const newPost: IntranetPost = {
      id: crypto.randomUUID(),
      author: mockProfile.name,
      cargo: mockProfile.role,
      time: "agora",
      type,
      text,
      image,
      imageSize,
      reactions: { like: 0, love: 0, genius: 0 },
      isOwnPost: true,
    };

    setPosts((currentPosts) => [newPost, ...currentPosts]);
    toast.success("Publicação adicionada ao feed.");
  }

  function handleDelete(postId: IntranetPost["id"]) {
    setPosts((currentPosts) => currentPosts.filter((post) => post.id !== postId));
    toast.success("Publicação excluída.");
  }

  function handleEdit(postId: IntranetPost["id"], text: string) {
    setPosts((currentPosts) =>
      currentPosts.map((post) =>
        post.id === postId ? { ...post, text, time: "editado agora" } : post,
      ),
    );
    toast.success("Publicação atualizada.");
  }

  function handleReaction(postId: IntranetPost["id"], reaction: IntranetReaction) {
    setPosts((currentPosts) =>
      currentPosts.map((post) => {
        if (post.id !== postId) {
          return post;
        }

        const reactions = { ...post.reactions };
        if (post.myReaction === reaction) {
          reactions[reaction] = Math.max(0, reactions[reaction] - 1);
          return { ...post, reactions, myReaction: undefined };
        }

        if (post.myReaction) {
          reactions[post.myReaction] = Math.max(
            0,
            reactions[post.myReaction] - 1,
          );
        }
        reactions[reaction] += 1;
        return { ...post, reactions, myReaction: reaction };
      }),
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Feed"
        description="Atualizacoes, comunicados e interacoes da intranet."
      />

      <div className="space-y-4">
        <PostComposer onPublish={handlePublish} />
        <PostList
          posts={posts}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onReaction={handleReaction}
        />
      </div>
    </section>
  );
}
