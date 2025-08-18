import { useState, useRef, useEffect } from "react";
import type { TranscriptionChunkResponse } from "../websockets/types";

export function useWebsocket(url: string){
    const [messages, setMessages] = useState<TranscriptionChunkResponse[]>([]);
    const socketRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        const socket = new WebSocket(url);
        socketRef.current = socket;

        socket.onopen = () => {
            console.log("WebSocket connection established");
        }

        socket.onmessage = (event) => {
            const newMsg = JSON.parse(event.data) as TranscriptionChunkResponse;
            setMessages(prev => [...prev, newMsg]);
        }

        socket.onclose = () => {
            console.log("WebSocket connection closed");
        }

        return () =>{
            socket.close();
        }
    },[url]) 
    
    const sendMessage = (msg: string)=>{
        if(socketRef.current && socketRef.current.readyState === WebSocket.OPEN){
            socketRef.current.send(msg);
        }else{
            console.error("WebSocket is not open. Cannot send message.");
        }
    }

    return {
        messages,
        sendMessage,
    };
}