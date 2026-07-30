import React from 'react';
import { FiX, FiMail, FiUserCheck, FiCalendar } from 'react-icons/fi';

const UserDetail = ({ user, onClose }) => {
  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: 'bg-purple-100 text-purple-800',
      teacher: 'bg-blue-100 text-blue-800',
      student: 'bg-green-100 text-green-800',
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">User Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-xl font-bold">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
              <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${getRoleBadgeColor(user.role)}`}>
                {user.role}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-gray-600">
              <FiMail className="w-5 h-5" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-600">
              <FiUserCheck className="w-5 h-5" />
              <span className="capitalize">{user.role}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-600">
              <FiCalendar className="w-5 h-5" />
              <span>{new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                  user.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {user.status || 'active'}
                </span>
              </div>
              {user.course && (
                <div>
                  <p className="text-sm text-gray-500">Course</p>
                  <p className="font-medium">{user.course.name || user.course}</p>
                </div>
              )}
              {user.batch && (
                <div>
                  <p className="text-sm text-gray-500">Batch</p>
                  <p className="font-medium">{user.batch.year} - {user.batch.section}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end">
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
