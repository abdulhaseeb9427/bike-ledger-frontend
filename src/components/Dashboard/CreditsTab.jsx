import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { CreditListItem } from './CreditListItem';

/**
 * Credits Tab Component
 * Displays outstanding credits
 */
export const CreditsTab = ({ outstandingCredits }) => {
  if (outstandingCredits.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No outstanding credits
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Credit Outstanding Details</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Showing pending and partially paid credits
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {outstandingCredits.map((credit) => (
            <CreditListItem key={credit._id} credit={credit} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

