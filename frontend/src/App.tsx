import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Preserve from './pages/Preserve'
import Review from './pages/Review'
import Choose from './pages/Choose'

export default function App() {
  return <BrowserRouter><Routes><Route path="/" element={<Home />} /><Route path="/preserve" element={<Preserve />} /><Route path="/review" element={<Review />} /><Route path="/choose" element={<Choose />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>
}
