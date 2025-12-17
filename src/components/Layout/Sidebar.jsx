import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Wallet, 
  Bike, 
  CreditCard, 
  Banknote, 
  TrendingUp,
  Moon,
  Sun,
  LogOut
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/accounts', icon: Wallet, label: 'Accounts' },
  { path: '/bikes', icon: Bike, label: 'Bikes' },
  { path: '/credits', icon: CreditCard, label: 'Credits' },
  { path: '/bank', icon: Banknote, label: 'Bank & Payments' },
  { path: '/transactions', icon: TrendingUp, label: 'Transactions' },
];

export function Sidebar() {
  const location = useLocation();
  const { darkMode, toggleDarkMode } = useAppStore();
  const { logout } = useAuthStore();

  return (
    <div className="hidden lg:flex w-64 bg-card border-r border-border h-screen fixed left-0 top-0 flex-col">
      <div className="p-6 border-b border-border">
        <h1 className="text-2xl font-bold text-primary">Bike Ledger</h1>
        <p className="text-sm text-muted-foreground">Business Management</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border space-y-2">
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={toggleDarkMode}
        >
          {darkMode ? (
            <>
              <Sun className="h-5 w-5 mr-3 flex-shrink-0" />
              Light Mode
            </>
          ) : (
            <>
              <Moon className="h-5 w-5 mr-3 flex-shrink-0" />
              Dark Mode
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start text-destructive"
          onClick={logout}
        >
          <LogOut className="h-5 w-5 mr-3 flex-shrink-0" />
          Logout
        </Button>
      </div>
    </div>
  );
}

