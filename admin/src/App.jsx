import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Hero from './pages/Hero'
import Home from './pages/Home'
import { Contact} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth, useUser } from '@clerk/react'
import { setTokenReader } from './config/api'
import Add from './pages/Add' 
import List from './pages/List'
import Appointment from './pages/Appointment'
import SerDashboard from './pages/SerDashboard'
import AddSer from './pages/AddSer'
import ListService from './pages/ListService'
import ServiceAppointments from './pages/ServiceAppointments'

function RequireAuth({children})
{
    const{isLoaded, isSignedIn}=useUser();

    if(!isLoaded) return null;
    if(!isSignedIn) return (
      <div className="min-h-screen font-mono flex itens-center justify-center bg-linear-to-b from-emerald-50 via-green-50 to-emrald-100 px-4">
        <div className="text-center">
          <p className="text-emerald-800 font-semibold text-lg sm:text-2xl mb-4 animate-fade-in">
            Please Sign in to view this page
          </p>
          <div className="flex-justify-center">
            <Link to="/" className="px-4 py-2 text-sm rounded-full bg-emrald-600 text-white shadow-sm hover:bg-emerald-700 hover:shadow-md transition-all duration-300 ease-in-out animate-bounce-subtle">
              Home
            </Link>
          </div>
        </div>
      </div>
    );
    return children;
};

const App = () => {
  const { getToken } = useAuth();
  setTokenReader(getToken);

  return (
    <Routes>
      <Route path="/" element={<Hero/>}/>
      <Route path="/h" element={
          <RequireAuth>
          <Home/>
          </RequireAuth>
        }/>
      <Route path="/add" element={<RequireAuth><Add/></RequireAuth>}/>
      <Route path="/list" element={<RequireAuth><List/></RequireAuth>}/>
      <Route path="/appointments" element={<RequireAuth><Appointment/></RequireAuth>}/>
      <Route path="/service-dashboard" element={<RequireAuth><SerDashboard/></RequireAuth>}/>
      <Route path="/add-service" element={<RequireAuth><AddSer/></RequireAuth>}/>
      <Route path="/list-service" element={<RequireAuth><ListService/></RequireAuth>}/>
      <Route path="/service-appointments" element={<RequireAuth><ServiceAppointments/></RequireAuth>}/>
    </Routes>
  )
}

export default App
