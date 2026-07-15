import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { axiosPrivate } from '../api/axios';
import CourseCard from '../components/CourseCard';

const MyEnrollments = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['myEnrollments'],
    queryFn: async () => {
      const res = await axiosPrivate.get('/enrollments/me');
      return res.data.data; // assuming response shape { data: [...] }
    },
  });

  if (isLoading) return <div className="p-5 text-center">Loading your courses...</div>;
  if (isError) return <div className="p-5 text-center text-red-500">Error: {error.message}</div>;

  return (
    <div className="p-5">
      <h1 className="text-2xl font-bold mb-6">My Enrollments</h1>
      {data && data.length > 0 ? (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {data.map((enrollment) => (
            <CourseCard key={enrollment._id} course={enrollment.course} />
          ))}
        </div>
      ) : (
        <p>You have not enrolled in any courses yet.</p>
      )}
    </div>
  );
};

export default MyEnrollments;
