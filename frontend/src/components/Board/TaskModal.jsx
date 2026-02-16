import React, { useState, useEffect, useRef } from 'react';
import Modal from '../Common/Modal';
import Input from '../Common/Input';
import Button from '../Common/Button';
import { formatDateTime } from '../../utils/dateUtils';

const TaskModal = ({ isOpen, onClose, task, onSave, onSaveDraft, categories }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    expiry_date: '',
    category_id: '',
  });
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [errors, setErrors] = useState({});
  const draftTimeoutRef = useRef(null);

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || task.draft_description || '',
        expiry_date: task.expiry_date ? new Date(task.expiry_date).toISOString().slice(0, 16) : '',
        category_id: task.category_id || '',
      });
      
      if (task.id) {
        fetchHistory(task.id);
      }
    } else {
      setFormData({
        title: '',
        description: '',
        expiry_date: '',
        category_id: categories[0]?.id || '',
      });
    }
  }, [task, categories]);

  const fetchHistory = async (taskId) => {
    try {
      const api = (await import('../../api/axios')).default;
      const response = await api.get(`/tasks/${taskId}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Auto-save draft for description
    if (name === 'description' && task?.id) {
      if (draftTimeoutRef.current) {
        clearTimeout(draftTimeoutRef.current);
      }
      
      draftTimeoutRef.current = setTimeout(() => {
        onSaveDraft(task.id, value);
      }, 1000);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});

    if (!formData.title.trim()) {
      setErrors({ title: 'Title is required' });
      return;
    }

    if (draftTimeoutRef.current) {
      clearTimeout(draftTimeoutRef.current);
    }

    onSave(formData);
  };

  const getHistoryIcon = (action) => {
    switch (action) {
      case 'created':
        return '➕';
      case 'moved':
        return '↔️';
      case 'updated':
        return '✏️';
      case 'deleted':
        return '🗑️';
      default:
        return '📝';
    }
  };

  const getHistoryMessage = (item) => {
    switch (item.action) {
      case 'created':
        return `Created in ${item.to_category?.name}`;
      case 'moved':
        return `Moved from ${item.from_category?.name} to ${item.to_category?.name}`;
      case 'updated':
        return 'Updated task details';
      case 'deleted':
        return 'Deleted task';
      default:
        return 'Action performed';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task?.id ? 'Edit Task' : 'Create Task'} size="lg">
      <form onSubmit={handleSubmit}>
        <Input
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter task title"
          error={errors.title}
          required
        />

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter task description (auto-saves as draft)"
            rows="4"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
          {task?.id && (
            <p className="mt-1 text-xs text-gray-500">
              💾 Auto-saving draft...
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Expiry Date"
            name="expiry_date"
            type="datetime-local"
            value={formData.expiry_date}
            onChange={handleChange}
          />
        </div>

        {task?.id && history.length > 0 && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center text-sm text-blue-600 hover:text-blue-800"
            >
              <svg 
                className={`w-4 h-4 mr-1 transform transition-transform ${showHistory ? 'rotate-90' : ''}`} 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              View History ({history.length} changes)
            </button>

            {showHistory && (
              <div className="mt-3 bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
                {history.map((item) => (
                  <div key={item.id} className="flex items-start space-x-3 mb-3 last:mb-0">
                    <span className="text-xl">{getHistoryIcon(item.action)}</span>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{getHistoryMessage(item)}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDateTime(item.created_at)} by {item.user?.name}
                      </p>
                      {item.changes && Object.keys(item.changes).length > 0 && (
                        <div className="mt-2 text-xs bg-white p-2 rounded border border-gray-200">
                          {Object.entries(item.changes).map(([key, value]) => (
                            <div key={key} className="mb-1 last:mb-0">
                              <span className="font-medium">{key}:</span>
                              {value.old !== undefined ? (
                                <>
                                  <span className="text-red-600 line-through ml-1">{value.old || 'empty'}</span>
                                  <span className="mx-1">→</span>
                                  <span className="text-green-600">{value.new || 'empty'}</span>
                                </>
                              ) : (
                                <span className="ml-1">{value}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end space-x-3 mt-6">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {task?.id ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;