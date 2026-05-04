import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '../components/ui/select';
import AppHeader from '@/components/AppHeader';

type Applicant = {
  name: string;
  dob: string;
  category: string;
  courseRegistration: string;
  qualification: string;
  marksObtained: string;
  totalMarks: string;
};

const courseRegistrations = [
  'B.Com. [1st Year]',
  'B.Com. [2nd Year]',
  'B.Com. [3rd Year]',
  'M.Com. [1st Year]',
  'M.Com. [2nd Year]',
];

const applicants: Applicant[] = [
  // B.Com. [1st Year]
  { name: 'Rahul Sharma', dob: '2006-05-12', category: 'General', courseRegistration: 'B.Com. [1st Year]', qualification: '12th', marksObtained: '438', totalMarks: '500' },
  { name: 'Priya Mehta', dob: '2006-03-21', category: 'OBC', courseRegistration: 'B.Com. [1st Year]', qualification: '12th', marksObtained: '410', totalMarks: '500' },
  { name: 'Suresh Kumar', dob: '2006-07-15', category: 'SC', courseRegistration: 'B.Com. [1st Year]', qualification: '12th', marksObtained: '390', totalMarks: '500' },
  { name: 'Ritika Jain', dob: '2006-11-30', category: 'General', courseRegistration: 'B.Com. [1st Year]', qualification: '12th', marksObtained: '470', totalMarks: '500' },
  { name: 'Deepak Singh', dob: '2006-01-10', category: 'ST', courseRegistration: 'B.Com. [1st Year]', qualification: '12th', marksObtained: '420', totalMarks: '500' },

  // B.Com. [2nd Year]
  { name: 'Vikas Patel', dob: '2005-09-18', category: 'SC', courseRegistration: 'B.Com. [2nd Year]', qualification: '1st Year B.Com', marksObtained: '512', totalMarks: '700' },
  { name: 'Aarti Sharma', dob: '2005-05-22', category: 'General', courseRegistration: 'B.Com. [2nd Year]', qualification: '1st Year B.Com', marksObtained: '600', totalMarks: '700' },
  { name: 'Manoj Yadav', dob: '2005-12-05', category: 'OBC', courseRegistration: 'B.Com. [2nd Year]', qualification: '1st Year B.Com', marksObtained: '580', totalMarks: '700' },
  { name: 'Sneha Gupta', dob: '2005-03-19', category: 'General', courseRegistration: 'B.Com. [2nd Year]', qualification: '1st Year B.Com', marksObtained: '650', totalMarks: '700' },
  { name: 'Rohit Sinha', dob: '2005-08-27', category: 'ST', courseRegistration: 'B.Com. [2nd Year]', qualification: '1st Year B.Com', marksObtained: '540', totalMarks: '700' },

  // B.Com. [3rd Year]
  { name: 'Aman Singh', dob: '2004-02-08', category: 'ST', courseRegistration: 'B.Com. [3rd Year]', qualification: '2nd Year B.Com', marksObtained: '540', totalMarks: '700' },
  { name: 'Kavita Joshi', dob: '2004-06-14', category: 'General', courseRegistration: 'B.Com. [3rd Year]', qualification: '2nd Year B.Com', marksObtained: '680', totalMarks: '700' },
  { name: 'Sunil Chauhan', dob: '2004-10-23', category: 'OBC', courseRegistration: 'B.Com. [3rd Year]', qualification: '2nd Year B.Com', marksObtained: '620', totalMarks: '700' },
  { name: 'Meena Kumari', dob: '2004-12-01', category: 'SC', courseRegistration: 'B.Com. [3rd Year]', qualification: '2nd Year B.Com', marksObtained: '600', totalMarks: '700' },
  { name: 'Ramesh Verma', dob: '2004-04-17', category: 'General', courseRegistration: 'B.Com. [3rd Year]', qualification: '2nd Year B.Com', marksObtained: '670', totalMarks: '700' },

  // M.Com. [1st Year]
  { name: 'Anjali Gupta', dob: '2004-11-04', category: 'OBC', courseRegistration: 'M.Com. [1st Year]', qualification: 'B.Com', marksObtained: '76', totalMarks: '100' },
  { name: 'Sanjay Kumar', dob: '2003-09-29', category: 'General', courseRegistration: 'M.Com. [1st Year]', qualification: 'B.Com', marksObtained: '82', totalMarks: '100' },
  { name: 'Pooja Singh', dob: '2003-05-11', category: 'SC', courseRegistration: 'M.Com. [1st Year]', qualification: 'B.Com', marksObtained: '70', totalMarks: '100' },
  { name: 'Ravi Sharma', dob: '2003-12-20', category: 'ST', courseRegistration: 'M.Com. [1st Year]', qualification: 'B.Com', marksObtained: '78', totalMarks: '100' },
  { name: 'Neha Jain', dob: '2003-07-03', category: 'General', courseRegistration: 'M.Com. [1st Year]', qualification: 'B.Com', marksObtained: '85', totalMarks: '100' },

  // M.Com. [2nd Year]
  { name: 'Neha Verma', dob: '2003-07-22', category: 'General', courseRegistration: 'M.Com. [2nd Year]', qualification: 'M.Com 1st Year', marksObtained: '68', totalMarks: '100' },
  { name: 'Ajay Singh', dob: '2002-10-15', category: 'OBC', courseRegistration: 'M.Com. [2nd Year]', qualification: 'M.Com 1st Year', marksObtained: '72', totalMarks: '100' },
  { name: 'Ritu Sharma', dob: '2002-03-28', category: 'SC', courseRegistration: 'M.Com. [2nd Year]', qualification: 'M.Com 1st Year', marksObtained: '65', totalMarks: '100' },
  { name: 'Vivek Mehta', dob: '2002-08-09', category: 'General', courseRegistration: 'M.Com. [2nd Year]', qualification: 'M.Com 1st Year', marksObtained: '80', totalMarks: '100' },
  { name: 'Shalini Gupta', dob: '2002-12-19', category: 'ST', courseRegistration: 'M.Com. [2nd Year]', qualification: 'M.Com 1st Year', marksObtained: '77', totalMarks: '100' },
];

const ApplicantsList = () => {
  const [selectedCourseRegistration, setSelectedCourseRegistration] = useState('');

  const filteredApplicants = selectedCourseRegistration
    ? applicants.filter((applicant) => applicant.courseRegistration === selectedCourseRegistration)
    : applicants;

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <div className="max-w-6xl mx-auto space-y-6 p-6 md:p-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Applicants List</h1>
            <p className="text-sm text-slate-500 mt-1">View applicant details based on selected course registration.</p>
          </div>
          <Link
            to="/admin-dashboard"
            className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </header>

        <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5">
          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:items-center">
            <label className="text-sm font-medium text-slate-700">Course Registration</label>
            <Select value={selectedCourseRegistration} onValueChange={setSelectedCourseRegistration}>
              <SelectTrigger>
                <SelectValue placeholder="Select course registration" />
              </SelectTrigger>
              <SelectContent>
                {courseRegistrations.map((course) => (
                  <SelectItem key={course} value={course}>
                    {course}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Name of Applicant</th>
                <th className="px-4 py-3 font-semibold">DOB</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Qualification</th>
                <th className="px-4 py-3 font-semibold">Marks Obtained</th>
                <th className="px-4 py-3 font-semibold">Total Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredApplicants.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={6}>
                    No applicants found for the selected course registration.
                  </td>
                </tr>
              ) : (
                filteredApplicants.map((applicant) => (
                  <tr key={`${applicant.name}-${applicant.dob}`} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 font-medium text-slate-700">{applicant.name}</td>
                    <td className="px-4 py-3 text-slate-600">{applicant.dob}</td>
                    <td className="px-4 py-3 text-slate-600">{applicant.category}</td>
                    <td className="px-4 py-3 text-slate-600">{applicant.qualification}</td>
                    <td className="px-4 py-3 text-slate-600">{applicant.marksObtained}</td>
                    <td className="px-4 py-3 text-slate-600">{applicant.totalMarks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ApplicantsList;
