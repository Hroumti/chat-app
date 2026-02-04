import { useState, useContext, useEffect } from "react";
import Context from "./Context";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css"

export default function Login(){
    const {username, login} = useContext(Context)
    const [user, setUser] = useState("")
    const navigare = useNavigate()
    useEffect(()=>{
        if(username!==''){
            navigare("/")
        }
    })
    return(
        <div className="login">
            <input placeholder="Username" onChange={(e)=>setUser(e.target.value)}/>
            <button onClick={()=>login(user.trim())}>Login</button>
        </div>
    )
}