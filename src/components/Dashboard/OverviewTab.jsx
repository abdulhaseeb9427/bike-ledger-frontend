import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { MetricCard } from './MetricCard';
import { LoanBreakdown } from './LoanBreakdown';
import { Wallet, Bike, TrendingUp, CreditCard, DollarSign, Package, Receipt, Users } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

/**
 * Overview Tab Component
 * Displays key metrics and loan breakdown
 */
export const OverviewTab = ({ stats, stockBikesCount }) => {
  const metrics = [
    {
      title: 'Total Cash',
      value: formatCurrency(stats.totalCash),
      icon: Wallet,
    },
    {
      title: 'Total Investment',
      value: formatCurrency(stats.totalInvestment),
      icon: DollarSign,
      valueColor: 'text-blue-600',
    },
    {
      title: 'Total Bikes',
      value: stats.totalBikes,
      icon: Bike,
    },
    {
      title: 'Available Stock',
      value: stockBikesCount,
      icon: Package,
      valueColor: 'text-blue-600',
      subtitle: 'Bikes in stock',
    },
    {
      title: 'Total Profit',
      value: formatCurrency(stats.totalProfit),
      icon: TrendingUp,
      valueColor: 'text-green-600',
    },
    {
      title: 'Credit Outstanding',
      value: formatCurrency(stats.creditOutstanding),
      icon: CreditCard,
      valueColor: 'text-orange-600',
    },
    {
      title: 'Total Loans',
      value: formatCurrency(stats.totalLoans || 0),
      icon: Receipt,
      valueColor: 'text-orange-600',
      subtitle: 'Loans received',
    },
    {
      title: 'Committee',
      value: formatCurrency(stats.committeeBalance || 0),
      icon: Users,
      valueColor: 'text-red-600',
      subtitle: 'Money paid out',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-8 gap-3 sm:gap-4">
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      <LoanBreakdown
        accounts={stats.accounts}
        loanAmountsByAccount={stats.loanAmountsByAccount}
        totalLoans={stats.totalLoans}
      />
    </div>
  );
};

