import React from 'react';
import Header from './Header';
import TaskControls from './TaskControls';
import TaskList from './TaskList';

const Dashboard = (props) => {
  const {
    user, tasks, currentPage, totalPages, setCurrentPage,
    filterPriority, setFilterPriority, filterStatus, setFilterStatus,
    handleLogout, setShowUserModal, openCreateModal, openEditModal,
    confirmDelete, handleStatusChange, handlePriorityChange
  } = props;

  return (
    <>
      <Header 
        user={user} 
        handleLogout={handleLogout} 
        setShowUserModal={setShowUserModal} 
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TaskControls
          filterPriority={filterPriority}
          setFilterPriority={setFilterPriority}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          openCreateModal={openCreateModal}
        />
        <TaskList
          tasks={tasks}
          currentPage={currentPage}
          totalPages={totalPages}
          setCurrentPage={setCurrentPage}
          openEditModal={openEditModal}
          confirmDelete={confirmDelete}
          handleStatusChange={handleStatusChange}
          handlePriorityChange={handlePriorityChange}
        />
      </div>
    </>
  );
};

export default Dashboard;