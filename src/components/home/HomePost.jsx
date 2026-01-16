import { useEffect } from "react";
import PostList from "./PostList";
import SearchPosts from "./SearchPosts";
import { socket } from "../../socket";
import { usePost } from "../../context";

function HomePost() {
  const { updatePostLikesSocket } = usePost();

  useEffect(() => {
    const handleLikeUpdate = (data) => {
      // data: { postId, totalLikes }
      if (data?.postId && typeof data.totalLikes === "number") {
        updatePostLikesSocket(data.postId, data.totalLikes);
      }
    };

    socket.on("post_like_updated", handleLikeUpdate);

    return () => {
      socket.off("post_like_updated", handleLikeUpdate);
    };
  }, [updatePostLikesSocket]);

  return (
    <>
      <div className=" pt-5 rounded-lg backdrop-blur-lg">
        <SearchPosts />
      </div>
      <div>
        <PostList />
      </div>
    </>
  );
}

export default HomePost;
