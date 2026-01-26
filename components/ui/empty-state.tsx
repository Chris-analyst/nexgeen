interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  suggestions?: string[];
}

/**
 * EmptyState - A reusable component for displaying empty states with illustrations and helpful CTAs
 *
 * This component provides a consistent, engaging empty state experience across the application.
 * It includes an optional icon, title, description, action button, and suggestions list.
 *
 * @example
 * ```tsx
 * <EmptyState
 *   icon={<SearchIcon className="w-16 h-16" />}
 *   title="No candidates found"
 *   description="We couldn't find any candidates matching your search criteria."
 *   suggestions={[
 *     "Using fewer filters",
 *     "Searching for more general skills",
 *     "Trying different keywords"
 *   ]}
 *   action={{
 *     label: "Clear All Filters",
 *     href: "/candidates",
 *     onClick: handleClearFilters
 *   }}
 * />
 * ```
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  suggestions,
}: EmptyStateProps) {
  const hasContent = description || suggestions || action;

  return (
    <div className="text-center py-12 px-4">
      {/* Icon/Illustration */}
      {icon && (
        <div className="flex justify-center mb-6">
          <div className="text-gray-300 dark:text-gray-600">
            {icon}
          </div>
        </div>
      )}

      {/* Title */}
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md mx-auto">
          {description}
        </p>
      )}

      {/* Suggestions List */}
      {suggestions && suggestions.length > 0 && (
        <div className="max-w-md mx-auto text-left bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 mb-6">
          <p className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Suggestions:
          </p>
          <ul className="space-y-2">
            {suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start text-sm text-gray-700 dark:text-gray-300">
                <svg
                  className="w-5 h-5 text-[#00E5FF] dark:text-blue-400 mr-2 mt-0.5 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Button */}
      {action && (
        <div className="flex justify-center gap-3">
          {action.href ? (
            <a
              href={action.href}
              onClick={action.onClick}
              className="inline-flex items-center px-6 py-3 bg-[#001A33] hover:bg-blue-700 text-white font-medium rounded-md transition-colors duration-200 ease-in-out min-h-[44px]"
            >
              {action.label}
            </a>
          ) : (
            <button
              onClick={action.onClick}
              className="inline-flex items-center px-6 py-3 bg-[#001A33] hover:bg-blue-700 text-white font-medium rounded-md transition-colors duration-200 ease-in-out min-h-[44px]"
            >
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
