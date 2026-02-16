import React, { useState, useEffect } from 'react';
import Category from './Category';
import TaskModal from './TaskModal';
import Button from '../Common/Button';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const Board = () => {
  const [categories, setCategories] = useState([]);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverCategory, setDragOverCategory] = useState(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    
    // Check for expiring tasks every minute
    const interval = setInterval(checkExpiringTasks, 60000);
    checkExpiringTasks();
    
    return () => clearInterval(interval);
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const checkExpiringTasks = () => {
    categories.forEach(category => {
      category.tasks?.forEach(task => {
        if (task.expiry_date) {
          const expiryDate = new Date(task.expiry_date);
          const now = new Date();
          const diffHours = (expiryDate - now) / (1000 * 60 * 60);
          
          if (diffHours > 0 && diffHours <= 24) {
            toast(`⏰ Task "${task.title}" expires in ${Math.round(diffHours)} hours!`, {
              duration: 5000,
              icon: '⚠️',
            });
          }
        }
      });
    });
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    try {
      const response = await api.post('/categories', {
        name: newCategoryName.trim(),
      });
      setCategories([...categories, { ...response.data, tasks: [] }]);
      setNewCategoryName('');
      setIsAddingCategory(false);
      toast.success('Category created successfully');
    } catch (error) {
      console.error('Failed to create category:', error);
      toast.error('Failed to create category');
    }
  };

  const handleEditCategory = async (category) => {
    const newName = prompt('Enter new category name:', category.name);
    if (newName && newName.trim() && newName !== category.name) {
      try {
        await api.put(`/categories/${category.id}`, {
          name: newName.trim(),
        });
        setCategories(categories.map(cat => 
          cat.id === category.id ? { ...cat, name: newName.trim() } : cat
        ));
        toast.success('Category updated successfully');
      } catch (error) {
        console.error('Failed to update category:', error);
        toast.error('Failed to update category');
      }
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    if (category.tasks?.length > 0) {
      if (!window.confirm('This category has tasks. Are you sure you want to delete it?')) {
        return;
      }
    }

    try {
      await api.delete(`/categories/${categoryId}`);
      setCategories(categories.filter(cat => cat.id !== categoryId));
      toast.success('Category deleted successfully');
    } catch (error) {
      console.error('Failed to delete category:', error);
      toast.error('Failed to delete category');
    }
  };

  const handleAddTask = async (categoryId, title) => {
    try {
      const response = await api.post('/tasks', {
        category_id: categoryId,
        title,
      });
      
      setCategories(categories.map(cat => {
        if (cat.id === categoryId) {
          return {
            ...cat,
            tasks: [...(cat.tasks || []), response.data],
          };
        }
        return cat;
      }));
      
      toast.success('Task created successfully');
    } catch (error) {
      console.error('Failed to create task:', error);
      toast.error('Failed to create task');
    }
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (formData) => {
    try {
      if (selectedTask?.id) {
        // Update existing task
        const response = await api.put(`/tasks/${selectedTask.id}`, formData);
        
        setCategories(categories.map(cat => ({
          ...cat,
          tasks: cat.tasks?.map(task =>
            task.id === selectedTask.id ? response.data : task
          ),
        })));
        
        toast.success('Task updated successfully');
      } else {
        // Create new task
        const response = await api.post('/tasks', formData);
        
        setCategories(categories.map(cat => {
          if (cat.id === formData.category_id) {
            return {
              ...cat,
              tasks: [...(cat.tasks || []), response.data],
            };
          }
          return cat;
        }));
        
        toast.success('Task created successfully');
      }
      
      setIsTaskModalOpen(false);
      setSelectedTask(null);
    } catch (error) {
      console.error('Failed to save task:', error);
      toast.error('Failed to save task');
    }
  };

  const handleSaveDraft = async (taskId, draftDescription) => {
    try {
      await api.post(`/tasks/${taskId}/draft`, {
        draft_description: draftDescription,
      });
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  };

  const handleDeleteTask = async (task) => {
    if (!window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      return;
    }

    try {
      await api.delete(`/tasks/${task.id}`);
      
      setCategories(categories.map(cat => ({
        ...cat,
        tasks: cat.tasks?.filter(t => t.id !== task.id),
      })));
      
      toast.success('Task deleted successfully');
    } catch (error) {
      console.error('Failed to delete task:', error);
      toast.error('Failed to delete task');
    }
  };

  const handleDragStart = (task) => {
    console.log('Drag started:', task.title);
    setDraggedTask(task);
  };

  const handleDragEnd = () => {
    console.log('Drag ended');
    setDraggedTask(null);
    setDragOverCategory(null);
  };

  const handleDragOver = (categoryId) => {
    if (draggedTask && draggedTask.category_id !== categoryId) {
      setDragOverCategory(categoryId);
    }
  };

 const handleDrop = async (categoryId) => {
  console.log('Dropped on category:', categoryId);
  console.log('Dragged task:', draggedTask);
  
  if (!draggedTask) {
    console.log('No dragged task');
    return;
  }

  // Convert both to numbers for comparison (important!)
  const draggedCategoryId = Number(draggedTask.category_id);
  const targetCategoryId = Number(categoryId);

  console.log('Comparing:', draggedCategoryId, 'vs', targetCategoryId);

  if (draggedCategoryId === targetCategoryId) {
    console.log('Same category, no action needed');
    setDraggedTask(null);
    setDragOverCategory(null);
    return;
  }

  try {
    const targetCategory = categories.find(cat => cat.id === targetCategoryId);
    const newOrder = targetCategory.tasks?.length || 0;

    console.log('Moving task to category:', targetCategoryId, 'with order:', newOrder);

    await api.post(`/tasks/${draggedTask.id}/move`, {
      category_id: targetCategoryId,
      order: newOrder,
    });

    // Update local state immediately for better UX
    setCategories(prevCategories => {
      return prevCategories.map(cat => {
        // Remove from old category
        if (cat.id === draggedCategoryId) {
          return {
            ...cat,
            tasks: cat.tasks?.filter(t => t.id !== draggedTask.id) || [],
          };
        }
        // Add to new category
        if (cat.id === targetCategoryId) {
          return {
            ...cat,
            tasks: [...(cat.tasks || []), { ...draggedTask, category_id: targetCategoryId }],
          };
        }
        return cat;
      });
    });

    toast.success(`Moved "${draggedTask.title}" successfully!`);
  } catch (error) {
    console.error('Failed to move task:', error);
    toast.error('Failed to move task');
  } finally {
    setDraggedTask(null);
    setDragOverCategory(null);
  }
};

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading board...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">My Task Board</h1>
        <div className="flex space-x-3">
          <Button
            variant="secondary"
            onClick={() => setIsAddingCategory(true)}
          >
            + Add Category
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setSelectedTask(null);
              setIsTaskModalOpen(true);
            }}
          >
            + Create Task
          </Button>
        </div>
      </div>

      {isAddingCategory && (
        <div className="mb-6 bg-white rounded-lg p-4 shadow-sm border-2 border-blue-500">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddCategory();
              if (e.key === 'Escape') {
                setIsAddingCategory(false);
                setNewCategoryName('');
              }
            }}
            placeholder="Enter category name..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
          <div className="flex space-x-2 mt-3">
            <Button onClick={handleAddCategory} variant="primary">
              Add Category
            </Button>
            <Button
              onClick={() => {
                setIsAddingCategory(false);
                setNewCategoryName('');
              }}
              variant="secondary"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="flex space-x-4 overflow-x-auto pb-4">
        {categories.length === 0 ? (
          <div className="text-center py-12 w-full">
            <p className="text-gray-500 mb-4">No categories yet. Create one to get started!</p>
            <Button onClick={() => setIsAddingCategory(true)} variant="primary">
              Create Your First Category
            </Button>
          </div>
        ) : (
          categories.map((category) => (
            <Category
              key={category.id}
              category={category}
              tasks={category.tasks || []}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              onAddTask={handleAddTask}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDeleteCategory={handleDeleteCategory}
              onEditCategory={handleEditCategory}
            />
          ))
        )}
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        onSave={handleSaveTask}
        onSaveDraft={handleSaveDraft}
        categories={categories}
      />
    </div>
  );
};

export default Board;