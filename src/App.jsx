import { Outlet, Link, useLocation } from 'react-router-dom'

function App() {
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold tracking-tight">
            <span className="text-indigo-600">Path</span>Planner
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link className={`px-3 py-2 rounded-md hover:bg-gray-100 ${location.pathname === '/' ? 'text-indigo-600' : 'text-gray-700'}`} to="/">Home</Link>
            <Link className={`px-3 py-2 rounded-md hover:bg-gray-100 ${location.pathname.startsWith('/map') ? 'text-indigo-600' : 'text-gray-700'}`} to="/map">Map</Link>
            <Link className={`px-3 py-2 rounded-md hover:bg-gray-100 ${location.pathname.startsWith('/itinerary') ? 'text-indigo-600' : 'text-gray-700'}`} to="/itinerary">Itinerary</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-gray-200 bg-white py-4 text-center text-sm text-gray-500">
        Built with ❤️ for travelers
      </footer>
    </div>
  )
}

export default App
