import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProfitLossSummary } from './ProfitLossSummary';
import { BikeListItem } from './BikeListItem';

/**
 * Profit & Loss Tab Component
 * Displays profit/loss summary and breakdown by bike
 */
export const ProfitLossTab = ({ stats, profitBikes, lossBikes, bikeTrackedInvestment }) => {
  return (
    <div className="space-y-6">
      <ProfitLossSummary
        totalProfit={stats.totalProfit}
        totalLoss={stats.totalLoss}
      />

      {profitBikes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Profit Breakdown by Bike</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Showing bikes that generated profit
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {profitBikes.map((bike) => (
                <BikeListItem
                  key={bike._id}
                  bike={bike}
                  bikeTrackedInvestment={bikeTrackedInvestment}
                  showProfit={true}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {lossBikes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Loss Breakdown by Bike</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Showing bikes that generated loss
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lossBikes.map((bike) => (
                <BikeListItem
                  key={bike._id}
                  bike={bike}
                  bikeTrackedInvestment={bikeTrackedInvestment}
                  showLoss={true}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

