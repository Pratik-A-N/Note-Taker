import { useState, useRef, useEffect } from "react";

export function useWebsocket(url: string){
    const [messages, setMessages] = useState<string[]>([]);
    const socketRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        const socket = new WebSocket(url);
        socketRef.current = socket;

        socket.onopen = () => {
            console.log("WebSocket connection established");
        }

        socket.onmessage = (event) => {
            setMessages(prev => [...prev, event.data]);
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