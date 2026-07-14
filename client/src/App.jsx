

import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Auth from './pages/Auth'
import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice'
import InterviewPage from './pages/InterviewPage'
import InterviewHistory from './pages/InterviewHistory'
import Pricing from './pages/Pricing'
import InterviewReport from './pages/InterviewReport'

export const ServerUrl  = "https://interview-iq-dygw.onrender.com";

function App() {

  const dispatch = useDispatch()
  useEffect(()=>{
    const getUser = async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/user/current-user", {withCredentials:true})
        dispatch(setUserData(result.data))
      } catch (error) {
        console.log(error)
        dispatch(setUserData(null))
      }
    }
    getUser()

  },[dispatch])
  return (
    <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/auth' element={<Auth/>}/>
      <Route path='/interview' element={<InterviewPage/>}/>
      <Route path='/history' element={<InterviewHistory/>}/>
      <Route path='/pricing' element={<Pricing/>}/>
      <Route path='/report/:id' element={<InterviewReport/>}/>



    </Routes>
  )
}

export default App

// ab app.jsx me toh react codes h yaha se agar web page par bhejoge toh usko toh smjh nhi ayega uske liye main.jsx me sab handle kiya h yaha bas code likho 
// this file is used to tell browser which page currently it has to write on root div

// import react from this we are telling we are using react compoenents in this file 
// ab konsa web page dikhana h it depends on ki kya browser address bar par likha h 
// ab Router lagta h joh continuously address bar ko dekhega ki kya h phhir route ki help se check karega konsa route match hora or joh match hora uske hisab se woh page ka document bhej dega in web page


// normally react component only draw ui but we need ki jab ui draw ho toh parallely dusre kaam bhi joh jese server se baat kare or kuch api call kare toh 
// we cant do this with normal react component 
// bcz let say we have use axios in normal react component function now when this function runs the first time it send an axios reque and when this axios reply come and let say you stored the reponse.data in redux now 
// we know as the global state changes the web page reloads so this code runs again and again this axios req goes and similar happen means we stuck in infinite loop
// to resolve this we use useState hook from react 
//jab bhi koi side work h (parallel work other than ui) use useeffect
// useeffect me yeh parallel kaam likho 
// ab hoga yeh initially yeh useeffect ka code ignore hoga but once browser has done draw UI
// this useeffect tell once you have done draw UI run this useeffect code
// useEffect(,[]) this empty bracket at ends tells that run this code exactly once it doesnt matter how many times you chnage ui but run this code once so it helps bcz now you again didnt call that axios req and escape from infifnite loop




// ab axios se api call karenge or user information. nikalenge like check it is authenticaed or not 
// and uski infor other web page ko bhi chahiye like profile etc toh uski infor ko redux me dalna h 
// but as we know redux(global cloud ) me dalne ke liye humko UseDispatch lagega it helps to send data to redux 
// ab kya data waha save karna h uske liye bhi setUserData h 
// so to upload on react we need 2 things useDispatch and setuser data and to take it from redux we need provider(added in main.jsx)
//. you might be wondering 








