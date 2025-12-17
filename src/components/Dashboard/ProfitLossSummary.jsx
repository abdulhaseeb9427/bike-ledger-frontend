import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

/**
 * Profit & Loss Summary Card
 * Displays total profit, total loss, and net profit/loss
 */
export const ProfitLossSummary = ({ totalProfit, totalLoss }) => {
  const netProfit = totalProfit - totalLoss;
  const isProfit = netProfit >= 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Total Profit & Loss Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <span>Total Profit</span>
            </div>
            <span className="font-bold text-green-600">
              {formatCurrency(totalProfit)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-500" />
              <span>Total Loss</span>
            </div>
            <span className="font-bold text-red-600">
              {formatCurrency(totalLoss)}
            </span>
          </div>
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Net Profit / Loss</span>
              <span className={`font-bold text-lg ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(netProfit)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

