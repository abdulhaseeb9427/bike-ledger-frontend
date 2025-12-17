/**
 * Dashboard calculation utilities
 * Contains all business logic for calculating dashboard metrics
 */

/**
 * Calculate loan amounts per account from loan transactions
 */
export const calculateLoanAmounts = (loanTransactions, accounts) => {
  const loanAmountsByAccount = {};
  const accountsWithLoans = new Set();

  loanTransactions.forEach((transaction) => {
    const accountId = typeof transaction.accountId === 'object'
      ? transaction.accountId._id || transaction.accountId
      : transaction.accountId;

    const description = transaction.description || '';
    const isLoanReceived = description.toLowerCase().includes('transfer from') ||
      description.toLowerCase().includes('from ');

    if (accountId && transaction.relatedAccountId && isLoanReceived) {
      accountsWithLoans.add(accountId.toString());
      loanAmountsByAccount[accountId] = (loanAmountsByAccount[accountId] || 0) + transaction.amount;
    }
  });

  accounts.forEach((account) => {
    const accountId = account._id.toString();
    if (accountsWithLoans.has(accountId) && account.balance > 0) {
      loanAmountsByAccount[account._id] = Math.abs(account.balance);
    }
  });

  return loanAmountsByAccount;
};

/**
 * Calculate total cash from accounts, excluding loans and excluded accounts
 */
export const calculateTotalCash = (accounts, loanAmountsByAccount, excludedAccounts = ['Committee']) => {
  let totalCash = 0;

  accounts.forEach((acc) => {
    if (excludedAccounts.includes(acc.name)) {
      return;
    }

    const balance = acc.balance || 0;
    const loanAmount = loanAmountsByAccount[acc._id] || 0;

    totalCash += balance;
    totalCash -= loanAmount;
  });

  return totalCash;
};

/**
 * Create a map of bike ID to tracked investment amount from transactions
 */
export const calculateBikeTrackedInvestment = (transactions) => {
  const bikeTrackedInvestment = {};

  transactions.forEach((transaction) => {
    if (transaction.type === 'Cash Out' && transaction.relatedBikeId) {
      const bikeId = typeof transaction.relatedBikeId === 'object'
        ? transaction.relatedBikeId._id || transaction.relatedBikeId
        : transaction.relatedBikeId;

      if (bikeId) {
        bikeTrackedInvestment[bikeId] = (bikeTrackedInvestment[bikeId] || 0) + transaction.amount;
      }
    }
  });

  return bikeTrackedInvestment;
};

/**
 * Calculate stock value from available bikes
 */
export const calculateStockValue = (availableBikes, bikeTrackedInvestment) => {
  return availableBikes.reduce((sum, bike) => {
    const bikeId = bike._id;
    const trackedAmount = bikeTrackedInvestment[bikeId];
    const hasPartners = bike.partners && bike.partners.length > 0;

    if (hasPartners) {
      const fatherPartner = bike.partners.find(p => {
        const partnerName = typeof p.accountId === 'object'
          ? p.accountId?.name || ''
          : '';
        return partnerName.toLowerCase().includes('father');
      });

      if (fatherPartner) {
        return sum + (fatherPartner.investmentAmount || 0);
      }
      return sum + (bike.partners[0]?.investmentAmount || 0);
    }

    return sum + (trackedAmount !== undefined ? trackedAmount : (bike.purchasePrice || 0));
  }, 0);
};

/**
 * Calculate total account balances, excluding Committee account
 */
export const calculateTotalAccountBalances = (accounts) => {
  return accounts.reduce((sum, acc) => {
    if (acc.name === 'Committee') {
      return sum;
    }
    return sum + (acc.balance || 0);
  }, 0);
};

/**
 * Calculate total outstanding credits
 */
export const calculateTotalOutstandingCredits = (outstandingCredits) => {
  return outstandingCredits.reduce(
    (sum, credit) => sum + (credit.remainingAmount || 0),
    0
  );
};

/**
 * Calculate total loans from loan amounts
 */
export const calculateTotalLoans = (loanAmountsByAccount) => {
  return Object.values(loanAmountsByAccount).reduce((sum, amount) => sum + (amount || 0), 0);
};

/**
 * Calculate total investment from transactions
 */
export const calculateTotalInvestment = (transactions, defaultInvestment = 360000) => {
  let initialInvestment = 0;

  transactions.forEach((transaction) => {
    const desc = (transaction.description || '').toLowerCase();
    if (transaction.type === 'Cash In' && desc.includes('investment')) {
      initialInvestment += transaction.amount || 0;
    }
  });

  return initialInvestment === 0 ? defaultInvestment : initialInvestment;
};

/**
 * Calculate total profit and loss from sold bikes
 */
export const calculateProfitAndLoss = (bikes) => {
  let totalProfit = 0;
  let totalLoss = 0;

  bikes.forEach(bike => {
    if (bike.status === 'Sold') {
      totalProfit += bike.profit || 0;
      totalLoss += bike.loss || 0;
    }
  });

  return { totalProfit, totalLoss };
};

/**
 * Filter bikes by status and profit/loss
 */
export const filterBikes = (bikes, filters) => {
  return bikes.filter(bike => {
    if (filters.status && bike.status !== filters.status) return false;
    if (filters.profit !== undefined && (bike.profit > 0) !== filters.profit) return false;
    if (filters.loss !== undefined && (bike.loss > 0) !== filters.loss) return false;
    return true;
  });
};

