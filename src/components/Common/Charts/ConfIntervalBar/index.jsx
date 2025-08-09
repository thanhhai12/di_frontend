/**
 * Reusable Confidence Interval Bar Chart Component
 * 
 * Displays a horizontal bar with confidence interval visualization
 * Based on the design from ZoomInChart component
 * 
 * @param {Object} props - Component props
 * @param {Array|string} props.confidenceInterval - CI data as array [lower, upper] or string "lower,upper"
 * @param {string} props.color - Primary color for the interval (default: "blue")
 * @param {string} props.size - Size variant: "sm", "md", "lg" (default: "md")
 * @param {boolean} props.showPercentage - Whether to format values as percentages (default: true)
 * @param {number} props.decimalPlaces - Number of decimal places to show (default: 2)
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.showLabels - Whether to show lower/upper labels (default: true)
 * @param {string} props.variant - Visual variant: "default", "minimal", "detailed" (default: "default")
 */
const ConfIntervalBar = ({
  confidenceInterval,
  color = "blue",
  size = "md",
  showPercentage = true,
  decimalPlaces = 2,
  className = "",
  showLabels = true,
  variant = "default",
}) => {
  // Parse confidence interval data
  const parseCI = (ci) => {
    let lower = null;
    let upper = null;

    if (Array.isArray(ci) && ci.length >= 2) {
      lower = parseFloat(ci[0]);
      upper = parseFloat(ci[1]);
    } else if (typeof ci === "string" && ci.includes(",")) {
      const parts = ci.split(",");
      const lowerNum = parseFloat(parts[0]);
      const upperNum = parseFloat(parts[1]);
      if (!isNaN(lowerNum) && !isNaN(upperNum)) {
        lower = lowerNum;
        upper = upperNum;
      }
    }

    return { lower, upper };
  };

  const { lower, upper } = parseCI(confidenceInterval);

  // Format value for display
  const formatValue = (value) => {
    if (value === null || isNaN(value)) return "N/A";
    
    const formattedValue = value.toFixed(decimalPlaces);
    return showPercentage ? `${(parseFloat(formattedValue) * 100).toFixed(decimalPlaces)}%` : formattedValue;
  };

  // Color variants
  const colorVariants = {
    blue: {
      primary: "bg-blue-600",
      secondary: "bg-blue-500", 
      light: "bg-blue-400/30",
      background: "bg-gray-200 dark:bg-gray-700"
    },
    green: {
      primary: "bg-green-600",
      secondary: "bg-green-500",
      light: "bg-green-400/30", 
      background: "bg-gray-200 dark:bg-gray-700"
    },
    red: {
      primary: "bg-red-600",
      secondary: "bg-red-500",
      light: "bg-red-400/30",
      background: "bg-gray-200 dark:bg-gray-700"
    },
    purple: {
      primary: "bg-purple-600",
      secondary: "bg-purple-500",
      light: "bg-purple-400/30",
      background: "bg-gray-200 dark:bg-gray-700"
    },
    orange: {
      primary: "bg-orange-600",
      secondary: "bg-orange-500",
      light: "bg-orange-400/30",
      background: "bg-gray-200 dark:bg-gray-700"
    }
  };

  // Size variants
  const sizeVariants = {
    sm: {
      height: "h-1.5",
      pointHeight: "h-1.5",
      pointWidth: "w-1.5",
      centerPointHeight: "h-1.5",
      centerPointWidth: "w-1",
      textSize: "text-xs",
      spacing: "mt-1"
    },
    md: {
      height: "h-2",
      pointHeight: "h-2", 
      pointWidth: "w-2",
      centerPointHeight: "h-2",
      centerPointWidth: "w-1",
      textSize: "text-xs",
      spacing: "mt-1"
    },
    lg: {
      height: "h-3",
      pointHeight: "h-3",
      pointWidth: "w-3", 
      centerPointHeight: "h-3",
      centerPointWidth: "w-1.5",
      textSize: "text-sm",
      spacing: "mt-2"
    }
  };

  const colors = colorVariants[color] || colorVariants.blue;
  const sizes = sizeVariants[size] || sizeVariants.md;

  // Handle invalid data
  if (lower === null || upper === null) {
    return (
      <div className={`flex flex-col ${className}`}>
        <div className={`relative w-full ${sizes.height} ${colors.background} rounded-full overflow-hidden`}>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={`${sizes.centerPointWidth} ${sizes.centerPointHeight} bg-gray-400 rounded-full`}></div>
          </div>
        </div>
        {showLabels && (
          <div className={`flex justify-center ${sizes.textSize} text-gray-500 dark:text-gray-400 ${sizes.spacing}`}>
            <span>N/A</span>
          </div>
        )}
      </div>
    );
  }

  // Render variants
  const renderDefault = () => (
    <div className={`flex flex-col ${className}`}>
      <div className={`relative w-full ${sizes.height} ${colors.background} rounded-full overflow-hidden`}>
        {/* Center point indicator */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`${sizes.centerPointWidth} ${sizes.centerPointHeight} ${colors.secondary} rounded-full`}></div>
        </div>
        
        {/* Confidence interval line */}
        <div className="absolute inset-0 flex items-center">
          <div className={`w-full h-1 ${colors.light} rounded-full`}></div>
        </div>
        
        {/* Main point */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`${sizes.pointWidth} ${sizes.pointHeight} ${colors.primary} rounded-full shadow-sm`}></div>
        </div>
      </div>
      
      {showLabels && (
        <div className={`flex justify-between ${sizes.textSize} text-gray-600 dark:text-gray-300 ${sizes.spacing}`}>
          <span>{formatValue(lower)}</span>
          <span>{formatValue(upper)}</span>
        </div>
      )}
    </div>
  );

  const renderMinimal = () => (
    <div className={`flex flex-col ${className}`}>
      <div className={`relative w-full ${sizes.height} ${colors.background} rounded-full overflow-hidden`}>
        {/* Simple interval line */}
        <div className="absolute inset-0 flex items-center">
          <div className={`w-full h-full ${colors.light} rounded-full`}></div>
        </div>
        
        {/* End points */}
        <div className="absolute inset-0 flex items-center justify-between px-1">
          <div className={`w-0.5 ${sizes.centerPointHeight} ${colors.primary} rounded-full`}></div>
          <div className={`w-0.5 ${sizes.centerPointHeight} ${colors.primary} rounded-full`}></div>
        </div>
      </div>
      
      {showLabels && (
        <div className={`flex justify-between ${sizes.textSize} text-gray-600 dark:text-gray-300 ${sizes.spacing}`}>
          <span>{formatValue(lower)}</span>
          <span>{formatValue(upper)}</span>
        </div>
      )}
    </div>
  );

  const renderDetailed = () => (
    <div className={`flex flex-col ${className}`}>
      {/* Range info */}
      <div className={`flex justify-center ${sizes.textSize} text-gray-500 dark:text-gray-400 mb-1`}>
        <span>Range: {formatValue(upper - lower)}</span>
      </div>
      
      <div className={`relative w-full ${sizes.height} ${colors.background} rounded-full overflow-hidden`}>
        {/* Center point indicator */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`${sizes.centerPointWidth} ${sizes.centerPointHeight} ${colors.secondary} rounded-full`}></div>
        </div>
        
        {/* Confidence interval line */}
        <div className="absolute inset-0 flex items-center">
          <div className={`w-full h-1 ${colors.light} rounded-full`}></div>
        </div>
        
        {/* Main point with glow effect */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`${sizes.pointWidth} ${sizes.pointHeight} ${colors.primary} rounded-full shadow-lg`}></div>
        </div>
      </div>
      
      {showLabels && (
        <div className={`flex justify-between ${sizes.textSize} text-gray-600 dark:text-gray-300 ${sizes.spacing}`}>
          <div className="text-left">
            <div className="font-medium">{formatValue(lower)}</div>
            <div className="text-xs text-gray-500">Lower</div>
          </div>
          <div className="text-right">
            <div className="font-medium">{formatValue(upper)}</div>
            <div className="text-xs text-gray-500">Upper</div>
          </div>
        </div>
      )}
    </div>
  );

  // Render based on variant
  switch (variant) {
    case "minimal":
      return renderMinimal();
    case "detailed":
      return renderDetailed();
    default:
      return renderDefault();
  }
};

export default ConfIntervalBar;
