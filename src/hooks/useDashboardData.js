import { useState, useEffect } from 'react';
import { accountsAPI, bikesAPI, creditsAPI, transactionsAPI } from '@/utils/api';
import {
  calculateLoanAmounts,
  calculateTotalCash,
  calculateBikeTrackedInvestment,
  calculateStockValue,
  calculateTotalAccountBalances,
  calculateTotalOutstandingCredits,
  calculateTotalLoans,
  calculateTotalInvestment,
  calculateProfitAndLoss,
  filterBikes,
} from '@/utils/dashboardCalculations';
import { logger } from '@/utils/logger';

export const useDashboardData = () => {
  const [stats, setStats] = useState({
    totalCash: 0,
    totalBikes: 0,
    totalProfit: 0,
    totalLoss: 0,
    creditOutstanding: 0,
    totalInvestment: 0,
    accounts: [],
    loanAmountsByAccount: {},
    stockValue: 0,
    totalAccountBalances: 0,
    totalOutstandingCredits: 0,
    grandTotal: 0,
    totalLoans: 0,
    committeeBalance: 0,
  });

  const [profitBikes, setProfitBikes] = useState([]);
  const [lossBikes, setLossBikes] = useState([]);
  const [outstandingCredits, setOutstandingCredits] = useState([]);
  const [stockBikes, setStockBikes] = useState([]);
  const [bikeTrackedInvestment, setBikeTrackedInvestment] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel
      const [
        accountsRes,
        bikesRes,
        creditsRes,
        allBikesRes,
        allCreditsRes,
        transactionsRes,
        allTransactionsRes
      ] = await Promise.all([
        accountsAPI.getAll(),
        bikesAPI.getStats(),
        creditsAPI.getStats(),
        bikesAPI.getAll(),
        creditsAPI.getAll(),
        transactionsAPI.getAll({ type: 'Transfer Loan' }),
        transactionsAPI.getAll(),
      ]);

      const accounts = accountsRes.data.accounts || [];
      const loanTransactions = transactionsRes.data.transactions || [];
      const allBikes = allBikesRes.data.bikes || [];
      const allTransactions = allTransactionsRes.data.transactions || [];
      const credits = allCreditsRes.data.credits || [];

      // Calculate loan amounts
      const loanAmountsByAccount = calculateLoanAmounts(loanTransactions, accounts);

      // Calculate total cash
      const totalCash = calculateTotalCash(accounts, loanAmountsByAccount);

      // Filter bikes
      const bikesWithProfit = filterBikes(allBikes, { status: 'Sold', profit: true });
      const bikesWithLoss = filterBikes(allBikes, { status: 'Sold', loss: true });
      const availableBikes = filterBikes(allBikes, { status: 'Available' });
      const outstanding = credits.filter((credit) => credit.remainingAmount > 0);

      // Calculate bike tracked investment
      const bikeTrackedInvestmentMap = calculateBikeTrackedInvestment(allTransactions);

      // Calculate stock value
      const stockValue = calculateStockValue(availableBikes, bikeTrackedInvestmentMap);

      // Calculate totals
      const totalAccountBalances = calculateTotalAccountBalances(accounts);
      const totalOutstandingCredits = calculateTotalOutstandingCredits(outstanding);
      const totalLoans = calculateTotalLoans(loanAmountsByAccount);
      const grandTotal = stockValue + totalOutstandingCredits + totalAccountBalances;
      const totalInvestment = calculateTotalInvestment(allTransactions);

      // Calculate profit and loss
      const { totalProfit, totalLoss } = calculateProfitAndLoss(allBikes);

      // Get committee balance
      const committeeAccount = accounts.find(acc => acc.name === 'Committee');
      const committeeBalance = committeeAccount ? (committeeAccount.balance || 0) : 0;

      // Update state
      setStats({
        totalCash,
        totalBikes: bikesRes.data.stats?.totalBikes || 0,
        totalProfit,
        totalLoss,
        creditOutstanding: creditsRes.data.stats?.totalOutstanding || 0,
        totalInvestment,
        accounts,
        loanAmountsByAccount,
        stockValue,
        totalAccountBalances,
        totalOutstandingCredits,
        grandTotal,
        totalLoans,
        committeeBalance,
      });

      setProfitBikes(bikesWithProfit);
      setLossBikes(bikesWithLoss);
      setOutstandingCredits(outstanding);
      setStockBikes(availableBikes);
      setBikeTrackedInvestment(bikeTrackedInvestmentMap);
    } catch (error) {
      logger.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return {
    stats,
    profitBikes,
    lossBikes,
    outstandingCredits,
    stockBikes,
    bikeTrackedInvestment,
    loading,
    refetch: fetchDashboardData,
  };
};

