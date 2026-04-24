import React from 'react';
import { Link } from 'react-router-dom';

const AssignmentCard = ({ assignment }) => {
  return (
    <div className="bg-white p-4 rounded shadow-md">
      <h3 className="text-xl font-bold">{assignment.title}</h3>
      <p>{assignment.description}</p>
      <p>Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
      <Link to={`/assignment/${assignment._id}`} className="text-blue-500">View</Link>
    </div>
  );
};

export default AssignmentCard;