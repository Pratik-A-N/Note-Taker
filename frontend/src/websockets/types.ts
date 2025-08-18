export type TranscriptionChunkResponse = {
    text: string;
    chunk_index: number;
    total_chunks: number;
    language?: string;
    start_time: number; // seconds
    end_time: number;   // seconds
};