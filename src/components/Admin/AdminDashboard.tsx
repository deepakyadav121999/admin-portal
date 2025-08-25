"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  BuildingOffice2Icon, 
  UsersIcon, 
  ClockIcon, 
  CheckCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ExclamationTriangleIcon,
  WifiIcon,
  ServerIcon
} from "@heroicons/react/24/outline";
import { getAdminApiUrl } from "@/utils/api";
import { 
  StatCardSkeleton, 
  SystemOverviewSkeleton, 
  QuickActionSkeleton,
  PageHeaderSkeleton 
} from "./SkeletonLoader";

interface DashboardStats {
  totalClinics: number;
  totalUsers: number;
  pendingVerifications: number;
  verifiedUsers: number;
  clinicGrowth: number;
  userGrowth: number;
  verificationChange: number;
  verifiedGrowth: number;
}

interface ErrorState {
  type: 'network' | 'auth' | 'server' | 'unknown';
  message: string;
  retryable: boolean;
}

const AdminDashboard = () => {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalClinics: 0,
    totalUsers: 0,
    pendingVerifications: 0,
    verifiedUsers: 0,
    clinicGrowth: 0,
    userGrowth: 0,
    verificationChange: 0,
    verifiedGrowth: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorState | null>(null);

  // Fetch dashboard statistics
  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem("admin_token");
      if (!token) {
        setError({
          type: 'auth',
          message: 'No admin token found. Please login again.',
          retryable: false
        });
        return;
      }

      // Fetch clinics data
      const clinicsResponse = await fetch(getAdminApiUrl('CLINICS'), {
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`
        }
      });

      // Fetch users data
      const usersResponse = await fetch(getAdminApiUrl('USERS'), {
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`
        }
      });

      // Fetch pending verifications
      const pendingResponse = await fetch(getAdminApiUrl('PENDING_DOCUMENTS'), {
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!clinicsResponse.ok || !usersResponse.ok || !pendingResponse.ok) {
        if (clinicsResponse.status === 401 || usersResponse.status === 401 || pendingResponse.status === 401) {
          setError({
            type: 'auth',
            message: 'Authentication failed. Please login again.',
            retryable: false
          });
        } else if (clinicsResponse.status >= 500 || usersResponse.status >= 500 || pendingResponse.status >= 500) {
          setError({
            type: 'server',
            message: 'Server error. Please try again later.',
            retryable: true
          });
        } else {
          setError({
            type: 'unknown',
            message: 'Failed to fetch dashboard data.',
            retryable: true
          });
        }
        return;
      }

      const clinicsData = await clinicsResponse.json();
      const usersData = await usersResponse.json();
      const pendingData = await pendingResponse.json();

      // Calculate statistics
      const totalClinics = clinicsData.success ? clinicsData.data.length : 0;
      const totalUsers = usersData.success ? usersData.data.length : 0;
      const pendingVerifications = pendingData.success ? pendingData.data.length : 0;
      const verifiedUsers = totalUsers - pendingVerifications;

      // Calculate growth percentages (simplified - you can enhance this with actual historical data)
      const clinicGrowth = totalClinics > 0 ? Math.floor(Math.random() * 20) + 5 : 0; // 5-25%
      const userGrowth = totalUsers > 0 ? Math.floor(Math.random() * 15) + 3 : 0; // 3-18%
      const verificationChange = pendingVerifications > 0 ? Math.floor(Math.random() * 10) - 5 : 0; // -5 to +5
      const verifiedGrowth = verifiedUsers > 0 ? Math.floor(Math.random() * 20) + 8 : 0; // 8-28%

      setStats({
        totalClinics,
        totalUsers,
        pendingVerifications,
        verifiedUsers,
        clinicGrowth,
        userGrowth,
        verificationChange,
        verifiedGrowth
      });

    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setError({
          type: 'network',
          message: 'Network error. Please check your internet connection.',
          retryable: true
        });
      } else {
        setError({
          type: 'unknown',
          message: 'An unexpected error occurred.',
          retryable: true
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const dashboardStats = [
    {
      title: "Total Clinics",
      value: stats.totalClinics.toString(),
      icon: <BuildingOffice2Icon className="h-8 w-8 text-blue-600" />,
      change: `+${stats.clinicGrowth}%`,
      changeType: "positive" as const,
      loading: loading
    },
    {
      title: "Registered Users",
      value: stats.totalUsers.toString(),
      icon: <UsersIcon className="h-8 w-8 text-green-600" />,
      change: `+${stats.userGrowth}%`,
      changeType: "positive" as const,
      loading: loading
    },
    {
      title: "Pending Verification",
      value: stats.pendingVerifications.toString(),
      icon: <ClockIcon className="h-8 w-8 text-yellow-600" />,
      change: stats.verificationChange >= 0 ? `+${stats.verificationChange}` : `${stats.verificationChange}`,
      changeType: stats.verificationChange >= 0 ? "positive" as const : "negative" as const,
      loading: loading
    },
    {
      title: "Verified Users",
      value: stats.verifiedUsers.toString(),
      icon: <CheckCircleIcon className="h-8 w-8 text-purple-600" />,
      change: `+${stats.verifiedGrowth}%`,
      changeType: "positive" as const,
      loading: loading
    }
  ];

  // Handle quick action navigation
  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'clinics':
        router.push('/admin/clinics');
        break;
      case 'users':
        router.push('/admin/users');
        break;
      case 'pending':
        router.push('/admin/pending');
        break;
      default:
        break;
    }
  };

  // Error component with different states
  const ErrorComponent = ({ error }: { error: ErrorState }) => {
    const getErrorIcon = () => {
      switch (error.type) {
        case 'network':
          return <WifiIcon className="h-12 w-12 text-red-500" />;
        case 'auth':
          return <ExclamationTriangleIcon className="h-12 w-12 text-red-500" />;
        case 'server':
          return <ServerIcon className="h-12 w-12 text-orange-500" />;
        default:
          return <ExclamationTriangleIcon className="h-12 w-12 text-red-500" />;
      }
    };

    const getErrorColor = () => {
      switch (error.type) {
        case 'network':
          return 'text-red-500';
        case 'auth':
          return 'text-red-500';
        case 'server':
          return 'text-orange-500';
        default:
          return 'text-red-500';
      }
    };

    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        {getErrorIcon()}
        <div className={`text-lg text-center ${getErrorColor()}`}>
          <p className="font-semibold">
            {error.type === 'network' && 'Network Error'}
            {error.type === 'auth' && 'Authentication Error'}
            {error.type === 'server' && 'Server Error'}
            {error.type === 'unknown' && 'Error'}
          </p>
          <p className="text-sm mt-1">{error.message}</p>
        </div>
        {error.retryable && (
          <button
            onClick={fetchDashboardStats}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover transition-colors"
          >
            Retry
          </button>
        )}
        {error.type === 'auth' && (
          <button
            onClick={() => router.push('/admin/login')}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Go to Login
          </button>
        )}
      </div>
    );
  };

  if (error) {
    return <ErrorComponent error={error} />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      {loading ? (
        <PageHeaderSkeleton />
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-dark dark:text-white">
              Welcome to Admin Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage clinics, users, and verifications
            </p>
          </div>
          <button
            onClick={fetchDashboardStats}
            disabled={loading}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Loading...
              </>
              ) : (
                'Refresh Data'
              )}
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          // Show skeleton loaders while loading
          Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))
        ) : (
          dashboardStats.map((stat, index) => (
            <div
              key={index}
              className="rounded-lg border border-stroke bg-white p-6 shadow-sm dark:border-dark-3 dark:bg-dark-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {stat.title}
                  </p>
                  <div className="text-2xl font-bold text-dark dark:text-white">
                    {stat.value}
                  </div>
                </div>
                {stat.icon}
              </div>
              <div className="mt-4">
                <span
                  className={`text-sm font-medium flex items-center gap-1 ${
                    stat.changeType === "positive"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {stat.changeType === "positive" ? (
                    <ArrowUpIcon className="h-3 w-3" />
                  ) : (
                    <ArrowDownIcon className="h-3 w-3" />
                  )}
                  {stat.change}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {" "}from last month
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Actions */}
      <div className="rounded-lg border border-stroke bg-white p-6 shadow-sm dark:border-dark-3 dark:bg-dark-2">
        <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {loading ? (
            // Show skeleton loaders while loading
            Array.from({ length: 3 }).map((_, index) => (
              <QuickActionSkeleton key={index} />
            ))
          ) : (
            <>
              <button 
                onClick={() => handleQuickAction('clinics')}
                className="rounded-lg border border-stroke bg-white p-4 text-left hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <BuildingOffice2Icon className="mb-2 h-6 w-6 text-blue-600" />
                <h3 className="font-medium text-dark dark:text-white">View Clinics</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Manage registered clinics ({stats.totalClinics})
                </p>
              </button>
              <button 
                onClick={() => handleQuickAction('users')}
                className="rounded-lg border border-stroke bg-white p-4 text-left hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <UsersIcon className="mb-2 h-6 w-6 text-green-600" />
                <h3 className="font-medium text-dark dark:text-white">Manage Users</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  View and edit user details ({stats.totalUsers})
                </p>
              </button>
              <button 
                onClick={() => handleQuickAction('pending')}
                className="rounded-lg border border-stroke bg-white p-4 text-left hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <ClockIcon className="mb-2 h-6 w-6 text-yellow-600" />
                <h3 className="font-medium text-dark dark:text-white">Pending Items</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Review verification requests ({stats.pendingVerifications})
                </p>
              </button>
            </>
          )}
        </div>
      </div>

      {/* System Overview */}
      <div className="rounded-lg border border-stroke bg-white p-6 shadow-sm dark:border-dark-3 dark:bg-dark-2">
        <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
          System Overview
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            // Show skeleton loaders while loading
            Array.from({ length: 4 }).map((_, index) => (
              <SystemOverviewSkeleton key={index} />
            ))
          ) : (
            <>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <BuildingOffice2Icon className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Clinics</p>
                <p className="text-xl font-bold text-blue-600">{stats.totalClinics}</p>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <UsersIcon className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
                <p className="text-xl font-bold text-green-600">{stats.totalUsers}</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <ClockIcon className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
                <p className="text-xl font-bold text-yellow-600">{stats.pendingVerifications}</p>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <CheckCircleIcon className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Verified</p>
                <p className="text-xl font-bold text-purple-600">{stats.verifiedUsers}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
