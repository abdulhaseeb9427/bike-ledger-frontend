import { useState } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { TotalAssetsSummary } from '@/components/Dashboard/TotalAssetsSummary';
import { DashboardTabs } from '@/components/Dashboard/DashboardTabs';
import { InlineLoader } from '@/components/ui/Loader';

/**
 * Dashboard Page Component
 * Main dashboard that displays financial overview and metrics
 * 
 * Refactored to use:
 * - Custom hook for data fetching and calculations
 * - Reusable components for UI elements
 * - Separated business logic into utilities
 */
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const {
    stats,
    profitBikes,
    lossBikes,
    outstandingCredits,
    stockBikes,
    bikeTrackedInvestment,
    loading,
  } = useDashboardData();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <InlineLoader size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 w-full max-w-full overflow-x-hidden">
      <TotalAssetsSummary
        stockValue={stats.stockValue}
        totalOutstandingCredits={stats.totalOutstandingCredits}
        totalAccountBalances={stats.totalAccountBalances}
        grandTotal={stats.grandTotal}
        stockBikesCount={stockBikes.length}
      />

      <DashboardTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        stats={stats}
        stockBikes={stockBikes}
        bikeTrackedInvestment={bikeTrackedInvestment}
        outstandingCredits={outstandingCredits}
        profitBikes={profitBikes}
        lossBikes={lossBikes}
      />
    </div>
  );
}
