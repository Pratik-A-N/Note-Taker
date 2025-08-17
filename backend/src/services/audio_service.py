import yt_dlp
import uuid
import whisper
from pathlib import Path
from pydub import AudioSegment

# Load once at startup (do this globally or reuse across calls)
model = whisper.load_model("base")  # Options: tiny, base, small, medium, large

BASE_DIR = Path(__file__).resolve().parent.parent
AUDIO_DIR = BASE_DIR / "audio"
AUDIO_DIR.mkdir(exist_ok=True)

def download_audio_from_youtube(youtube_url: str) -> str:
    file_name = f"{uuid.uuid4()}"
    output_path = AUDIO_DIR / file_name

    ydl_opts = {
        'format': 'bestaudio/best',
        'outtmpl': str(output_path),
        'postprocessors': [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'mp3',
            'preferredquality': '192',
        }],
        'quiet': True
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([youtube_url])

    return str(output_path)



async def transcribe_audio(audio_file_path: str):
    """
    Transcribes the given audio file using OpenAI's Whisper model in 20-second chunks.
    Yields each chunk's transcription as soon as it's processed.

    Yields:
        Dict containing the transcription for each chunk along with metadata.
    Raises:
        FileNotFoundError: If the audio file does not exist.
        Exception: For other errors during transcription.
    """
    audio_path = Path(audio_file_path)
    if not audio_path.is_file():
        raise FileNotFoundError(f"Audio file not found: {audio_file_path}")
    
    try:
        audio = AudioSegment.from_file(str(audio_path))
        chunk_length_ms = 20 * 1000  # 20 seconds
        chunks = [audio[i:i+chunk_length_ms] for i in range(0, len(audio), chunk_length_ms)]
        total_chunks = len(chunks)

        for idx, chunk in enumerate(chunks):
            try:
                chunk_path = audio_path.parent / f"chunk_{idx}_{audio_path.name}.wav"
                chunk.export(chunk_path, format="wav")
                
                result = model.transcribe(str(chunk_path))
                
                # Yield the chunk result immediately
                yield {
                    "text": result["text"].strip(),
                    "chunk_index": idx,
                    "total_chunks": total_chunks,
                    "language": result.get("language"),
                    "start_time": idx * 20,  # start time in seconds
                    "end_time": min((idx + 1) * 20, len(audio) / 1000),  # end time in seconds
                }
                
            except Exception as chunk_error:
                yield {
                    "error": f"Error processing chunk {idx}: {str(chunk_error)}",
                    "chunk_index": idx
                }
            finally:
                # Clean up chunk file
                if chunk_path.exists():
                    chunk_path.unlink()
                    
    except Exception as e:
        yield {"error": str(e), "audio_file_path": audio_file_path}