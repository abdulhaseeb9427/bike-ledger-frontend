import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { BarChart3, Wallet, Package, CreditCard, TrendingUp } from 'lucide-react';
import { OverviewTab } from './OverviewTab';
import { AccountsTab } from './AccountsTab';
import { StockTab } from './StockTab';
import { CreditsTab } from './CreditsTab';
import { ProfitLossTab } from './ProfitLossTab';

/**
 * Dashboard Tabs Component
 * Manages tab navigation and content display
 */
export const DashboardTabs = ({
  activeTab,
  onTabChange,
  stats,
  stockBikes,
  bikeTrackedInvestment,
  outstandingCredits,
  profitBikes,
  lossBikes,
}) => {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'accounts', label: 'Accounts', icon: Wallet },
    { id: 'stock', label: 'Stock', icon: Package },
    { id: 'credits', label: 'Credits', icon: CreditCard },
    { id: 'profit', label: 'Profit & Loss', icon: TrendingUp },
  ];

  return (
    <Tabs>
      <TabsList className="w-full justify-start mb-4 sm:mb-6 overflow-x-auto flex-nowrap">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTrigger
              key={tab.id}
              isActive={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex items-center gap-1 sm:gap-2 flex-shrink-0 text-xs sm:text-sm px-2 sm:px-4"
            >
              <Icon className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>

      <TabsContent isActive={activeTab === 'overview'}>
        <OverviewTab stats={stats} stockBikesCount={stockBikes.length} />
      </TabsContent>

      <TabsContent isActive={activeTab === 'accounts'}>
        <AccountsTab
          accounts={stats.accounts}
          loanAmountsByAccount={stats.loanAmountsByAccount}
        />
      </TabsContent>

      <TabsContent isActive={activeTab === 'stock'}>
        <StockTab
          stockBikes={stockBikes}
          bikeTrackedInvestment={bikeTrackedInvestment}
          stockValue={stats.stockValue}
        />
      </TabsContent>

      <TabsContent isActive={activeTab === 'credits'}>
        <CreditsTab outstandingCredits={outstandingCredits} />
      </TabsContent>

      <TabsContent isActive={activeTab === 'profit'}>
        <ProfitLossTab
          stats={stats}
          profitBikes={profitBikes}
          lossBikes={lossBikes}
          bikeTrackedInvestment={bikeTrackedInvestment}
        />
      </TabsContent>
    </Tabs>
  );
};

