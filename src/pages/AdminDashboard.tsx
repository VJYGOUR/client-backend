import React, { useState } from 'react';
import { Users, CreditCard, FileCheck, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '../components/ui/select';
import AppHeader from '@/components/AppHeader';

const AdminDashboard = () => {
  const [selectedCourseRegistration, setSelectedCourseRegistration] = useState('');

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-indigo-900 text-white hidden md:flex flex-col">
          <div className="p-6 text-xl font-bold border-b border-indigo-800">
            MUCC Admin
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <a href="#" className="flex items-center p-3 bg-indigo-800 rounded-lg">
              <Users className="mr-3 h-5 w-5" /> Dashboard
            </a>
            <a href="#" className="flex items-center p-3 hover:bg-indigo-800 rounded-lg transition">
              <FileCheck className="mr-3 h-5 w-5" /> Verifications
            </a>
            <a href="#" className="flex items-center p-3 hover:bg-indigo-800 rounded-lg transition">
              <CreditCard className="mr-3 h-5 w-5" /> Payments
            </a>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-8">
          <header className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-slate-800">Admissions Overview</h1>
            <div className="flex items-center gap-3">
              <Link
                to="/applicants"
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
              >
                Applicants List
              </Link>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
                Export Final List
              </button>
            </div>
          </header>

          <div className="mb-8 max-w-md flex items-center gap-4">
            <label className="text-sm font-medium text-slate-700 whitespace-nowrap">Course Registrations</label>
            <Select value={selectedCourseRegistration} onValueChange={setSelectedCourseRegistration}>
              <SelectTrigger>
                <SelectValue placeholder="Select course registration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="B.Com. [1st Year]">B.Com. [1st Year]</SelectItem>
                <SelectItem value="B.Com. [2nd Year]">B.Com. [2nd Year]</SelectItem>
                <SelectItem value="B.Com. [3rd Year]">B.Com. [3rd Year]</SelectItem>
                <SelectItem value="M.Com. [1st Year]">M.Com. [1st Year]</SelectItem>
                <SelectItem value="M.Com. [2nd Year]">M.Com. [2nd Year]</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Link to="/applicants" className="block">
              <StatCard title="Total Applicants" value="1,240" icon={<Users className="text-blue-600"/>} bgColor="bg-blue-50" />
            </Link>
            <StatCard title="Revenue (₹)" value="1,33,275" icon={<CreditCard className="text-green-600"/>} bgColor="bg-green-50" />
            <StatCard title="Pending Review" value="45" icon={<AlertCircle className="text-amber-600"/>} bgColor="bg-amber-50" />
            <StatCard title="Approved" value="890" icon={<FileCheck className="text-emerald-600"/>} bgColor="bg-emerald-50" />
          </div>

          {/* Analytics & Table Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Applications Table */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-100 font-semibold text-slate-700">Recent Submissions</div>
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-sm uppercase">
                  <tr>
                    <th className="p-4">Applicant</th>
                    <th className="p-4">Program</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <TableRow name="Rahul Sharma" program="B.Com" status="Under Verification" statusColor="text-amber-600 bg-amber-50" />
                  <TableRow name="Anjali Gupta" program="M.Com" status="Approved" statusColor="text-emerald-600 bg-emerald-50" />
                </tbody>
              </table>
            </div>

            {/* Category Distribution Chart Placeholder */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-semibold text-slate-700 mb-4">Category Mix</h3>
              <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-100 rounded-lg">
                [Pie Chart: Gen, OBC, SC/ST]
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

// Sub-components for cleaner code
const StatCard = ({ title, value, icon, bgColor }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
    <div className={`p-3 rounded-lg ${bgColor}`}>{icon}</div>
    <div>
      <p className="text-sm text-slate-500">{title}</p>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
    </div>
  </div>
);

const TableRow = ({ name, program, status, statusColor }) => (
  <tr className="hover:bg-slate-50 transition">
    <td className="p-4 font-medium text-slate-700">{name}</td>
    <td className="p-4 text-slate-600">{program}</td>
    <td className="p-4">
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}>{status}</span>
    </td>
    <td className="p-4">
      <button className="text-indigo-600 hover:underline text-sm font-medium">Verify</button>
    </td>
  </tr>
);

export default AdminDashboard;

