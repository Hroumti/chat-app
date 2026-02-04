import { useEffect, useRef, useState, useContext } from "react";
import useChatStore from "../store/useChatStore";
import { useNavigate } from "react-router-dom";
import Context from "./Context";
import "../styles/Chat.css"

export default function Chat(){
    const {connect, messages, sendMessage} = useChatStore()
    const {username, logout} = useContext(Context)
    const scrollRef = useRef(null)
    const [isAtBottom, setIsAtBottom] = useState(true)
    const navigate = useNavigate()
    useEffect(()=>{
        if (username)connect(username)
    }, [connect, username])
    useEffect(()=>{
        if(isAtBottom){
            scrollToBottom()
        }
    }, [messages, isAtBottom])
    const text = useRef("")
    function handleSend(){
        if (text.current.value.trim() && username.trim()){
            if(localStorage.getItem("username") !== username){
                alert(`${username} is not logged in!`)
                logout()
                navigate("/login")
            }
            sendMessage(text.current.value, username)
            text.current.value = ""
            setIsAtBottom(true)
        }
    }



    //scrolling logic
    
    const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      const atBottom = scrollHeight - scrollTop - clientHeight < 5;
      
      setIsAtBottom(atBottom);
    }
  };

    const scrollToBottom = ()=>{
        if(scrollRef.current){
            scrollRef.current.scrollTo({
                top:scrollRef.current.scrollHeight,
                behavior:'smooth'
            })
        }
    }

    return(

    <div className="chat-container">
        <div className="sender-container">
            <h2>{username}</h2>
            <button 
                onClick={scrollToBottom}
                className="absolute bottom-4 right-8 bg-blue-500 text-white p-2 rounded-full shadow-lg"
            >
                ↓ New Messages
            </button>
            {username === ""? <button onClick={()=>navigate("/login")}>Login</button>: <button onClick={logout}>Logout</button>}

        </div>
        <div className="chat-window" ref={scrollRef} onScroll={handleScroll}>
            {messages.map((m, i)=>(
                <div 
                    className={`message-box ${
                        m.sender === 'System' ? 'system-message' : 
                        m.sender === username ? 'own-message' : 
                        'other-message'
                    }`} 
                    key={i}
                >
                <strong>{m.sender}</strong>
                <p className="message">{m.content}</p>
                <small>{new Date(m.timeStamp).toLocaleTimeString()}</small>
            </div>
            )
        )}
        
        </div>
        <div className="input-container">
        <input 
            type="text" 
            ref={text}
            onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    handleSend()
                }
            }}
        />
        <button className="send" onClick={handleSend}>Send</button>
        </div>
    </div>
)
}

