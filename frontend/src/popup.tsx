import ReactDOM from "react-dom/client";
import { useWebsocket } from "./hooks/useWebsocket";
import { WS_TRANSCRIBE_URL } from "./config/wsconfig";
import { getCurrentTabUrl } from "./utils/getCurrentTabUrl";
import { useState, useEffect } from "react";


function Popup() {
  const { messages, sendMessage } = useWebsocket(WS_TRANSCRIBE_URL);
  const [isProcessing, setIsProcessing] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  const handleStartTranscription = async () => {
    setIsProcessing(true);
    setDisplayedText("");
    setCurrentMessageIndex(0);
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
  useEffect(() => {
    if (messages.length > currentMessageIndex && !isTyping) {
      setIsTyping(true);
      setIsProcessing(false);
      const message = messages[currentMessageIndex];
      let index = 0;
      
      const interval = setInterval(() => {
        setDisplayedText(prev => {
          if (index >= message.length) {
            clearInterval(interval);
            setIsTyping(false);
            setCurrentMessageIndex(prev => prev + 1);
            return prev;
          }
          return prev + message[index++];
        });
      }, 20); // Adjust speed of typing

      return () => clearInterval(interval);
    }
  }, [messages, currentMessageIndex, isTyping]);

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
        disabled={isProcessing || isTyping}
        className={`w-full py-3 rounded-lg font-medium transition-all duration-200 
          ${(isProcessing || isTyping) 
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
          {displayedText && (
            <div className="prose prose-invert">
              <p className="whitespace-pre-wrap text-white">{displayedText}</p>
              {isTyping && (
                <span className="inline-block w-2 h-4 bg-green-500 ml-1 animate-pulse"></span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(<Popup />);
