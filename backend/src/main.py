from fastapi import FastAPI, APIRouter, WebSocket
from pydantic import BaseModel
from services.audio_service import download_audio_from_youtube, transcribe_audio
from core.middleware import setup_cors
import yt_dlp
import uuid
import os
from datetime import datetime

app = FastAPI()

setup_cors(app)

AUDIO_DIR = "audio"
os.makedirs(AUDIO_DIR, exist_ok=True)

api_v1_router = APIRouter(prefix="/api/v1")     

class UrlRequest(BaseModel):
    url: str


@api_v1_router.get("/")
async def read_root():
    return {"message": "Hello, Cunts!"}

@api_v1_router.post("/transcribe")
async def post_url(request: UrlRequest):
    audio_path = download_audio_from_youtube(request.url)
    
    transcription = transcribe_audio(audio_path + ".mp3")
    # Cleanup audio file after processing
    try:
        os.remove(audio_path)
    except Exception:
        print("error while deleting the audio file")
    return {"transcription": transcription, "audio_path": audio_path, "url": request.url}

@app.websocket("/ws/transcribe")
async def websocket_transcribe(websocket: WebSocket):
    await websocket.accept()
    audio_path = None
    
    try:
        print("connection established")
        data = await websocket.receive_json()
        url = data.get('url')
        print(data)
        print(url)
        
        if not url:
            await websocket.send_json({"error": "URL is required"})
            return
            
        # Download the audio
        audio_path = download_audio_from_youtube(url)
        
        # Process and stream each chunk
        async for chunk_result in transcribe_audio(audio_path + ".mp3"):
            # Add timestamp to the response
            chunk_result["timestamp"] = datetime.now().strftime("%H:%M:%S")
            await websocket.send_json(chunk_result)
            
        audio_path = download_audio_from_youtube(url)
        
        # Modify transcribe_audio to yield chunks instead of returning complete text
        async for chunk in transcribe_audio(audio_path + ".mp3"):
            timestamp = datetime.now().strftime("%H:%M:%S")
            await websocket.send_json({
                "timestamp": timestamp,
                "text": chunk
            })
            
        # Cleanup
        try:
            os.remove(audio_path)
        except Exception:
            print("error while deleting the audio file")
            
    except Exception as e:
        await websocket.send_json({"error": str(e)})
    finally:
        await websocket.close()

app.include_router(api_v1_router)