import React from 'react';
import { Calendar, Trash2, Edit2 } from 'lucide-react';
// Import constants from the main app file
import { priorityColors, priorityBadges } from './TaskManagementApp'; 

const TaskItem = ({ task, openEditModal, confirmDelete, handleStatusChange, handlePriorityChange }) => (
  <div key={task._id} className={`border-2 rounded-xl p-6 transition-all hover:shadow-lg ${priorityColors[task.priority]}`}>
    <div className="flex justify-between items-start mb-4">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="text-xl font-semibold">{task.title}</h3>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${priorityBadges[task.priority]}`}>
            {task.priority.toUpperCase()}
          </span>
        </div>
        <p className="text-gray-700 mb-3">{task.description}</p>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Calendar size={16} />
            <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
          </div>
          {task.assignedTo && (
            <span>Assigned to: {task.assignedTo.name}</span>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => openEditModal(task)}
          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
        >
          <Edit2 size={18} />
        </button>
        <button
          onClick={() => confirmDelete(task._id)}
          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>

    <div className="flex gap-4">
      <select
        value={task.status}
        onChange={(e) => handleStatusChange(task._id, e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
      >
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
      </select>

      <select
        value={task.priority}
        onChange={(e) => handlePriorityChange(task._id, e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
      >
        <option value="low">Low Priority</option>
        <option value="medium">Medium Priority</option>
        <option value="high">High Priority</option>
        <option value="critical">Critical Priority</option>
      </select>
    </div>
  </div>
);

export default TaskItem;