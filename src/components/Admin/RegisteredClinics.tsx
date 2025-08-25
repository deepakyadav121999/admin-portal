"use client";

import React, { useState, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { 
  MagnifyingGlassIcon, 
  FunnelIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  IdentificationIcon,
  CalendarIcon,
  MapPinIcon,
  EyeIcon,
  PencilIcon,
  XCircleIcon
} from "@heroicons/react/24/outline";
import { getAdminApiUrl } from "@/utils/api";

interface Clinic {
  id: string;
  name: string;
  phone: string;
  email: string;
  code: string;
  createdAt: string;
  branches: Array<{
    id: string;
    name: string | null;
    address: string | null;
    phone: string;
    email: string;
  }>;
}

interface ApiResponse {
  success: boolean;
  data: Clinic[];
}

const RegisteredClinics = () => {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [filteredClinics, setFilteredClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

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

  // Cleanup effect to restore header z-index when component unmounts
  useEffect(() => {
    return () => {
      updateHeaderZIndex(false);
    };
  }, []);

  // Fetch clinics from API
  const fetchClinics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get token from localStorage
      const token = localStorage.getItem("admin_token");
      if (!token) {
        throw new Error('No admin token found');
      }

      const response = await fetch(getAdminApiUrl('CLINICS'), {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse = await response.json();
      
      if (result.success) {
        setClinics(result.data);
        setFilteredClinics(result.data);
      } else {
        throw new Error('Failed to fetch clinics');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching clinics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClinics();
  }, []);

  // Filter clinics based on search term
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredClinics(clinics);
    } else {
      const filtered = clinics.filter(clinic =>
        clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.phone.includes(searchTerm) ||
        clinic.code.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredClinics(filtered);
    }
  }, [searchTerm, clinics]);

  const handleViewClinic = (clinic: Clinic) => {
    setSelectedClinic(clinic);
    setIsViewModalOpen(true);
    updateHeaderZIndex(true);
  };

  const handleEditClinic = (clinic: Clinic) => {
    setSelectedClinic(clinic);
    setIsEditModalOpen(true);
    updateHeaderZIndex(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTotalBranches = (clinic: Clinic) => {
    return clinic.branches.length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="text-red-500 text-lg">{error}</div>
        <button
          onClick={fetchClinics}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark dark:text-white">
            Registered Clinics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage and view all registered clinics in the system
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchClinics}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover transition-colors flex items-center gap-2"
          >
            <BuildingOfficeIcon className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search clinics by name, email, phone, or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          <FunnelIcon className="h-5 w-5 text-gray-400" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {filteredClinics.length} of {clinics.length} clinics
          </span>
        </div>
      </div>

      {/* Clinics Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Clinic Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Contact Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Code & Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Branches
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredClinics.map((clinic) => (
                <tr key={clinic.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <BuildingOfficeIcon className="h-5 w-5 text-primary" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-dark dark:text-white">
                          {clinic.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          ID: {clinic.id.slice(0, 8)}...
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900 dark:text-gray-100">
                        <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                        {clinic.phone}
                      </div>
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <EnvelopeIcon className="h-4 w-4 mr-2 text-gray-400" />
                        {clinic.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900 dark:text-gray-100">
                        <IdentificationIcon className="h-4 w-4 mr-2 text-gray-400" />
                        {clinic.code}
                      </div>
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <CalendarIcon className="h-4 w-4 mr-2 text-gray-400" />
                        {formatDate(clinic.createdAt)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="text-sm text-gray-900 dark:text-gray-100">
                        {getTotalBranches(clinic)} branch{getTotalBranches(clinic) !== 1 ? 'es' : ''}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewClinic(clinic)}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
                        title="View Details"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditClinic(clinic)}
                        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors"
                        title="Edit Clinic"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredClinics.length === 0 && (
          <div className="text-center py-12">
            <BuildingOfficeIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              No clinics found
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm ? 'Try adjusting your search terms.' : 'No clinics have been registered yet.'}
            </p>
          </div>
        )}
      </div>

      {/* View Clinic Modal */}
      <Transition appear show={isViewModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[9999]" onClose={() => {
          setIsViewModalOpen(false);
          updateHeaderZIndex(false);
        }} id="view-clinic-modal">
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
                <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-lg bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all" style={{ zIndex: 10000 }}>
                  {selectedClinic && (
                    <>
                      <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-semibold text-dark dark:text-white">
                          Clinic Details
                        </h2>
                        <button
                          onClick={() => {
                            setIsViewModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <XCircleIcon className="h-6 w-6" />
                        </button>
                      </div>
                      
                      <div className="p-6 space-y-6">
                        {/* Basic Info */}
                        <div>
                          <h3 className="text-lg font-medium text-dark dark:text-white mb-4">Basic Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Clinic Name
                              </label>
                              <p className="text-sm text-gray-900 dark:text-white">{selectedClinic.name}</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Clinic Code
                              </label>
                              <p className="text-sm text-gray-900 dark:text-white">{selectedClinic.code}</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Phone Number
                              </label>
                              <p className="text-sm text-gray-900 dark:text-white">{selectedClinic.phone}</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Email Address
                              </label>
                              <p className="text-sm text-gray-900 dark:text-white">{selectedClinic.email}</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Registration Date
                              </label>
                              <p className="text-sm text-gray-900 dark:text-white">{formatDate(selectedClinic.createdAt)}</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Total Branches
                              </label>
                              <p className="text-sm text-gray-900 dark:text-white">{getTotalBranches(selectedClinic)}</p>
                            </div>
                          </div>
                        </div>

                        {/* Branches */}
                        <div>
                          <h3 className="text-lg font-medium text-dark dark:text-white mb-4">Branch Information</h3>
                          {selectedClinic.branches.length > 0 ? (
                            <div className="space-y-3">
                              {selectedClinic.branches.map((branch, index) => (
                                <div key={branch.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-medium text-dark dark:text-white">
                                      Branch {index + 1}
                                    </h4>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      ID: {branch.id.slice(0, 8)}...
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                    <div>
                                      <span className="text-gray-500 dark:text-gray-400">Name:</span>
                                      <span className="ml-2 text-gray-900 dark:text-white">
                                        {branch.name || 'Not specified'}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-gray-500 dark:text-gray-400">Phone:</span>
                                      <span className="ml-2 text-gray-900 dark:text-white">{branch.phone}</span>
                                    </div>
                                    <div>
                                      <span className="text-gray-500 dark:text-gray-400">Email:</span>
                                      <span className="ml-2 text-sm text-gray-900 dark:text-white">{branch.email}</span>
                                    </div>
                                    <div>
                                      <span className="text-gray-500 dark:text-gray-400">Address:</span>
                                      <span className="ml-2 text-gray-900 dark:text-white">
                                        {branch.address || 'Not specified'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                              No branches registered for this clinic
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => {
                            setIsViewModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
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

      {/* Edit Clinic Modal */}
      <Transition appear show={isEditModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[9999]" onClose={() => {
          setIsEditModalOpen(false);
          updateHeaderZIndex(false);
        }} id="edit-clinic-modal">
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
                <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-lg bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all" style={{ zIndex: 10000 }}>
                  {selectedClinic && (
                    <>
                      <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-semibold text-dark dark:text-white">
                          Edit Clinic
                        </h2>
                        <button
                          onClick={() => {
                            setIsEditModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <XCircleIcon className="h-6 w-6" />
                        </button>
                      </div>
                      
                      <form className="p-6 space-y-6">
                        {/* Basic Clinic Information */}
                        <div>
                          <h3 className="text-lg font-medium text-dark dark:text-white mb-4">Basic Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Clinic Name
                              </label>
                              <input
                                type="text"
                                defaultValue={selectedClinic.name}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Clinic Code
                              </label>
                              <input
                                type="text"
                                defaultValue={selectedClinic.code}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Phone Number
                              </label>
                              <input
                                type="tel"
                                defaultValue={selectedClinic.phone}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Email Address
                              </label>
                              <input
                                type="email"
                                defaultValue={selectedClinic.email}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Branch Information */}
                        <div>
                          <h3 className="text-lg font-medium text-dark dark:text-white mb-4">Branch Information</h3>
                          {selectedClinic.branches.length > 0 ? (
                            <div className="space-y-4">
                              {selectedClinic.branches.map((branch, index) => (
                                <div key={branch.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-3">
                                    <h4 className="font-medium text-dark dark:text-white">
                                      Branch {index + 1}
                                    </h4>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      ID: {branch.id.slice(0, 8)}...
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Branch Name
                                      </label>
                                      <input
                                        type="text"
                                        defaultValue={branch.name || ''}
                                        placeholder="Branch name"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Phone
                                      </label>
                                      <input
                                        type="tel"
                                        defaultValue={branch.phone}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Email
                                      </label>
                                      <input
                                        type="email"
                                        defaultValue={branch.email}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Address
                                      </label>
                                      <input
                                        type="text"
                                        defaultValue={branch.address || ''}
                                        placeholder="Branch address"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                              No branches registered for this clinic
                            </p>
                          )}
                        </div>
                      </form>
                      
                      <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => {
                            setIsEditModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            // TODO: Implement save logic here
                            console.log('Saving clinic changes...');
                            setIsEditModalOpen(false);
                            updateHeaderZIndex(false);
                          }}
                          className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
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

export default RegisteredClinics;
