import React, { useContext, useEffect, useState } from "react";
import StarRatings from "react-star-ratings";
import toast from "react-hot-toast";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../Firebase/FirebaseConfig";
import { AuthContext } from "../../Context/UserContext";

function MovieReviews({ movieId, movieTitle }) {
  const { User } = useContext(AuthContext);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!movieId) return;
    const reviewsRef = collection(db, "MovieReviews", String(movieId), "reviews");
    const q = query(reviewsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setReviews(list);
      },
      (error) => {
        console.error("Failed to load reviews:", error);
      }
    );

    return () => unsubscribe();
  }, [movieId]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!User) {
      toast.error("Please sign in to post a review.");
      return;
    }
    if (!comment.trim()) {
      toast.error("Please write a comment before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const reviewsRef = collection(db, "MovieReviews", String(movieId), "reviews");
      await addDoc(reviewsRef, {
        userId: User.uid,
        userName: User.displayName || User.email?.split("@")[0] || "MovieFlix User",
        userEmail: User.email || "",
        movieTitle: movieTitle || "Untitled",
        rating,
        comment: comment.trim(),
        createdAt: serverTimestamp(),
      });
      setComment("");
      setRating(5);
      toast.success("Review posted!");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Could not post review.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await deleteDoc(
        doc(db, "MovieReviews", String(movieId), "reviews", reviewId)
      );
      toast.success("Review deleted.");
    } catch (error) {
      console.error(error);
      toast.error("Could not delete review.");
    }
  };

  return (
    <section className="bg-[#000000d9] text-white px-5 py-10 sm:px-14 border-t border-neutral-800">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <h2 className="text-3xl font-semibold border-l-4 border-red-700 pl-3">
            User Reviews &amp; Ratings
          </h2>
          <div className="flex items-center gap-3 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded">
            <StarRatings
              rating={Number(averageRating)}
              starRatedColor="#dc2626"
              numberOfStars={5}
              starDimension="18px"
              starSpacing="2px"
            />
            <span className="text-sm text-neutral-300 font-medium">
              {averageRating} / 5 ({reviews.length}{" "}
              {reviews.length === 1 ? "review" : "reviews"})
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-neutral-900/90 border border-neutral-800 rounded-md p-5 mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <label className="text-sm font-medium text-neutral-300">
              Your Rating:
            </label>
            <div className="flex items-center gap-3">
              <StarRatings
                rating={rating}
                changeRating={(newRating) => setRating(newRating)}
                starRatedColor="#dc2626"
                starHoverColor="#ef4444"
                numberOfStars={5}
                name="user-rating"
                starDimension="24px"
                starSpacing="4px"
              />
              <span className="text-sm text-neutral-400">{rating}/5</span>
            </div>
          </div>

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              User
                ? "Share your thoughts about this movie..."
                : "Sign in to write a review..."
            }
            disabled={!User || submitting}
            className="w-full bg-neutral-800 text-white placeholder-neutral-500 border border-neutral-700 rounded p-3 focus:outline-none focus:border-red-600"
          />

          <div className="flex justify-end mt-3">
            <button
              type="submit"
              disabled={!User || submitting}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold px-6 py-2 rounded transition"
            >
              {submitting ? "Posting..." : "Post Review"}
            </button>
          </div>
        </form>

        {reviews.length === 0 ? (
          <p className="text-neutral-400 text-center py-6 bg-neutral-900/50 rounded border border-neutral-800">
            No reviews yet. Be the first to rate and review this title!
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-neutral-900/80 border border-neutral-800 rounded-md p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-white">
                      {rev.userName}
                    </span>
                    <span className="text-xs text-neutral-500 ml-3">
                      {rev.createdAt?.toDate
                        ? rev.createdAt.toDate().toLocaleDateString()
                        : "Just now"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <StarRatings
                      rating={Number(rev.rating) || 0}
                      starRatedColor="#dc2626"
                      numberOfStars={5}
                      starDimension="15px"
                      starSpacing="2px"
                    />
                    {User && User.uid === rev.userId && (
                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        className="text-xs text-red-400 hover:text-red-300 border border-red-800 px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-neutral-300 text-sm leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default MovieReviews;
