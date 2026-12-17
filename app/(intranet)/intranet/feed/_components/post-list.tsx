/** @format */

import { mockPosts } from "../../_mock";
import { IntranetPost, IntranetReaction } from "../../_types/intranet";
import { PostCard } from "./post-card";

interface PostListProps {
  posts?: readonly IntranetPost[];
  onDelete?: (postId: IntranetPost["id"]) => void;
  onEdit?: (postId: IntranetPost["id"], text: string) => void;
  onReaction?: (postId: IntranetPost["id"], reaction: IntranetReaction) => void;
}

export function PostList({
  posts = mockPosts,
  onDelete,
  onEdit,
  onReaction,
}: PostListProps) {
  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onDelete={onDelete ? () => onDelete(post.id) : undefined}
          onEdit={onEdit ? (text) => onEdit(post.id, text) : undefined}
          onReaction={
            onReaction ? (reaction) => onReaction(post.id, reaction) : undefined
          }
        />
      ))}
    </div>
  );
}
