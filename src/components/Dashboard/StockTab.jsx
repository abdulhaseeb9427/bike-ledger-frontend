import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BikeListItem } from './BikeListItem';
import { formatCurrency } from '@/lib/utils';

/**
 * Stock Tab Component
 * Displays available bikes for sale
 */
export const StockTab = ({ stockBikes, bikeTrackedInvestment, stockValue }) => {
  if (stockBikes.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No bikes in stock
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stock Value Breakdown</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          List of bikes available for sale (Total: {formatCurrency(stockValue || 0)})
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {stockBikes.map((bike) => (
            <BikeListItem
              key={bike._id}
              bike={bike}
              bikeTrackedInvestment={bikeTrackedInvestment}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

