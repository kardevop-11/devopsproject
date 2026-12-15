import React, { useContext, useEffect, useState } from "react";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import StarRatings from "react-star-ratings";
import toast, { Toaster } from "react-hot-toast";
import { db } from "../Firebase/FirebaseConfig";
import { AuthContext } from "../Context/UserContext";
import GoogleLogo from "../images/GoogleLogo.png";
import WelcomePageBanner from "../images/WelcomePageBanner.jpg";

const ADMIN_EMAIL = "kardevop@gmail.com";

function Admin() {
  const { User } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState("users");
  const [searchTerm, setSearchTerm] = useState("");

  const isAdmin = Boolean(
    User && User.email && User.email.toLowerCase() === ADMIN_EMAIL
  );

  useEffect(() => {
    if (!isAdmin) {
      setUsers([]);
      setReviews([]);
      return;
    }

    const unsubUsers = onSnapshot(
      collection(db, "Users"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        list.sort((a, b) => {
          const tA = a.lastLogin?.toMillis ? a.lastLogin.toMillis() : 0;
          const tB = b.lastLogin?.toMillis ? b.lastLogin.toMillis() : 0;
          return tB - tA;
        });
        setUsers(list);
      },
      (err) => {
        console.error(err);
        toast.error("Could not load users: " + err.message);
      }
    );

    const unsubReviews = onSnapshot(
      collectionGroup(db, "reviews"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ref: d.ref,
          movieId: d.ref.parent?.parent?.id || "N/A",
          ...d.data(),
        }));
        list.sort((a, b) => {
          const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return tB - tA;
        });
        setReviews(list);
      },
      (err) => {
        console.error(err);
        toast.error("Could not load reviews: " + err.message);
      }
    );

    return () => {
      unsubUsers();
      unsubReviews();
    };
  }, [isAdmin]);

  const recordAdminLogin = (user) => {
    if (!user) return;
    setDoc(
      doc(db, "Users", user.uid),
      {
        email: user.email || "",
        Uid: user.uid,
        displayName:
          user.displayName || (user.email ? user.email.split("@")[0] : "Admin"),
        lastLogin: serverTimestamp(),
      },
      { merge: true }
    ).catch(() => {});
  };

  const handleEmailLogin = (e) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    const auth = getAuth();
    signInWithEmailAndPassword(auth, email, password)
      .then((cred) => {
        recordAdminLogin(cred.user);
        if (
          !cred.user.email ||
          cred.user.email.toLowerCase() !== ADMIN_EMAIL
        ) {
          setAuthError("Access denied: " + cred.user.email + " is not an Admin.");
        }
      })
      .catch((err) => {
        setAuthError(err.message);
      })
      .finally(() => setLoggingIn(false));
  };

  const handleGoogleLogin = () => {
    setAuthError("");
    const auth = getAuth();
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider)
      .then((cred) => {
        recordAdminLogin(cred.user);
      })
      .catch((err) => {
        setAuthError(err.message);
      });
  };

  const handleSignOut = () => {
    const auth = getAuth();
    signOut(auth).catch((err) => toast.error(err.message));
  };

  const handleDeleteReview = async (rev) => {
    try {
      await deleteDoc(rev.ref);
      toast.success("Review removed by Admin.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete review: " + err.message);
    }
  };

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  const q = searchTerm.trim().toLowerCase();
  const filteredUsers = users.filter(
    (u) =>
      (u.email || "").toLowerCase().includes(q) ||
      (u.displayName || "").toLowerCase().includes(q) ||
      (u.Uid || u.id || "").toLowerCase().includes(q)
  );
  const filteredReviews = reviews.filter(
    (r) =>
      (r.movieTitle || "").toLowerCase().includes(q) ||
      (r.userName || "").toLowerCase().includes(q) ||
      (r.userEmail || "").toLowerCase().includes(q) ||
      (r.comment || "").toLowerCase().includes(q)
  );

  if (!User) {
    return (
      <section
        className="min-h-screen flex items-center justify-center bg-cover bg-center px-4 pt-20"
        style={{
          backgroundImage:
            "linear-gradient(0deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.72) 100%), url(" +
            WelcomePageBanner +
            ")",
        }}
      >
        <div className="w-full max-w-md bg-[#000000cc] border border-neutral-800 rounded-lg p-8 text-white">
          <p className="text-xs uppercase tracking-widest text-red-500 font-semibold mb-1">
            Restricted Area
          </p>
          <h1 className="text-3xl font-bold mb-6">Admin Login</h1>

          {authError && (
            <div className="bg-red-900/70 border border-red-600 text-red-100 text-sm p-3 rounded mb-4">
              {authError}
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-neutral-300 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ADMIN_EMAIL}
                className="w-full rounded bg-stone-800 border border-stone-700 p-3 text-white focus:outline-none focus:border-red-600"
              />
            </div>
            <div>
              <label className="block text-sm text-neutral-300 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded bg-stone-800 border border-stone-700 p-3 text-white focus:outline-none focus:border-red-600"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-red-600 hover:bg-red-700 font-semibold py-3 rounded transition"
            >
              {loggingIn ? "Signing in..." : "Sign In as Admin"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="mt-4 w-full flex items-center justify-center gap-2 bg-white text-black font-semibold py-2.5 rounded hover:bg-neutral-200 transition"
          >
            <img src={GoogleLogo} alt="Google" className="w-5 h-5" />
            Sign in with Google
          </button>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-black text-white px-4 pt-20">
        <div className="max-w-md w-full bg-neutral-900 border border-red-800 rounded-lg p-8 text-center">
          <h1 className="text-3xl font-bold text-red-500 mb-3">Access Denied</h1>
          <p className="text-neutral-300 text-sm mb-2">
            Signed in as <span className="font-semibold text-white">{User.email}</span>.
          </p>
          <p className="text-neutral-400 text-sm mb-6">
            Only the Admin account ({ADMIN_EMAIL}) can view users and reviews.
          </p>
          <button
            onClick={handleSignOut}
            className="w-full bg-red-600 hover:bg-red-700 font-semibold py-2.5 rounded transition"
          >
            Sign Out &amp; Switch to Admin Account
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pt-24 pb-16 px-4 sm:px-10">
      <Toaster position="top-right" />
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 border-b border-neutral-800 pb-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-red-500 font-semibold">
              MovieFlix Control Panel
            </span>
            <h1 className="text-3xl font-bold mt-1">Admin Dashboard</h1>
            <p className="text-neutral-400 text-sm mt-1">
              Logged in as <span className="text-white">{User.email}</span>
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="self-start sm:self-auto border border-red-600 text-red-400 hover:bg-red-600 hover:text-white px-4 py-2 rounded font-medium text-sm transition"
          >
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-5">
            <p className="text-neutral-400 text-sm">Registered / Logged-In Users</p>
            <p className="text-3xl font-bold mt-2 text-white">{users.length}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-5">
            <p className="text-neutral-400 text-sm">Total Movie Reviews</p>
            <p className="text-3xl font-bold mt-2 text-white">{reviews.length}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-5">
            <p className="text-neutral-400 text-sm">Average Rating</p>
            <p className="text-3xl font-bold mt-2 text-red-500">{avgRating} / 5</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("users")}
              className={
                activeTab === "users"
                  ? "bg-red-600 text-white px-5 py-2 rounded font-semibold text-sm"
                  : "bg-neutral-900 text-neutral-300 border border-neutral-800 px-5 py-2 rounded font-semibold text-sm hover:border-neutral-600"
              }
            >
              Logged-In Users ({users.length})
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={
                activeTab === "reviews"
                  ? "bg-red-600 text-white px-5 py-2 rounded font-semibold text-sm"
                  : "bg-neutral-900 text-neutral-300 border border-neutral-800 px-5 py-2 rounded font-semibold text-sm hover:border-neutral-600"
              }
            >
              Movie Reviews ({reviews.length})
            </button>
          </div>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by email, movie, or comment..."
            className="w-full sm:w-80 bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-red-600"
          />
        </div>

        {activeTab === "users" ? (
          <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-800/80 text-neutral-300 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3">User Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">User ID (UID)</th>
                  <th className="px-4 py-3">Last Login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-neutral-400">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-neutral-800/40">
                      <td className="px-4 py-3 font-medium text-white">
                        {u.displayName || (u.email ? u.email.split("@")[0] : "User")}
                      </td>
                      <td className="px-4 py-3 text-neutral-300">{u.email || "—"}</td>
                      <td className="px-4 py-3 text-neutral-500 font-mono text-xs">
                        {u.Uid || u.id}
                      </td>
                      <td className="px-4 py-3 text-neutral-400 text-xs">
                        {u.lastLogin?.toDate
                          ? u.lastLogin.toDate().toLocaleString()
                          : "Earlier session"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReviews.length === 0 ? (
              <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-8 text-center text-neutral-400">
                No reviews found.
              </div>
            ) : (
              filteredReviews.map((rev) => (
                <div
                  key={rev.movieId + "-" + rev.id}
                  className="bg-neutral-900 border border-neutral-800 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-lg font-semibold text-white">
                        {rev.movieTitle || "Movie #" + rev.movieId}
                      </span>
                      <StarRatings
                        rating={Number(rev.rating) || 0}
                        starRatedColor="#dc2626"
                        numberOfStars={5}
                        starDimension="15px"
                        starSpacing="2px"
                      />
                    </div>
                    <p className="text-neutral-300 text-sm">{rev.comment}</p>
                    <p className="text-xs text-neutral-500">
                      By <span className="text-neutral-300">{rev.userName || "User"}</span>{" "}
                      ({rev.userEmail || "no email"}) •{" "}
                      {rev.createdAt?.toDate
                        ? rev.createdAt.toDate().toLocaleString()
                        : "Just now"}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteReview(rev)}
                    className="self-start sm:self-center text-xs bg-red-900/50 hover:bg-red-600 text-red-200 hover:text-white border border-red-700 px-3 py-1.5 rounded transition"
                  >
                    Delete Review
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;
