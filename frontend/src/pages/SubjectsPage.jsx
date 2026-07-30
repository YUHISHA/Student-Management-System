import React, { useState, useEffect } from 'react';
import { subjectAPI, courseAPI } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiLayers } from 'react-icons/fi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SubjectForm from '../components/subjects/SubjectForm';
import SubjectDetail from '../components/subjects/SubjectDetail';

const SubjectsPage = () => {
  const { isAdmin } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [selectedCourse, selectedSemester]);

  const fetchCourses = async () => {
    try {
      const response = await courseAPI.getAll();
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCourse) params.course = selectedCourse;
      if (selectedSemester) params.semester = selectedSemester;
      
      const response = await subjectAPI.getAll(params);
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to archive this subject?')) {
      try {
        await subjectAPI.archive(id);
        fetchSubjects();
      } catch (error) {
        console.error('Error archiving subject:', error);
      }
    }
  };

  const handleEdit = (subject) => {
    setEditingSubject(subject);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingSubject(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    fetchSubjects();
  };

  const handleViewSubject = (subject) => {
    setSelectedSubject(subject);
    setShowDetail(true);
  };

  const handleClearFilters = () => {
    setSelectedCourse('');
    setSelectedSemester('');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subjects</h1>
          <p className="text-gray-600 mt-1">Manage all subjects in the system</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <FiPlus />
            <span>Add Subject</span>
          </button>
        )}
      </div>

      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="input-field"
            >
              <option value="">All Courses</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.name}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full md:w-48">
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="input-field"
            >
              <option value="">All Semesters</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
              <option value="3">Semester 3</option>
              <option value="4">Semester 4</option>
              <option value="5">Semester 5</option>
              <option value="6">Semester 6</option>
              <option value="7">Semester 7</option>
              <option value="8">Semester 8</option>
            </select>
          </div>
          <button
            type="button"
            onClick={handleClearFilters}
            className="btn-secondary"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              No subjects found
            </div>
          ) : (
            subjects.map((subject) => (
              <div key={subject._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <FiLayers className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{subject.name}</h3>
                      <p className="text-sm text-gray-500">{subject.code}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewSubject(subject)}
                      className="text-gray-400 hover:text-blue-600"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => handleEdit(subject)}
                          className="text-gray-400 hover:text-blue-600"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(subject._id)}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  {subject.course && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Course:</span> {subject.course.name}
                    </p>
                  )}
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Semester:</span> {subject.semester}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Credit Hours:</span> {subject.creditHours}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showForm && (
        <SubjectForm
          subject={editingSubject}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}

      {showDetail && selectedSubject && (
        <SubjectDetail
          subject={selectedSubject}
          onClose={() => setShowDetail(false)}
        />
      )}
    </div>
  );
};

export default SubjectsPage;