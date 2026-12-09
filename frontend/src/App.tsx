import './App.css'
import { Home } from './components/Home';
import { Cases } from './components/Cases/Cases';
import {BrowserRouter, Routes, Route} from 'react-router-dom';
function App() {

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/dashboard' />
          <Route path='/' element={<Home/>}/>
          <Route path='/cases' element={<Cases/>}/>
        </Routes>
      </BrowserRouter>
      {/* <section id="center">
      
        <div className="hero">
        </div>
      
      </section> */}

    </>
  )
}

export default App
