import React, { useEffect, useState, useContext } from "react";
import Banner from "../componets/Banner/Banner";
import Footer from "../componets/Footer/Footer";
import RowPost from "../componets/RowPost/RowPost";
import {
  originals,
  trending,
  popularMovies,
  TopRated,
  recentlyAdded,
  comedy,
  horror,
  Adventure,
  SciFi,
  Animated,
  War,
  trendingSeries,
  UpcomingMovies,
} from "../Constants/URLs";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../Firebase/FirebaseConfig";
import { AuthContext } from "../Context/UserContext";

function Home() {
  const { User } = useContext(AuthContext);
  const [watchedMovies, setWatchedMovies] = useState([]);

  useEffect(() => {
    if (!User?.uid) return;
    getDoc(doc(db, "WatchedMovies", User.uid)).then((result) => {
      if (result.exists()) {
        const mv = result.data();
        const unique = Array.from(new Map((mv.movies || []).filter((m) => m && m.id).map((m) => [m.id, m])).values());
        setWatchedMovies(unique);
      }
    });
  }, [User]);

  return (
    <div className="bg-[#080808] min-h-screen overflow-x-hidden">
      <Banner url={trending} />
      <div className="px-2 sm:px-6 pb-8">
        <RowPost first title="Trending Now" url={trending} key="trending-now" />
        <RowPost title="Popular Movies" url={popularMovies} key="popular-movies" />
        <RowPost title="Top Rated" url={TopRated} key="top-rated" />
        <RowPost title="Recently Added" url={recentlyAdded} key="recently-added" />
        {watchedMovies.length !== 0 ? (
          <RowPost
            title="Watched Movies"
            movieData={watchedMovies}
            key="Watched Movies"
          />
        ) : null}
        <RowPost
          title="MovieFlix Originals"
          islarge
          url={originals}
          key={originals}
        />
        <RowPost
          title="Trending Series"
          url={trendingSeries}
          key={trendingSeries}
        />
        <RowPost title="Science Fiction" url={SciFi} key="scifi" />
        <RowPost title="Upcoming Movies" url={UpcomingMovies} key="upcoming" />
        <RowPost title="Animated" url={Animated} key="animated" />
        <RowPost title="Comedy" url={comedy} key="comedy" />
        <RowPost title="Adventure" url={Adventure} key="adventure" />
        <RowPost title="Horror" url={horror} key="horror" />
        <RowPost title="War" url={War} key="war" />
      </div>
      <Footer />
    </div>
  );
}

export default Home;
