import ReactDOM from "react-dom/client";
import { useWebsocket } from "./hooks/useWebsocket";
import { WS_TRANSCRIBE_URL } from "./config/wsconfig";
import { getCurrentTabUrl } from "./utils/getCurrentTabUrl";
import { useEffect, useState } from "react";

function Popup() {
  const { messages, sendMessage } = useWebsocket(WS_TRANSCRIBE_URL);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(()=>{
    let len = messages.length;
    console.log("New Message arrived: " + messages[len - 1]?.text);
  },[messages])

  const handleStartTranscription = async () => {
    setIsProcessing(true);
    const videoUrl = await getCurrentTabUrl();
    console.log("Current video URL:", videoUrl);
    if (!videoUrl) {
      console.error("No video URL found in the current tab.");
      return;
    }
    const message = JSON.stringify({ url: videoUrl});
    sendMessage(message);
  }

  // Typing effect for new messages
  return (
    <div className="w-96 p-4 bg-black text-white min-h-screen">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-white">Note Taker</h1>
        <div className="h-1 w-20 bg-green-500 mx-auto mt-2"></div>
      </div>

      {/* Start Button */}
      <button 
        onClick={handleStartTranscription} 
        disabled={isProcessing}
        className={`w-full py-3 rounded-lg font-medium transition-all duration-200 
          ${isProcessing 
            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
            : 'bg-green-600 hover:bg-green-700 text-white'}`}
      >
        {isProcessing ? 'Processing Audio...' : 'Start Transcription'}
      </button>

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="flex items-center justify-center mt-4 space-x-2">
          <div className="animate-pulse text-green-400">●</div>
          <div className="animate-pulse text-green-400 animation-delay-200">●</div>
          <div className="animate-pulse text-green-400 animation-delay-400">●</div>
        </div>
      )}

      {/* Messages Display */}
      <div className="mt-6">
        <div className="bg-zinc-900 rounded-lg p-4 min-h-[100px] border border-zinc-800">
          {messages.map((message, index) => (
            <div key={index} className="prose prose-invert mb-2">
              <p className="whitespace-pre-wrap text-white">
                {typeof message === 'string' ? message : ""}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(<Popup />);
