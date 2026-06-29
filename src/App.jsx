import { StoreProvider } from './hooks/useSessionStore'
import Header from './components/Header'
import BrandSetupPanel from './components/BrandSetupPanel'
import ContentIngestionPanel from './components/ContentIngestionPanel'
import MentionFeed from './components/MentionFeed'
import VolumeChart from './components/VolumeChart'
import ThemesTracker from './components/ThemesTracker'
import PainPointSummary from './components/PainPointSummary'

function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          <aside className="col-span-3 space-y-6">
            <BrandSetupPanel />
            <ContentIngestionPanel />
          </aside>
          <section className="col-span-6">
            <div className="h-[calc(100vh-13rem)]">
              <MentionFeed />
            </div>
          </section>
          <aside className="col-span-3 space-y-6">
            <VolumeChart />
            <ThemesTracker />
            <PainPointSummary />
          </aside>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Dashboard />
    </StoreProvider>
  )
}
