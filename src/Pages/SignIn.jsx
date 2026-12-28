import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Fade } from "../componets/Fade/Fade";
import { ClipLoader } from "react-spinners";
import {
  getAuth,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { setDoc, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../Firebase/FirebaseConfig";
import { AuthContext } from "../Context/UserContext";
import GoogleLogo from "../images/GoogleLogo.png";
import WelcomePageBanner from "../images/WelcomePageBanner.jpg";

function SignIn() {
  const { User, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ErrorMessage, setErrorMessage] = useState("");
  const [loader, setLoader] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoader(true);
    const auth = getAuth();

    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        if (user != null) {
          setDoc(
            doc(db, "Users", user.uid),
            {
              email: user.email,
              Uid: user.uid,
              displayName:
                user.displayName || (user.email ? user.email.split("@")[0] : "User"),
              lastLogin: serverTimestamp(),
            },
            { merge: true }
          ).finally(() => navigate("/"));
        }
      })
      .catch((error) => {
        setErrorMessage(error.message);
        setLoader(false);
      });
  };

  const loginWithGoogle = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoader(true);
    const auth = getAuth();
    const provider = new GoogleAuthProvider();

    signInWithPopup(auth, provider)
      .then((result) => {
        const user = result.user;
        const EmptyArray = [];
        setDoc(
          doc(db, "Users", user.uid),
          {
            email: user.email,
            Uid: user.uid,
            displayName:
              user.displayName || (user.email ? user.email.split("@")[0] : "User"),
            lastLogin: serverTimestamp(),
          },
          { merge: true }
        ).then(() => {
          getDoc(doc(db, "MyList", user.uid)).then((docSnap) => {
            if (!docSnap.exists()) {
              setDoc(doc(db, "MyList", user.uid), { movies: EmptyArray }, { merge: true });
              setDoc(doc(db, "WatchedMovies", user.uid), { movies: EmptyArray }, { merge: true });
              setDoc(doc(db, "LikedMovies", user.uid), { movies: EmptyArray }, { merge: true });
            }
          });
        });
        if (user != null) {
          navigate("/");
        }
      })
      .catch((error) => {
        setErrorMessage(error.message);
        setLoader(false);
      });
  };

  return (
    <section
      className="min-h-screen w-full bg-cover bg-center flex items-center justify-center px-4 py-20"
      style={{
        backgroundImage:
          "linear-gradient(135deg, rgba(0,0,0,0.85) 0%, rgba(15,15,15,0.72) 50%, rgba(45,0,0,0.55) 100%), url(" +
          WelcomePageBanner +
          ")",
      }}
    >
      <div className="w-full max-w-md bg-black/55 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl p-7 sm:p-10">
        <Fade>
          <div>
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-widest text-red-500 mb-1">
                Welcome Back
              </p>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Sign in to MovieFlix
              </h1>
              <p className="text-sm text-neutral-400 mt-1">
                Stream trailers, manage your watchlist, and post reviews.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="block mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-300"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-sm text-white placeholder-neutral-400 transition-all duration-200 focus:outline-none focus:bg-white/15 focus:border-red-500 focus:ring-2 focus:ring-red-500/40"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-300"
                >
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  id="password"
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-sm text-white placeholder-neutral-400 transition-all duration-200 focus:outline-none focus:bg-white/15 focus:border-red-500 focus:ring-2 focus:ring-red-500/40"
                />
              </div>

              {ErrorMessage && (
                <div className="flex items-start gap-2 bg-red-950/80 border border-red-500/60 text-red-200 text-xs sm:text-sm p-3 rounded-lg">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.8}
                    stroke="currentColor"
                    className="w-5 h-5 shrink-0 text-red-400"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                    />
                  </svg>
                  <span>{ErrorMessage}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-neutral-300 cursor-pointer">
                  <input
                    id="remember"
                    type="checkbox"
                    className="w-4 h-4 accent-red-600 rounded border-white/20 bg-white/10"
                  />
                  <span>Remember me</span>
                </label>
                <Link to="/admin" className="text-xs text-red-400 hover:text-red-300 font-medium">
                  Admin Login →
                </Link>
              </div>

              <button
                type="submit"
                disabled={loader}
                className="w-full rounded-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-semibold text-sm py-3 shadow-lg shadow-red-600/25 transition-all duration-200 hover:scale-[1.01] disabled:opacity-60 flex items-center justify-center"
              >
                {loader ? <ClipLoader color="#ffffff" size={20} /> : "Sign In"}
              </button>

              <div className="flex items-center gap-3 my-2">
                <div className="h-px flex-1 bg-white/15" />
                <span className="text-xs text-neutral-400 uppercase tracking-wider">or</span>
                <div className="h-px flex-1 bg-white/15" />
              </div>

              <button
                type="button"
                onClick={loginWithGoogle}
                disabled={loader}
                className="w-full flex items-center justify-center gap-3 rounded-lg bg-white hover:bg-neutral-100 text-neutral-900 font-semibold text-sm py-3 shadow transition-all duration-200 hover:scale-[1.01] disabled:opacity-60"
              >
                <img className="w-5 h-5" src={GoogleLogo} alt="Google" />
                <span>Sign in with Google</span>
              </button>

              <p className="text-sm text-center text-neutral-400 pt-2">
                New to MovieFlix?{" "}
                <Link to="/signup" className="font-semibold text-white hover:text-red-400 transition">
                  Create an account
                </Link>
              </p>
            </form>
          </div>
        </Fade>
      </div>
    </section>
  );
}

export default SignIn;
