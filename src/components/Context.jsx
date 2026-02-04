import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
const Context = createContext()

export function ContextProvider({children}){
    const [username, setUsername] = useState(localStorage.getItem("username") || "")
    const navigate = useNavigate()
    function login(username){
        setUsername(username)
        localStorage.setItem("username", username)
        navigate("/")
    }
    function logout(){
        setUsername("")
        localStorage.removeItem("username")
        navigate("/login")
    }
    return(
        <Context.Provider value={{username, login, logout}}>
            {children}
        </Context.Provider>
    )
    
}

export default Context