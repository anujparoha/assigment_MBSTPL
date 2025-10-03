import React from 'react';
import { AlertCircle } from 'lucide-react';

const DeleteConfirmModal = ({ showDeleteConfirm, setShowDeleteConfirm, handleDeleteTask }) => {
  if (!showDeleteConfirm) return null;

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full">
        <div className="flex items-center gap-3 mb-4 text-red-600">
          <AlertCircle size={24} />
          <h2 className="text-xl font-bold">Confirm Deletion</h2>
        </div>
        <p className="text-gray-700 mb-6">Are you sure you want to delete this task? This action cannot be undone.</p>
        <div className="flex gap-4">
          <button
            onClick={handleDeleteTask}
            className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Delete
          </button>
          <button
            onClick={cancelDelete}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;