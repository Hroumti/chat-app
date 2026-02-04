import { create } from "zustand";

const useChatStore = create ((set, get) =>({
    messages: [], 
    socket: null,
    connect: (username) =>{
        const {socket} = get()
        
        if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)){
            return
        }
        const encodedName = encodeURIComponent(username)
        const newSocket = new WebSocket(`ws://localhost:8080/ws?username=${encodedName}`);
        
        newSocket.onmessage = (e)=>{
            const data = JSON.parse(e.data)
            if (Array.isArray(data)){
                set({messages: data})
            } else{
                set((state)=>({
                    messages: [...state.messages, data]
                }))
            }
        }
        
        newSocket.onclose = ()=> console.log("disconnected")
        
        set({socket: newSocket})
    },
    sendMessage: (content, sender)=>{
        const {socket} = get()
        if (socket && (socket.readyState === WebSocket.OPEN)){
            const messagePayload = {
                sender: sender,
                content: content,
                timeStamp: new Date().toISOString()
            }
            socket.send(JSON.stringify(messagePayload))
        } else{
            console.error("Socket is not open!!!")
        }
    }

}))

export default useChatStore