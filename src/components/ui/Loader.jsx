import { useLoading } from '@/context/LoadingContext';

/**
 * Global Loader Component
 * Displays a loading overlay when API calls are in progress
 */
export const GlobalLoader = () => {
  const { loading } = useLoading();

  if (!loading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <div className="absolute inset-0 h-16 w-16 animate-ping rounded-full border-4 border-primary opacity-20"></div>
        </div>
        <p className="text-sm font-medium text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
};

/**
 * Inline Loader Component
 * For component-level loading states
 */
export const InlineLoader = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-4',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`animate-spin rounded-full border-primary border-t-transparent ${sizeClasses[size]}`}
      ></div>
    </div>
  );
};

/**
 * Button Loader Component
 * For buttons with loading states
 */
export const ButtonLoader = ({ className = '' }) => {
  return (
    <div className={`inline-flex items-center ${className}`}>
      <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
    </div>
  );
};

