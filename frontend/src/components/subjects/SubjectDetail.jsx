import React from 'react';
import { FiX, FiLayers, FiBook, FiUsers } from 'react-icons/fi';

const SubjectDetail = ({ subject, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Subject Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center">
              <FiLayers className="w-8 h-8 text-orange-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{subject.name}</h3>
              <p className="text-sm text-gray-500">{subject.code}</p>
            </div>
          </div>

          <div className="space-y-4">
            {subject.course && (
              <div className="flex items-center space-x-3 text-gray-600">
                <FiBook className="w-5 h-5" />
                <span>{subject.course.name || subject.course}</span>
              </div>
            )}
            <div className="flex items-center space-x-3 text-gray-600">
              <FiLayers className="w-5 h-5" />
              <span>Semester {subject.semester}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-600">
              <FiUsers className="w-5 h-5" />
              <span>Credit Hours: {subject.creditHours}</span>
            </div>
          </div>

          {subject.teachers && subject.teachers.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-700 mb-3">Assigned Teachers</p>
              <div className="space-y-2">
                {subject.teachers.map((teacher) => (
                  <div key={teacher._id} className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-medium text-sm">
                        {teacher.name?.charAt(0)?.toUpperCase() || 'T'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">{teacher.name}</p>
                      {teacher.email && <p className="text-xs text-gray-500">{teacher.email}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                  subject.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {subject.status || 'active'}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="font-medium text-sm">
                  {new Date(subject.createdAt).toLocaleDateString()}
                </p>
              </div>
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

export default SubjectDetail;
