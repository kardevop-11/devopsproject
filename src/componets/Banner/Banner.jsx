import React, { useState, useEffect, useContext } from "react";
import { API_KEY, imageUrl } from "../../Constants/Constance";
import axios from "../../axios";
import { PopUpContext } from "../../Context/moviePopUpContext";
import { Fade } from "react-reveal";
import StarRatings from "react-star-ratings";
import MoviePopUp from "../PopUp/MoviePopUp";
import usePlayMovie from "../../CustomHooks/usePlayMovie";

function Banner(props) {
  const { showModal, setShowModal } = useContext(PopUpContext);
  const { playMovie } = usePlayMovie();
  const [movie, setMovie] = useState({});
  const [moviePopupInfo, setMoviePopupInfo] = useState({});
  const [urlId, setUrlId] = useState("");

  useEffect(() => {
    axios.get(props.url).then((response) => {
      const results = response.data?.results || [];
      if (results.length > 0) {
        const withBg = results.filter((m) => m.backdrop_path);
        const pool = withBg.length > 0 ? withBg : results;
        const picked = pool[Math.floor(Math.random() * Math.min(pool.length, 8))];
        setMovie(picked);
      }
    }).catch(() => {});
  }, [props.url]);

  const handleMoviePopup = (movieInfo) => {
    setMoviePopupInfo(movieInfo);
    setShowModal(true);
    axios
      .get("/movie/" + movieInfo.id + "/videos?api_key=" + API_KEY + "&language=en-US")
      .then((res) => {
        if (res.data?.results?.length > 0) {
          setUrlId(res.data.results[0]);
        } else {
          axios
            .get("/tv/" + movieInfo.id + "/videos?api_key=" + API_KEY + "&language=en-US")
            .then((tvRes) => {
              if (tvRes.data?.results?.length > 0) {
                setUrlId(tvRes.data.results[0]);
              }
            }).catch(() => {});
        }
      }).catch(() => {});
  };

  const bgUrl = movie && movie.backdrop_path ? imageUrl + movie.backdrop_path : "";
  const title = movie.title || movie.name || movie.original_title || "";
  const releaseDate = movie.release_date || movie.first_air_date || "";

  return (
    <>
      <section
        style={{
          backgroundImage: bgUrl
            ? "linear-gradient(to top, #080808 5%, rgba(8,8,8,0.45) 45%, rgba(8,8,8,0.25) 100%), linear-gradient(to right, rgba(8,8,8,0.92) 0%, rgba(8,8,8,0.55) 48%, rgba(8,8,8,0.1) 100%), url(" +
              bgUrl +
              ")"
            : "linear-gradient(to bottom, #141414, #080808)",
        }}
        className="relative w-full min-h-[78vh] sm:min-h-[86vh] bg-cover bg-center flex items-end overflow-hidden"
      >
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-12 pb-24 sm:pb-32 pt-28 z-10">
          <Fade bottom>
            <div className="max-w-2xl">
              {title ? (
                <>
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <span className="bg-red-600/90 text-white text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                      Featured
                    </span>
                    {movie.vote_average ? (
                      <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full">
                        <StarRatings
                          rating={movie.vote_average / 2}
                          starRatedColor="#ef4444"
                          numberOfStars={5}
                          name="rating"
                          starDimension="14px"
                          starSpacing="2px"
                        />
                        <span className="text-xs font-semibold text-neutral-200">
                          {Number(movie.vote_average).toFixed(1)}
                        </span>
                      </div>
                    ) : null}
                    {releaseDate && (
                      <span className="text-xs font-semibold text-neutral-300 bg-black/50 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-full">
                        {releaseDate.slice(0, 4)}
                      </span>
                    )}
                    <span className="text-xs font-bold text-neutral-200 border border-neutral-500 px-2 py-0.5 rounded">
                      HD
                    </span>
                  </div>

                  <h1 className="text-white text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight drop-shadow-xl line-clamp-2">
                    {title}
                  </h1>

                  <p className="mt-4 text-neutral-200/90 text-sm sm:text-base md:text-lg leading-relaxed line-clamp-3 drop-shadow">
                    {movie.overview}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      onClick={() => playMovie(movie)}
                      className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm sm:text-base px-7 py-3 rounded-lg shadow-lg shadow-red-600/30 transition-all duration-200 hover:scale-[1.02]"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Watch Now
                    </button>

                    <button
                      onClick={() => handleMoviePopup(movie)}
                      className="flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-base px-7 py-3 rounded-lg transition-all duration-200"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      More Info
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="animate-pulse h-12 w-72 sm:w-96 bg-neutral-800 rounded-md" />
                  <div className="animate-pulse h-4 w-full max-w-lg bg-neutral-800 rounded" />
                  <div className="animate-pulse h-4 w-2/3 bg-neutral-800 rounded" />
                </div>
              )}
            </div>
          </Fade>
        </div>
      </section>
      {showModal ? <MoviePopUp data1={moviePopupInfo} data2={urlId} /> : null}
    </>
  );
}

export default Banner;
