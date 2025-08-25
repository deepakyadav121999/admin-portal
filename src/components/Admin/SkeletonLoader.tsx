import React from "react";

// Skeleton for stat cards
export const StatCardSkeleton: React.FC = () => (
  <div className="rounded-lg border border-stroke bg-white p-6 shadow-sm dark:border-dark-3 dark:bg-dark-2 animate-pulse">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2"></div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
      </div>
      <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
    </div>
    <div className="mt-4">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
    </div>
  </div>
);

// Skeleton for system overview cards
export const SystemOverviewSkeleton: React.FC = () => (
  <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg animate-pulse">
    <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded mx-auto mb-2"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 mx-auto mb-2"></div>
    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-12 mx-auto"></div>
  </div>
);

// Skeleton for quick action buttons
export const QuickActionSkeleton: React.FC = () => (
  <div className="rounded-lg border border-stroke bg-white p-4 animate-pulse">
    <div className="h-6 w-6 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2"></div>
    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
  </div>
);

// Skeleton for table rows
export const TableRowSkeleton: React.FC = () => (
  <tr className="animate-pulse">
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
    </td>
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
    </td>
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
    </td>
    <td className="px-6 py-4">
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
    </td>
  </tr>
);

// Skeleton for page header
export const PageHeaderSkeleton: React.FC = () => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-pulse">
    <div className="flex-1">
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64 mb-2"></div>
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-80"></div>
    </div>
    <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
  </div>
);
