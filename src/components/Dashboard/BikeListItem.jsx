import { formatCurrency, formatDate } from '@/lib/utils';

/**
 * Reusable bike list item component
 * Displays bike information in a consistent format
 */
export const BikeListItem = ({ bike, bikeTrackedInvestment, showProfit = false, showLoss = false }) => {
  const bikeId = bike._id;
  const trackedAmount = bikeTrackedInvestment?.[bikeId];
  const hasPartners = bike.partners && bike.partners.length > 0;

  // Calculate partner investments
  let fatherInvestment = 0;
  let mushtaqInvestment = 0;
  let otherPartners = [];

  if (hasPartners) {
    bike.partners.forEach(partner => {
      const partnerName = typeof partner.accountId === 'object'
        ? partner.accountId?.name || ''
        : '';
      const investment = partner.investmentAmount || 0;

      if (partnerName.toLowerCase().includes('father')) {
        fatherInvestment = investment;
      } else if (partnerName.toLowerCase().includes('mushtaq')) {
        mushtaqInvestment = investment;
      } else {
        otherPartners.push({ name: partnerName, amount: investment });
      }
    });
  }

  // Determine display value
  const displayValue = hasPartners
    ? fatherInvestment
    : (trackedAmount !== undefined ? trackedAmount : (bike.purchasePrice || 0));

  // Calculate profit display (for profit bikes)
  const getProfitDisplay = () => {
    if (hasPartners) {
      const fatherPartner = bike.partners.find(p => {
        const partnerName = typeof p.accountId === 'object'
          ? p.accountId?.name || ''
          : '';
        return partnerName.toLowerCase().includes('father');
      });
      return formatCurrency(fatherPartner?.profitShare || bike.profit);
    }
    return formatCurrency(bike.profit);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 rounded-lg bg-muted gap-3 sm:gap-4">
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{bike.bikeName}</p>
        <div className="text-xs sm:text-sm text-muted-foreground space-y-1 mt-1 break-words">
          <p>
            Purchase: {formatCurrency(bike.purchasePrice)}
            {bike.extraExpenses > 0 && (
              <span> + {formatCurrency(bike.extraExpenses)} expenses</span>
            )}
          </p>
          {bike.salePrice > 0 && (
            <p>Sale: {formatCurrency(bike.salePrice)}</p>
          )}
          {hasPartners ? (
            <>
              <p>
                Father: {formatCurrency(fatherInvestment)}
                {mushtaqInvestment > 0 && (
                  <span className="text-muted-foreground">
                    {' '}(Mushtaq: {formatCurrency(mushtaqInvestment)})
                  </span>
                )}
                {otherPartners.map((p, idx) => (
                  <span key={idx} className="text-muted-foreground">
                    {' '}({p.name}: {formatCurrency(p.amount)})
                  </span>
                ))}
              </p>
              {showProfit && (
                <p className="text-xs">
                  Partnership: {bike.partners.map((p) => {
                    const partnerName = typeof p.accountId === 'object'
                      ? p.accountId?.name || 'Unknown'
                      : 'Unknown';
                    return `${partnerName} (${formatCurrency(p.investmentAmount)})`;
                  }).join(', ')}
                </p>
              )}
            </>
          ) : (
            <>
              {trackedAmount !== undefined ? (
                <>
                  <p>
                    Tracked Investment: {formatCurrency(trackedAmount)}
                    {trackedAmount < (bike.purchasePrice || 0) && (
                      <span className="text-orange-600">
                        {' '}(Total: {formatCurrency(bike.purchasePrice || 0)} - untracked portion not included)
                      </span>
                    )}
                  </p>
                </>
              ) : (
                <p>Purchase Price: {formatCurrency(bike.purchasePrice || 0)}</p>
              )}
            </>
          )}
          {bike.sellerName && (
            <p>Seller: {bike.sellerName}</p>
          )}
          {bike.purchaseDate && (
            <p>Purchase Date: {formatDate(bike.purchaseDate)}</p>
          )}
          {bike.buyerName && (
            <p>Buyer: {bike.buyerName}</p>
          )}
          {bike.saleDate && (
            <p>Sale Date: {formatDate(bike.saleDate)}</p>
          )}
        </div>
      </div>
      <div className="text-left sm:text-right sm:ml-4 flex-shrink-0">
        {showProfit && (
          <>
            <p className="font-bold text-green-600 text-lg">
              {getProfitDisplay()}
            </p>
            <p className="text-xs text-muted-foreground">
              {hasPartners ? "Father's Profit" : "Profit"}
            </p>
          </>
        )}
        {showLoss && (
          <>
            <p className="font-bold text-red-600 text-lg">
              {formatCurrency(bike.loss)}
            </p>
            <p className="text-xs text-muted-foreground">Loss</p>
          </>
        )}
        {!showProfit && !showLoss && (
          <>
            <p className="font-bold text-blue-600 text-lg">
              {formatCurrency(displayValue)}
            </p>
            <p className="text-xs text-muted-foreground">
              {hasPartners ? 'Father Investment' : (trackedAmount !== undefined ? 'Tracked Value' : 'Value')}
            </p>
          </>
        )}
      </div>
    </div>
  );
};

