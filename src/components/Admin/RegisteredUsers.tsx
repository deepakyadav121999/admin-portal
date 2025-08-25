"use client";

import React, { useState, useEffect } from "react";
import { 
  UsersIcon, 
  EyeIcon, 
  PencilIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  XCircleIcon
} from "@heroicons/react/24/outline";
import { getAdminApiUrl } from "@/utils/api";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";

interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: string | null;
  code: string;
  isActive: boolean;
  createdAt: string;
  json: string;
  hospitalBranch: {
    id: string;
    name: string | null;
    address: string | null;
  };
}

interface UserDetails {
  clinicSize: string;
  designation: string;
  bio?: string;
  workingHours: string;
}

const RegisteredUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Function to update header z-index when modals open/close
  const updateHeaderZIndex = (isOpen: boolean) => {
    const header = document.querySelector('header');
    if (header) {
      if (isOpen) {
        header.classList.remove('z-[9999]');
        header.classList.add('z-10');
      } else {
        header.classList.remove('z-10');
        header.classList.add('z-[9999]');
      }
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Cleanup effect to restore header z-index when component unmounts
  useEffect(() => {
    return () => {
      updateHeaderZIndex(false);
    };
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      if (!token) {
        console.error("No auth token found");
        return;
      }

      // This would be your actual API endpoint for all users
      const response = await fetch(
        getAdminApiUrl('USERS'),
        {
          headers: {
            accept: "*/*",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUsers(data.data || []);
      } else {
        console.error("Failed to fetch users");
        // For demo purposes, using mock data
        setUsers([
          {
            id: "1",
            name: "John Doe",
            phone: "1234567890",
            email: "john@example.com",
            gender: "male",
            code: "ST-ID/1001",
            isActive: true,
            createdAt: "2025-01-15T10:00:00.000Z",
            json: '{"clinicSize":"1 to 3 members","designation":"Doctor","bio":"Experienced doctor","workingHours":"9:00 AM - 5:00 PM"}',
            hospitalBranch: { id: "1", name: "Main Clinic", address: "123 Main St" }
          },
          {
            id: "2",
            name: "Jane Smith",
            phone: "0987654321",
            email: "jane@example.com",
            gender: "female",
            code: "ST-ID/1002",
            isActive: true,
            createdAt: "2025-01-14T10:00:00.000Z",
            json: '{"clinicSize":"4 to 10 members","designation":"Nurse","bio":"Senior nurse","workingHours":"8:00 AM - 6:00 PM"}',
            hospitalBranch: { id: "2", name: "Branch Clinic", address: "456 Branch Ave" }
          }
        ]);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const parseUserDetails = (jsonString: string): UserDetails => {
    try {
      return JSON.parse(jsonString);
    } catch {
      return {
        clinicSize: "N/A",
        designation: "N/A",
        bio: "N/A",
        workingHours: "N/A",
      };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleViewUser = (user: User) => {
    setSelectedUser(user);
    setIsViewModalOpen(true);
    updateHeaderZIndex(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
    updateHeaderZIndex(true);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.code.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === "all" || 
                         (filterStatus === "active" && user.isActive) ||
                         (filterStatus === "inactive" && !user.isActive);
    
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Registered Users
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage all registered users in the system
        </p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search users by name, email, or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-dark-3 dark:border-dark-3 dark:text-white"
          />
        </div>
        <div className="flex items-center gap-2">
          <FunnelIcon className="h-5 w-5 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-dark-3 dark:border-dark-3 dark:text-white"
          >
            <option value="all">All Users</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-lg border border-stroke bg-white shadow-sm dark:border-dark-3 dark:bg-dark-2">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-stroke bg-gray-50 dark:border-dark-3 dark:bg-dark-3">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-stroke dark:bg-dark-2 dark:divide-dark-3">
              {filteredUsers.map((user) => {
                const userDetails = parseUserDetails(user.json);
                return (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-dark dark:text-white">
                          {user.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {user.code}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm text-dark dark:text-white">
                          {user.email}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {user.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        <div>{userDetails.designation}</div>
                        <div className="text-gray-500 dark:text-gray-400">
                          {userDetails.clinicSize}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.isActive 
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      }`}>
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewUser(user)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          title="View Details"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEditUser(user)}
                          className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                          title="Edit User"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredUsers.length === 0 && (
          <div className="text-center py-8">
            <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No users found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm || filterStatus !== "all" 
                ? "Try adjusting your search or filter criteria."
                : "No users have been registered yet."
              }
            </p>
          </div>
        )}
      </div>

      {/* View User Modal */}
      <Transition appear show={isViewModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[9999]" onClose={() => {
          setIsViewModalOpen(false);
          updateHeaderZIndex(false);
        }} id="view-user-modal">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/50" style={{ zIndex: 9998 }} />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto" style={{ zIndex: 9999 }}>
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-lg bg-white dark:bg-dark-2 p-6 text-left align-middle shadow-xl transition-all" style={{ zIndex: 10000 }}>
                  {selectedUser && (
                    <>
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-dark dark:text-white">
                          User Details
                        </h2>
                        <button
                          onClick={() => {
                            setIsViewModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                          <XCircleIcon className="h-6 w-6" />
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser.name}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Code</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser.code}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser.email}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser.phone}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Gender</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser.gender || "Not specified"}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">
                              {selectedUser.isActive ? "Active" : "Inactive"}
                            </p>
                          </div>
                        </div>
                        
                        {(() => {
                          const details = parseUserDetails(selectedUser.json);
                          return (
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Designation</label>
                                <p className="mt-1 text-sm text-gray-900 dark:text-white">{details.designation}</p>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Clinic Size</label>
                                <p className="mt-1 text-sm text-gray-900 dark:text-white">{details.clinicSize}</p>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Working Hours</label>
                                <p className="mt-1 text-sm text-gray-900 dark:text-white">{details.workingHours}</p>
                              </div>
                              {details.bio && (
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Bio</label>
                                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{details.bio}</p>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                      
                      <div className="mt-6 flex justify-end space-x-3">
                        <button
                          onClick={() => {
                            setIsViewModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:bg-dark-3 dark:text-white dark:border-dark-3 dark:hover:bg-white/5"
                        >
                          Close
                        </button>
                      </div>
                    </>
                  )}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>

      {/* Edit User Modal */}
      <Transition appear show={isEditModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[9999]" onClose={() => {
          setIsEditModalOpen(false);
          updateHeaderZIndex(false);
        }} id="edit-user-modal">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/50" style={{ zIndex: 9998 }} />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto" style={{ zIndex: 9999 }}>
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-lg bg-white dark:bg-dark-2 p-6 text-left align-middle shadow-xl transition-all" style={{ zIndex: 10000 }}>
                  {selectedUser && (
                    <>
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-dark dark:text-white">
                          Edit User
                        </h2>
                        <button
                          onClick={() => {
                            setIsEditModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                          <XCircleIcon className="h-6 w-6" />
                        </button>
                      </div>
                      
                      <form className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                            <input
                              type="text"
                              defaultValue={selectedUser.name}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                            <input
                              type="email"
                              defaultValue={selectedUser.email}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                            <input
                              type="tel"
                              defaultValue={selectedUser.phone}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
                            <select
                              defaultValue={selectedUser.gender || ""}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                              <option value="">Select Gender</option>
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                            <select
                              defaultValue={selectedUser.isActive ? "active" : "inactive"}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                            </select>
                          </div>
                        </div>
                        
                        {(() => {
                          const details = parseUserDetails(selectedUser.json);
                          return (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Designation</label>
                                <input
                                  type="text"
                                  defaultValue={details.designation}
                                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Clinic Size</label>
                                <select
                                  defaultValue={details.clinicSize}
                                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                                >
                                  <option value="1 to 3 members">1 to 3 members</option>
                                  <option value="4 to 10 members">4 to 10 members</option>
                                  <option value="11+ members">11+ members</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Working Hours</label>
                                <input
                                  type="text"
                                  defaultValue={details.workingHours}
                                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
                                <textarea
                                  defaultValue={details.bio || ""}
                                  rows={3}
                                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                              </div>
                            </div>
                          );
                        })()}
                      </form>
                      
                      <div className="mt-6 flex justify-end space-x-3">
                        <button
                          onClick={() => {
                            setIsEditModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:bg-dark-3 dark:text-white dark:border-dark-3 dark:hover:bg-white/5"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            // Implement save logic here
                            setIsEditModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90"
                        >
                          Save Changes
                        </button>
                      </div>
                    </>
                  )}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default RegisteredUsers;
