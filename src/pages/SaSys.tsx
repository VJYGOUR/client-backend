import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle } from "lucide-react";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import AppHeader from "@/components/AppHeader";

type CourseRegistrationForm = {
  courseRegistration: string;
  feePaymentStatus: string;
  feeTransactionId: string;
  jaiHindStatus: string;
  rollNumber: string;
  eligibilityNumber: string; 
  MUCCNonMUCCNumber: string;
  hscCollegeName: string;
  hscBoardName: string;
  hscSeatNo: string;
  hscPassingYear: string;
  hscMarksheet: File | null;
  totalMarks: string;
  obtainedMarks: string;
  percentage: string;
  fyCollegeName: string;
  fyUniversityName: string;
  fySem2SeatNumber: string;
  examinationPrn: string;
  fyPassingYear: string;
  fyTotalMarks: string;
  fyObtainedMarks: string;
  fyPercentage: string;
  fyResult: string;
  fySem2Marksheet: File | null;
  syCollegeName: string;
  syUniversityName: string;
  sySem2SeatNumber: string;
  syPassingYear: string;
  syTotalMarks: string;
  syObtainedMarks: string;
  syPercentage: string;
  syResult: string;
  sySem2Marksheet: File | null;
  graduationCollegeName: string;
  graduationUniversityName: string;
  graduationSeatNumber: string;
  graduationPassingYear: string;
  graduationTotalMarks: string;
  graduationObtainedMarks: string;
  graduationPercentage: string;
  graduationMarksheet: File | null;
  fyMcomCollegeName: string;
  fyMcomUniversityName: string;
  fyMcomSem2SeatNumber: string;
  fyMcomPassingYear: string;
  fyMcomTotalMarks: string;
  fyMcomObtainedMarks: string;
  fyMcomPercentage: string;
  fyMcomResult: string;
  fyMcomSem2Marksheet: File | null;
};

type PersonalInfoForm = {
  fullName: string;
  abcAparId: string;
  aadharCardNumber: string;
  passportSizePhotograph: File | null;
  mobileContact: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  religion: string;
  caste: string;
  category: string;
  motherTongue: string;
  nationality: string;
  placeOfBirth: string;
  maritalStatus: string;
};

type OtherDetailsForm = {
  rollNumber: string;
  feePaidStatus: string;
  hobbies: string;
  differentlyAbledStatus: string;
  typeOfDisability: string;
  disabilityCertificate: File | null;
  wishToJoinNss: string;
};

type RelativeDetail = {
  relation: "Father" | "Mother" | "Guardian";
  name: string;
  contact: string;
  email: string;
  occupation: string;
  annualIncome: string;
};

type Signatures = {
  date: string;
  place: string;
  time: string;
  studentSignature: string;
  parentSignature: string;
  receivingClerkSignature: string;
};

const totalSteps = 4;

const stepperItems = [
  { id: 1, title: "Course Registration" },
  { id: 2, title: "Personal Information" },
  { id: 3, title: "Other Details" },
  { id: 4, title: "Declaration" },
];

const initialCourseRegistrationForm: CourseRegistrationForm = {
  courseRegistration: "",
  feePaymentStatus: "Pending",
  feeTransactionId: "",
  jaiHindStatus: "",
  rollNumber: "",
  eligibilityNumber: "",
  MUCCNonMUCCNumber: "", 
  hscCollegeName: "",
  hscBoardName: "",
  hscSeatNo: "",
  hscPassingYear: "",
  hscMarksheet: null,
  totalMarks: "",
  obtainedMarks: "",
  percentage: "",
  fyCollegeName: "",
  fyUniversityName: "",
  fySem2SeatNumber: "",
  examinationPrn: "",
  fyPassingYear: "",
  fyTotalMarks: "",
  fyObtainedMarks: "",
  fyPercentage: "",
  fyResult: "",
  fySem2Marksheet: null,
  syCollegeName: "",
  syUniversityName: "",
  sySem2SeatNumber: "",
  syPassingYear: "",
  syTotalMarks: "",
  syObtainedMarks: "",
  syPercentage: "",
  syResult: "",
  sySem2Marksheet: null,
  graduationCollegeName: "",
  graduationUniversityName: "",
  graduationSeatNumber: "",
  graduationPassingYear: "",
  graduationTotalMarks: "",
  graduationObtainedMarks: "",
  graduationPercentage: "",
  graduationMarksheet: null,
  fyMcomCollegeName: "",
  fyMcomUniversityName: "",
  fyMcomSem2SeatNumber: "",
  fyMcomPassingYear: "",
  fyMcomTotalMarks: "",
  fyMcomObtainedMarks: "",
  fyMcomPercentage: "",
  fyMcomResult: "",
  fyMcomSem2Marksheet: null,
};

const initialPersonalInfoForm: PersonalInfoForm = {
  fullName: "",
  abcAparId: "",
  aadharCardNumber: "",
  passportSizePhotograph: null,
  mobileContact: "",
  email: "",
  presentAddress: "",
  permanentAddress: "",
  dateOfBirth: "",
  gender: "",
  bloodGroup: "",
  religion: "",
  caste: "",
  category: "",
  motherTongue: "",
  nationality: "",
  placeOfBirth: "",
  maritalStatus: "",
};

const initialOtherDetailsForm: OtherDetailsForm = {
  rollNumber: "",
  feePaidStatus: "",
  hobbies: "",
  differentlyAbledStatus: "No",
  typeOfDisability: "",
  disabilityCertificate: null,
  wishToJoinNss: "",
};

const initialRelativeDetails: RelativeDetail[] = [
  {
    relation: "Father",
    name: "",
    contact: "",
    email: "",
    occupation: "",
    annualIncome: "",
  },
  {
    relation: "Mother",
    name: "",
    contact: "",
    email: "",
    occupation: "",
    annualIncome: "",
  },
  {
    relation: "Guardian",
    name: "",
    contact: "",
    email: "",
    occupation: "",
    annualIncome: "",
  },
];

const initialSignatures: Signatures = {
  date: "",
  place: "",
  time: "",
  studentSignature: "",
  parentSignature: "",
  receivingClerkSignature: "",
};

const SaSys = () => {
  const [step, setStep] = useState(1);
  const [courseRegistrationForm, setCourseRegistrationForm] = useState<CourseRegistrationForm>(
    initialCourseRegistrationForm,
  );
  const [personalInfoForm, setPersonalInfoForm] = useState<PersonalInfoForm>(initialPersonalInfoForm);
  const [otherDetailsForm, setOtherDetailsForm] = useState<OtherDetailsForm>(initialOtherDetailsForm);
  const [relativeDetails, setRelativeDetails] = useState<RelativeDetail[]>(initialRelativeDetails);
  const [signatures, setSignatures] = useState<Signatures>(initialSignatures);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [isSameAddress, setIsSameAddress] = useState(false);

  const handleCourseRegistrationChange = (field: keyof CourseRegistrationForm, value: string) => {
    setCourseRegistrationForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleHscMarksheetChange = (file: File | null) => {
    setCourseRegistrationForm((prev) => ({ ...prev, hscMarksheet: file }));
  };

  const handleFySem2MarksheetChange = (file: File | null) => {
    setCourseRegistrationForm((prev) => ({ ...prev, fySem2Marksheet: file }));
  };

  const handleSySem2MarksheetChange = (file: File | null) => {
    setCourseRegistrationForm((prev) => ({ ...prev, sySem2Marksheet: file }));
  };

  const handleGraduationMarksheetChange = (file: File | null) => {
    setCourseRegistrationForm((prev) => ({ ...prev, graduationMarksheet: file }));
  };

  const handleFyMcomSem2MarksheetChange = (file: File | null) => {
    setCourseRegistrationForm((prev) => ({ ...prev, fyMcomSem2Marksheet: file }));
  };

  const handlePersonalInfoChange = (
    field: Exclude<keyof PersonalInfoForm, "passportSizePhotograph">,
    value: string,
  ) => {
    // If presentAddress changes and isSameAddress is checked, update permanentAddress too
    if (field === "presentAddress" && isSameAddress) {
      setPersonalInfoForm((prev) => ({ ...prev, presentAddress: value, permanentAddress: value }));
    } else if (field === "permanentAddress" && isSameAddress) {
      // Ignore manual changes to permanentAddress if checkbox is checked
      return;
    } else {
      setPersonalInfoForm((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handlePersonalPhotoChange = (file: File | null) => {
    setPersonalInfoForm((prev) => ({ ...prev, passportSizePhotograph: file }));
  };

  const handleOtherDetailsChange = (
    field: Exclude<keyof OtherDetailsForm, "disabilityCertificate">,
    value: string,
  ) => {
    setOtherDetailsForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleDisabilityCertificateChange = (file: File | null) => {
    setOtherDetailsForm((prev) => ({ ...prev, disabilityCertificate: file }));
  };

  const handleRelativeDetailsChange = (
    relation: RelativeDetail["relation"],
    field: Exclude<keyof RelativeDetail, "relation">,
    value: string,
  ) => {
    setRelativeDetails((prev) =>
      prev.map((entry) => (entry.relation === relation ? { ...entry, [field]: value } : entry)),
    );
  };

  const handleSignatureChange = (field: keyof Signatures, value: string) => {
    setSignatures((prev) => ({ ...prev, [field]: value }));
  };

  const isSubmitDisabled = step === totalSteps && !declarationAccepted;

  return (
    <div className="min-h-screen bg-slate-50 pb-8">
      <AppHeader />

      <div className="w-5/6 mx-auto mt-8 p-8 bg-white rounded-2xl shadow-xl border border-slate-100">
        <div className="flex items-center justify-between mb-12">
          {stepperItems.map((item) => (
            <div key={item.id} className="flex flex-col items-center flex-1 relative">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 z-10 ${
                  step >= item.id
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-white border-slate-200 text-slate-400"
                }`}
              >
                {step > item.id ? <CheckCircle className="h-6 w-6" /> : item.id}
              </div>
              <span className={`mt-2 text-xs font-medium ${step >= item.id ? "text-indigo-600" : "text-slate-400"}`}>
                {item.title}
              </span>
              {item.id !== totalSteps && (
                <div
                  className={`absolute top-5 left-1/2 w-full h-0.5 -z-0 ${
                    step > item.id ? "bg-indigo-600" : "bg-slate-100"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

      <div className="min-h-[500px]">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-xl font-bold text-slate-800">Course Registration</h2>

            {/* Row 1: Course Registration dropdown (full width) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Course Registration</label>
                <Select
                  value={courseRegistrationForm.courseRegistration}
                  onValueChange={(value) => handleCourseRegistrationChange("courseRegistration", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select course" />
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
              <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
                <p>
                  <span className="text-base font-semibold text-indigo-700">Fee Payment</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                  <span className="mt-1 text-sm text-indigo-700/80">Amount: Rs. 107.48/-</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                  <button
                      type="button"
                      className="inline-flex items-center mt-3 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition"
                  >
                      Open Fee Payment Link
                  </button>
                </p>
              </div>
            </div>

            {/* Row 2: Fee Payment Status and Transaction ID */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Fee Payment Status</label>
                <Select
                  value={courseRegistrationForm.feePaymentStatus}
                  onValueChange={(value) => handleCourseRegistrationChange("feePaymentStatus", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Transaction ID (if paid)</label>
                <Input
                  placeholder="Enter transaction ID"
                  value={courseRegistrationForm.feeTransactionId}
                  onChange={(e) => handleCourseRegistrationChange("feeTransactionId", e.target.value)}
                />
              </div>
            </div>

            {/* Only show the following rows if fee is Paid */}
            {courseRegistrationForm.feePaymentStatus === "Paid" && (
              <>

            {/* Row 3: Conditional fields based on course selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Show Jai Hind / Non Jai Hind only for B Com 1st year */}
              {courseRegistrationForm.courseRegistration === "B.Com. [1st Year]" && (
                <div>
                  <label className="block text-sm font-medium mb-1">Jai Hind / Non Jai Hind</label>
                  <Select
                    value={courseRegistrationForm.jaiHindStatus}
                    onValueChange={(value) => handleCourseRegistrationChange("jaiHindStatus", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Jai Hind">Jai Hind</SelectItem>
                      <SelectItem value="Non Jai Hind">Non Jai Hind</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Show Eligibility Number for B Com 2nd Year, B Com 3rd year, or M Com 2nd year */}
              {["B.Com. [2nd Year]", "B.Com. [3rd Year]", "M.Com. [2nd Year]"].includes(courseRegistrationForm.courseRegistration) && (
                <div>
                  <label className="block text-sm font-medium mb-1">Eligibility Number</label>
                  <Input
                    placeholder="Enter eligibility number"
                    value={courseRegistrationForm.eligibilityNumber}
                    onChange={(e) => handleCourseRegistrationChange("eligibilityNumber", e.target.value)}
                  />
                </div>
              )}

              {/* Show MUCC / Non MUCC only for M Com 1st year */}
              {courseRegistrationForm.courseRegistration === "M.Com. [1st Year]" && (
                <div>
                  <label className="block text-sm font-medium mb-1">MUCC / Non MUCC</label>
                  <Input
                    placeholder="Enter MUCC/Non MUCC"
                    value={courseRegistrationForm.MUCCNonMUCCNumber}
                    onChange={(e) => handleCourseRegistrationChange("MUCCNonMUCCNumber", e.target.value)}
                  />
                </div>
              )}

              {/* Roll Number is always shown */}
              <div>
                <label className="block text-sm font-medium mb-1">Roll Number</label>
                <Input
                  placeholder="Enter roll number"
                  value={courseRegistrationForm.rollNumber}
                  onChange={(e) => handleCourseRegistrationChange("rollNumber", e.target.value)}
                />
              </div>
            </div>

            {/* Show HSC College Name and HSC Seat No for B Com 1st year */}
            {courseRegistrationForm.courseRegistration === "B.Com. [1st Year]" && (
              <>
                {/* Row 4: HSC College Name and HSC Board Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">HSC College Name</label>
                    <Input
                      placeholder="Enter HSC college name"
                      value={courseRegistrationForm.hscCollegeName}
                      onChange={(e) => handleCourseRegistrationChange("hscCollegeName", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">HSC Board Name</label>
                    <Input
                      placeholder="Enter HSC board name"
                      value={courseRegistrationForm.hscBoardName}
                      onChange={(e) => handleCourseRegistrationChange("hscBoardName", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 5: HSC Seat No, HSC Passing Year, and HSC Marksheet Upload */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">HSC Seat No</label>
                    <Input
                      placeholder="Enter HSC seat number"
                      value={courseRegistrationForm.hscSeatNo}
                      onChange={(e) => handleCourseRegistrationChange("hscSeatNo", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">HSC Passing Year</label>
                    <Input
                      placeholder="Enter HSC passing year"
                      value={courseRegistrationForm.hscPassingYear}
                      onChange={(e) => handleCourseRegistrationChange("hscPassingYear", e.target.value)}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Upload HSC Marksheet in PDF Format (Should not be greater than 1 MB)</label>
                    <Input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleHscMarksheetChange(e.target.files?.[0] ?? null)}
                    />
                    {courseRegistrationForm.hscMarksheet && (
                      <p className="text-xs text-slate-500 mt-1">Selected: {courseRegistrationForm.hscMarksheet.name}</p>
                    )}
                  </div>
                </div>

                {/* Row 6: Total Marks, Obtained Marks, and Percentage */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Total Marks</label>
                    <Input
                      placeholder="Enter total marks"
                      value={courseRegistrationForm.totalMarks}
                      onChange={(e) => handleCourseRegistrationChange("totalMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Obtained Marks</label>
                    <Input
                      placeholder="Enter obtained marks"
                      value={courseRegistrationForm.obtainedMarks}
                      onChange={(e) => handleCourseRegistrationChange("obtainedMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Percentage</label>
                    <Input
                      placeholder="Enter percentage"
                      value={courseRegistrationForm.percentage}
                      onChange={(e) => handleCourseRegistrationChange("percentage", e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Show FY fields for B Com 2nd Year and B Com 3rd year */}
            {["B.Com. [2nd Year]", "B.Com. [3rd Year]"].includes(courseRegistrationForm.courseRegistration) && (
              <>
                {/* Row 7: FY College Name and FY University Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">FY College Name</label>
                    <Input
                      placeholder="Enter FY college name"
                      value={courseRegistrationForm.fyCollegeName}
                      onChange={(e) => handleCourseRegistrationChange("fyCollegeName", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">FY University Name</label>
                    <Input
                      placeholder="Enter FY university name"
                      value={courseRegistrationForm.fyUniversityName}
                      onChange={(e) => handleCourseRegistrationChange("fyUniversityName", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 8: FY Semester two Seat Number, Examination PRN, First Year Passing Year */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">FY Semester two Seat Number</label>
                    <Input
                      placeholder="Enter FY sem 2 seat number"
                      value={courseRegistrationForm.fySem2SeatNumber}
                      onChange={(e) => handleCourseRegistrationChange("fySem2SeatNumber", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Examination PRN</label>
                    <Input
                      placeholder="Enter examination PRN"
                      value={courseRegistrationForm.examinationPrn}
                      onChange={(e) => handleCourseRegistrationChange("examinationPrn", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">First Year Passing Year</label>
                    <Input
                      placeholder="Enter FY passing year"
                      value={courseRegistrationForm.fyPassingYear}
                      onChange={(e) => handleCourseRegistrationChange("fyPassingYear", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 9: FY Total Marks, FY Obtained Marks, FY Percentage */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">FY Total Marks</label>
                    <Input
                      placeholder="Enter FY total marks"
                      value={courseRegistrationForm.fyTotalMarks}
                      onChange={(e) => handleCourseRegistrationChange("fyTotalMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">FY Obtained Marks</label>
                    <Input
                      placeholder="Enter FY obtained marks"
                      value={courseRegistrationForm.fyObtainedMarks}
                      onChange={(e) => handleCourseRegistrationChange("fyObtainedMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">FY Percentage</label>
                    <Input
                      placeholder="Enter FY percentage"
                      value={courseRegistrationForm.fyPercentage}
                      onChange={(e) => handleCourseRegistrationChange("fyPercentage", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 10: Result and FY Sem 2 Marksheet Upload */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Result: Pass/Fail with A T K T :</label>
                    <Select
                      value={courseRegistrationForm.fyResult}
                      onValueChange={(value) => handleCourseRegistrationChange("fyResult", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pass">Pass</SelectItem>
                        <SelectItem value="Fail">Fail</SelectItem>
                        <SelectItem value="Pass with ATKT">Pass with ATKT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Upload First Year Sem 2 Marksheet in PDF Format (Should not be greater than 500 kb)</label>
                    <Input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleFySem2MarksheetChange(e.target.files?.[0] ?? null)}
                    />
                    {courseRegistrationForm.fySem2Marksheet && (
                      <p className="text-xs text-slate-500 mt-1">Selected: {courseRegistrationForm.fySem2Marksheet.name}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Show SY fields for B Com 3rd year */}
            {courseRegistrationForm.courseRegistration === "B.Com. [3rd Year]" && (
              <>
                {/* Row 11: SY College Name and SY University Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">SY College Name</label>
                    <Input
                      placeholder="Enter SY college name"
                      value={courseRegistrationForm.syCollegeName}
                      onChange={(e) => handleCourseRegistrationChange("syCollegeName", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">SY University Name</label>
                    <Input
                      placeholder="Enter SY university name"
                      value={courseRegistrationForm.syUniversityName}
                      onChange={(e) => handleCourseRegistrationChange("syUniversityName", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 12: SY Semester two Seat Number and SY Passing Year */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">SY Semester two Seat Number</label>
                    <Input
                      placeholder="Enter SY sem 2 seat number"
                      value={courseRegistrationForm.sySem2SeatNumber}
                      onChange={(e) => handleCourseRegistrationChange("sySem2SeatNumber", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">SY Passing Year</label>
                    <Input
                      placeholder="Enter SY passing year"
                      value={courseRegistrationForm.syPassingYear}
                      onChange={(e) => handleCourseRegistrationChange("syPassingYear", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 13: SY Total Marks, SY Obtained Marks, SY Percentage */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">SY Total Marks</label>
                    <Input
                      placeholder="Enter SY total marks"
                      value={courseRegistrationForm.syTotalMarks}
                      onChange={(e) => handleCourseRegistrationChange("syTotalMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">SY Obtained Marks</label>
                    <Input
                      placeholder="Enter SY obtained marks"
                      value={courseRegistrationForm.syObtainedMarks}
                      onChange={(e) => handleCourseRegistrationChange("syObtainedMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">SY Percentage</label>
                    <Input
                      placeholder="Enter SY percentage"
                      value={courseRegistrationForm.syPercentage}
                      onChange={(e) => handleCourseRegistrationChange("syPercentage", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 14: SY Result and SY Sem 2 Marksheet Upload */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Result: SY Pass/Fail with A T K T :</label>
                    <Select
                      value={courseRegistrationForm.syResult}
                      onValueChange={(value) => handleCourseRegistrationChange("syResult", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pass">Pass</SelectItem>
                        <SelectItem value="Fail">Fail</SelectItem>
                        <SelectItem value="Pass with ATKT">Pass with ATKT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Upload Second Year Sem 2 Marksheet in PDF Format (Should not be greater than 500 kb)</label>
                    <Input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleSySem2MarksheetChange(e.target.files?.[0] ?? null)}
                    />
                    {courseRegistrationForm.sySem2Marksheet && (
                      <p className="text-xs text-slate-500 mt-1">Selected: {courseRegistrationForm.sySem2Marksheet.name}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Show Graduation fields for M Com 1st year */}
            {courseRegistrationForm.courseRegistration === "M.Com. [1st Year]" && (
              <>
                {/* Row 15: Graduation College Name and Graduation University Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Graduation College Name</label>
                    <Input
                      placeholder="Enter graduation college name"
                      value={courseRegistrationForm.graduationCollegeName}
                      onChange={(e) => handleCourseRegistrationChange("graduationCollegeName", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Graduation University Name</label>
                    <Input
                      placeholder="Enter graduation university name"
                      value={courseRegistrationForm.graduationUniversityName}
                      onChange={(e) => handleCourseRegistrationChange("graduationUniversityName", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 16: Graduation Seat Number and Graduation Passing Year */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Graduation Seat Number</label>
                    <Input
                      placeholder="Enter graduation seat number"
                      value={courseRegistrationForm.graduationSeatNumber}
                      onChange={(e) => handleCourseRegistrationChange("graduationSeatNumber", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Graduation Passing Year</label>
                    <Input
                      placeholder="Enter graduation passing year"
                      value={courseRegistrationForm.graduationPassingYear}
                      onChange={(e) => handleCourseRegistrationChange("graduationPassingYear", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 17: Graduation Total Marks, Graduation Obtained Marks, Graduation Percentage */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Graduation Total Marks</label>
                    <Input
                      placeholder="Enter graduation total marks"
                      value={courseRegistrationForm.graduationTotalMarks}
                      onChange={(e) => handleCourseRegistrationChange("graduationTotalMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Graduation Obtained Marks</label>
                    <Input
                      placeholder="Enter graduation obtained marks"
                      value={courseRegistrationForm.graduationObtainedMarks}
                      onChange={(e) => handleCourseRegistrationChange("graduationObtainedMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Graduation Percentage</label>
                    <Input
                      placeholder="Enter graduation percentage"
                      value={courseRegistrationForm.graduationPercentage}
                      onChange={(e) => handleCourseRegistrationChange("graduationPercentage", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 18: Graduation Marksheet Upload */}
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Upload Graduation Marksheet in PDF Format (Should not be greater than 500 kb)</label>
                    <Input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleGraduationMarksheetChange(e.target.files?.[0] ?? null)}
                    />
                    {courseRegistrationForm.graduationMarksheet && (
                      <p className="text-xs text-slate-500 mt-1">Selected: {courseRegistrationForm.graduationMarksheet.name}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Show FY MCOM fields for M Com 2nd year */}
            {courseRegistrationForm.courseRegistration === "M.Com. [2nd Year]" && (
              <>
                {/* Row 19: FY MCOM College Name and FY MCOM University Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">FY MCOM College Name</label>
                    <Input
                      placeholder="Enter FY MCOM college name"
                      value={courseRegistrationForm.fyMcomCollegeName}
                      onChange={(e) => handleCourseRegistrationChange("fyMcomCollegeName", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">FY MCOM University Name</label>
                    <Input
                      placeholder="Enter FY MCOM university name"
                      value={courseRegistrationForm.fyMcomUniversityName}
                      onChange={(e) => handleCourseRegistrationChange("fyMcomUniversityName", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 20: FY MCOM Semester two Seat Number and FY MCOM Passing Year */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">FY MCOM Semester two Seat Number</label>
                    <Input
                      placeholder="Enter FY MCOM sem 2 seat number"
                      value={courseRegistrationForm.fyMcomSem2SeatNumber}
                      onChange={(e) => handleCourseRegistrationChange("fyMcomSem2SeatNumber", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">FY MCOM Passing Year</label>
                    <Input
                      placeholder="Enter FY MCOM passing year"
                      value={courseRegistrationForm.fyMcomPassingYear}
                      onChange={(e) => handleCourseRegistrationChange("fyMcomPassingYear", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 21: FY MCOM Total Marks, FY MCOM Obtained Marks, FY MCOM Percentage */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">FY MCOM Total Marks</label>
                    <Input
                      placeholder="Enter FY MCOM total marks"
                      value={courseRegistrationForm.fyMcomTotalMarks}
                      onChange={(e) => handleCourseRegistrationChange("fyMcomTotalMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">FY MCOM Obtained Marks</label>
                    <Input
                      placeholder="Enter FY MCOM obtained marks"
                      value={courseRegistrationForm.fyMcomObtainedMarks}
                      onChange={(e) => handleCourseRegistrationChange("fyMcomObtainedMarks", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">FY MCOM Percentage</label>
                    <Input
                      placeholder="Enter FY MCOM percentage"
                      value={courseRegistrationForm.fyMcomPercentage}
                      onChange={(e) => handleCourseRegistrationChange("fyMcomPercentage", e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 22: FY MCOM Result and FY MCOM Sem 2 Marksheet Upload */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Result: Pass/Fail with A T K T :</label>
                    <Select
                      value={courseRegistrationForm.fyMcomResult}
                      onValueChange={(value) => handleCourseRegistrationChange("fyMcomResult", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pass">Pass</SelectItem>
                        <SelectItem value="Fail">Fail</SelectItem>
                        <SelectItem value="Pass with ATKT">Pass with ATKT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Upload First Year MCOM Sem 2 Marksheet in PDF Format (Should not be greater than 500 kb)</label>
                    <Input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleFyMcomSem2MarksheetChange(e.target.files?.[0] ?? null)}
                    />
                    {courseRegistrationForm.fyMcomSem2Marksheet && (
                      <p className="text-xs text-slate-500 mt-1">Selected: {courseRegistrationForm.fyMcomSem2Marksheet.name}</p>
                    )}
                  </div>
                </div>
              </>
            )}

              </>
            )}

          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-xl font-bold text-slate-800">Personal Information</h2>



            {/* Two-column layout: left for fields, right for photo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left: fields */}
              <div className="md:col-span-2 space-y-4">
                {/* Row 1: Full Name */}
                <div>
                  <label className="block text-sm font-medium mb-1">Full Name</label>
                  <Input
                    placeholder="Enter full name"
                    value={personalInfoForm.fullName}
                    onChange={(e) => handlePersonalInfoChange("fullName", e.target.value)}
                  />
                </div>
                {/* Row 2: Date of Birth and Aadhar Card Number */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Date of Birth</label>
                    <Input
                      type="date"
                      value={personalInfoForm.dateOfBirth}
                      onChange={(e) => handlePersonalInfoChange("dateOfBirth", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Aadhar Card Number</label>
                    <Input
                      placeholder="12-digit Aadhar number"
                      value={personalInfoForm.aadharCardNumber}
                      onChange={(e) => handlePersonalInfoChange("aadharCardNumber", e.target.value)}
                    />
                  </div>
                </div>
                {/* Row 3: ABC/APAR ID, Blood Group, Gender */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">ABC/APAR ID</label>
                    <Input
                      placeholder="Enter ABC/APAR ID"
                      value={personalInfoForm.abcAparId}
                      onChange={(e) => handlePersonalInfoChange("abcAparId", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Blood Group</label>
                    <Select value={personalInfoForm.bloodGroup} onValueChange={(value) => handlePersonalInfoChange("bloodGroup", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Gender</label>
                    <Select value={personalInfoForm.gender} onValueChange={(value) => handlePersonalInfoChange("gender", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              {/* Right: photo upload and preview */}
              <div className="flex flex-col items-center justify-start gap-4">
                <label className="block text-sm font-medium mb-1">Passport Size Photograph</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePersonalPhotoChange(e.target.files?.[0] ?? null)}
                />
                {personalInfoForm.passportSizePhotograph && (
                  <img
                    src={URL.createObjectURL(personalInfoForm.passportSizePhotograph)}
                    alt="Passport Preview"
                    className="rounded-lg border w-32 h-32 object-cover"
                  />
                )}
              </div>
            </div>

            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Mobile Contact</label>
                  <Input
                    placeholder="Enter mobile contact"
                    value={personalInfoForm.mobileContact}
                    onChange={(e) => handlePersonalInfoChange("mobileContact", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">E-Mail</label>
                  <Input
                    type="email"
                    placeholder="Enter e-mail"
                    value={personalInfoForm.email}
                    onChange={(e) => handlePersonalInfoChange("email", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Present Address</label>
                  <Textarea
                    placeholder="Enter present address"
                    value={personalInfoForm.presentAddress}
                    onChange={(e) => handlePersonalInfoChange("presentAddress", e.target.value)}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-sm font-medium">Permanent Address</label>
                    <input
                      type="checkbox"
                      id="sameAddress"
                      className="accent-indigo-600"
                      checked={isSameAddress}
                      onChange={(e) => {
                        setIsSameAddress(e.target.checked);
                        if (e.target.checked) {
                          setPersonalInfoForm((prev) => ({ ...prev, permanentAddress: prev.presentAddress }));
                        }
                      }}
                    />
                    <label htmlFor="sameAddress" className="text-sm select-none">same as present address</label>
                  </div>
                  <Textarea
                    placeholder="Enter permanent address"
                    value={personalInfoForm.permanentAddress}
                    onChange={(e) => handlePersonalInfoChange("permanentAddress", e.target.value)}
                    disabled={isSameAddress}
                  />
                </div>
              </div>
            </div>

            {/* Bottom rows: Religion, Caste, Category */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Religion</label>
                <Select value={personalInfoForm.religion} onValueChange={(value) => handlePersonalInfoChange("religion", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select religion" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Hindu">Hindu</SelectItem>
                    <SelectItem value="Muslim">Muslim</SelectItem>
                    <SelectItem value="Sikh">Sikh</SelectItem>
                    <SelectItem value="Christian">Christian</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Caste</label>
                <Select value={personalInfoForm.caste} onValueChange={(value) => handlePersonalInfoChange("caste", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select caste" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="OBC">OBC</SelectItem>
                    <SelectItem value="SC">SC</SelectItem>
                    <SelectItem value="ST">ST</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <Select value={personalInfoForm.category} onValueChange={(value) => handlePersonalInfoChange("category", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="EWS">EWS</SelectItem>
                    <SelectItem value="OBC">OBC</SelectItem>
                    <SelectItem value="SC">SC</SelectItem>
                    <SelectItem value="ST">ST</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Bottom row: Mother Tongue, Nationality, Place of Birth, Marital Status */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Mother Tongue</label>
                <Input
                  placeholder="Enter mother tongue"
                  value={personalInfoForm.motherTongue}
                  onChange={(e) => handlePersonalInfoChange("motherTongue", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Nationality</label>
                <Select
                  value={personalInfoForm.nationality}
                  onValueChange={(value) => handlePersonalInfoChange("nationality", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select nationality" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Indian">Indian</SelectItem>
                    <SelectItem value="NRI">NRI</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Place of Birth</label>
                <Input
                  placeholder="Enter place of birth"
                  value={personalInfoForm.placeOfBirth}
                  onChange={(e) => handlePersonalInfoChange("placeOfBirth", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Marital Status</label>
                <Select
                  value={personalInfoForm.maritalStatus}
                  onValueChange={(value) => handlePersonalInfoChange("maritalStatus", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select marital status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Single">Single</SelectItem>
                    <SelectItem value="Married">Married</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-xl font-bold text-slate-800">Other Details</h2>

            {/* First row: Hobbies and Wish to Join NSS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Hobbies</label>
                <Input
                  placeholder="Enter hobbies"
                  value={otherDetailsForm.hobbies}
                  onChange={(e) => handleOtherDetailsChange("hobbies", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Wish to Join NSS</label>
                <Select value={otherDetailsForm.wishToJoinNss} onValueChange={(value) => handleOtherDetailsChange("wishToJoinNss", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select choice" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Second row: Differently Abled Status, Type of Disability (conditional), Disability Certificate Upload */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Differently Abled Status</label>
                <Select
                  value={otherDetailsForm.differentlyAbledStatus}
                  onValueChange={(value) => handleOtherDetailsChange("differentlyAbledStatus", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {otherDetailsForm.differentlyAbledStatus === "Yes" && (
                <div>
                  <label className="block text-sm font-medium mb-1">Type of Disability</label>
                  <Select
                    value={otherDetailsForm.typeOfDisability}
                    onValueChange={(value) => handleOtherDetailsChange("typeOfDisability", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type of disability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Physical Disability">Physical Disability</SelectItem>
                      <SelectItem value="Visual Impairment">Visual Impairment</SelectItem>
                      <SelectItem value="Hearing Impairment">Hearing Impairment</SelectItem>
                      <SelectItem value="Intellectual Disability">Intellectual Disability</SelectItem>
                      <SelectItem value="Learning Disability">Learning Disability</SelectItem>
                      <SelectItem value="Mental Illness">Mental Illness</SelectItem>
                      <SelectItem value="Multiple Disabilities">Multiple Disabilities</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className={otherDetailsForm.differentlyAbledStatus === "Yes" ? "" : "md:col-span-2"}>
                <label className="block text-sm font-medium mb-1">Disability Certificate Upload</label>
                <Input
                  type="file"
                  onChange={(e) => handleDisabilityCertificateChange(e.target.files?.[0] ?? null)}
                />
                {otherDetailsForm.disabilityCertificate && (
                  <p className="text-xs text-slate-500 mt-1">Selected: {otherDetailsForm.disabilityCertificate.name}</p>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-slate-800">Father, Mother and Guardian Details</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-sm min-w-[820px]">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="text-left px-3 py-2 font-semibold">Relation</th>
                      <th className="text-left px-3 py-2 font-semibold">Name</th>
                      <th className="text-left px-3 py-2 font-semibold">Contact</th>
                      <th className="text-left px-3 py-2 font-semibold">E-mail</th>
                      <th className="text-left px-3 py-2 font-semibold">Occupation</th>
                      <th className="text-left px-3 py-2 font-semibold">Annual Income</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relativeDetails.map((entry) => (
                      <tr key={entry.relation} className="border-t border-slate-100">
                        <td className="px-3 py-2 font-medium text-slate-700">{entry.relation}</td>
                        <td className="px-3 py-2">
                          <Input
                            value={entry.name}
                            onChange={(e) => handleRelativeDetailsChange(entry.relation, "name", e.target.value)}
                            placeholder={`Enter ${entry.relation.toLowerCase()} name`}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            value={entry.contact}
                            onChange={(e) => handleRelativeDetailsChange(entry.relation, "contact", e.target.value)}
                            placeholder="Contact"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="email"
                            value={entry.email}
                            onChange={(e) => handleRelativeDetailsChange(entry.relation, "email", e.target.value)}
                            placeholder="E-mail"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            value={entry.occupation}
                            onChange={(e) => handleRelativeDetailsChange(entry.relation, "occupation", e.target.value)}
                            placeholder="Occupation"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            value={entry.annualIncome}
                            onChange={(e) => handleRelativeDetailsChange(entry.relation, "annualIncome", e.target.value)}
                            placeholder="Annual income"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-xl font-bold text-slate-800">Declaration by Students and Signatures</h2>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
              <p className="text-sm leading-6 text-slate-700">
                I, the undersigned, hereby declare that I have carefully read and understood all the rules and regulations
                of the college as stated above. I fully accept and agree to abide by these rules throughout my period of
                study. I understand that maintaining a minimum of 75% attendance, always wearing my identity card on
                campus, appearing for all examinations, and following all academic and disciplinary requirements are
                mandatory.
              </p>

              <p className="text-sm leading-6 text-slate-700">
                I acknowledge that failure to comply with these rules may result in disciplinary action, penalties, or
                even cancellation of my term or admission, depending on the severity of the violation. I also accept my
                responsibility to stay informed about notices displayed by the college, to protect and respect college
                property and to uphold the cleanliness, discipline, and decorum of the institution. I understand that
                acts such as ragging, smoking on campus, unauthorized use of mobile phones and damage to college property
                are serious offenses and will lead to strict action as per college policy and law.
              </p>

              <p className="text-sm leading-6 text-slate-700">
                I further commit in keeping the college informed of any changes in my contact information and in
                maintaining open communication with my parents or guardians regarding my academic performance and conduct.
              </p>

              <p className="text-sm leading-6 text-slate-700 font-medium">
                By signing this declaration, I pledge to honour the values of the institution and to contribute positively
                to the college community. I will conduct myself responsibly and respectfully, always upholding the
                reputation and dignity of the college.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-800">Declaration Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Date</label>
                  <Input
                    type="date"
                    value={signatures.date}
                    onChange={(e) => handleSignatureChange("date", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Place</label>
                  <Input
                    placeholder="Enter place"
                    value={signatures.place}
                    onChange={(e) => handleSignatureChange("place", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Time</label>
                  <Input
                    type="time"
                    value={signatures.time}
                    onChange={(e) => handleSignatureChange("time", e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-800">Signatures</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Student Signature</label>
                  <Input
                    placeholder="Enter student signature"
                    value={signatures.studentSignature}
                    onChange={(e) => handleSignatureChange("studentSignature", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Parent Signature</label>
                  <Input
                    placeholder="Enter parent signature"
                    value={signatures.parentSignature}
                    onChange={(e) => handleSignatureChange("parentSignature", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Receiving Clerk Signature</label>
                  <Input
                    placeholder="Enter receiving clerk signature"
                    value={signatures.receivingClerkSignature}
                    onChange={(e) => handleSignatureChange("receivingClerkSignature", e.target.value)}
                  />
                </div>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-indigo-200 bg-indigo-50 p-4">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-indigo-600"
                checked={declarationAccepted}
                onChange={(e) => setDeclarationAccepted(e.target.checked)}
              />
              <span className="text-sm text-slate-700">
                I have read and accepted the declaration and agree to comply with all institutional rules.
              </span>
            </label>
          </div>
        )}
      </div>

      <div className="mt-12 flex justify-between border-t pt-6">
        <button
          type="button"
          onClick={() => setStep((current) => Math.max(1, current - 1))}
          disabled={step === 1}
          className="flex items-center px-6 py-2 text-slate-600 font-medium disabled:opacity-30"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </button>

        <button
          type="button"
          onClick={() => setStep((current) => Math.min(totalSteps, current + 1))}
          disabled={isSubmitDisabled}
          className={`flex items-center px-8 py-2 bg-indigo-600 text-white rounded-lg font-bold transition ${
            isSubmitDisabled ? "cursor-not-allowed opacity-50" : "hover:bg-indigo-700 shadow-lg shadow-indigo-200"
          }`}
        >
          {step === totalSteps ? "Submit Registration" : "Next Step"}
          <ArrowRight className="ml-2 h-4 w-4" />
        </button>
      </div>
      </div>
    </div>
  );
};

export default SaSys;
