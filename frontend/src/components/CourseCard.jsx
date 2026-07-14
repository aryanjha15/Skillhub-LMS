import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Users } from 'lucide-react';
import { useAuth } from '../store/auth-context';
import { axiosPrivate } from '../api/axios';

const CourseCard = ({ course }) => {
  const { user } = useAuth();

  const handleEnroll = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      console.log('User must be logged in to enroll');
      return;
    }

    axiosPrivate
      .post('/enrollments', { courseId: course._id })
      .then(() => {
        console.log('Enrolled successfully');
      })
      .catch((error) => {
        console.error('Enrollment failed', error);
      });
  };

  return (
    <Link to={`/courses/${course._id}`} className="block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full translate-y-0 hover:-translate-y-1">
        {/* Image Container with Overlay */}
        <div className="relative aspect-video overflow-hidden bg-gray-100">
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary-700 shadow-sm">
            {course.category?.name || 'Category'}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-grow">
          <h3 className="font-bold text-gray-900 text-lg line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
            {course.title}
          </h3>

          <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-grow">
            {course.description}
          </p>

          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-4">
            <img
              src={course.instructor?.avatar || 'https://via.placeholder.com/150'}
              alt={course.instructor?.name || 'Instructor'}
              className="w-6 h-6 rounded-full"
            />
            <span className="font-medium">{course.instructor?.name || 'Instructor'}</span>
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1 text-amber-500">
                <Star size={16} className="fill-current" />
                <span className="text-sm font-bold">{course.averageRating?.toFixed(1) || '0.0'}</span>
              </div>
              <div className="flex items-center space-x-1 text-gray-400">
                <Users size={16} />
                <span className="text-sm">{course.totalStudents || 0}</span>
              </div>
            </div>
            <div className="text-lg font-black text-dark flex items-center justify-between">
              {course.price === 0 ? 'Free' : `$${course.price}`}
              <button
                onClick={handleEnroll}
                className="ml-4 bg-primary-600 hover:bg-primary-700 text-white font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
              >
                Enroll
              </button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
