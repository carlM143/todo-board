import React from 'react';
import { formatDate, getExpiryStatus } from '../../utils/dateUtils';

const TaskCard = ({ task, onEdit, onDelete, onDragStart, onDragEnd }) => {
  const expiryStatus = getExpiryStatus(task.expiry_date);

  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/json', JSON.stringify(task));
    e.currentTarget.style.opacity = '0.4';
    onDragStart(task);
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
    onDragEnd();
  };

  const handleEdit = (e) => {
    e.stopPropagation(); // Prevent drag when clicking edit
    onEdit(task);
  };

  const handleDelete = (e) => {
    e.stopPropagation(); // Prevent drag when clicking delete
    onDelete(task);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3 cursor-move hover:shadow-md transition-shadow duration-200"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-semibold text-gray-900 flex-1 pr-2">
          {task.title}
        </h3>
        <div className="flex space-x-1">
          <button
            onClick={handleEdit}
            className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
            title="Edit task"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
            title="Delete task"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {task.expiry_date && (
        <div className="flex items-center justify-between">
          <div className="flex items-center text-xs text-gray-500">
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {formatDate(task.expiry_date)}
          </div>
          {expiryStatus && (
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${expiryStatus.color}`}>
              {expiryStatus.message}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskCard;