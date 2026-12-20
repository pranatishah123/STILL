import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Preserve from './pages/Preserve'
import Review from './pages/Review'
import Choose from './pages/Choose'
import Plan from './pages/Plan'
import Memories from './pages/Memories'

export default function App() {
  return <BrowserRouter><Routes><Route path="/" element={<Home />} /><Route path="/preserve" element={<Preserve />} /><Route path="/review" element={<Review />} /><Route path="/choose" element={<Choose />} /><Route path="/plan" element={<Plan />} /><Route path="/memories" element={<Memories />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>
}
