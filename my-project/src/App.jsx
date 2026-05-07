import { useState, useEffect } from 'react';
// /use the puter AI text-to-speech API to convert text to speech. if use rum this app plz use puter.com too run the code other wise it do problem to
function App() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiReady, setAiReady] = useState(false);
  const [currentAudio, setCurrentAudio] = useState(null);

  useEffect(() => {
    const checkReady = setInterval(() => {
      if (
        window.puter &&
        window.puter.ai &&
        typeof window.puter.ai.txt2speech === "function"
      ) {
        setAiReady(true);
        clearInterval(checkReady);
      }
    }, 300);

    return () => clearInterval(checkReady);
  }, []);

  const speakText = async () => {
    if (text.length > 3000) {
      setError("Text too long. Please limit to 3000 characters.");
      return;
    }

    setLoading(true);
    setError("");

    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }

    try {
      const audio = await window.puter.ai.txt2speech(text, {
        engine: "standard",
        language: "en-US",
      });

      setCurrentAudio(audio);
      audio.play();

      audio.addEventListener("ended", () => setLoading(false));
      audio.addEventListener("error", () => setLoading(false));
    } catch (err) {
      setError(err.message || "Something went wrong with text-to-speech.");
      setLoading(false);
    }
  };

  const stopAudio = () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      setCurrentAudio(null);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-950 via-slate-950 to-sky-950 flex flex-col justify-center items-center p-3 gap-6">
      <h1 className="text-6xl sm:text-7xl md:text-8xl font-light bg-gradient-to-r from-slate-800 via-white to-rose-500 bg-clip-text text-transparent text-center">
        AI Text to Speech
      </h1>

      <div
        className={`px-4 py-2 rounded-full text-sm font-medium border ${
          aiReady
            ? "bg-emerald-500/20 text-green-300 border-emerald-500/30"
            : "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
        }`}
      >
        {aiReady ? "🤖 AI is ready" : "🔄 Loading AI..."}
      </div>

      <div className="w-full max-w-2xl bg-gradient-to-r from-sky-800/90 to-gray-700/90 backdrop-blur-md border border-sky-600 rounded-3xl p-6 shadow-2xl">
        <textarea
          className="w-full h-40 p-6 bg-gray-600/80 border border-gray-600 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400 transition duration-300 disabled:opacity-50 resize-none shadow-2xl focus:shadow-rose-700/70"
          placeholder="Enter text to convert to speech... (max 3000 characters)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={!aiReady}
          maxLength={3000}
        ></textarea>

        <div className="flex justify-between items-center mt-4">
          <span className="text-sm text-gray-400">
            {text.length} / 3000 characters
          </span>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            className="flex-1 px-6 py-3 bg-gradient-to-r from-rose-500 to-emerald-500 hover:opacity-80 text-white font-semibold rounded-2xl transition disabled:cursor-not-allowed disabled:opacity-50"
            onClick={speakText}
            disabled={!aiReady || loading || !text.trim()}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div>
                Speaking...
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 cursor-pointer">
                🔊 Speak Text
              </div>
            )}
          </button>

          {currentAudio && (
            <button
              className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:opacity-80 text-white font-semibold rounded-2xl border border-neutral-500/30 transition cursor-pointer"
              onClick={stopAudio}
            >
              🚫 Stop
            </button>
          )}
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-100 text-red-700 border border-red-300 rounded-2xl">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
