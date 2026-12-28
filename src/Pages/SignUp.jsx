import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Fade } from "../componets/Fade/Fade";
import {
  getAuth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
} from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../Firebase/FirebaseConfig";
import { AuthContext } from "../Context/UserContext";
import { ClipLoader } from "react-spinners";
import WelcomePageBanner from "../images/WelcomePageBanner.jpg";

function SignUp() {
  const { User, setUser } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ErrorMessage, setErrorMessage] = useState("");
  const [loader, setLoader] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoader(true);
    const auth = getAuth();

    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        onAuthStateChanged(auth, (user) => {
          if (!user) return;
          const EmptyArray = [];
          setDoc(
            doc(db, "Users", user.uid),
            {
              email: email,
              Uid: user.uid,
              displayName: email ? email.split("@")[0] : "User",
              lastLogin: serverTimestamp(),
            },
            { merge: true }
          ).then(() => {
            setDoc(doc(db, "MyList", user.uid), { movies: EmptyArray }, { merge: true });
            setDoc(doc(db, "WatchedMovies", user.uid), { movies: EmptyArray }, { merge: true });
            setDoc(doc(db, "LikedMovies", user.uid), { movies: EmptyArray }, { merge: true });
          });
        });

        const user = userCredential.user;
        if (user != null) {
          navigate("/");
        }
      })
      .catch((error) => {
        setLoader(false);
        setErrorMessage(error.message);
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
                Join MovieFlix
              </p>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Create your account
              </h1>
              <p className="text-sm text-neutral-400 mt-1">
                Build your personal watchlist and rate your favorite films.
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
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  name="email"
                  id="email"
                  placeholder="name@example.com"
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
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  name="password"
                  id="password"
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

              <div className="flex items-center text-sm">
                <label className="flex items-center gap-2 text-neutral-300 cursor-pointer">
                  <input
                    id="remember"
                    type="checkbox"
                    className="w-4 h-4 accent-red-600 rounded border-white/20 bg-white/10"
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loader}
                className="w-full rounded-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-semibold text-sm py-3 shadow-lg shadow-red-600/25 transition-all duration-200 hover:scale-[1.01] disabled:opacity-60 flex items-center justify-center"
              >
                {loader ? <ClipLoader color="#ffffff" size={20} /> : "Create Account"}
              </button>

              <p className="text-sm text-center text-neutral-400 pt-2">
                Already have an account?{" "}
                <Link to="/signin" className="font-semibold text-white hover:text-red-400 transition">
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </Fade>
      </div>
    </section>
  );
}

export default SignUp;
