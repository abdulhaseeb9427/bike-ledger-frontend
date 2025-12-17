import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

/**
 * Reusable metric card component
 * Displays a single metric with icon, title, value, and optional subtitle
 * @param {Object} props
 * @param {string} props.title - Metric title
 * @param {string|number} props.value - Metric value
 * @param {React.ComponentType} props.icon - Icon component from lucide-react
 * @param {string} [props.subtitle] - Optional subtitle text
 * @param {string} [props.valueColor] - Optional color class for value
 * @param {string} [props.className] - Optional additional CSS classes
 */
export const MetricCard = ({
  title,
  value,
  icon: Icon,
  subtitle,
  valueColor = '',
  className = '',
}) => {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${valueColor}`}>{value}</div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
};

