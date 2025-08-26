"use client";

import React, { useState, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { 
  ClockIcon, 
  EyeIcon, 
  PencilIcon,
  CheckCircleIcon,
  XCircleIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon
} from "@heroicons/react/24/outline";
import { getAdminApiUrl, buildApiUrl } from "@/utils/api";

interface Document {
  documentName: string;
  documentUrl: string;
  documentVerified: boolean;
}

interface Documents {
  certificate?: Document;
  aadharPan?: Document;
  [key: string]: Document | undefined;
}

interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: string | null;
  code: string;
  isActive: boolean;
  createdAt: string;
  json: string | null;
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
  documents?: Documents;
}

const PendingVerification = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);
  const [updatingDocument, setUpdatingDocument] = useState(false);

  // Mock data for testing when API is not available
  const mockUsers: User[] = [
    {
      id: "1",
      name: "Dr. John Smith",
      phone: "+1234567890",
      email: "john.smith@example.com",
      gender: "male",
      code: "DOC001",
      isActive: true,
      createdAt: "2024-01-15T10:00:00Z",
      json: JSON.stringify({
        clinicSize: "4 to 10 members",
        designation: "Cardiologist",
        bio: "Experienced cardiologist with 15 years of practice",
        workingHours: "9 AM - 5 PM",
        documents: {
          certificate: {
            documentName: "Medical Certificate",
            documentUrl: "https://example.com/cert.pdf",
            documentVerified: false
          },
          aadharPan: {
            documentName: "Aadhar Card",
            documentUrl: "https://example.com/aadhar.pdf",
            documentVerified: true
          }
        }
      }),
      hospitalBranch: {
        id: "branch1",
        name: "City General Hospital",
        address: "123 Main St, City"
      }
    },
    {
      id: "2",
      name: "Dr. Sarah Johnson",
      phone: "+1234567891",
      email: "sarah.johnson@example.com",
      gender: "female",
      code: "DOC002",
      isActive: true,
      createdAt: "2024-01-16T11:00:00Z",
      json: JSON.stringify({
        clinicSize: "1 to 3 members",
        designation: "Pediatrician",
        bio: "Specialized in pediatric care",
        workingHours: "8 AM - 4 PM",
        documents: {
          certificate: {
            documentName: "Medical Degree",
            documentUrl: "https://example.com/degree.pdf",
            documentVerified: false
          },
          aadharPan: {
            documentName: "PAN Card",
            documentUrl: "https://example.com/pan.pdf",
            documentVerified: false
          }
        }
      }),
      hospitalBranch: {
        id: "branch2",
        name: "Children's Medical Center",
        address: "456 Oak Ave, City"
      }
    }
  ];

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      if (!token) {
        console.error("No admin token found");
        return;
      }

      const response = await fetch(
          getAdminApiUrl('PENDING_DOCUMENTS'),
        {
          headers: {
            accept: "*/*",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data && data.data && Array.isArray(data.data)) {
          setUsers(data.data);
        } else {
          console.warn("API returned unexpected data structure:", data);
          setUsers(mockUsers);
        }
      } else {
        console.error("Failed to fetch pending users");
        setUsers(mockUsers);
      }
    } catch (error) {
      console.error("Error fetching pending users:", error);
      setUsers(mockUsers);
    } finally {
      setLoading(false);
    }
  };

  const parseUserDetails = (jsonString: string | null): UserDetails => {
    try {
      if (!jsonString) {
        return {
          clinicSize: "N/A",
          designation: "N/A",
          bio: "N/A",
          workingHours: "N/A",
        };
      }
      const parsed = JSON.parse(jsonString);
      return {
        clinicSize: parsed?.clinicSize || "N/A",
        designation: parsed?.designation || "N/A",
        bio: parsed?.bio || "N/A",
        workingHours: parsed?.workingHours || "N/A",
        documents: parsed?.documents || {},
      };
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
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const handleViewDocuments = (user: User) => {
    setSelectedUser(user);
    setIsDocumentModalOpen(true);
  };

  const handleApproveUser = async (userId: string) => {
    console.log("Approving user:", userId);
  };

  const handleRejectUser = async (userId: string) => {
    console.log("Rejecting user:", userId);
  };

  const handleVerifyDocument = async (userId: string, documentType: string, verified: boolean) => {
    if (!selectedUser) return;
    
    setUpdatingDocument(true);
    try {
      const token = localStorage.getItem("admin_token");
      if (!token) {
        console.error("No admin token found");
        return;
      }

      // Parse current user details
      const currentDetails = parseUserDetails(selectedUser.json);
      const updatedDocuments = {
        ...currentDetails.documents,
        [documentType]: {
          ...currentDetails.documents?.[documentType],
          documentVerified: verified
        }
      };

      // Create updated JSON
      const updatedJson = {
        ...currentDetails,
        documents: updatedDocuments
      };

      const response = await fetch(
        buildApiUrl(`/admin/users/${userId}`),
        {
          method: 'PUT',
          headers: {
            'accept': '*/*',
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            json: JSON.stringify(updatedJson)
          }),
        }
      );

      if (response.ok) {
        // Update local state
        const updatedUsers = users.map(user => 
          user.id === userId 
            ? { ...user, json: JSON.stringify(updatedJson) }
            : user
        );
        setUsers(updatedUsers);
        
        // Update selected user
        setSelectedUser({ ...selectedUser, json: JSON.stringify(updatedJson) });
        
        console.log(`Document ${documentType} ${verified ? 'verified' : 'unverified'} successfully`);
      } else {
        console.error('Failed to update document verification status');
      }
    } catch (error) {
      console.error('Error updating document verification:', error);
    } finally {
      setUpdatingDocument(false);
    }
  };

  const getDocumentStatusColor = (verified: boolean) => {
    return verified 
      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  };

  const getDocumentStatusIcon = (verified: boolean) => {
    return verified ? (
      <CheckCircleIcon className="h-3 w-3 mr-1" />
    ) : (
      <ExclamationTriangleIcon className="h-3 w-3 mr-1" />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Page Header - Reduced spacing */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Pending Verification Users
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          Review and manage users with pending document verification
        </p>
      </div>

      {/* Users Table - Compact layout */}
      {users.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-500 dark:text-gray-400">
            <ClockIcon className="mx-auto h-10 w-10 mb-3" />
            <p className="text-lg font-medium">No pending verifications</p>
            <p className="text-sm">All users have been processed or there are no pending documents.</p>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-stroke bg-white shadow-sm dark:border-dark-3 dark:bg-dark-2">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-stroke bg-gray-50 dark:border-dark-3 dark:bg-dark-3">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Contact
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Details
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Documents
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-stroke dark:bg-dark-2 dark:divide-dark-3">
                {users.map((user) => {
                  const userDetails = parseUserDetails(user.json);
                  const hasUnverifiedDocuments = userDetails.documents && 
                    Object.values(userDetails.documents).some(doc => !doc?.documentVerified);
                  
                  return (
                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                      <td className="px-4 py-3">
                        <div>
                          <div className="text-sm font-medium text-dark dark:text-white">
                            {user.name || "N/A"}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {user.code || "N/A"}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <div className="text-sm text-dark dark:text-white">
                            {user.email || "N/A"}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {user.phone || "N/A"}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm text-gray-900 dark:text-white">
                          <div className="font-medium">{userDetails.designation}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {userDetails.clinicSize}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          {userDetails.documents && Object.entries(userDetails.documents).map(([type, doc]) => (
                            <div key={type} className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">
                                {doc?.documentName || type}
                              </span>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDocumentStatusColor(doc?.documentVerified || false)}`}>
                                {getDocumentStatusIcon(doc?.documentVerified || false)}
                                {doc?.documentVerified ? 'Verified' : 'Pending'}
                              </span>
                            </div>
                          ))}
                          {!userDetails.documents && (
                            <span className="text-xs text-gray-400">No documents</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleViewUser(user)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20"
                            title="View Details"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleViewDocuments(user)}
                            className="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300 p-1 rounded hover:bg-purple-50 dark:hover:bg-purple-900/20"
                            title="View Documents"
                          >
                            <DocumentTextIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleEditUser(user)}
                            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20"
                            title="Edit User"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          {hasUnverifiedDocuments && (
                            <button
                              onClick={() => handleApproveUser(user.id)}
                              className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20"
                              title="Approve All Documents"
                            >
                              <CheckCircleIcon className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View User Modal */}
      <Transition appear show={isViewModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[9999]" onClose={() => setIsViewModalOpen(false)} id="view-user-modal">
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
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4"
                  >
                    User Details
                  </Dialog.Title>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                        <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser?.name || "N/A"}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Code</label>
                        <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser?.code || "N/A"}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                        <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser?.email || "N/A"}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                        <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedUser?.phone || "N/A"}</p>
                </div>
              </div>
              
              {(() => {
                      const details = parseUserDetails(selectedUser?.json || null);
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
            
                  <div className="mt-6 flex justify-end">
              <button
                      onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:bg-dark-3 dark:text-white dark:border-dark-3 dark:hover:bg-white/5"
              >
                Close
              </button>
            </div>
                </Dialog.Panel>
              </Transition.Child>
          </div>
        </div>
        </Dialog>
      </Transition>

      {/* Documents Modal */}
      <Transition appear show={isDocumentModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[9999]" onClose={() => setIsDocumentModalOpen(false)} id="documents-modal">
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
                <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-lg bg-white dark:bg-dark-2 p-6 text-left align-middle shadow-xl transition-all" style={{ zIndex: 10000 }}>
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4"
                  >
                    Document Verification - {selectedUser?.name || "N/A"}
                  </Dialog.Title>
                  
              {(() => {
                    const details = parseUserDetails(selectedUser?.json || null);
                if (!details.documents || Object.keys(details.documents).length === 0) {
                  return (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <DocumentTextIcon className="mx-auto h-12 w-12 mb-3" />
                      <p>No documents uploaded</p>
                    </div>
                  );
                }

                return Object.entries(details.documents).map(([type, doc]) => (
                  <div key={type} className="border border-gray-200 dark:border-dark-3 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-medium text-dark dark:text-white">
                        {doc?.documentName || type}
                      </h3>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getDocumentStatusColor(doc?.documentVerified || false)}`}>
                        {getDocumentStatusIcon(doc?.documentVerified || false)}
                        {doc?.documentVerified ? 'Verified' : 'Pending Verification'}
                      </span>
                    </div>
                    
                    {doc?.documentUrl && (
                      <div className="mb-4">
                        {/* Check if document is an image or PDF */}
                        {doc.documentUrl.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/) ? (
                          // Image preview
                          <img 
                            src={doc.documentUrl} 
                            alt={doc.documentName}
                            className="max-w-full h-auto max-h-64 rounded border"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : doc.documentUrl.toLowerCase().match(/\.pdf$/) ? (
                          // PDF preview
                          <div className="border border-gray-200 dark:border-dark-3 rounded-lg p-4 bg-gray-50 dark:bg-dark-3">
                            <div className="flex items-center space-x-2 mb-3">
                              <DocumentTextIcon className="h-6 w-6 text-red-500" />
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                PDF Document: {doc.documentName}
                              </span>
                            </div>
                            <div className="flex space-x-3">
                              <a 
                                href={doc.documentUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
                              >
                                <DocumentTextIcon className="h-4 w-4" />
                                <span>View PDF</span>
                              </a>
                              <a 
                                href={doc.documentUrl} 
                                download={doc.documentName}
                                className="px-4 py-2 bg-gray-600 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition-colors flex items-center space-x-2"
                              >
                                <DocumentTextIcon className="h-4 w-4" />
                                <span>Download</span>
                              </a>
                            </div>
                          </div>
                        ) : (
                          // Generic document preview for other file types
                          <div className="border border-gray-200 dark:border-dark-3 rounded-lg p-4 bg-gray-50 dark:bg-dark-3">
                            <div className="flex items-center space-x-2 mb-3">
                              <DocumentTextIcon className="h-6 w-6 text-gray-500" />
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Document: {doc.documentName}
                              </span>
                            </div>
                            <div className="flex space-x-3">
                              <a 
                                href={doc.documentUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
                              >
                                <DocumentTextIcon className="h-4 w-4" />
                                <span>View Document</span>
                              </a>
                              <a 
                                href={doc.documentUrl} 
                                download={doc.documentName}
                                className="px-4 py-2 bg-gray-600 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition-colors flex items-center space-x-2"
                              >
                                <DocumentTextIcon className="h-4 w-4" />
                                <span>Download</span>
                              </a>
                            </div>
                          </div>
                        )}
                        
                        {/* Fallback for broken images */}
                        <div className="hidden mt-2 p-3 bg-gray-100 dark:bg-dark-3 rounded text-center">
                          <DocumentTextIcon className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Document preview not available
                          </p>
                          <a 
                            href={doc.documentUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-primary hover:underline text-sm"
                          >
                            View Document
                          </a>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex space-x-3">
                      {!doc?.documentVerified ? (
                        <button
                              onClick={() => handleVerifyDocument(selectedUser?.id || "", type, true)}
                          disabled={updatingDocument}
                          className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {updatingDocument ? 'Verifying...' : 'Verify Document'}
                        </button>
                      ) : (
                        <button
                              onClick={() => handleVerifyDocument(selectedUser?.id || "", type, false)}
                          disabled={updatingDocument}
                          className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {updatingDocument ? 'Updating...' : 'Mark as Unverified'}
                        </button>
                      )}
                    </div>
                  </div>
                ));
              })()}
            
                  <div className="mt-6 flex justify-end">
              <button
                      onClick={() => setIsDocumentModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:bg-dark-3 dark:text-white dark:border-dark-3 dark:hover:bg-white/5"
              >
                Close
              </button>
            </div>
                </Dialog.Panel>
              </Transition.Child>
          </div>
        </div>
        </Dialog>
      </Transition>

      {/* Edit User Modal */}
      <Transition appear show={isEditModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[9999]" onClose={() => setIsEditModalOpen(false)} id="edit-user-modal">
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
                <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-lg bg-white dark:bg-dark-2 p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4"
                  >
                  Edit User & Manage Documents
                  </Dialog.Title>
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Documents: {selectedUser ? (() => {
                  const details = parseUserDetails(selectedUser.json);
                  const totalDocs = details.documents ? Object.keys(details.documents).length : 0;
                  const verifiedDocs = details.documents ? Object.values(details.documents).filter(doc => doc?.documentVerified).length : 0;
                        return `${verifiedDocs}/${totalDocs} verified`;
                      })() : "0/0 verified"}
                    </p>
            </div>
            
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                  <input
                    type="text"
                          defaultValue={selectedUser?.name || ""}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <input
                    type="email"
                          defaultValue={selectedUser?.email || ""}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                  <input
                    type="tel"
                          defaultValue={selectedUser?.phone || ""}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
                  <select
                          defaultValue={selectedUser?.gender || ""}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-dark dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              
              {(() => {
                      const details = parseUserDetails(selectedUser?.json || null);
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

              {/* Document Verification Section */}
              <div className="border-t border-gray-200 dark:border-dark-3 pt-4 mt-4">
                <div className="flex items-center space-x-2 mb-4">
                  <DocumentTextIcon className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium text-dark dark:text-white">
                    Document Verification
                  </h3>
                </div>
                {(() => {
                        const details = parseUserDetails(selectedUser?.json || null);
                  if (!details.documents || Object.keys(details.documents).length === 0) {
                    return (
                      <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                        <DocumentTextIcon className="mx-auto h-8 w-8 mb-2" />
                        <p className="text-sm">No documents uploaded</p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-4">
                      {Object.entries(details.documents).map(([type, doc]) => (
                        <div key={type} className="border border-gray-200 dark:border-dark-3 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h4 className="font-medium text-dark dark:text-white">
                                {doc?.documentName || type}
                              </h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Document Type: {type}
                              </p>
                            </div>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getDocumentStatusColor(doc?.documentVerified || false)}`}>
                              {getDocumentStatusIcon(doc?.documentVerified || false)}
                              {doc?.documentVerified ? 'Verified' : 'Pending Verification'}
                            </span>
                          </div>
                          
                          {doc?.documentUrl && (
                            <div className="mb-3">
                              <div className="flex items-center space-x-2 mb-2">
                                <DocumentTextIcon className="h-4 w-4 text-gray-500" />
                                <span className="text-sm text-gray-600 dark:text-gray-400">Document Link:</span>
                              </div>
                              <a 
                                href={doc.documentUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-primary hover:underline text-sm break-all"
                              >
                                {doc.documentUrl}
                              </a>
                              
                              {/* Document Preview */}
                              {doc.documentUrl.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/) ? (
                                // Image preview
                                <div className="mt-3">
                                  <img 
                                    src={doc.documentUrl} 
                                    alt={doc.documentName}
                                    className="max-w-full h-auto max-h-32 rounded border"
                                  />
                                </div>
                              ) : doc.documentUrl.toLowerCase().match(/\.pdf$/) ? (
                                // PDF preview
                                <div className="mt-3 border border-gray-200 dark:border-dark-3 rounded-lg p-3 bg-gray-50 dark:bg-dark-3">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <DocumentTextIcon className="h-5 w-5 text-red-500" />
                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                      PDF Document
                                    </span>
                                  </div>
                                  <div className="flex space-x-2">
                                    <a 
                                      href={doc.documentUrl} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700 transition-colors"
                                    >
                                      View PDF
                                    </a>
                                    <a 
                                      href={doc.documentUrl} 
                                      download={doc.documentName}
                                      className="px-3 py-1.5 bg-gray-600 text-white rounded text-xs font-medium hover:bg-gray-700 transition-colors"
                                    >
                                      Download
                                    </a>
                                  </div>
                                </div>
                              ) : (
                                // Generic document preview
                                <div className="mt-3 border border-gray-200 dark:border-dark-3 rounded-lg p-3 bg-gray-50 dark:bg-dark-3">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <DocumentTextIcon className="h-5 w-5 text-gray-500" />
                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                      Document File
                                    </span>
                                  </div>
                                  <div className="flex space-x-2">
                                    <a 
                                      href={doc.documentUrl} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700 transition-colors"
                                    >
                                      View
                                    </a>
                                    <a 
                                      href={doc.documentUrl} 
                                      download={doc.documentName}
                                      className="px-3 py-1.5 bg-gray-600 text-white rounded text-xs font-medium hover:bg-gray-700 transition-colors"
                                    >
                                      Download
                                    </a>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              <span className="font-medium">Status:</span> {doc?.documentVerified ? 'Verified' : 'Not Verified'}
                            </div>
                            <div className="flex space-x-2">
                              {!doc?.documentVerified ? (
                                <button
                                        onClick={() => handleVerifyDocument(selectedUser?.id || "", type, true)}
                                  disabled={updatingDocument}
                                  className="px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {updatingDocument ? 'Verifying...' : 'Verify Document'}
                                </button>
                              ) : (
                                <button
                                        onClick={() => handleVerifyDocument(selectedUser?.id || "", type, false)}
                                  disabled={updatingDocument}
                                  className="px-3 py-1.5 bg-red-600 text-white rounded-md text-xs font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {updatingDocument ? 'Updating...' : 'Mark as Unverified'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </form>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:bg-dark-3 dark:text-white dark:border-dark-3 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Implement save logic here
                  setIsEditModalOpen(false);
                }}
                className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90"
              >
                Save Changes
              </button>
            </div>
                </Dialog.Panel>
              </Transition.Child>
          </div>
        </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default PendingVerification;
