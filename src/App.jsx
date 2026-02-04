import Chat from './components/Chat'
import Login from './components/Login'
import './App.css'
import { ContextProvider } from './components/Context'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

function App() {
  return(
    
      <BrowserRouter>
      <ContextProvider>
          <Routes>
            <Route path='/' element={<Chat />}/>
            <Route path='/login' element={<Login/>}/>
          </Routes>
        </ContextProvider>
      </BrowserRouter>
    
  )
}

export default App
