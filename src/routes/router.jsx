import { createBrowserRouter } from 'react-router-dom'
import App from '../App.jsx'
import Home from '../pages/Home.jsx'
import MapView from '../pages/MapView.jsx'
import Itinerary from '../pages/Itinerary.jsx'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'map', element: <MapView /> },
      { path: 'itinerary', element: <Itinerary /> },
    ],
  },
])


