import React from 'react';
import TaskItem from './TaskItem';

const TaskList = ({ 
  tasks, currentPage, totalPages, setCurrentPage, 
  openEditModal, confirmDelete, handleStatusChange, handlePriorityChange 
}) => {
  const tasksPerPage = 5;
  const paginatedTasks = tasks.slice((currentPage - 1) * tasksPerPage, currentPage * tasksPerPage);

  return (
    <>
      <div className="grid gap-4">
        {paginatedTasks.map(task => (
          <TaskItem
            key={task._id}
            task={task}
            openEditModal={openEditModal}
            confirmDelete={confirmDelete}
            handleStatusChange={handleStatusChange}
            handlePriorityChange={handlePriorityChange}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentPage === page
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </>
  );
};

export default TaskList;