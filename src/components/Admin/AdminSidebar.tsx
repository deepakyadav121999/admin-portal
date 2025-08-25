"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import useColorMode from "@/hooks/useColorMode";
import { 
  BuildingOffice2Icon, 
  UsersIcon, 
  ClockIcon, 
  ChartBarIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";

const menuItems = [
  {
    icon: <ChartBarIcon className="h-5 w-5" />,
    label: "Dashboard",
    route: "/admin",
  },
  {
    icon: <BuildingOffice2Icon className="h-5 w-5" />,
    label: "Registered Clinics",
    route: "/admin/clinics",
  },
  {
    icon: <UsersIcon className="h-5 w-5" />,
    label: "Registered Users",
    route: "/admin/users",
  },
  {
    icon: <ClockIcon className="h-5 w-5" />,
    label: "Pending Verification",
    route: "/admin/pending",
  },
];

interface AdminSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (arg: boolean) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [colorMode] = useColorMode();

  // Force re-render when color mode changes to ensure logo updates
  useEffect(() => {
    // This will trigger a re-render when colorMode changes
  }, [colorMode]);

  const handleMenuItemClick = (route: string) => {
    router.push(route);
    setSidebarOpen(false);
  };

  return (
    <aside
      className={`absolute left-0 top-0 z-[9999] flex h-screen w-72 flex-col overflow-y-hidden border-r border-stroke bg-white dark:border-gray-700 dark:bg-gray-900 lg:static lg:translate-x-0 ${
        sidebarOpen
          ? "translate-x-0 duration-300 ease-linear"
          : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between gap-2 px-6 py-5.5 lg:py-6.5">
        <Link href="/admin">
          <Image
            width={65}
            height={65}
            src="https://docpoc-assets.s3.ap-south-1.amazonaws.com/docpoc-images/logo-icon.png"
            alt="Logo"
            priority
            className="block dark:hidden"
            style={{ width: "auto", height: "auto" }}
          />
          <Image
            width={65}
            height={65}
            src="https://docpoc-assets.s3.ap-south-1.amazonaws.com/docpoc-images/logo-dark.png"
            alt="Logo"
            priority
            className="hidden dark:block"
            style={{ width: "auto", height: "auto" }}
          />
        </Link>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="block lg:hidden"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
      </div>

      {/* Sidebar Menu */}
      <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
        <nav className="mt-1 px-4 lg:px-6">
          <div>
            <h3 className="mb-5 text-sm font-medium text-gray-600 dark:text-gray-300">
              ADMIN MENU
            </h3>

            <ul className="mb-6 flex flex-col gap-2">
              {menuItems.map((menuItem, menuIndex) => {
                const isActive = pathname === menuItem.route;

                return (
                  <li key={menuIndex}>
                    <button
                      onClick={() => handleMenuItemClick(menuItem.route)}
                      className={`relative flex w-full items-center gap-3 rounded-[7px] px-3.5 py-3 font-medium duration-300 ease-in-out ${
                        isActive
                          ? "bg-primary/[.07] text-primary dark:bg-primary/20 dark:text-primary"
                          : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                      }`}
                    >
                      {menuItem.icon}
                      <span className="text-md font-medium">
                        {menuItem.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AdminSidebar;
