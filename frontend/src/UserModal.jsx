import React from 'react';

const UserModal = ({ showUserModal, setShowUserModal, users }) => {
  if (!showUserModal) return null;

  // NOTE: The 'Remove' button functionality is not implemented but is left for future expansion

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6">User Management</h2>
        <div className="space-y-4">
          {users.map(u => (
            <div key={u._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h3 className="font-semibold">{u.name}</h3>
                <p className="text-sm text-gray-600">{u.email}</p>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded mt-1 inline-block">
                  {u.role}
                </span>
              </div>
              <button 
                onClick={() => alert(`Simulated removal of user: ${u.name}`)}
                className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={() => setShowUserModal(false)}
          className="w-full mt-6 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default UserModal;