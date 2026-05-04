import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MasterTypes from "./pages/MasterTypes";
import Types from "./pages/Types";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/AdminDashboard";
import SaSys from "./pages/SaSys";
import ApplicantsList from "./pages/ApplicantsList";
import CategoryTypeValues from "./pages/CategoryTypeValues";
import Registrations from "@/pages/Registrations";
import AppPage from "./pages/AppPage";
import ApplicationPdfDownload from "./pages/ApplicationPdfDownload";
import AdmissionsReport from "./pages/AdmissionsReport";
import Courses from "./pages/Courses";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/master-types" element={<MasterTypes />} />
          <Route path="/category-type-values" element={<CategoryTypeValues />} />
          <Route path="/types/:masterTypeId" element={<Types />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/applicants" element={<ApplicantsList />} />
          <Route path="/sa-sys" element={<SaSys />} />
          <Route path="/registrations" element={<Registrations />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/admissions-report" element={<AdmissionsReport />} />
          <Route path="/app/:applicationId" element={<AppPage />} />
          <Route path="/app/:applicationId/pdf" element={<ApplicationPdfDownload />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
