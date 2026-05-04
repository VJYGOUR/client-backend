import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import AppHeader from "@/components/AppHeader";
import { supabase } from "@/integrations/supabase/client";
import { AuthSessionStore } from "@/lib/auth-session";
import { toast } from "sonner";

type CourseRegistrationForm = {
  courseRegistration: string;
  feePaymentStatus: string;
  feeTransactionId: string;
  eligibilityNumber: string;
  jaiHindStatus: string;
  rollNumber: string;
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
  signaturePhotograph: File | null;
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
  casteCertificate: File | null;
  hobbies: string;
  wishToJoinNss: string;
  differentlyAbledStatus: string;
  typeOfDisability: string;
  disabilityCertificate: File | null;
  motherTongue: string;
  nationality: string;
  placeOfBirth: string;
  maritalStatus: string;
  eligibilityNumber: string;
};

type OtherDetailsForm = {
  rollNumber: string;
  feePaidStatus: string;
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

type VwApplicationRow = {
  id?: string | null;
  application_id?: string | null;
  created_by?: string | null;
  registration_id?: number | null;
  registration_name?: string | null;
  course_name?: string | null;
  name?: string | null;
  registration_year?: number | null;
  year?: number | null;
};

type VwCategoryValueRow = {
  category_name: string | null;
  value_id: number | null;
  value_name: string | null;
};

type ApplicationFormRow = {
  id: string;
  paystatus: boolean | null;
  paytranid: string | null;
  full_name: string | null;
  dob: string | null;
  birthplace: string | null;
  nationality: string | null;
  maritalstatus: string | null;
  aadhar: string | null;
  apar: string | null;
  blood: string | null;
  gender: string | null;
  mobile: string | null;
  email: string | null;
  presentaddress: string | null;
  sameaddress: boolean | null;
  permaddress: string | null;
  religion: string | null;
  caste: string | null;
  category: string | null;
  hobby: string | null;
  nss: string | null;
  diffabled: string | null;
  distype: string | null;
  passportphotourl: string | null;
  signatureurl: string | null;
  discerturl: string | null;
  casteurl: string | null;
  decdate: string | null;
  decplace: string | null;
  dectime: string | null;
  declaration: boolean | string | null;
  eligibilitynumber: string | null;
};

type ApplicantRelationRow = {
  relation: string | null;
  name: string | null;
  contact: string | null;
  email: string | null;
  occupation: string | null;
  income: string | null;
};

type EduHistoryRow = {
  id: number;
  application_id: string | null;
  jaihind: boolean | null;
  mucc: boolean | null;
  course: string | null;
  rollnumber: string | null;
  university: string | null;
  college: string | null;
  board: string | null;
  seat: string | null;
  examprn: string | null;
  passingyear: string | null;
  totalmarks: string | null;
  obtainedmarks: string | null;
  percentage: string | null;
  result: string | null;
  marksheeturl: string | null;
};

type EduHistoryCourseKey =
  | "hsc"
  | "fy_bcom"
  | "sy_bcom"
  | "graduation"
  | "fy_mcom";

type MarksheetFormField =
  | "hscMarksheet"
  | "fySem2Marksheet"
  | "sySem2Marksheet"
  | "graduationMarksheet"
  | "fyMcomSem2Marksheet";

const MAX_IMAGE_SIZE_BYTES = 1024 * 1024;
const MAX_MARKSHEET_SIZE_BYTES = 500 * 1024;
const S3_ACCESS_KEY_ID = (
  typeof __S3_ACCESS_KEY_ID__ === "string" ? __S3_ACCESS_KEY_ID__ : ""
).trim();
const S3_SECRET_ACCESS_KEY = (
  typeof __S3_SECRET_ACCESS_KEY__ === "string" ? __S3_SECRET_ACCESS_KEY__ : ""
).trim();
const S3_BUCKET_NAME = (
  typeof __S3_BUCKET_NAME__ === "string" ? __S3_BUCKET_NAME__ : ""
).trim();
const S3_REGION = (
  typeof __S3_REGION__ === "string" ? __S3_REGION__ : ""
).trim();
const S3_ENDPOINT = (
  typeof __S3_ENDPOINT__ === "string" ? __S3_ENDPOINT__ : ""
).trim();
const S3_PUBLIC_BASE_URL = (
  typeof __S3_PUBLIC_BASE_URL__ === "string" ? __S3_PUBLIC_BASE_URL__ : ""
).trim();
const S3_FORCE_PATH_STYLE =
  (typeof __S3_FORCE_PATH_STYLE__ === "string" ? __S3_FORCE_PATH_STYLE__ : "")
    .trim()
    .toLowerCase() === "true";
const S3_DEFAULT_REGION = "auto";
const RAZORPAY_CREATE_ORDER_API = (
  import.meta.env.VITE_RAZORPAY_CREATE_ORDER_API ??
  import.meta.env.RAZORPAY_SERVER_PORT + "/api/razorpay"
).trim();
const RAZORPAY_VERIFY_PAYMENT_API = (
  import.meta.env.VITE_RAZORPAY_VERIFY_PAYMENT_API ?? "/api/razorpay/verify"
).trim();
const RAZORPAY_KEY_ID = (import.meta.env.VITE_RAZORPAY_KEY_ID ?? "").trim();
console.log(RAZORPAY_CREATE_ORDER_API);
const resolveRazorpayServerApi = (
  configuredUrl: string,
  fallbackPath: string,
): string => {
  const trimmedUrl = configuredUrl.trim();

  if (!trimmedUrl) {
    return fallbackPath;
  }

  if (/^https?:\/\/api\.razorpay\.com/i.test(trimmedUrl)) {
    return fallbackPath;
  }

  return trimmedUrl;
};

let cachedS3Client: S3Client | null = null;

const initializeRazorpay = (): Promise<boolean> =>
  new Promise((resolve) => {
    const razorpayScriptUrl = "https://checkout.razorpay.com/v1/checkout.js";
    const existingScript = document.querySelector(
      `script[src=\"${razorpayScriptUrl}\"]`,
    );

    if (existingScript) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = razorpayScriptUrl;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

type RazorpayCreateOrderResponse = {
  id?: string;
  amount?: number;
  currency?: string;
  error?: string;
  message?: string;
};

type RazorpayPaymentResponse = {
  razorpay_payment_id?: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
};

type RazorpayKeyResponse = {
  keyId?: string;
  message?: string;
};

type RazorpayInstance = {
  open: () => void;
  on?: (event: "payment.failed", handler: (response: unknown) => void) => void;
};

const getFileExtension = (fileName: string): string => {
  const parts = fileName.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "jpg";
};

const normalizeBaseUrl = (value: string): string =>
  value.trim().replace(/\/+$/, "");

const encodeObjectKeyForUrl = (objectKey: string): string =>
  objectKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

const resolveS3PublicBaseUrl = (): string => {
  if (S3_PUBLIC_BASE_URL) {
    return normalizeBaseUrl(S3_PUBLIC_BASE_URL);
  }

  if (S3_ENDPOINT && S3_BUCKET_NAME) {
    return `${normalizeBaseUrl(S3_ENDPOINT)}/${encodeURIComponent(S3_BUCKET_NAME)}`;
  }

  const resolvedRegion = S3_REGION || S3_DEFAULT_REGION;
  return `https://${S3_BUCKET_NAME}.s3.${resolvedRegion}.amazonaws.com`;
};

const getS3Client = (): S3Client => {
  if (cachedS3Client) {
    return cachedS3Client;
  }

  if (
    !S3_ACCESS_KEY_ID ||
    !S3_SECRET_ACCESS_KEY ||
    !S3_BUCKET_NAME ||
    !S3_ENDPOINT
  ) {
    throw new Error("Cloudflare R2 S3 credentials are not configured.");
  }

  const shouldForcePathStyle =
    S3_FORCE_PATH_STYLE ||
    /\.r2\.cloudflarestorage\.com\/?$/i.test(normalizeBaseUrl(S3_ENDPOINT));

  const client = new S3Client({
    region: S3_REGION || S3_DEFAULT_REGION,
    endpoint: S3_ENDPOINT,
    forcePathStyle: shouldForcePathStyle,
    credentials: {
      accessKeyId: S3_ACCESS_KEY_ID,
      secretAccessKey: S3_SECRET_ACCESS_KEY,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
  });

  cachedS3Client = client;
  return cachedS3Client;
};

const uploadFileToS3 = async (
  file: File,
  fileNameBase: string,
  targetFolder: "photo" | "signature" | "discert" | "caste" | "marksheet",
): Promise<string> => {
  const s3Client = getS3Client();

  const fileExtension = getFileExtension(file.name);
  const objectKey = `jhet/${targetFolder}/${fileNameBase}.${fileExtension}`;

  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET_NAME,
        Key: objectKey,
        Body: file,
        ContentType:
          file.type ||
          (fileExtension === "pdf"
            ? "application/pdf"
            : "application/octet-stream"),
      }),
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown S3 upload error.";
    throw new Error(`S3 upload failed: ${errorMessage}`);
  }

  return `${resolveS3PublicBaseUrl()}/${encodeObjectKeyForUrl(objectKey)}`;
};

const getUploadedFileNameFromUrl = (url: string): string => {
  try {
    const parsedUrl = new URL(url);
    const segments = decodeURIComponent(parsedUrl.pathname)
      .split("/")
      .filter(Boolean);
    return segments[segments.length - 1] ?? "";
  } catch {
    return "";
  }
};

const deleteS3File = async (
  url: string,
  targetFolder: "discert" | "caste" | "marksheet",
): Promise<void> => {
  const fileName = getUploadedFileNameFromUrl(url);
  if (!fileName) {
    return;
  }

  const s3Client = getS3Client();
  const objectKey = `jhet/${targetFolder}/${fileName}`;

  try {
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: S3_BUCKET_NAME,
        Key: objectKey,
      }),
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown S3 delete error.";
    throw new Error(`S3 delete failed: ${errorMessage}`);
  }
};

const normalizeGenderFromDb = (value: string | null | undefined): string => {
  const normalized = (value ?? "").trim().toLowerCase();

  if (normalized === "m" || normalized === "male") return "Male";
  if (normalized === "f" || normalized === "female") return "Female";
  if (normalized === "o" || normalized === "other") return "Other";

  return value ?? "";
};

const normalizeGenderForDb = (value: string): string | null => {
  const normalized = value.trim().toLowerCase();

  if (!normalized) return null;
  if (normalized === "male" || normalized === "m") return "M";
  if (normalized === "female" || normalized === "f") return "F";
  if (normalized === "other" || normalized === "o") return "O";

  return value.trim();
};

const normalizeYesNoFromDb = (
  value: string | null | undefined,
  fallback = "",
): string => {
  const normalized = (value ?? "").trim().toLowerCase();

  if (normalized === "yes" || normalized === "y" || normalized === "true")
    return "Yes";
  if (normalized === "no" || normalized === "n" || normalized === "false")
    return "No";

  return value ?? fallback;
};

const normalizeDeclarationFromDb = (
  value: boolean | string | null | undefined,
): boolean => {
  if (typeof value === "boolean") {
    return value;
  }

  const normalized = (value ?? "").trim().toLowerCase();
  return ["true", "t", "yes", "y", "1"].includes(normalized);
};

const resolveCourseRegistrationValue = (
  courseName: string,
  year: number | null,
): string => {
  const normalized = courseName.toLowerCase();

  if (normalized.includes("B.Com.") || normalized.includes("B. Com.")) {
    if (year === 1 || normalized.includes("f.y.")) return "F.Y. B. Com.";
    if (year === 2 || normalized.includes("s.y.")) return "S.Y. B. Com. ";
    if (year === 3 || normalized.includes("t.y.")) return "T.Y. B. Com.";
  }

  if (normalized.includes("m. com") || normalized.includes("m.com")) {
    if (year === 1 || normalized.includes("f.y.")) return "F.Y. M.Com.";
    if (year === 2 || normalized.includes("s.y.")) return "S.Y. M.Com.";
  }

  return year ? `${courseName} (${year})` : courseName;
};

const hasAnyRelativeFieldValue = (row: RelativeDetail): boolean =>
  row.name.trim() !== "" ||
  row.contact.trim() !== "" ||
  row.email.trim() !== "" ||
  row.occupation.trim() !== "" ||
  row.annualIncome.trim() !== "";

const normalizeRelationValue = (
  value: string | null | undefined,
): RelativeDetail["relation"] | null => {
  const normalized = (value ?? "").trim().toLowerCase();

  if (normalized === "father") return "Father";
  if (normalized === "mother") return "Mother";
  if (normalized === "guardian") return "Guardian";

  return null;
};

const calculatePercentage = (total: string, obtained: string): string => {
  const totalValue = Number(total);
  const obtainedValue = Number(obtained);

  if (
    !Number.isFinite(totalValue) ||
    !Number.isFinite(obtainedValue) ||
    totalValue <= 0
  ) {
    return "";
  }

  return ((obtainedValue / totalValue) * 100).toFixed(2);
};

const sanitizeIntegerInput = (value: string): string =>
  value.replace(/\D/g, "");

const sanitizeDecimalInput = (value: string): string => {
  const normalized = value.replace(/[^\d.]/g, "");
  const [integerPart, ...decimalParts] = normalized.split(".");

  if (decimalParts.length === 0) {
    return integerPart;
  }

  const decimal = decimalParts.join("").slice(0, 2);
  return `${integerPart || "0"}.${decimal}`;
};

const totalSteps = 4;

const stepperItems = [
  { id: 1, title: "Course Registration" },
  { id: 2, title: "Personal Details" },
  { id: 3, title: "Academic Details" },
  { id: 4, title: "Declaration" },
];

const initialCourseRegistrationForm: CourseRegistrationForm = {
  courseRegistration: "",
  feePaymentStatus: "pending",
  feeTransactionId: "",
  eligibilityNumber: "",
  jaiHindStatus: "",
  rollNumber: "",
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
  signaturePhotograph: null,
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
  casteCertificate: null,
  hobbies: "",
  wishToJoinNss: "",
  differentlyAbledStatus: "No",
  typeOfDisability: "",
  disabilityCertificate: null,
  motherTongue: "",
  nationality: "",
  placeOfBirth: "",
  maritalStatus: "",
  eligibilityNumber: "",
};

const initialOtherDetailsForm: OtherDetailsForm = {
  rollNumber: "",
  feePaidStatus: "",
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

const AppPage = () => {
  const navigate = useNavigate();
  const { applicationId } = useParams<{ applicationId: string }>();
  const [step, setStep] = useState(1);
  const [courseRegistrationForm, setCourseRegistrationForm] =
    useState<CourseRegistrationForm>(initialCourseRegistrationForm);
  const [personalInfoForm, setPersonalInfoForm] = useState<PersonalInfoForm>(
    initialPersonalInfoForm,
  );
  const [relativeDetails, setRelativeDetails] = useState<RelativeDetail[]>(
    initialRelativeDetails,
  );
  const [signatures, setSignatures] = useState<Signatures>(initialSignatures);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [isSameAddress, setIsSameAddress] = useState(false);
  const [selectedRegistrationCourseName, setSelectedRegistrationCourseName] =
    useState("");
  const [selectedRegistrationYear, setSelectedRegistrationYear] = useState<
    number | null
  >(null);
  const [isLoadingApplication, setIsLoadingApplication] = useState(true);
  const [categoryValues, setCategoryValues] = useState<VwCategoryValueRow[]>(
    [],
  );
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {},
  );
  const [attemptedStep1Next, setAttemptedStep1Next] = useState(false);
  const [attemptedStep2Next, setAttemptedStep2Next] = useState(false);
  const [attemptedStep3Next, setAttemptedStep3Next] = useState(false);
  const [attemptedStep4Submit, setAttemptedStep4Submit] = useState(false);
  const [applicationRecordId, setApplicationRecordId] = useState<string | null>(
    null,
  );
  const [isSavingStep1, setIsSavingStep1] = useState(false);
  const [isSavingStep2, setIsSavingStep2] = useState(false);
  const [isSavingStep3, setIsSavingStep3] = useState(false);
  const [isSubmittingDeclaration, setIsSubmittingDeclaration] = useState(false);
  const [isDeclarationSubmitted, setIsDeclarationSubmitted] = useState(false);
  const [isUploadingPassportPhoto, setIsUploadingPassportPhoto] =
    useState(false);
  const [isUploadingSignaturePhoto, setIsUploadingSignaturePhoto] =
    useState(false);
  const [passportPhotoUrl, setPassportPhotoUrl] = useState("");
  const [signaturePhotoUrl, setSignaturePhotoUrl] = useState("");
  const [isUploadingCasteCertificate, setIsUploadingCasteCertificate] =
    useState(false);
  const [
    isUploadingDisabilityCertificate,
    setIsUploadingDisabilityCertificate,
  ] = useState(false);
  const [isRemovingCasteCertificate, setIsRemovingCasteCertificate] =
    useState(false);
  const [isRemovingDisabilityCertificate, setIsRemovingDisabilityCertificate] =
    useState(false);
  const [casteCertificateUrl, setCasteCertificateUrl] = useState("");
  const [disabilityCertificateUrl, setDisabilityCertificateUrl] = useState("");
  const [marksheetUrls, setMarksheetUrls] = useState<
    Record<EduHistoryCourseKey, string>
  >({
    hsc: "",
    fy_bcom: "",
    sy_bcom: "",
    graduation: "",
    fy_mcom: "",
  });
  const [uploadingMarksheetKey, setUploadingMarksheetKey] =
    useState<EduHistoryCourseKey | null>(null);
  const [removingMarksheetKey, setRemovingMarksheetKey] =
    useState<EduHistoryCourseKey | null>(null);
  const [isInitiatingPayment, setIsInitiatingPayment] = useState(false);

  const persistPaymentSuccess = async (transactionId: string) => {
    const trimmedTransactionId = transactionId.trim();
    if (!trimmedTransactionId) {
      throw new Error("Payment transaction id is missing.");
    }

    const targetRecordId = applicationRecordId ?? applicationId ?? "";
    if (!targetRecordId) {
      throw new Error("Application record not found for payment update.");
    }

    const { data: updatedRows, error } = await supabase
      .from("application")
      .update({
        paystatus: true,
        paytranid: trimmedTransactionId,
      })
      .eq("id", targetRecordId)
      .select("id")
      .limit(1);

    if (error || !updatedRows || updatedRows.length === 0) {
      throw error ?? new Error("Unable to update fee payment details.");
    }

    const updatedRecordId = updatedRows[0]?.id ?? null;
    if (updatedRecordId) {
      setApplicationRecordId(updatedRecordId);
    }

    setCourseRegistrationForm((prev) => ({
      ...prev,
      feePaymentStatus: "paid",
      feeTransactionId: trimmedTransactionId,
    }));
  };

  const handleOpenFeePaymentLink = async () => {
    const targetApplicationId = applicationRecordId ?? applicationId ?? "";
    const createOrderApi = resolveRazorpayServerApi(
      "http://localhost:8787/api/razorpay",
      "/api/razorpay",
    );
    const verifyPaymentApi = resolveRazorpayServerApi(
      RAZORPAY_VERIFY_PAYMENT_API,
      "/api/razorpay/verify",
    );

    if (!targetApplicationId) {
      toast.error("Application record not found for payment.");
      return;
    }

    setIsInitiatingPayment(true);

    try {
      let razorpayKeyId = RAZORPAY_KEY_ID;

      if (!razorpayKeyId) {
        const keyResponse = await fetch(
          "http://localhost:8787/api/razorpay/key",
          { method: "GET" },
        );
        if (keyResponse.status === 502) {
          throw new Error(
            "Payment server is not reachable. Start backend using: npm run dev:server",
          );
        }
        const keyData = (await keyResponse
          .json()
          .catch(() => null)) as RazorpayKeyResponse | null;

        if (!keyResponse.ok || !keyData?.keyId) {
          throw new Error(
            keyData?.message ?? "Razorpay key id is not configured.",
          );
        }

        razorpayKeyId = keyData.keyId;
      }
      console.log(razorpayKeyId);
      const loaded = await initializeRazorpay();
      if (!loaded) {
        toast.error("Razorpay SDK failed to load.");
        return;
      }
      console.log(createOrderApi);
      console.log(
        "Creating Razorpay order for applicationId:",
        targetApplicationId,
        "using API:",
        createOrderApi,
      );
      const createOrderResponse = await fetch(createOrderApi, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationId: targetApplicationId,
        }),
      });

      console.log("Create order response :", createOrderResponse);

      if (createOrderResponse.status === 502) {
        throw new Error(
          "Payment server is not reachable. Start backend using: npm run dev:server",
        );
      }

      const orderData = (await createOrderResponse
        .json()
        .catch(() => null)) as RazorpayCreateOrderResponse | null;

      console.log("Create order response data:", orderData);

      if (
        !createOrderResponse.ok ||
        !orderData?.id ||
        !orderData?.amount ||
        !orderData?.currency
      ) {
        console.error("Failed to create Razorpay order", orderData);
        throw new Error(
          orderData?.message ??
            orderData?.error ??
            "Failed to create Razorpay order.",
        );
      }

      const RazorpayConstructor = (
        window as Window & {
          Razorpay?: new (options: unknown) => RazorpayInstance;
        }
      ).Razorpay;

      if (!RazorpayConstructor) {
        throw new Error("Razorpay SDK is not available.");
      }

      const options = {
        key: razorpayKeyId,
        name: "Manghanmal Udharam College of Commerce",
        description: "Admission Fee Payment",
        currency: orderData.currency,
        amount: orderData.amount,
        order_id: orderData.id,
        notes: {
          applicationId: targetApplicationId,
        },
        prefill: {
          name: personalInfoForm.fullName || undefined,
          email: personalInfoForm.email || undefined,
          contact: personalInfoForm.mobileContact || undefined,
        },
        theme: {
          color: "#4f46e5",
        },
        handler: async (response: RazorpayPaymentResponse) => {
          try {
            console.log("Razorpay payment response received:", response);
            const paymentId = response.razorpay_payment_id ?? "";
            if (!paymentId) {
              throw new Error("Razorpay payment id not returned.");
            }

            const verifyResponse = await fetch(verifyPaymentApi, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                applicationId: targetApplicationId,
                ...response,
              }),
            });
            console.log("Payment verification response:", verifyResponse);

            if (verifyResponse.status === 502) {
              throw new Error(
                "Payment server is not reachable. Start backend using: npm run dev:server",
              );
            }

            if (!verifyResponse.ok) {
              throw new Error("Payment verification failed.");
            }

            await persistPaymentSuccess(paymentId);
            toast.success("Payment successful. Fee status updated to Paid.");
          } catch (error) {
            console.error("Failed to process successful payment", error);
            toast.error(
              "Payment succeeded, but fee details could not be updated automatically.",
            );
          }
        },
      };

      const paymentObject = new RazorpayConstructor(options);

      paymentObject.on?.("payment.failed", () => {
        toast.error("Payment failed. Please try again.");
      });

      paymentObject.open();
    } catch (error) {
      console.error("Failed to open Razorpay checkout", error);
      toast.error("Unable to start Razorpay payment. Please try again.");
    } finally {
      setIsInitiatingPayment(false);
    }
  };

  useEffect(() => {
    const authSession = AuthSessionStore.get();

    if (!authSession?.user.id) {
      navigate("/", { replace: true });
      return;
    }

    if (!applicationId) {
      navigate("/dashboard", { replace: true });
      return;
    }

    const loadApplication = async () => {
      setIsLoadingApplication(true);

      const tryById = await supabase
        .from("vw_application")
        .select("*")
        .eq("id", applicationId)
        .maybeSingle();

      let row = tryById.data as VwApplicationRow | null;
      let fetchError = tryById.error;

      if (!row) {
        const tryByApplicationId = await supabase
          .from("vw_application")
          .select("*")
          .eq("application_id", applicationId)
          .maybeSingle();

        row = tryByApplicationId.data as VwApplicationRow | null;
        fetchError = tryByApplicationId.error;
      }

      if (fetchError || !row) {
        console.log("Error fetching application details:", fetchError);
        navigate("/dashboard", { replace: true });
        return;
      }

      /*if (row.created_by && row.created_by !== authSession.user.id) {
        navigate("/dashboard", { replace: true });
        return;
      }*/

      const courseName =
        row.registration_name ??
        row.course_name ??
        row.name ??
        "Selected Registration";
      const courseYear = row.registration_year ?? row.year ?? null;

      const paymentLookupIds = Array.from(
        new Set(
          [applicationId, row.application_id, row.id].filter(
            (value): value is string => !!value,
          ),
        ),
      );

      let applicationFormRow: ApplicationFormRow | null = null;

      for (const recordId of paymentLookupIds) {
        const { data: paymentData, error: paymentError } = await (
          supabase.from("application") as any
        )
          .select(
            "id, paystatus, paytranid, full_name, dob, birthplace, nationality, maritalstatus, eligibilitynumber, aadhar, apar, blood, gender, mobile, email, presentaddress, sameaddress, permaddress, religion, caste, category, hobby, nss, diffabled, distype, passportphotourl, signatureurl, discerturl, casteurl, decdate, decplace, dectime, declaration",
          )
          .eq("id", recordId)
          .maybeSingle();

        if (paymentError) {
          console.error("Failed to fetch payment details", paymentError);
          continue;
        }

        if (paymentData) {
          applicationFormRow = paymentData as ApplicationFormRow;
          break;
        }
      }

      const sameAddressFromDb = applicationFormRow?.sameaddress ?? false;
      const relationApplicationId =
        applicationFormRow?.id ?? paymentLookupIds[0] ?? null;

      let relationRows: ApplicantRelationRow[] = [];
      let eduHistoryRows: EduHistoryRow[] = [];

      if (relationApplicationId) {
        const { data: relationData, error: relationError } = await supabase
          .from("applicantrelation")
          .select("relation, name, contact, email, occupation, income")
          .eq("application_id", relationApplicationId);

        if (relationError) {
          console.error(
            "Failed to fetch applicant relation details",
            relationError,
          );
        } else {
          relationRows = (relationData ?? []) as ApplicantRelationRow[];
        }

        const { data: eduHistoryData, error: eduHistoryError } = await supabase
          .from("eduhistory")
          .select(
            "id, application_id, jaihind, mucc, course, rollnumber, university, college, board, seat, examprn, passingyear, totalmarks, obtainedmarks, percentage, result, marksheeturl",
          )
          .eq("application_id", relationApplicationId)
          .order("id", { ascending: false });

        if (eduHistoryError) {
          console.error(
            "Failed to fetch education history details",
            eduHistoryError,
          );
        } else {
          eduHistoryRows = (eduHistoryData ?? []) as EduHistoryRow[];
        }
      }

      const relationMap = new Map<
        RelativeDetail["relation"],
        ApplicantRelationRow
      >();
      relationRows.forEach((row) => {
        const normalizedRelation = normalizeRelationValue(row.relation);
        if (normalizedRelation) {
          relationMap.set(normalizedRelation, row);
        }
      });

      setApplicationRecordId(
        applicationFormRow?.id ?? paymentLookupIds[0] ?? null,
      );
      setIsSameAddress(sameAddressFromDb);
      setPassportPhotoUrl(applicationFormRow?.passportphotourl ?? "");
      setSignaturePhotoUrl(applicationFormRow?.signatureurl ?? "");
      setCasteCertificateUrl(applicationFormRow?.casteurl ?? "");
      setDisabilityCertificateUrl(applicationFormRow?.discerturl ?? "");
      setRelativeDetails(
        initialRelativeDetails.map((entry) => {
          const relationRow = relationMap.get(entry.relation);

          return {
            ...entry,
            name: relationRow?.name ?? "",
            contact: relationRow?.contact ?? "",
            email: relationRow?.email ?? "",
            occupation: relationRow?.occupation ?? "",
            annualIncome: relationRow?.income ?? "",
          };
        }),
      );

      setSelectedRegistrationCourseName(courseName);
      setSelectedRegistrationYear(courseYear);
      const resolvedCourseRegistration = resolveCourseRegistrationValue(
        courseName,
        courseYear,
      );
      const eduHistoryByCourse = new Map<string, EduHistoryRow>();
      eduHistoryRows.forEach((row) => {
        const rowCourse = row.course?.trim().toLowerCase();
        if (rowCourse && !eduHistoryByCourse.has(rowCourse)) {
          eduHistoryByCourse.set(rowCourse, row);
        }
      });

      const hscHistory = eduHistoryByCourse.get("hsc") ?? null;
      const fyBcomHistory = eduHistoryByCourse.get("fy_bcom") ?? null;
      const syBcomHistory = eduHistoryByCourse.get("sy_bcom") ?? null;
      const graduationHistory = eduHistoryByCourse.get("graduation") ?? null;
      const fyMcomHistory = eduHistoryByCourse.get("fy_mcom") ?? null;

      setMarksheetUrls({
        hsc: hscHistory?.marksheeturl ?? "",
        fy_bcom: fyBcomHistory?.marksheeturl ?? "",
        sy_bcom: syBcomHistory?.marksheeturl ?? "",
        graduation: graduationHistory?.marksheeturl ?? "",
        fy_mcom: fyMcomHistory?.marksheeturl ?? "",
      });

      setCourseRegistrationForm((prev) => ({
        ...prev,
        courseRegistration: resolvedCourseRegistration,
        feePaymentStatus: applicationFormRow?.paystatus ? "paid" : "pending",
        feeTransactionId: applicationFormRow?.paytranid ?? "",
        eligibilityNumber: applicationFormRow?.eligibilitynumber ?? "",
        jaiHindStatus:
          hscHistory?.jaihind === null || hscHistory?.jaihind === undefined
            ? ""
            : hscHistory.jaihind
              ? "Jai Hind"
              : "Non Jai Hind",
        rollNumber:
          hscHistory?.rollnumber ??
          fyBcomHistory?.rollnumber ??
          syBcomHistory?.rollnumber ??
          graduationHistory?.rollnumber ??
          fyMcomHistory?.rollnumber ??
          "",
        MUCCNonMUCCNumber:
          graduationHistory?.mucc === null ||
          graduationHistory?.mucc === undefined
            ? ""
            : graduationHistory.mucc
              ? "MUCC"
              : "Non MUCC",
        hscCollegeName: hscHistory?.college ?? "",
        hscBoardName: hscHistory?.board ?? "",
        hscSeatNo: hscHistory?.seat ?? "",
        hscPassingYear: hscHistory?.passingyear ?? "",
        totalMarks: hscHistory?.totalmarks ?? "",
        obtainedMarks: hscHistory?.obtainedmarks ?? "",
        percentage:
          calculatePercentage(
            hscHistory?.totalmarks ?? "",
            hscHistory?.obtainedmarks ?? "",
          ) ||
          hscHistory?.percentage ||
          "",
        fyCollegeName: fyBcomHistory?.college ?? "",
        fyUniversityName: fyBcomHistory?.university ?? "",
        fySem2SeatNumber: fyBcomHistory?.seat ?? "",
        examinationPrn: fyBcomHistory?.examprn ?? "",
        fyPassingYear: fyBcomHistory?.passingyear ?? "",
        fyTotalMarks: fyBcomHistory?.totalmarks ?? "",
        fyObtainedMarks: fyBcomHistory?.obtainedmarks ?? "",
        fyPercentage:
          calculatePercentage(
            fyBcomHistory?.totalmarks ?? "",
            fyBcomHistory?.obtainedmarks ?? "",
          ) ||
          fyBcomHistory?.percentage ||
          "",
        fyResult: fyBcomHistory?.result ?? "",
        syCollegeName: syBcomHistory?.college ?? "",
        syUniversityName: syBcomHistory?.university ?? "",
        sySem2SeatNumber: syBcomHistory?.seat ?? "",
        syPassingYear: syBcomHistory?.passingyear ?? "",
        syTotalMarks: syBcomHistory?.totalmarks ?? "",
        syObtainedMarks: syBcomHistory?.obtainedmarks ?? "",
        syPercentage:
          calculatePercentage(
            syBcomHistory?.totalmarks ?? "",
            syBcomHistory?.obtainedmarks ?? "",
          ) ||
          syBcomHistory?.percentage ||
          "",
        syResult: syBcomHistory?.result ?? "",
        graduationCollegeName: graduationHistory?.college ?? "",
        graduationUniversityName: graduationHistory?.university ?? "",
        graduationSeatNumber: graduationHistory?.seat ?? "",
        graduationPassingYear: graduationHistory?.passingyear ?? "",
        graduationTotalMarks: graduationHistory?.totalmarks ?? "",
        graduationObtainedMarks: graduationHistory?.obtainedmarks ?? "",
        graduationPercentage:
          calculatePercentage(
            graduationHistory?.totalmarks ?? "",
            graduationHistory?.obtainedmarks ?? "",
          ) ||
          graduationHistory?.percentage ||
          "",
        fyMcomCollegeName: fyMcomHistory?.college ?? "",
        fyMcomUniversityName: fyMcomHistory?.university ?? "",
        fyMcomSem2SeatNumber: fyMcomHistory?.seat ?? "",
        fyMcomPassingYear: fyMcomHistory?.passingyear ?? "",
        fyMcomTotalMarks: fyMcomHistory?.totalmarks ?? "",
        fyMcomObtainedMarks: fyMcomHistory?.obtainedmarks ?? "",
        fyMcomPercentage:
          calculatePercentage(
            fyMcomHistory?.totalmarks ?? "",
            fyMcomHistory?.obtainedmarks ?? "",
          ) ||
          fyMcomHistory?.percentage ||
          "",
        fyMcomResult: fyMcomHistory?.result ?? "",
      }));
      setPersonalInfoForm((prev) => ({
        ...prev,
        fullName: applicationFormRow?.full_name ?? "",
        dateOfBirth: applicationFormRow?.dob ?? "",
        placeOfBirth: applicationFormRow?.birthplace ?? "",
        nationality: applicationFormRow?.nationality ?? "",
        maritalStatus: applicationFormRow?.maritalstatus ?? "",
        eligibilityNumber: applicationFormRow?.eligibilitynumber ?? "",
        aadharCardNumber: applicationFormRow?.aadhar ?? "",
        abcAparId: applicationFormRow?.apar ?? "",
        bloodGroup: applicationFormRow?.blood ?? "",
        gender: normalizeGenderFromDb(applicationFormRow?.gender),
        mobileContact: applicationFormRow?.mobile ?? "",
        email: applicationFormRow?.email ?? "",
        presentAddress: applicationFormRow?.presentaddress ?? "",
        permanentAddress:
          applicationFormRow?.permaddress ??
          (sameAddressFromDb ? (applicationFormRow?.presentaddress ?? "") : ""),
        religion: applicationFormRow?.religion ?? "",
        caste: applicationFormRow?.caste ?? "",
        category: applicationFormRow?.category ?? "",
        hobbies: applicationFormRow?.hobby ?? "",
        wishToJoinNss: normalizeYesNoFromDb(applicationFormRow?.nss),
        differentlyAbledStatus:
          normalizeYesNoFromDb(applicationFormRow?.diffabled, "No") || "No",
        typeOfDisability: applicationFormRow?.distype ?? "",
      }));

      const declarationSubmitted = normalizeDeclarationFromDb(
        applicationFormRow?.declaration,
      );
      setDeclarationAccepted(declarationSubmitted);
      setIsDeclarationSubmitted(declarationSubmitted);
      setSignatures((prev) => ({
        ...prev,
        date: applicationFormRow?.decdate ?? "",
        place: applicationFormRow?.decplace ?? "",
        time: applicationFormRow?.dectime ?? "",
      }));
      setIsLoadingApplication(false);
    };

    loadApplication();
  }, [applicationId, navigate]);

  useEffect(() => {
    const loadCategoryValues = async () => {
      const { data, error } = await supabase
        .from("vw_categoryvalue")
        .select("category_name, value_id, value_name")
        .order("value_name", { ascending: true });

      if (error) {
        console.error("Failed to load category values", error);
        return;
      }

      setCategoryValues((data ?? []) as VwCategoryValueRow[]);
    };

    loadCategoryValues();
  }, []);

  const getCategoryOptions = (categoryName: string) =>
    categoryValues.filter(
      (row) =>
        row.category_name?.toLowerCase() === categoryName.toLowerCase() &&
        !!row.value_name,
    );

  const religionOptions = useMemo(
    () => getCategoryOptions("religion"),
    [categoryValues],
  );
  const categoryOptions = useMemo(
    () => getCategoryOptions("category"),
    [categoryValues],
  );
  const nationalityOptions = useMemo(
    () => getCategoryOptions("nationality"),
    [categoryValues],
  );
  const maritalStatusOptions = useMemo(
    () => getCategoryOptions("marital_status"),
    [categoryValues],
  );
  const disabilityOptions = useMemo(
    () => getCategoryOptions("disability"),
    [categoryValues],
  );
  const submittedStatusId = useMemo(() => {
    const submittedStatus = categoryValues.find(
      (row) =>
        row.category_name?.toLowerCase() === "appstatus" &&
        row.value_name?.trim().toLowerCase() === "submitted" &&
        typeof row.value_id === "number",
    );

    return submittedStatus?.value_id ?? null;
  }, [categoryValues]);

  const shouldShowCasteCertificate =
    personalInfoForm.category.trim() !== "" &&
    personalInfoForm.category.trim().toLowerCase() !== "open";
  const shouldShowDisabilityFields =
    personalInfoForm.differentlyAbledStatus === "Yes";
  const isValidEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  const isValidTenDigitNumber = (value: string) =>
    /^\d{10}$/.test(value.trim());

  const markFieldTouched = (fieldKey: string) => {
    setTouchedFields((prev) =>
      prev[fieldKey] ? prev : { ...prev, [fieldKey]: true },
    );
  };

  const shouldShowError = (fieldKey: string, stepNumber: 1 | 2 | 3) =>
    !!touchedFields[fieldKey] ||
    (stepNumber === 1
      ? attemptedStep1Next
      : stepNumber === 2
        ? attemptedStep2Next
        : attemptedStep3Next);

  const getCourseFieldError = (
    field: "feePaymentStatus" | "feeTransactionId",
  ) => {
    if (
      field === "feePaymentStatus" &&
      courseRegistrationForm.feePaymentStatus.toLowerCase() !== "paid"
    ) {
      return "Fee payment status must be Paid.";
    }

    if (
      field === "feeTransactionId" &&
      !courseRegistrationForm.feeTransactionId.trim()
    ) {
      return "Transaction ID is required.";
    }

    return "";
  };

  const getStep3RequiredFields = (): Array<keyof CourseRegistrationForm> => {
    const selectedCourse = courseRegistrationForm.courseRegistration;
    const coursePrefix = selectedCourse.slice(0, 11);

    if (coursePrefix === "F.Y. B.Com.") {
      return [
        "jaiHindStatus",
        "hscCollegeName",
        "hscBoardName",
        "hscSeatNo",
        "hscPassingYear",
        "hscMarksheet",
        "totalMarks",
        "obtainedMarks",
        "percentage",
      ];
    }

    if (coursePrefix === "S.Y. B.Com.") {
      return [
        "eligibilityNumber",
        "fyCollegeName",
        "fyUniversityName",
        "fySem2SeatNumber",
        "examinationPrn",
        "fyPassingYear",
        "fyTotalMarks",
        "fyObtainedMarks",
        "fyPercentage",
        "fyResult",
        "fySem2Marksheet",
      ];
    }

    if (coursePrefix === "T.Y. B.Com.") {
      return [
        "eligibilityNumber",
        "fyCollegeName",
        "fyUniversityName",
        "fySem2SeatNumber",
        "examinationPrn",
        "fyPassingYear",
        "fyTotalMarks",
        "fyObtainedMarks",
        "fyPercentage",
        "fyResult",
        "fySem2Marksheet",
        "syCollegeName",
        "syUniversityName",
        "sySem2SeatNumber",
        "syPassingYear",
        "syTotalMarks",
        "syObtainedMarks",
        "syPercentage",
        "syResult",
        "sySem2Marksheet",
      ];
    }

    if (selectedCourse === "F.Y. M.Com.") {
      return [
        "MUCCNonMUCCNumber",
        "graduationCollegeName",
        "graduationUniversityName",
        "graduationSeatNumber",
        "graduationPassingYear",
        "graduationTotalMarks",
        "graduationObtainedMarks",
        "graduationPercentage",
        "graduationMarksheet",
      ];
    }

    if (coursePrefix === "S.Y. M.Com.") {
      return [
        "eligibilityNumber",
        "fyMcomCollegeName",
        "fyMcomUniversityName",
        "fyMcomSem2SeatNumber",
        "fyMcomPassingYear",
        "fyMcomTotalMarks",
        "fyMcomObtainedMarks",
        "fyMcomPercentage",
        "fyMcomResult",
        "fyMcomSem2Marksheet",
      ];
    }

    return [];
  };

  const step3FieldLabels: Partial<
    Record<keyof CourseRegistrationForm, string>
  > = {
    eligibilityNumber: "Eligibility Number",
    jaiHindStatus: "Jai Hind / Non Jai Hind",
    MUCCNonMUCCNumber: "MUCC / Non MUCC",
    hscCollegeName: "HSC College Name",
    hscBoardName: "HSC Board Name",
    hscSeatNo: "HSC Seat No",
    hscPassingYear: "HSC Passing Year",
    hscMarksheet: "HSC Marksheet",
    totalMarks: "Total Marks",
    obtainedMarks: "Obtained Marks",
    percentage: "Percentage",
    fyCollegeName: "FY College Name",
    fyUniversityName: "FY University Name",
    fySem2SeatNumber: "FY Semester Two Seat Number",
    examinationPrn: "Examination PRN",
    fyPassingYear: "FY Passing Year",
    fyTotalMarks: "FY Total Marks",
    fyObtainedMarks: "FY Obtained Marks",
    fyPercentage: "FY Percentage",
    fyResult: "FY Result",
    fySem2Marksheet: "FY Sem 2 Marksheet",
    syCollegeName: "SY College Name",
    syUniversityName: "SY University Name",
    sySem2SeatNumber: "SY Semester Two Seat Number",
    syPassingYear: "SY Passing Year",
    syTotalMarks: "SY Total Marks",
    syObtainedMarks: "SY Obtained Marks",
    syPercentage: "SY Percentage",
    syResult: "SY Result",
    sySem2Marksheet: "SY Sem 2 Marksheet",
    graduationCollegeName: "Graduation College Name",
    graduationUniversityName: "Graduation University Name",
    graduationSeatNumber: "Graduation Seat Number",
    graduationPassingYear: "Graduation Passing Year",
    graduationTotalMarks: "Graduation Total Marks",
    graduationObtainedMarks: "Graduation Obtained Marks",
    graduationPercentage: "Graduation Percentage",
    graduationMarksheet: "Graduation Marksheet",
    fyMcomCollegeName: "FY MCOM College Name",
    fyMcomUniversityName: "FY MCOM University Name",
    fyMcomSem2SeatNumber: "FY MCOM Semester Two Seat Number",
    fyMcomPassingYear: "FY MCOM Passing Year",
    fyMcomTotalMarks: "FY MCOM Total Marks",
    fyMcomObtainedMarks: "FY MCOM Obtained Marks",
    fyMcomPercentage: "FY MCOM Percentage",
    fyMcomResult: "FY MCOM Result",
    fyMcomSem2Marksheet: "FY MCOM Sem 2 Marksheet",
  };

  const getStep3MissingFieldLabels = (): string[] => {
    const requiredFields = getStep3RequiredFields();
    const missingLabels: string[] = [];

    requiredFields.forEach((field) => {
      if (getCourseRegistrationFieldError(field)) {
        const label = step3FieldLabels[field] ?? field;
        if (!missingLabels.includes(label)) {
          missingLabels.push(label);
        }
      }
    });

    return missingLabels;
  };

  const getCourseRegistrationFieldError = (
    field: keyof CourseRegistrationForm,
  ) => {
    const selectedCourse = courseRegistrationForm.courseRegistration;
    const requiredFields = new Set(getStep3RequiredFields());

    if (!requiredFields.has(field)) {
      return "";
    }

    if (field === "hscMarksheet" && !marksheetUrls.hsc) {
      return "HSC marksheet upload is required.";
    }

    if (field === "fySem2Marksheet" && !marksheetUrls.fy_bcom) {
      return "FY Sem 2 marksheet upload is required.";
    }

    if (field === "sySem2Marksheet" && !marksheetUrls.sy_bcom) {
      return "SY Sem 2 marksheet upload is required.";
    }

    if (field === "graduationMarksheet" && !marksheetUrls.graduation) {
      return "Graduation marksheet upload is required.";
    }

    if (field === "fyMcomSem2Marksheet" && !marksheetUrls.fy_mcom) {
      return "FY MCOM Sem 2 marksheet upload is required.";
    }

    const label = step3FieldLabels[field] ?? field;
    const textFieldChecks: Partial<
      Record<keyof CourseRegistrationForm, string>
    > = {
      eligibilityNumber: courseRegistrationForm.eligibilityNumber,
      jaiHindStatus: courseRegistrationForm.jaiHindStatus,
      MUCCNonMUCCNumber: courseRegistrationForm.MUCCNonMUCCNumber,
      hscCollegeName: courseRegistrationForm.hscCollegeName,
      hscBoardName: courseRegistrationForm.hscBoardName,
      hscSeatNo: courseRegistrationForm.hscSeatNo,
      hscPassingYear: courseRegistrationForm.hscPassingYear,
      totalMarks: courseRegistrationForm.totalMarks,
      obtainedMarks: courseRegistrationForm.obtainedMarks,
      percentage: courseRegistrationForm.percentage,
      fyCollegeName: courseRegistrationForm.fyCollegeName,
      fyUniversityName: courseRegistrationForm.fyUniversityName,
      fySem2SeatNumber: courseRegistrationForm.fySem2SeatNumber,
      examinationPrn: courseRegistrationForm.examinationPrn,
      fyPassingYear: courseRegistrationForm.fyPassingYear,
      fyTotalMarks: courseRegistrationForm.fyTotalMarks,
      fyObtainedMarks: courseRegistrationForm.fyObtainedMarks,
      fyPercentage: courseRegistrationForm.fyPercentage,
      fyResult: courseRegistrationForm.fyResult,
      syCollegeName: courseRegistrationForm.syCollegeName,
      syUniversityName: courseRegistrationForm.syUniversityName,
      sySem2SeatNumber: courseRegistrationForm.sySem2SeatNumber,
      syPassingYear: courseRegistrationForm.syPassingYear,
      syTotalMarks: courseRegistrationForm.syTotalMarks,
      syObtainedMarks: courseRegistrationForm.syObtainedMarks,
      syPercentage: courseRegistrationForm.syPercentage,
      syResult: courseRegistrationForm.syResult,
      graduationCollegeName: courseRegistrationForm.graduationCollegeName,
      graduationUniversityName: courseRegistrationForm.graduationUniversityName,
      graduationSeatNumber: courseRegistrationForm.graduationSeatNumber,
      graduationPassingYear: courseRegistrationForm.graduationPassingYear,
      graduationTotalMarks: courseRegistrationForm.graduationTotalMarks,
      graduationObtainedMarks: courseRegistrationForm.graduationObtainedMarks,
      graduationPercentage: courseRegistrationForm.graduationPercentage,
      fyMcomCollegeName: courseRegistrationForm.fyMcomCollegeName,
      fyMcomUniversityName: courseRegistrationForm.fyMcomUniversityName,
      fyMcomSem2SeatNumber: courseRegistrationForm.fyMcomSem2SeatNumber,
      fyMcomPassingYear: courseRegistrationForm.fyMcomPassingYear,
      fyMcomTotalMarks: courseRegistrationForm.fyMcomTotalMarks,
      fyMcomObtainedMarks: courseRegistrationForm.fyMcomObtainedMarks,
      fyMcomPercentage: courseRegistrationForm.fyMcomPercentage,
      fyMcomResult: courseRegistrationForm.fyMcomResult,
    };

    if (field in textFieldChecks) {
      const currentValue = textFieldChecks[field] ?? "";
      if (!currentValue.trim()) {
        return `${label} is required.`;
      }
    }

    return "";
  };

  const getPersonalFieldError = (field: keyof PersonalInfoForm) => {
    const textRequiredMessage = "This field is required.";

    switch (field) {
      case "fullName":
      case "dateOfBirth":
      case "placeOfBirth":
      case "bloodGroup":
      case "gender":
      case "presentAddress":
      case "permanentAddress":
      case "religion":
      case "caste":
      case "category":
      case "hobbies":
      case "wishToJoinNss":
      case "differentlyAbledStatus":
      case "abcAparId":
      case "nationality":
      case "maritalStatus":
        return personalInfoForm[field].trim() ? "" : textRequiredMessage;
      case "aadharCardNumber":
        if (!personalInfoForm.aadharCardNumber.trim()) {
          return textRequiredMessage;
        }
        return personalInfoForm.aadharCardNumber.trim().length === 12
          ? ""
          : "Aadhar number must be exactly 12 digits.";
      case "mobileContact":
        if (!personalInfoForm.mobileContact.trim()) {
          return textRequiredMessage;
        }
        return isValidTenDigitNumber(personalInfoForm.mobileContact)
          ? ""
          : "Mobile contact must be exactly 10 digits.";
      case "email":
        if (!personalInfoForm.email.trim()) {
          return textRequiredMessage;
        }
        return isValidEmail(personalInfoForm.email)
          ? ""
          : "Enter a valid email address.";
      case "passportSizePhotograph":
        return personalInfoForm.passportSizePhotograph || passportPhotoUrl
          ? ""
          : "Passport size photograph is required.";
      case "signaturePhotograph":
        return personalInfoForm.signaturePhotograph || signaturePhotoUrl
          ? ""
          : "Signature photograph is required.";
      case "casteCertificate":
        return !shouldShowCasteCertificate ||
          personalInfoForm.casteCertificate ||
          casteCertificateUrl
          ? ""
          : "Caste certificate is required.";
      case "typeOfDisability":
        return !shouldShowDisabilityFields ||
          personalInfoForm.typeOfDisability.trim()
          ? ""
          : "Type of disability is required.";
      case "disabilityCertificate":
        return !shouldShowDisabilityFields ||
          personalInfoForm.disabilityCertificate ||
          disabilityCertificateUrl
          ? ""
          : "Disability certificate is required.";
      default:
        return "";
    }
  };

  const getRelativeFieldError = (
    relation: RelativeDetail["relation"],
    field: Exclude<keyof RelativeDetail, "relation">,
  ) => {
    const row = relativeDetails.find((entry) => entry.relation === relation);
    const isGuardian = relation === "Guardian";

    if (!row) {
      return isGuardian ? "" : "This field is required.";
    }

    if (isGuardian && !hasAnyRelativeFieldValue(row)) {
      return "";
    }

    if (
      field === "name" ||
      field === "occupation" ||
      field === "annualIncome"
    ) {
      return row[field].trim() ? "" : "This field is required.";
    }

    if (field === "contact") {
      if (!row.contact.trim()) {
        return "This field is required.";
      }
      return isValidTenDigitNumber(row.contact)
        ? ""
        : "Contact must be exactly 10 digits.";
    }

    if (field === "email") {
      if (!row.email.trim()) {
        return "This field is required.";
      }
      return isValidEmail(row.email) ? "" : "Enter a valid email address.";
    }

    return "";
  };

  const renderInlineError = (
    fieldKey: string,
    stepNumber: 1 | 2 | 3,
    message: string,
  ) => {
    if (!message || !shouldShowError(fieldKey, stepNumber)) {
      return null;
    }

    return <p className="mt-1 text-xs text-red-600">{message}</p>;
  };

  const personalRequiredFields: Array<keyof PersonalInfoForm> = [
    "fullName",
    "dateOfBirth",
    "placeOfBirth",
    "aadharCardNumber",
    "abcAparId",
    "bloodGroup",
    "gender",
    "passportSizePhotograph",
    "signaturePhotograph",
    "mobileContact",
    "email",
    "presentAddress",
    "permanentAddress",
    "religion",
    "caste",
    "category",
    "hobbies",
    "wishToJoinNss",
    "differentlyAbledStatus",
    "nationality",
    "maritalStatus",
  ];

  if (shouldShowCasteCertificate) {
    personalRequiredFields.push("casteCertificate");
  }

  if (shouldShowDisabilityFields) {
    personalRequiredFields.push("typeOfDisability", "disabilityCertificate");
  }

  const relativeRequiredFields: Array<
    Exclude<keyof RelativeDetail, "relation">
  > = ["name", "contact", "email", "occupation", "annualIncome"];

  const isPersonalDetailsStepComplete =
    !personalRequiredFields.some((field) => !!getPersonalFieldError(field)) &&
    !relativeDetails.some((entry) =>
      relativeRequiredFields.some(
        (field) => !!getRelativeFieldError(entry.relation, field),
      ),
    );

  const getDeclarationFieldError = (
    field: "date" | "place" | "time" | "declaration",
  ) => {
    if (field === "date") {
      return signatures.date.trim() ? "" : "Date is required.";
    }

    if (field === "place") {
      return signatures.place.trim() ? "" : "Place is required.";
    }

    if (field === "time") {
      return signatures.time.trim() ? "" : "Time is required.";
    }

    return declarationAccepted ? "" : "Declaration acceptance is required.";
  };

  const isStep4Complete =
    !getDeclarationFieldError("date") &&
    !getDeclarationFieldError("place") &&
    !getDeclarationFieldError("time") &&
    !getDeclarationFieldError("declaration");

  const isStep3Complete = () => getStep3MissingFieldLabels().length === 0;

  const isStep1Complete =
    !getCourseFieldError("feePaymentStatus") &&
    !getCourseFieldError("feeTransactionId");

  const handleCourseRegistrationChange = (
    field: keyof CourseRegistrationForm,
    value: string,
  ) => {
    if (isDeclarationSubmitted) {
      return;
    }

    if (field === "feePaymentStatus" || field === "feeTransactionId") {
      markFieldTouched(`course.${field}`);
    }

    if (field === "eligibilityNumber") {
      markFieldTouched(`courseRegistration.${field}`);
    }

    const integerFields: Array<keyof CourseRegistrationForm> = [
      "hscPassingYear",
      "fyPassingYear",
      "syPassingYear",
      "graduationPassingYear",
      "fyMcomPassingYear",
    ];

    const decimalFields: Array<keyof CourseRegistrationForm> = [
      "totalMarks",
      "obtainedMarks",
      "percentage",
      "fyTotalMarks",
      "fyObtainedMarks",
      "fyPercentage",
      "syTotalMarks",
      "syObtainedMarks",
      "syPercentage",
      "graduationTotalMarks",
      "graduationObtainedMarks",
      "graduationPercentage",
      "fyMcomTotalMarks",
      "fyMcomObtainedMarks",
      "fyMcomPercentage",
    ];

    let normalizedValue = value;

    if (integerFields.includes(field)) {
      normalizedValue = sanitizeIntegerInput(value);
    } else if (decimalFields.includes(field)) {
      normalizedValue = sanitizeDecimalInput(value);
    } else if (field === "examinationPrn") {
      normalizedValue = sanitizeIntegerInput(value);
    }

    setCourseRegistrationForm((prev) => {
      const next = { ...prev, [field]: normalizedValue };

      if (field === "totalMarks" || field === "obtainedMarks") {
        next.percentage = calculatePercentage(
          next.totalMarks,
          next.obtainedMarks,
        );
      }

      if (field === "fyTotalMarks" || field === "fyObtainedMarks") {
        next.fyPercentage = calculatePercentage(
          next.fyTotalMarks,
          next.fyObtainedMarks,
        );
      }

      if (field === "syTotalMarks" || field === "syObtainedMarks") {
        next.syPercentage = calculatePercentage(
          next.syTotalMarks,
          next.syObtainedMarks,
        );
      }

      if (
        field === "graduationTotalMarks" ||
        field === "graduationObtainedMarks"
      ) {
        next.graduationPercentage = calculatePercentage(
          next.graduationTotalMarks,
          next.graduationObtainedMarks,
        );
      }

      if (field === "fyMcomTotalMarks" || field === "fyMcomObtainedMarks") {
        next.fyMcomPercentage = calculatePercentage(
          next.fyMcomTotalMarks,
          next.fyMcomObtainedMarks,
        );
      }

      return next;
    });
  };

  const getEduHistoryRecordByCourse = async (
    appId: string,
    course: EduHistoryCourseKey,
  ): Promise<{ id: number; marksheeturl: string | null } | null> => {
    const { data, error } = await supabase
      .from("eduhistory")
      .select("id, marksheeturl")
      .eq("application_id", appId)
      .eq("course", course)
      .order("id", { ascending: false })
      .limit(1);

    if (error) {
      throw error;
    }

    if (!data || data.length === 0) {
      return null;
    }

    return {
      id: data[0].id,
      marksheeturl: data[0].marksheeturl ?? null,
    };
  };

  const ensureEduHistoryRecordId = async (
    appId: string,
    course: EduHistoryCourseKey,
  ): Promise<number> => {
    const existing = await getEduHistoryRecordByCourse(appId, course);
    if (existing) {
      return existing.id;
    }

    const { data, error } = await supabase
      .from("eduhistory")
      .insert({
        application_id: appId,
        course,
      })
      .select("id")
      .single();

    if (error || !data) {
      throw error ?? new Error("Failed to create education history record.");
    }

    return data.id;
  };

  const handleMarksheetUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    course: EduHistoryCourseKey,
    field: MarksheetFormField,
  ) => {
    if (isDeclarationSubmitted) {
      toast.error("Registration is already submitted. Uploads are locked.");
      return;
    }

    const inputElement = event.currentTarget;
    const file = inputElement.files?.[0] ?? null;

    if (!file) {
      setCourseRegistrationForm((prev) => ({ ...prev, [field]: null }));
      return;
    }

    if (file.size > MAX_MARKSHEET_SIZE_BYTES) {
      inputElement.value = "";
      setCourseRegistrationForm((prev) => ({ ...prev, [field]: null }));
      toast.error("Marksheet size should be 500 KB or less.");
      return;
    }

    const appId = applicationRecordId ?? applicationId ?? "";
    if (!appId) {
      inputElement.value = "";
      toast.error("Application record not found for marksheet upload.");
      return;
    }

    setUploadingMarksheetKey(course);

    try {
      const eduHistoryRecordId = await ensureEduHistoryRecordId(appId, course);
      const fileNameBase = `${appId}_${eduHistoryRecordId}`;
      const uploadedUrl = await uploadFileToS3(file, fileNameBase, "marksheet");

      const { error: updateError } = await supabase
        .from("eduhistory")
        .update({ marksheeturl: uploadedUrl })
        .eq("id", eduHistoryRecordId);

      if (updateError) {
        throw updateError;
      }

      setMarksheetUrls((prev) => ({ ...prev, [course]: uploadedUrl }));
      setCourseRegistrationForm((prev) => ({ ...prev, [field]: file }));
      toast.success("Marksheet uploaded successfully.");
    } catch (error) {
      inputElement.value = "";
      setCourseRegistrationForm((prev) => ({ ...prev, [field]: null }));
      console.error("Failed to upload marksheet", error);
      toast.error("Failed to upload marksheet.");
    } finally {
      setUploadingMarksheetKey(null);
    }
  };

  const handleMarksheetRemove = async (
    course: EduHistoryCourseKey,
    field: MarksheetFormField,
  ) => {
    if (isDeclarationSubmitted) {
      toast.error("Registration is already submitted. Uploads are locked.");
      return;
    }

    const appId = applicationRecordId ?? applicationId ?? "";
    if (!appId) {
      toast.error("Application record not found for marksheet remove.");
      return;
    }

    setRemovingMarksheetKey(course);

    try {
      const existing = await getEduHistoryRecordByCourse(appId, course);

      if (!existing) {
        setMarksheetUrls((prev) => ({ ...prev, [course]: "" }));
        setCourseRegistrationForm((prev) => ({ ...prev, [field]: null }));
        return;
      }

      const urlToDelete = existing.marksheeturl ?? marksheetUrls[course];
      if (urlToDelete) {
        await deleteS3File(urlToDelete, "marksheet");
      }

      const { error: updateError } = await supabase
        .from("eduhistory")
        .update({ marksheeturl: null })
        .eq("id", existing.id);

      if (updateError) {
        throw updateError;
      }

      setMarksheetUrls((prev) => ({ ...prev, [course]: "" }));
      setCourseRegistrationForm((prev) => ({ ...prev, [field]: null }));
      toast.success("Marksheet removed.");
    } catch (error) {
      console.error("Failed to remove marksheet", error);
      toast.error("Failed to remove marksheet.");
    } finally {
      setRemovingMarksheetKey(null);
    }
  };

  const handleHscMarksheetChange = (event: ChangeEvent<HTMLInputElement>) =>
    handleMarksheetUpload(event, "hsc", "hscMarksheet");

  const handleFySem2MarksheetChange = (event: ChangeEvent<HTMLInputElement>) =>
    handleMarksheetUpload(event, "fy_bcom", "fySem2Marksheet");

  const handleSySem2MarksheetChange = (event: ChangeEvent<HTMLInputElement>) =>
    handleMarksheetUpload(event, "sy_bcom", "sySem2Marksheet");

  const handleGraduationMarksheetChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => handleMarksheetUpload(event, "graduation", "graduationMarksheet");

  const handleFyMcomSem2MarksheetChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => handleMarksheetUpload(event, "fy_mcom", "fyMcomSem2Marksheet");

  const handlePersonalInfoChange = (
    field: Exclude<
      keyof PersonalInfoForm,
      | "passportSizePhotograph"
      | "signaturePhotograph"
      | "casteCertificate"
      | "disabilityCertificate"
    >,
    value: string,
  ) => {
    if (isDeclarationSubmitted) {
      return;
    }

    markFieldTouched(`personal.${field}`);

    if (field === "aadharCardNumber") {
      const numericValue = value.replace(/\D/g, "").slice(0, 12);
      setPersonalInfoForm((prev) => ({
        ...prev,
        aadharCardNumber: numericValue,
      }));
      return;
    }

    if (field === "abcAparId") {
      const numericValue = value.replace(/\D/g, "");
      setPersonalInfoForm((prev) => ({ ...prev, abcAparId: numericValue }));
      return;
    }

    if (field === "mobileContact") {
      const numericValue = value.replace(/\D/g, "").slice(0, 10);
      setPersonalInfoForm((prev) => ({ ...prev, mobileContact: numericValue }));
      return;
    }

    // If presentAddress changes and isSameAddress is checked, update permanentAddress too
    if (field === "presentAddress" && isSameAddress) {
      markFieldTouched("personal.permanentAddress");
      setPersonalInfoForm((prev) => ({
        ...prev,
        presentAddress: value,
        permanentAddress: value,
      }));
    } else if (field === "permanentAddress" && isSameAddress) {
      // Ignore manual changes to permanentAddress if checkbox is checked
      return;
    } else {
      setPersonalInfoForm((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handlePersonalPhotoChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (isDeclarationSubmitted) {
      toast.error("Registration is already submitted. Uploads are locked.");
      return;
    }

    const inputElement = event.currentTarget;
    const file = inputElement.files?.[0] ?? null;
    markFieldTouched("personal.passportSizePhotograph");
    if (!file) {
      setPersonalInfoForm((prev) => ({
        ...prev,
        passportSizePhotograph: null,
      }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      inputElement.value = "";
      setPersonalInfoForm((prev) => ({
        ...prev,
        passportSizePhotograph: null,
      }));
      window.alert("Passport size photograph must be less than 1 MB.");
      toast.error("Passport size photograph must be less than 1 MB.");
      return;
    }

    const recordId = applicationRecordId ?? applicationId ?? "";
    if (!recordId) {
      inputElement.value = "";
      toast.error("Application record not found for photo upload.");
      return;
    }

    setIsUploadingPassportPhoto(true);

    try {
      const uploadedUrl = await uploadFileToS3(file, recordId, "photo");

      const { error: updateError } = await supabase
        .from("application")
        .update({ passportphotourl: uploadedUrl })
        .eq("id", recordId);

      if (updateError) {
        throw updateError;
      }

      setPassportPhotoUrl(uploadedUrl);
      setPersonalInfoForm((prev) => ({
        ...prev,
        passportSizePhotograph: file,
      }));
      toast.success("Passport size photograph uploaded successfully.");
    } catch (error) {
      inputElement.value = "";
      setPersonalInfoForm((prev) => ({
        ...prev,
        passportSizePhotograph: null,
      }));
      console.error("Failed to upload passport size photograph", error);
      toast.error("Failed to upload passport size photograph.");
    } finally {
      setIsUploadingPassportPhoto(false);
    }
  };

  const handleSignaturePhotoChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (isDeclarationSubmitted) {
      toast.error("Registration is already submitted. Uploads are locked.");
      return;
    }

    const inputElement = event.currentTarget;
    const file = inputElement.files?.[0] ?? null;
    markFieldTouched("personal.signaturePhotograph");
    if (!file) {
      setPersonalInfoForm((prev) => ({ ...prev, signaturePhotograph: null }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      inputElement.value = "";
      setPersonalInfoForm((prev) => ({ ...prev, signaturePhotograph: null }));
      window.alert("Signature photograph must be less than 1 MB.");
      toast.error("Signature photograph must be less than 1 MB.");
      return;
    }

    const recordId = applicationRecordId ?? applicationId ?? "";
    if (!recordId) {
      inputElement.value = "";
      toast.error("Application record not found for signature upload.");
      return;
    }

    setIsUploadingSignaturePhoto(true);

    try {
      const uploadedUrl = await uploadFileToS3(file, recordId, "signature");

      const { error: updateError } = await supabase
        .from("application")
        .update({ signatureurl: uploadedUrl })
        .eq("id", recordId);

      if (updateError) {
        throw updateError;
      }

      setSignaturePhotoUrl(uploadedUrl);
      setPersonalInfoForm((prev) => ({ ...prev, signaturePhotograph: file }));
      toast.success("Signature photograph uploaded successfully.");
    } catch (error) {
      inputElement.value = "";
      setPersonalInfoForm((prev) => ({ ...prev, signaturePhotograph: null }));
      console.error("Failed to upload signature photograph", error);
      toast.error("Failed to upload signature photograph.");
    } finally {
      setIsUploadingSignaturePhoto(false);
    }
  };

  const handleCasteCertificateChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (isDeclarationSubmitted) {
      toast.error("Registration is already submitted. Uploads are locked.");
      return;
    }

    const inputElement = event.currentTarget;
    const file = inputElement.files?.[0] ?? null;
    markFieldTouched("personal.casteCertificate");

    if (!file) {
      setPersonalInfoForm((prev) => ({ ...prev, casteCertificate: null }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      inputElement.value = "";
      setPersonalInfoForm((prev) => ({ ...prev, casteCertificate: null }));
      window.alert("Caste certificate must be less than 1 MB.");
      toast.error("Caste certificate must be less than 1 MB.");
      return;
    }

    const recordId = applicationRecordId ?? applicationId ?? "";
    if (!recordId) {
      inputElement.value = "";
      toast.error("Application record not found for caste certificate upload.");
      return;
    }

    setIsUploadingCasteCertificate(true);

    try {
      const uploadedUrl = await uploadFileToS3(file, recordId, "caste");

      const { error: updateError } = await supabase
        .from("application")
        .update({ casteurl: uploadedUrl })
        .eq("id", recordId);

      if (updateError) {
        throw updateError;
      }

      setCasteCertificateUrl(uploadedUrl);
      setPersonalInfoForm((prev) => ({ ...prev, casteCertificate: file }));
      toast.success("Caste certificate uploaded successfully.");
    } catch (error) {
      inputElement.value = "";
      setPersonalInfoForm((prev) => ({ ...prev, casteCertificate: null }));
      console.error("Failed to upload caste certificate", error);
      toast.error("Failed to upload caste certificate.");
    } finally {
      setIsUploadingCasteCertificate(false);
    }
  };

  const handleDisabilityCertificateChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (isDeclarationSubmitted) {
      toast.error("Registration is already submitted. Uploads are locked.");
      return;
    }

    const inputElement = event.currentTarget;
    const file = inputElement.files?.[0] ?? null;
    markFieldTouched("personal.disabilityCertificate");

    if (!file) {
      setPersonalInfoForm((prev) => ({ ...prev, disabilityCertificate: null }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      inputElement.value = "";
      setPersonalInfoForm((prev) => ({ ...prev, disabilityCertificate: null }));
      window.alert("Disability certificate must be less than 1 MB.");
      toast.error("Disability certificate must be less than 1 MB.");
      return;
    }

    const recordId = applicationRecordId ?? applicationId ?? "";
    if (!recordId) {
      inputElement.value = "";
      toast.error(
        "Application record not found for disability certificate upload.",
      );
      return;
    }

    setIsUploadingDisabilityCertificate(true);

    try {
      const uploadedUrl = await uploadFileToS3(file, recordId, "discert");

      const { error: updateError } = await supabase
        .from("application")
        .update({ discerturl: uploadedUrl })
        .eq("id", recordId);

      if (updateError) {
        throw updateError;
      }

      setDisabilityCertificateUrl(uploadedUrl);
      setPersonalInfoForm((prev) => ({ ...prev, disabilityCertificate: file }));
      toast.success("Disability certificate uploaded successfully.");
    } catch (error) {
      inputElement.value = "";
      setPersonalInfoForm((prev) => ({ ...prev, disabilityCertificate: null }));
      console.error("Failed to upload disability certificate", error);
      toast.error("Failed to upload disability certificate.");
    } finally {
      setIsUploadingDisabilityCertificate(false);
    }
  };

  const handleRemoveCasteCertificate = async () => {
    if (isDeclarationSubmitted) {
      toast.error("Registration is already submitted. Uploads are locked.");
      return;
    }

    const recordId = applicationRecordId ?? applicationId ?? "";
    if (!recordId) {
      toast.error(
        "Application record not found for removing caste certificate.",
      );
      return;
    }

    setIsRemovingCasteCertificate(true);

    try {
      if (casteCertificateUrl) {
        await deleteS3File(casteCertificateUrl, "caste");
      }

      const { error } = await supabase
        .from("application")
        .update({ casteurl: null })
        .eq("id", recordId);

      if (error) {
        throw error;
      }

      setCasteCertificateUrl("");
      setPersonalInfoForm((prev) => ({ ...prev, casteCertificate: null }));
      toast.success("Caste certificate removed.");
    } catch (error) {
      console.error("Failed to remove caste certificate", error);
      toast.error("Failed to remove caste certificate.");
    } finally {
      setIsRemovingCasteCertificate(false);
    }
  };

  const handleRemoveDisabilityCertificate = async () => {
    if (isDeclarationSubmitted) {
      toast.error("Registration is already submitted. Uploads are locked.");
      return;
    }

    const recordId = applicationRecordId ?? applicationId ?? "";
    if (!recordId) {
      toast.error(
        "Application record not found for removing disability certificate.",
      );
      return;
    }

    setIsRemovingDisabilityCertificate(true);

    try {
      if (disabilityCertificateUrl) {
        await deleteS3File(disabilityCertificateUrl, "discert");
      }

      const { error } = await supabase
        .from("application")
        .update({ discerturl: null })
        .eq("id", recordId);

      if (error) {
        throw error;
      }

      setDisabilityCertificateUrl("");
      setPersonalInfoForm((prev) => ({ ...prev, disabilityCertificate: null }));
      toast.success("Disability certificate removed.");
    } catch (error) {
      console.error("Failed to remove disability certificate", error);
      toast.error("Failed to remove disability certificate.");
    } finally {
      setIsRemovingDisabilityCertificate(false);
    }
  };

  const handleOtherDetailsChange = (
    field: keyof OtherDetailsForm,
    value: string,
  ) => {
    if (isDeclarationSubmitted) {
      return;
    }

    //setOtherDetailsForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleRelativeDetailsChange = (
    relation: RelativeDetail["relation"],
    field: Exclude<keyof RelativeDetail, "relation">,
    value: string,
  ) => {
    if (isDeclarationSubmitted) {
      return;
    }

    markFieldTouched(`relative.${relation}.${field}`);
    const normalizedValue =
      field === "contact" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setRelativeDetails((prev) =>
      prev.map((entry) =>
        entry.relation === relation
          ? { ...entry, [field]: normalizedValue }
          : entry,
      ),
    );
  };

  const handleSignatureChange = (field: keyof Signatures, value: string) => {
    if (isDeclarationSubmitted) {
      return;
    }

    setSignatures((prev) => ({ ...prev, [field]: value }));
  };

  const isSubmitDisabled =
    step === totalSteps && (isSubmittingDeclaration || isDeclarationSubmitted);
  const isNextButtonDisabled =
    isSubmitDisabled ||
    (step === 1 && (isSavingStep1 || isInitiatingPayment)) ||
    (step === 2 &&
      (isSavingStep2 ||
        isUploadingPassportPhoto ||
        isUploadingSignaturePhoto ||
        isUploadingCasteCertificate ||
        isUploadingDisabilityCertificate ||
        isRemovingCasteCertificate ||
        isRemovingDisabilityCertificate)) ||
    (step === 3 && isSavingStep3);

  const handleDownloadPdf = () => {
    const targetApplicationId = applicationRecordId ?? applicationId ?? "";

    if (!targetApplicationId) {
      toast.error("Application record not found for PDF download.");
      return;
    }

    navigate(`/app/${targetApplicationId}/pdf`);
  };

  const handleNextStep = async () => {
    if (isDeclarationSubmitted) {
      if (step < totalSteps) {
        setStep((current) => Math.min(totalSteps, current + 1));
      }
      return;
    }

    if (step === 1 && !isStep1Complete) {
      setAttemptedStep1Next(true);
      return;
    }

    if (step === 2 && !isPersonalDetailsStepComplete) {
      setAttemptedStep2Next(true);
      return;
    }

    if (step === 3 && !isStep3Complete()) {
      setAttemptedStep3Next(true);
      const missingFieldLabels = getStep3MissingFieldLabels();
      if (missingFieldLabels.length > 0) {
        const preview = missingFieldLabels.slice(0, 4).join(", ");
        const suffix = missingFieldLabels.length > 4 ? " and more." : ".";
        toast.error(
          `Please enter all required academic details. Missing: ${preview}${suffix}`,
        );
      }
      return;
    }

    if (step === 1) {
      setAttemptedStep1Next(false);

      const paymentStatus =
        courseRegistrationForm.feePaymentStatus.toLowerCase() === "paid";
      const paymentTransactionId = paymentStatus
        ? courseRegistrationForm.feeTransactionId.trim()
        : null;

      setIsSavingStep1(true);

      try {
        const { data: updatedRows, error: saveError } = await supabase
          .from("application")
          .update({
            paystatus: paymentStatus,
            paytranid: paymentTransactionId,
            eligibilitynumber:
              courseRegistrationForm.eligibilityNumber.trim() || null,
          })
          .eq("id", applicationRecordId ?? applicationId ?? "")
          .select("id");

        if (saveError || !updatedRows || updatedRows.length === 0) {
          console.error("Failed to save payment details", saveError);
          toast.error("Failed to save fee payment details. Please try again.");
          return;
        }

        const updatedRecordId = updatedRows[0]?.id ?? null;
        if (updatedRecordId) {
          setApplicationRecordId(updatedRecordId);
        }
      } catch (error) {
        console.error("Unexpected error while saving payment details", error);
        toast.error("Failed to save fee payment details. Please try again.");
        return;
      } finally {
        setIsSavingStep1(false);
      }
    }

    if (step === 2) {
      setAttemptedStep2Next(false);

      const sameAddress = isSameAddress;
      const presentAddress = personalInfoForm.presentAddress.trim();
      const permanentAddress = sameAddress
        ? presentAddress
        : personalInfoForm.permanentAddress.trim();

      setIsSavingStep2(true);

      try {
        const { data: updatedRows, error: saveError } = await (
          supabase.from("application") as any
        )
          .update({
            full_name: personalInfoForm.fullName.trim(),
            dob: personalInfoForm.dateOfBirth.trim(),
            birthplace: personalInfoForm.placeOfBirth.trim(),
            aadhar: personalInfoForm.aadharCardNumber.trim(),
            apar: personalInfoForm.abcAparId.trim(),
            blood: personalInfoForm.bloodGroup.trim(),
            gender: normalizeGenderForDb(personalInfoForm.gender),
            mobile: personalInfoForm.mobileContact.trim(),
            email: personalInfoForm.email.trim(),
            presentaddress: presentAddress,
            sameaddress: sameAddress,
            permaddress: permanentAddress,
            religion: personalInfoForm.religion.trim(),
            caste: personalInfoForm.caste.trim(),
            category: personalInfoForm.category.trim(),
            hobby: personalInfoForm.hobbies.trim(),
            nss: personalInfoForm.wishToJoinNss.trim(),
            nationality: personalInfoForm.nationality.trim(),
            maritalstatus: personalInfoForm.maritalStatus.trim(),
            diffabled: personalInfoForm.differentlyAbledStatus.trim(),
            distype:
              personalInfoForm.differentlyAbledStatus === "Yes"
                ? personalInfoForm.typeOfDisability.trim()
                : null,
          })
          .eq("id", applicationRecordId ?? applicationId ?? "")
          .select("id");

        if (saveError || !updatedRows || updatedRows.length === 0) {
          console.error("Failed to save personal details", saveError);
          toast.error("Failed to save personal details. Please try again.");
          return;
        }

        const updatedRecordId = updatedRows[0]?.id ?? null;
        const targetApplicationId =
          updatedRecordId ?? applicationRecordId ?? applicationId ?? "";

        if (!targetApplicationId) {
          throw new Error(
            "Application record id not found for applicant relation save.",
          );
        }

        const relationRowsToSave = relativeDetails
          .map((entry) => ({
            ...entry,
            name: entry.name.trim(),
            contact: entry.contact.trim(),
            email: entry.email.trim(),
            occupation: entry.occupation.trim(),
            annualIncome: entry.annualIncome.trim(),
          }))
          .filter(
            (entry) =>
              entry.relation !== "Guardian" || hasAnyRelativeFieldValue(entry),
          );

        const { error: deleteRelationError } = await supabase
          .from("applicantrelation")
          .delete()
          .eq("application_id", targetApplicationId);

        if (deleteRelationError) {
          throw deleteRelationError;
        }

        if (relationRowsToSave.length > 0) {
          const { error: insertRelationError } = await supabase
            .from("applicantrelation")
            .insert(
              relationRowsToSave.map((entry) => ({
                application_id: targetApplicationId,
                relation: entry.relation,
                name: entry.name,
                contact: entry.contact,
                email: entry.email,
                occupation: entry.occupation,
                income: entry.annualIncome,
              })),
            );

          if (insertRelationError) {
            throw insertRelationError;
          }
        }

        if (updatedRecordId) {
          setApplicationRecordId(updatedRecordId);
        }
      } catch (error) {
        console.error("Unexpected error while saving personal details", error);
        toast.error("Failed to save personal details. Please try again.");
        return;
      } finally {
        setIsSavingStep2(false);
      }
    }

    if (step === 3) {
      const targetApplicationId = applicationRecordId ?? applicationId ?? "";

      if (!targetApplicationId) {
        toast.error("Application record not found for academic details save.");
        return;
      }

      setIsSavingStep3(true);

      try {
        const selectedCourse = courseRegistrationForm.courseRegistration;
        const { error: saveEligibilityError } = await (
          supabase.from("application") as any
        )
          .update({
            eligibilitynumber:
              courseRegistrationForm.eligibilityNumber.trim() || null,
          })
          .eq("id", targetApplicationId);

        if (saveEligibilityError) {
          throw saveEligibilityError;
        }

        const educationRows: Array<{
          application_id: string;
          jaihind: boolean;
          mucc: boolean;
          course: EduHistoryCourseKey;
          rollnumber: string | null;
          university: string | null;
          college: string | null;
          board: string | null;
          seat: string | null;
          examprn: string | null;
          passingyear: string | null;
          totalmarks: string | null;
          obtainedmarks: string | null;
          percentage: string | null;
          result: string | null;
          marksheeturl: string | null;
        }> = [];

        const trimmedRollNumber =
          courseRegistrationForm.rollNumber.trim() || null;

        console.log(
          "Preparing education history rows for save",
          selectedCourse,
        );

        if (selectedCourse.slice(0, 11).toLowerCase() === "f.y. b.com.") {
          educationRows.push({
            application_id: targetApplicationId,
            jaihind:
              courseRegistrationForm.jaiHindStatus.trim().toLowerCase() ===
              "jai hind",
            mucc: false,
            course: "hsc",
            rollnumber: trimmedRollNumber,
            university: null,
            college: courseRegistrationForm.hscCollegeName.trim() || null,
            board: courseRegistrationForm.hscBoardName.trim() || null,
            seat: courseRegistrationForm.hscSeatNo.trim() || null,
            examprn: null,
            passingyear: courseRegistrationForm.hscPassingYear.trim() || null,
            totalmarks: courseRegistrationForm.totalMarks.trim() || null,
            obtainedmarks: courseRegistrationForm.obtainedMarks.trim() || null,
            percentage: courseRegistrationForm.percentage.trim() || null,
            result: null,
            marksheeturl: marksheetUrls.hsc || null,
          });
        }

        if (
          selectedCourse.slice(0, 11) === "S.Y. B.Com." ||
          selectedCourse.slice(0, 11) === "T.Y. B.Com."
        ) {
          educationRows.push({
            application_id: targetApplicationId,
            jaihind: false,
            mucc: false,
            course: "fy_bcom",
            rollnumber: trimmedRollNumber,
            university: courseRegistrationForm.fyUniversityName.trim() || null,
            college: courseRegistrationForm.fyCollegeName.trim() || null,
            board: null,
            seat: courseRegistrationForm.fySem2SeatNumber.trim() || null,
            examprn: courseRegistrationForm.examinationPrn.trim() || null,
            passingyear: courseRegistrationForm.fyPassingYear.trim() || null,
            totalmarks: courseRegistrationForm.fyTotalMarks.trim() || null,
            obtainedmarks:
              courseRegistrationForm.fyObtainedMarks.trim() || null,
            percentage: courseRegistrationForm.fyPercentage.trim() || null,
            result: courseRegistrationForm.fyResult.trim() || null,
            marksheeturl: marksheetUrls.fy_bcom || null,
          });
        }

        if (selectedCourse.slice(0, 11) === "T.Y. B.Com.") {
          educationRows.push({
            application_id: targetApplicationId,
            jaihind: false,
            mucc: false,
            course: "sy_bcom",
            rollnumber: trimmedRollNumber,
            university: courseRegistrationForm.syUniversityName.trim() || null,
            college: courseRegistrationForm.syCollegeName.trim() || null,
            board: null,
            seat: courseRegistrationForm.sySem2SeatNumber.trim() || null,
            examprn: null,
            passingyear: courseRegistrationForm.syPassingYear.trim() || null,
            totalmarks: courseRegistrationForm.syTotalMarks.trim() || null,
            obtainedmarks:
              courseRegistrationForm.syObtainedMarks.trim() || null,
            percentage: courseRegistrationForm.syPercentage.trim() || null,
            result: courseRegistrationForm.syResult.trim() || null,
            marksheeturl: marksheetUrls.sy_bcom || null,
          });
        }

        if (selectedCourse.slice(0, 11) === "F.Y. M.Com.") {
          educationRows.push({
            application_id: targetApplicationId,
            jaihind: false,
            mucc:
              courseRegistrationForm.MUCCNonMUCCNumber.trim().toLowerCase() ===
              "mucc",
            course: "graduation",
            rollnumber: trimmedRollNumber,
            university:
              courseRegistrationForm.graduationUniversityName.trim() || null,
            college:
              courseRegistrationForm.graduationCollegeName.trim() || null,
            board: null,
            seat: courseRegistrationForm.graduationSeatNumber.trim() || null,
            examprn: null,
            passingyear:
              courseRegistrationForm.graduationPassingYear.trim() || null,
            totalmarks:
              courseRegistrationForm.graduationTotalMarks.trim() || null,
            obtainedmarks:
              courseRegistrationForm.graduationObtainedMarks.trim() || null,
            percentage:
              courseRegistrationForm.graduationPercentage.trim() || null,
            result: null,
            marksheeturl: marksheetUrls.graduation || null,
          });
        }

        if (selectedCourse.slice(0, 11) === "S.Y. M.Com.") {
          educationRows.push({
            application_id: targetApplicationId,
            jaihind: false,
            mucc: false,
            course: "fy_mcom",
            rollnumber: trimmedRollNumber,
            university:
              courseRegistrationForm.fyMcomUniversityName.trim() || null,
            college: courseRegistrationForm.fyMcomCollegeName.trim() || null,
            board: null,
            seat: courseRegistrationForm.fyMcomSem2SeatNumber.trim() || null,
            examprn: null,
            passingyear:
              courseRegistrationForm.fyMcomPassingYear.trim() || null,
            totalmarks: courseRegistrationForm.fyMcomTotalMarks.trim() || null,
            obtainedmarks:
              courseRegistrationForm.fyMcomObtainedMarks.trim() || null,
            percentage: courseRegistrationForm.fyMcomPercentage.trim() || null,
            result: courseRegistrationForm.fyMcomResult.trim() || null,
            marksheeturl: marksheetUrls.fy_mcom || null,
          });
        }

        const { data: existingEduRows, error: existingEduRowsError } =
          await supabase
            .from("eduhistory")
            .select("id, course")
            .eq("application_id", targetApplicationId)
            .order("id", { ascending: false });

        if (existingEduRowsError) {
          throw existingEduRowsError;
        }

        const latestRowIdByCourse = new Map<EduHistoryCourseKey, number>();
        const duplicateRowIds: number[] = [];

        for (const row of existingEduRows ?? []) {
          const courseKey = row.course as EduHistoryCourseKey;
          if (!latestRowIdByCourse.has(courseKey)) {
            latestRowIdByCourse.set(courseKey, row.id);
          } else {
            duplicateRowIds.push(row.id);
          }
        }

        for (const educationRow of educationRows) {
          const existingId = latestRowIdByCourse.get(educationRow.course);

          if (existingId) {
            const { error: updateEduHistoryError } = await supabase
              .from("eduhistory")
              .update({
                jaihind: educationRow.jaihind,
                mucc: educationRow.mucc,
                course: educationRow.course,
                rollnumber: educationRow.rollnumber,
                university: educationRow.university,
                college: educationRow.college,
                board: educationRow.board,
                seat: educationRow.seat,
                examprn: educationRow.examprn,
                passingyear: educationRow.passingyear,
                totalmarks: educationRow.totalmarks,
                obtainedmarks: educationRow.obtainedmarks,
                percentage: educationRow.percentage,
                result: educationRow.result,
                marksheeturl: educationRow.marksheeturl,
              })
              .eq("id", existingId);

            if (updateEduHistoryError) {
              throw updateEduHistoryError;
            }
            continue;
          }

          const { error: insertEduHistoryError } = await supabase
            .from("eduhistory")
            .insert(educationRow);

          if (insertEduHistoryError) {
            throw insertEduHistoryError;
          }
        }

        const selectedCourses = new Set<EduHistoryCourseKey>(
          educationRows.map((row) => row.course),
        );
        const staleRowIds = [...latestRowIdByCourse.entries()]
          .filter(([course]) => !selectedCourses.has(course))
          .map(([, rowId]) => rowId);
        const rowsToDelete = [...duplicateRowIds, ...staleRowIds];

        if (rowsToDelete.length > 0) {
          const { error: deleteEduHistoryError } = await supabase
            .from("eduhistory")
            .delete()
            .in("id", rowsToDelete);

          if (deleteEduHistoryError) {
            throw deleteEduHistoryError;
          }
        }
      } catch (error) {
        console.error("Unexpected error while saving academic details", error);
        toast.error("Failed to save academic details. Please try again.");
        return;
      } finally {
        setIsSavingStep3(false);
      }
    }

    if (step === 4) {
      setAttemptedStep4Submit(true);

      if (!isStep4Complete) {
        return;
      }

      const targetApplicationId = applicationRecordId ?? applicationId ?? "";
      if (!targetApplicationId) {
        toast.error("Application record not found for declaration submit.");
        return;
      }

      if (!submittedStatusId) {
        toast.error("Status Submitted is not configured.");
        return;
      }

      setIsSubmittingDeclaration(true);

      try {
        // Set submitdate to today's date (YYYY-MM-DD)
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, "0");
        const dd = String(today.getDate()).padStart(2, "0");
        const submitDateStr = `${yyyy}-${mm}-${dd}`;

        const { data: updatedRows, error: declarationSaveError } =
          await supabase
            .from("application")
            .update({
              decdate: signatures.date.trim(),
              decplace: signatures.place.trim(),
              dectime: signatures.time.trim(),
              declaration: true,
              status_id: submittedStatusId,
              submitdate: submitDateStr,
            })
            .eq("id", targetApplicationId)
            .select("id")
            .limit(1);

        if (declarationSaveError || !updatedRows || updatedRows.length === 0) {
          console.error("Failed to submit declaration", declarationSaveError);
          toast.error("Failed to submit declaration. Please try again.");
          return;
        }

        const updatedRecordId = updatedRows[0]?.id ?? null;
        if (updatedRecordId) {
          setApplicationRecordId(updatedRecordId);
        }

        setDeclarationAccepted(true);
        setIsDeclarationSubmitted(true);
        toast.success("Registration submitted successfully.");
      } catch (error) {
        console.error("Unexpected error while submitting declaration", error);
        toast.error("Failed to submit declaration. Please try again.");
        return;
      } finally {
        setIsSubmittingDeclaration(false);
      }

      return;
    }

    setStep((current) => Math.min(totalSteps, current + 1));
  };

  if (isLoadingApplication) {
    return (
      <div className="min-h-screen bg-slate-50 pb-8">
        <AppHeader />
        <div className="w-5/6 mx-auto mt-8 p-8 bg-white rounded-2xl shadow-xl border border-slate-100">
          <p className="text-sm text-slate-600">
            Loading application details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-2">
      <AppHeader />

      {/* Application Header */}
      <div className="w-5/6 mx-auto mt-2 p-3 bg-blue-50 rounded-lg shadow-md border border-slate-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
          <div>
            <h1 className="text-lg font-semibold text-slate-800 bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
              Course Registration:{" "}
              {selectedRegistrationCourseName || "Loading..."}
              {selectedRegistrationYear ? ` (${selectedRegistrationYear})` : ""}
            </h1>
          </div>
          {personalInfoForm.fullName && (
            <div>
              <p className="text-sm text-slate-600">
                Applicant:{" "}
                <span className="font-medium text-slate-800">
                  {personalInfoForm.fullName}
                </span>
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="w-5/6 mx-auto mt-2 p-2 bg-white rounded-2xl shadow-xl border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          {stepperItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col items-center flex-1 relative"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 z-10 ${
                  step >= item.id
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-white border-slate-200 text-slate-400"
                }`}
              >
                {step > item.id ? <CheckCircle className="h-6 w-6" /> : item.id}
              </div>
              <span
                className={`mt-2 text-xs font-medium ${step >= item.id ? "text-indigo-600" : "text-slate-400"}`}
              >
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
          <fieldset disabled={isDeclarationSubmitted}>
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <h2 className="text-xl font-bold text-slate-800">
                  Course Registration
                </h2>

                {/* Row 1: Selected registration details from vw_application */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Course Registration
                    </label>
                    <div className="h-10 w-full rounded-md border border-input bg-muted/40 px-3 flex items-center text-sm text-foreground">
                      {selectedRegistrationCourseName ||
                        "Selected registration not available"}
                      {selectedRegistrationYear
                        ? ` (${selectedRegistrationYear})`
                        : ""}
                    </div>
                  </div>
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-2">
                    <p>
                      <span className="text-base font-semibold text-indigo-700">
                        Fee Payment
                      </span>
                      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                      <span className="mt-1 text-sm text-indigo-700/80">
                        Amount: Rs. 105/-
                      </span>
                      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                      <button
                        type="button"
                        onClick={handleOpenFeePaymentLink}
                        disabled={isInitiatingPayment}
                        className="inline-flex items-center mt-3 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition"
                      >
                        {isInitiatingPayment
                          ? "Opening Razorpay..."
                          : "Open Fee Payment Link"}
                      </button>
                    </p>
                  </div>
                </div>

                {/* Row 2: Fee Payment Status and Transaction ID */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Fee Payment Status
                    </label>
                    <Select
                      value={courseRegistrationForm.feePaymentStatus}
                      onValueChange={(value) =>
                        handleCourseRegistrationChange(
                          "feePaymentStatus",
                          value,
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="mt-1 text-xs text-red-600">
                      On successful Razorpay payment, this status and
                      transaction ID are auto-populated.
                    </p>
                    {renderInlineError(
                      "course.feePaymentStatus",
                      1,
                      getCourseFieldError("feePaymentStatus"),
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Transaction ID (if paid)
                    </label>
                    <Input
                      placeholder="Enter transaction ID"
                      value={courseRegistrationForm.feeTransactionId}
                      onChange={(e) =>
                        handleCourseRegistrationChange(
                          "feeTransactionId",
                          e.target.value,
                        )
                      }
                    />
                    {renderInlineError(
                      "course.feeTransactionId",
                      1,
                      getCourseFieldError("feeTransactionId"),
                    )}
                  </div>
                </div>

                {/* Additional course-specific fields are available in Step 3 */}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <h2 className="text-xl font-bold text-slate-800">
                  Personal Information
                </h2>

                {/* Two-column layout: left for fields, right for photo */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left: fields */}
                  <div className="md:col-span-2 space-y-4">
                    {/* Row 1: Full Name */}
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Full Name
                      </label>
                      <Input
                        placeholder="Enter full name as per previous marksheet."
                        value={personalInfoForm.fullName}
                        onChange={(e) =>
                          handlePersonalInfoChange("fullName", e.target.value)
                        }
                      />
                      {renderInlineError(
                        "personal.fullName",
                        2,
                        getPersonalFieldError("fullName"),
                      )}
                    </div>
                    {/* Row 2: Date of Birth, Birth Place and Aadhar Card Number */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Date of Birth
                        </label>
                        <Input
                          type="date"
                          value={personalInfoForm.dateOfBirth}
                          onChange={(e) =>
                            handlePersonalInfoChange(
                              "dateOfBirth",
                              e.target.value,
                            )
                          }
                        />
                        {renderInlineError(
                          "personal.dateOfBirth",
                          2,
                          getPersonalFieldError("dateOfBirth"),
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Birth Place
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter birth place"
                          value={personalInfoForm.placeOfBirth}
                          onChange={(e) =>
                            handlePersonalInfoChange(
                              "placeOfBirth",
                              e.target.value,
                            )
                          }
                        />
                        {renderInlineError(
                          "personal.placeOfBirth",
                          2,
                          getPersonalFieldError("placeOfBirth"),
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Aadhar Number
                        </label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder="12-digit Aadhar number"
                          value={personalInfoForm.aadharCardNumber}
                          onChange={(e) =>
                            handlePersonalInfoChange(
                              "aadharCardNumber",
                              e.target.value,
                            )
                          }
                          minLength={12}
                          maxLength={12}
                        />
                        {renderInlineError(
                          "personal.aadharCardNumber",
                          2,
                          getPersonalFieldError("aadharCardNumber"),
                        )}
                      </div>
                    </div>
                    {/* Row 3: ABC/APAR ID, Blood Group, Gender */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          ABC/APAR ID
                        </label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder="Enter ABC/APAR ID"
                          value={personalInfoForm.abcAparId}
                          onChange={(e) =>
                            handlePersonalInfoChange(
                              "abcAparId",
                              e.target.value,
                            )
                          }
                        />
                        {renderInlineError(
                          "personal.abcAparId",
                          2,
                          getPersonalFieldError("abcAparId"),
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Blood Group
                        </label>
                        <Select
                          value={personalInfoForm.bloodGroup}
                          onValueChange={(value) =>
                            handlePersonalInfoChange("bloodGroup", value)
                          }
                        >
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
                        {renderInlineError(
                          "personal.bloodGroup",
                          2,
                          getPersonalFieldError("bloodGroup"),
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Gender
                        </label>
                        <Select
                          value={personalInfoForm.gender}
                          onValueChange={(value) =>
                            handlePersonalInfoChange("gender", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        {renderInlineError(
                          "personal.gender",
                          2,
                          getPersonalFieldError("gender"),
                        )}
                      </div>
                    </div>

                    {/* Row 4: Nationality, Marital Status, Empty */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Nationality
                        </label>
                        <Select
                          value={personalInfoForm.nationality}
                          onValueChange={(value) =>
                            handlePersonalInfoChange("nationality", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select nationality" />
                          </SelectTrigger>
                          <SelectContent>
                            {nationalityOptions.map((option) => (
                              <SelectItem
                                key={option.value_id ?? option.value_name}
                                value={option.value_name!}
                              >
                                {option.value_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {renderInlineError(
                          "personal.nationality",
                          2,
                          getPersonalFieldError("nationality"),
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Marital Status
                        </label>
                        <Select
                          value={personalInfoForm.maritalStatus}
                          onValueChange={(value) =>
                            handlePersonalInfoChange("maritalStatus", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select marital status" />
                          </SelectTrigger>
                          <SelectContent>
                            {maritalStatusOptions.map((option) => (
                              <SelectItem
                                key={option.value_id ?? option.value_name}
                                value={option.value_name!}
                              >
                                {option.value_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {renderInlineError(
                          "personal.maritalStatus",
                          2,
                          getPersonalFieldError("maritalStatus"),
                        )}
                      </div>
                      <div></div>
                    </div>
                  </div>
                  {/* Right: photo upload and preview */}
                  <div className="flex flex-col items-center justify-start">
                    <label className="block text-sm font-medium mb-1">
                      Passport Size Photograph
                    </label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handlePersonalPhotoChange}
                      disabled={isUploadingPassportPhoto}
                    />
                    {isUploadingPassportPhoto && (
                      <p className="text-xs text-slate-500 mt-1">
                        Uploading photo...
                      </p>
                    )}
                    {renderInlineError(
                      "personal.passportSizePhotograph",
                      2,
                      getPersonalFieldError("passportSizePhotograph"),
                    )}
                    {passportPhotoUrl && (
                      <img
                        src={passportPhotoUrl}
                        alt="Passport Preview"
                        className="rounded-lg border w-32 h-32 object-cover"
                      />
                    )}
                    <label className="block text-sm font-medium mb-1">
                      Signature Photograph
                    </label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleSignaturePhotoChange}
                      disabled={isUploadingSignaturePhoto}
                    />
                    {isUploadingSignaturePhoto && (
                      <p className="text-xs text-slate-500 mt-1">
                        Uploading signature...
                      </p>
                    )}
                    {renderInlineError(
                      "personal.signaturePhotograph",
                      2,
                      getPersonalFieldError("signaturePhotograph"),
                    )}
                    {signaturePhotoUrl && (
                      <img
                        src={signaturePhotoUrl}
                        alt="Signature Preview"
                        className="rounded-lg border w-32 h-32 object-cover"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Mobile Contact
                      </label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="10-digit mobile number"
                        value={personalInfoForm.mobileContact}
                        onChange={(e) =>
                          handlePersonalInfoChange(
                            "mobileContact",
                            e.target.value,
                          )
                        }
                        maxLength={10}
                      />
                      {renderInlineError(
                        "personal.mobileContact",
                        2,
                        getPersonalFieldError("mobileContact"),
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        E-Mail
                      </label>
                      <Input
                        type="email"
                        placeholder="Enter e-mail"
                        value={personalInfoForm.email}
                        onChange={(e) =>
                          handlePersonalInfoChange("email", e.target.value)
                        }
                      />
                      {renderInlineError(
                        "personal.email",
                        2,
                        getPersonalFieldError("email"),
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Present Address
                      </label>
                      <Textarea
                        placeholder="Enter present address"
                        value={personalInfoForm.presentAddress}
                        onChange={(e) =>
                          handlePersonalInfoChange(
                            "presentAddress",
                            e.target.value,
                          )
                        }
                      />
                      {renderInlineError(
                        "personal.presentAddress",
                        2,
                        getPersonalFieldError("presentAddress"),
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <label className="text-sm font-medium">
                          Permanent Address
                        </label>
                        <input
                          type="checkbox"
                          id="sameAddress"
                          className="accent-indigo-600"
                          checked={isSameAddress}
                          onChange={(e) => {
                            setIsSameAddress(e.target.checked);
                            if (e.target.checked) {
                              markFieldTouched("personal.permanentAddress");
                              setPersonalInfoForm((prev) => ({
                                ...prev,
                                permanentAddress: prev.presentAddress,
                              }));
                            }
                          }}
                        />
                        <label
                          htmlFor="sameAddress"
                          className="text-sm select-none"
                        >
                          same as present address
                        </label>
                      </div>
                      <Textarea
                        placeholder="Enter permanent address"
                        value={personalInfoForm.permanentAddress}
                        onChange={(e) =>
                          handlePersonalInfoChange(
                            "permanentAddress",
                            e.target.value,
                          )
                        }
                        disabled={isSameAddress}
                      />
                      {renderInlineError(
                        "personal.permanentAddress",
                        2,
                        getPersonalFieldError("permanentAddress"),
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom rows: Religion, Caste, Category */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Religion
                    </label>
                    <Select
                      value={personalInfoForm.religion}
                      onValueChange={(value) =>
                        handlePersonalInfoChange("religion", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select religion" />
                      </SelectTrigger>
                      <SelectContent>
                        {religionOptions.map((option) => (
                          <SelectItem
                            key={`religion-${option.value_id ?? option.value_name}`}
                            value={option.value_name as string}
                          >
                            {option.value_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {renderInlineError(
                      "personal.religion",
                      2,
                      getPersonalFieldError("religion"),
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Caste
                    </label>
                    <Input
                      placeholder="Enter caste"
                      value={personalInfoForm.caste}
                      onChange={(e) =>
                        handlePersonalInfoChange("caste", e.target.value)
                      }
                    />
                    {renderInlineError(
                      "personal.caste",
                      2,
                      getPersonalFieldError("caste"),
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Category
                    </label>
                    <Select
                      value={personalInfoForm.category}
                      onValueChange={(value) =>
                        handlePersonalInfoChange("category", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map((option) => (
                          <SelectItem
                            key={`category-${option.value_id ?? option.value_name}`}
                            value={option.value_name as string}
                          >
                            {option.value_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {renderInlineError(
                      "personal.category",
                      2,
                      getPersonalFieldError("category"),
                    )}
                  </div>
                </div>

                {/* Caste Certificate Upload - visible only when category is not Open */}
                {shouldShowCasteCertificate && (
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Caste Certificate Upload
                    </label>
                    {casteCertificateUrl ? (
                      <div className="flex items-center gap-3">
                        <a
                          href={casteCertificateUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-indigo-600 underline break-all"
                        >
                          View Uploaded Caste Certificate
                        </a>
                        <button
                          type="button"
                          onClick={handleRemoveCasteCertificate}
                          disabled={isRemovingCasteCertificate}
                          className="text-xs px-3 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-60"
                        >
                          {isRemovingCasteCertificate
                            ? "Removing..."
                            : "Remove"}
                        </button>
                      </div>
                    ) : (
                      <Input
                        type="file"
                        accept=".jpg,.jpeg,.pdf"
                        onChange={handleCasteCertificateChange}
                        disabled={isUploadingCasteCertificate}
                      />
                    )}
                    {isUploadingCasteCertificate && (
                      <p className="text-xs text-slate-500 mt-1">
                        Uploading caste certificate...
                      </p>
                    )}
                    {renderInlineError(
                      "personal.casteCertificate",
                      2,
                      getPersonalFieldError("casteCertificate"),
                    )}
                    {personalInfoForm.casteCertificate && (
                      <p className="text-xs text-slate-500 mt-1">
                        Selected: {personalInfoForm.casteCertificate.name}
                      </p>
                    )}
                  </div>
                )}

                {/* Mother Tongue, Hobbies and Wish to Join NSS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Mother Tongue
                    </label>
                    <Input
                      placeholder="Enter mother tongue"
                      value={personalInfoForm.motherTongue}
                      onChange={(e) =>
                        handlePersonalInfoChange("motherTongue", e.target.value)
                      }
                    />
                    {renderInlineError(
                      "personal.motherTongue",
                      2,
                      getPersonalFieldError("motherTongue"),
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Hobbies
                    </label>
                    <Input
                      placeholder="Enter hobbies"
                      value={personalInfoForm.hobbies}
                      onChange={(e) =>
                        handlePersonalInfoChange("hobbies", e.target.value)
                      }
                    />
                    {renderInlineError(
                      "personal.hobbies",
                      2,
                      getPersonalFieldError("hobbies"),
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Wish to Join NSS
                    </label>
                    <Select
                      value={personalInfoForm.wishToJoinNss}
                      onValueChange={(value) =>
                        handlePersonalInfoChange("wishToJoinNss", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select choice" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                    {renderInlineError(
                      "personal.wishToJoinNss",
                      2,
                      getPersonalFieldError("wishToJoinNss"),
                    )}
                  </div>
                </div>

                {/* Differently Abled Status, Type of Disability and certificate (conditional) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Differently Abled
                    </label>
                    <Select
                      value={personalInfoForm.differentlyAbledStatus}
                      onValueChange={(value) =>
                        handlePersonalInfoChange(
                          "differentlyAbledStatus",
                          value,
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                    {renderInlineError(
                      "personal.differentlyAbledStatus",
                      2,
                      getPersonalFieldError("differentlyAbledStatus"),
                    )}
                  </div>
                  {shouldShowDisabilityFields && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Type of Disability
                      </label>
                      <Select
                        value={personalInfoForm.typeOfDisability}
                        onValueChange={(value) =>
                          handlePersonalInfoChange("typeOfDisability", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type of disability" />
                        </SelectTrigger>
                        <SelectContent>
                          {disabilityOptions.map((option) => (
                            <SelectItem
                              key={`disability-${option.value_id ?? option.value_name}`}
                              value={option.value_name as string}
                            >
                              {option.value_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {renderInlineError(
                        "personal.typeOfDisability",
                        2,
                        getPersonalFieldError("typeOfDisability"),
                      )}
                    </div>
                  )}
                  {shouldShowDisabilityFields && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Disability Certificate Upload
                      </label>
                      {disabilityCertificateUrl ? (
                        <div className="flex items-center gap-3">
                          <a
                            href={disabilityCertificateUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-indigo-600 underline break-all"
                          >
                            View Uploaded Disability Certificate
                          </a>
                          <button
                            type="button"
                            onClick={handleRemoveDisabilityCertificate}
                            disabled={isRemovingDisabilityCertificate}
                            className="text-xs px-3 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-60"
                          >
                            {isRemovingDisabilityCertificate
                              ? "Removing..."
                              : "Remove"}
                          </button>
                        </div>
                      ) : (
                        <Input
                          type="file"
                          accept=".jpg,.jpeg,.pdf"
                          onChange={handleDisabilityCertificateChange}
                          disabled={isUploadingDisabilityCertificate}
                        />
                      )}
                      {isUploadingDisabilityCertificate && (
                        <p className="text-xs text-slate-500 mt-1">
                          Uploading disability certificate...
                        </p>
                      )}
                      {renderInlineError(
                        "personal.disabilityCertificate",
                        2,
                        getPersonalFieldError("disabilityCertificate"),
                      )}
                      {personalInfoForm.disabilityCertificate && (
                        <p className="text-xs text-slate-500 mt-1">
                          Selected:{" "}
                          {personalInfoForm.disabilityCertificate.name}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Father, Mother and Guardian Details */}
                <div className="space-y-3">
                  <h3 className="text-base font-semibold text-slate-800">
                    Father, Mother and Guardian Details
                  </h3>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-sm min-w-[820px]">
                      <thead className="bg-slate-50 text-slate-700">
                        <tr>
                          <th className="text-left px-3 py-2 font-semibold">
                            Relation
                          </th>
                          <th className="text-left px-3 py-2 font-semibold">
                            Name
                          </th>
                          <th className="text-left px-3 py-2 font-semibold">
                            Contact
                          </th>
                          <th className="text-left px-3 py-2 font-semibold">
                            E-mail
                          </th>
                          <th className="text-left px-3 py-2 font-semibold">
                            Occupation
                          </th>
                          <th className="text-left px-3 py-2 font-semibold">
                            Annual Income
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {relativeDetails.map((entry) => (
                          <tr
                            key={entry.relation}
                            className="border-t border-slate-100"
                          >
                            <td className="px-3 py-2 font-medium text-slate-700">
                              {entry.relation}
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                value={entry.name}
                                onChange={(e) =>
                                  handleRelativeDetailsChange(
                                    entry.relation,
                                    "name",
                                    e.target.value,
                                  )
                                }
                                placeholder={`Enter ${entry.relation.toLocaleUpperCase()}'s name`}
                              />
                              {renderInlineError(
                                `relative.${entry.relation}.name`,
                                2,
                                getRelativeFieldError(entry.relation, "name"),
                              )}
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={10}
                                value={entry.contact}
                                onChange={(e) =>
                                  handleRelativeDetailsChange(
                                    entry.relation,
                                    "contact",
                                    e.target.value,
                                  )
                                }
                                placeholder="Contact"
                              />
                              {renderInlineError(
                                `relative.${entry.relation}.contact`,
                                2,
                                getRelativeFieldError(
                                  entry.relation,
                                  "contact",
                                ),
                              )}
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="email"
                                value={entry.email}
                                onChange={(e) =>
                                  handleRelativeDetailsChange(
                                    entry.relation,
                                    "email",
                                    e.target.value,
                                  )
                                }
                                placeholder="E-mail"
                              />
                              {renderInlineError(
                                `relative.${entry.relation}.email`,
                                2,
                                getRelativeFieldError(entry.relation, "email"),
                              )}
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                value={entry.occupation}
                                onChange={(e) =>
                                  handleRelativeDetailsChange(
                                    entry.relation,
                                    "occupation",
                                    e.target.value,
                                  )
                                }
                                placeholder="Occupation"
                              />
                              {renderInlineError(
                                `relative.${entry.relation}.occupation`,
                                2,
                                getRelativeFieldError(
                                  entry.relation,
                                  "occupation",
                                ),
                              )}
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                value={entry.annualIncome}
                                onChange={(e) =>
                                  handleRelativeDetailsChange(
                                    entry.relation,
                                    "annualIncome",
                                    e.target.value,
                                  )
                                }
                                placeholder="Annual income"
                              />
                              {renderInlineError(
                                `relative.${entry.relation}.annualIncome`,
                                2,
                                getRelativeFieldError(
                                  entry.relation,
                                  "annualIncome",
                                ),
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <h2 className="text-xl font-bold text-slate-800">
                  Academic Details
                </h2>

                {courseRegistrationForm.feePaymentStatus.toLowerCase() ===
                "paid" ? (
                  <>
                    {/* Eligibility Number for specific courses */}
                    {(courseRegistrationForm.courseRegistration.slice(0, 11) ===
                      "S.Y. B.Com." ||
                      courseRegistrationForm.courseRegistration.slice(0, 11) ===
                        "T.Y. B.Com." ||
                      courseRegistrationForm.courseRegistration.slice(0, 11) ===
                        "S.Y. M.Com.") && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Eligibility Number
                          </label>
                          <Input
                            type="text"
                            value={courseRegistrationForm.eligibilityNumber}
                            onChange={(e) =>
                              handleCourseRegistrationChange(
                                "eligibilityNumber",
                                e.target.value,
                              )
                            }
                            placeholder="Enter eligibility number"
                          />
                          {renderInlineError(
                            "courseRegistration.eligibilityNumber",
                            3,
                            getCourseRegistrationFieldError(
                              "eligibilityNumber",
                            ),
                          )}
                        </div>
                      </div>
                    )}

                    {/* Row 3: Conditional fields based on course selection */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Show Jai Hind / Non Jai Hind only for B Com 1st year */}
                      {courseRegistrationForm.courseRegistration.slice(
                        0,
                        11,
                      ) === "F.Y. B.Com." && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Jai Hind / Non Jai Hind
                          </label>
                          <Select
                            value={courseRegistrationForm.jaiHindStatus}
                            onValueChange={(value) =>
                              handleCourseRegistrationChange(
                                "jaiHindStatus",
                                value,
                              )
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select option" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Jai Hind">Jai Hind</SelectItem>
                              <SelectItem value="Non Jai Hind">
                                Non Jai Hind
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {/* Show MUCC / Non MUCC only for M Com 1st year */}
                      {courseRegistrationForm.courseRegistration ===
                        "F.Y. M.Com." && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            MUCC / Non MUCC
                          </label>
                          <Select
                            value={courseRegistrationForm.MUCCNonMUCCNumber}
                            onValueChange={(value) =>
                              handleCourseRegistrationChange(
                                "MUCCNonMUCCNumber",
                                value,
                              )
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select option" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="MUCC">MUCC</SelectItem>
                              <SelectItem value="Non MUCC">Non MUCC</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {/* Roll Number field removed as per requirements */}
                    </div>

                    {/* Show HSC College Name and HSC Seat No for B Com 1st year */}
                    {courseRegistrationForm.courseRegistration.slice(0, 11) ===
                      "F.Y. B.Com." && (
                      <>
                        {/* Row 4: HSC College Name and HSC Board Name */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              HSC College Name
                            </label>
                            <Input
                              placeholder="Enter HSC college name"
                              value={courseRegistrationForm.hscCollegeName}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "hscCollegeName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              HSC Board Name
                            </label>
                            <Input
                              placeholder="Enter HSC board name"
                              value={courseRegistrationForm.hscBoardName}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "hscBoardName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 5: HSC Seat No, HSC Passing Year, and HSC Marksheet Upload */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              HSC Seat No
                            </label>
                            <Input
                              placeholder="Enter HSC seat number"
                              value={courseRegistrationForm.hscSeatNo}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "hscSeatNo",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              HSC Passing Year
                            </label>
                            <Input
                              placeholder="Enter HSC passing year"
                              value={courseRegistrationForm.hscPassingYear}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "hscPassingYear",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Upload HSC Marksheet in PDF Format (Should not be
                              greater than 500 kb)
                            </label>
                            {marksheetUrls.hsc ? (
                              <div className="mt-1 flex items-center gap-3 flex-wrap">
                                <a
                                  href={marksheetUrls.hsc}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-sm text-blue-600 hover:underline"
                                >
                                  View uploaded marksheet
                                </a>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleMarksheetRemove("hsc", "hscMarksheet")
                                  }
                                  disabled={
                                    uploadingMarksheetKey === "hsc" ||
                                    removingMarksheetKey === "hsc"
                                  }
                                >
                                  {removingMarksheetKey === "hsc"
                                    ? "Removing..."
                                    : "Remove"}
                                </Button>
                              </div>
                            ) : (
                              <Input
                                type="file"
                                accept=".pdf"
                                onChange={handleHscMarksheetChange}
                                disabled={
                                  uploadingMarksheetKey === "hsc" ||
                                  removingMarksheetKey === "hsc"
                                }
                              />
                            )}
                            {uploadingMarksheetKey === "hsc" && (
                              <p className="text-xs text-slate-500 mt-1">
                                Uploading...
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Row 6: Total Marks, Obtained Marks, and Percentage */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Total Marks
                            </label>
                            <Input
                              placeholder="Enter total marks"
                              value={courseRegistrationForm.totalMarks}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "totalMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Obtained Marks
                            </label>
                            <Input
                              placeholder="Enter obtained marks"
                              value={courseRegistrationForm.obtainedMarks}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "obtainedMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Percentage
                            </label>
                            <Input
                              placeholder="Auto-calculated"
                              value={courseRegistrationForm.percentage}
                              readOnly
                            />
                          </div>
                        </div>

                        <div className="border-b border-slate-200" />
                      </>
                    )}

                    {/* Show FY fields for B Com 2nd Year and B Com 3rd year */}
                    {["S.Y. B.Com.", "T.Y. B.Com."].includes(
                      courseRegistrationForm.courseRegistration.slice(0, 11),
                    ) && (
                      <>
                        {/* Row 7: FY College Name and FY University Name */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY College Name
                            </label>
                            <Input
                              placeholder="Enter FY college name"
                              value={courseRegistrationForm.fyCollegeName}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyCollegeName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY University Name
                            </label>
                            <Input
                              placeholder="Enter FY university name"
                              value={courseRegistrationForm.fyUniversityName}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyUniversityName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 8: FY Semester two Seat Number, Examination PRN, First Year Passing Year */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY Semester two Seat Number
                            </label>
                            <Input
                              placeholder="Enter FY sem 2 seat number"
                              value={courseRegistrationForm.fySem2SeatNumber}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fySem2SeatNumber",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Examination PRN
                            </label>
                            <Input
                              placeholder="Enter examination PRN"
                              value={courseRegistrationForm.examinationPrn}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "examinationPrn",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              First Year Passing Year
                            </label>
                            <Input
                              placeholder="Enter FY passing year"
                              value={courseRegistrationForm.fyPassingYear}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyPassingYear",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 9: FY Total Marks, FY Obtained Marks, FY Percentage */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY Total Marks
                            </label>
                            <Input
                              placeholder="Enter FY total marks"
                              value={courseRegistrationForm.fyTotalMarks}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyTotalMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY Obtained Marks
                            </label>
                            <Input
                              placeholder="Enter FY obtained marks"
                              value={courseRegistrationForm.fyObtainedMarks}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyObtainedMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY Percentage
                            </label>
                            <Input
                              placeholder="Auto-calculated"
                              value={courseRegistrationForm.fyPercentage}
                              readOnly
                            />
                          </div>
                        </div>

                        {/* Row 10: Result and FY Sem 2 Marksheet Upload */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Result: Pass/Fail with A T K T :
                            </label>
                            <Select
                              value={courseRegistrationForm.fyResult}
                              onValueChange={(value) =>
                                handleCourseRegistrationChange(
                                  "fyResult",
                                  value,
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select result" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Pass">Pass</SelectItem>
                                <SelectItem value="Fail">Fail</SelectItem>
                                <SelectItem value="Pass with ATKT">
                                  Pass with ATKT
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Upload First Year Sem 2 Marksheet in PDF Format
                              (Should not be greater than 500 kb)
                            </label>
                            {marksheetUrls.fy_bcom ? (
                              <div className="mt-1 flex items-center gap-3 flex-wrap">
                                <a
                                  href={marksheetUrls.fy_bcom}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-sm text-blue-600 hover:underline"
                                >
                                  View uploaded marksheet
                                </a>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleMarksheetRemove(
                                      "fy_bcom",
                                      "fySem2Marksheet",
                                    )
                                  }
                                  disabled={
                                    uploadingMarksheetKey === "fy_bcom" ||
                                    removingMarksheetKey === "fy_bcom"
                                  }
                                >
                                  {removingMarksheetKey === "fy_bcom"
                                    ? "Removing..."
                                    : "Remove"}
                                </Button>
                              </div>
                            ) : (
                              <Input
                                type="file"
                                accept=".pdf"
                                onChange={handleFySem2MarksheetChange}
                                disabled={
                                  uploadingMarksheetKey === "fy_bcom" ||
                                  removingMarksheetKey === "fy_bcom"
                                }
                              />
                            )}
                            {uploadingMarksheetKey === "fy_bcom" && (
                              <p className="text-xs text-slate-500 mt-1">
                                Uploading...
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="border-b border-slate-200" />
                      </>
                    )}

                    {/* Show SY fields for B Com 3rd year */}
                    {courseRegistrationForm.courseRegistration.slice(0, 11) ===
                      "T.Y. B.Com." && (
                      <>
                        {/* Row 11: SY College Name and SY University Name */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              SY College Name
                            </label>
                            <Input
                              placeholder="Enter SY college name"
                              value={courseRegistrationForm.syCollegeName}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "syCollegeName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              SY University Name
                            </label>
                            <Input
                              placeholder="Enter SY university name"
                              value={courseRegistrationForm.syUniversityName}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "syUniversityName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 12: SY Semester two Seat Number and SY Passing Year */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              SY Semester two Seat Number
                            </label>
                            <Input
                              placeholder="Enter SY sem 2 seat number"
                              value={courseRegistrationForm.sySem2SeatNumber}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "sySem2SeatNumber",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              SY Passing Year
                            </label>
                            <Input
                              placeholder="Enter SY passing year"
                              value={courseRegistrationForm.syPassingYear}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "syPassingYear",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 13: SY Total Marks, SY Obtained Marks, SY Percentage */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              SY Total Marks
                            </label>
                            <Input
                              placeholder="Enter SY total marks"
                              value={courseRegistrationForm.syTotalMarks}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "syTotalMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              SY Obtained Marks
                            </label>
                            <Input
                              placeholder="Enter SY obtained marks"
                              value={courseRegistrationForm.syObtainedMarks}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "syObtainedMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              SY Percentage
                            </label>
                            <Input
                              placeholder="Auto-calculated"
                              value={courseRegistrationForm.syPercentage}
                              readOnly
                            />
                          </div>
                        </div>

                        {/* Row 14: SY Result and SY Sem 2 Marksheet Upload */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Result: SY Pass/Fail with A T K T :
                            </label>
                            <Select
                              value={courseRegistrationForm.syResult}
                              onValueChange={(value) =>
                                handleCourseRegistrationChange(
                                  "syResult",
                                  value,
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select result" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Pass">Pass</SelectItem>
                                <SelectItem value="Fail">Fail</SelectItem>
                                <SelectItem value="Pass with ATKT">
                                  Pass with ATKT
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Upload Second Year Sem 2 Marksheet in PDF Format
                              (Should not be greater than 500 kb)
                            </label>
                            {marksheetUrls.sy_bcom ? (
                              <div className="mt-1 flex items-center gap-3 flex-wrap">
                                <a
                                  href={marksheetUrls.sy_bcom}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-sm text-blue-600 hover:underline"
                                >
                                  View uploaded marksheet
                                </a>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleMarksheetRemove(
                                      "sy_bcom",
                                      "sySem2Marksheet",
                                    )
                                  }
                                  disabled={
                                    uploadingMarksheetKey === "sy_bcom" ||
                                    removingMarksheetKey === "sy_bcom"
                                  }
                                >
                                  {removingMarksheetKey === "sy_bcom"
                                    ? "Removing..."
                                    : "Remove"}
                                </Button>
                              </div>
                            ) : (
                              <Input
                                type="file"
                                accept=".pdf"
                                onChange={handleSySem2MarksheetChange}
                                disabled={
                                  uploadingMarksheetKey === "sy_bcom" ||
                                  removingMarksheetKey === "sy_bcom"
                                }
                              />
                            )}
                            {uploadingMarksheetKey === "sy_bcom" && (
                              <p className="text-xs text-slate-500 mt-1">
                                Uploading...
                              </p>
                            )}
                            {renderInlineError(
                              "courseRegistration.sySem2Marksheet",
                              3,
                              getCourseRegistrationFieldError(
                                "sySem2Marksheet",
                              ),
                            )}
                          </div>
                        </div>

                        <div className="border-b border-slate-200" />
                      </>
                    )}

                    {/* Show Graduation fields for M Com 1st year */}
                    {courseRegistrationForm.courseRegistration ===
                      "F.Y. M.Com." && (
                      <>
                        {/* Row 15: Graduation College Name and Graduation University Name */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Graduation College Name
                            </label>
                            <Input
                              placeholder="Enter graduation college name"
                              value={
                                courseRegistrationForm.graduationCollegeName
                              }
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "graduationCollegeName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Graduation University Name
                            </label>
                            <Input
                              placeholder="Enter graduation university name"
                              value={
                                courseRegistrationForm.graduationUniversityName
                              }
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "graduationUniversityName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 16: Graduation Seat Number and Graduation Passing Year */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Graduation Seat Number
                            </label>
                            <Input
                              placeholder="Enter graduation seat number"
                              value={
                                courseRegistrationForm.graduationSeatNumber
                              }
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "graduationSeatNumber",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Graduation Passing Year
                            </label>
                            <Input
                              placeholder="Enter graduation passing year"
                              value={
                                courseRegistrationForm.graduationPassingYear
                              }
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "graduationPassingYear",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 17: Graduation Total Marks, Graduation Obtained Marks, Graduation Percentage */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Graduation Total Marks
                            </label>
                            <Input
                              placeholder="Enter graduation total marks"
                              value={
                                courseRegistrationForm.graduationTotalMarks
                              }
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "graduationTotalMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Graduation Obtained Marks
                            </label>
                            <Input
                              placeholder="Enter graduation obtained marks"
                              value={
                                courseRegistrationForm.graduationObtainedMarks
                              }
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "graduationObtainedMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Graduation Percentage
                            </label>
                            <Input
                              placeholder="Auto-calculated"
                              value={
                                courseRegistrationForm.graduationPercentage
                              }
                              readOnly
                            />
                          </div>
                        </div>

                        {/* Row 18: Graduation Marksheet Upload */}
                        <div className="grid grid-cols-1 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Upload Graduation Marksheet in PDF Format (Should
                              not be greater than 500 kb)
                            </label>
                            {marksheetUrls.graduation ? (
                              <div className="mt-1 flex items-center gap-3 flex-wrap">
                                <a
                                  href={marksheetUrls.graduation}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-sm text-blue-600 hover:underline"
                                >
                                  View uploaded marksheet
                                </a>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleMarksheetRemove(
                                      "graduation",
                                      "graduationMarksheet",
                                    )
                                  }
                                  disabled={
                                    uploadingMarksheetKey === "graduation" ||
                                    removingMarksheetKey === "graduation"
                                  }
                                >
                                  {removingMarksheetKey === "graduation"
                                    ? "Removing..."
                                    : "Remove"}
                                </Button>
                              </div>
                            ) : (
                              <Input
                                type="file"
                                accept=".pdf"
                                onChange={handleGraduationMarksheetChange}
                                disabled={
                                  uploadingMarksheetKey === "graduation" ||
                                  removingMarksheetKey === "graduation"
                                }
                              />
                            )}
                            {uploadingMarksheetKey === "graduation" && (
                              <p className="text-xs text-slate-500 mt-1">
                                Uploading...
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="border-b border-slate-200" />
                      </>
                    )}

                    {/* Show FY MCOM fields for M Com 2nd year */}
                    {courseRegistrationForm.courseRegistration ===
                      "S.Y. M.Com." && (
                      <>
                        {/* Row 19: FY MCOM College Name and FY MCOM University Name */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY MCOM College Name
                            </label>
                            <Input
                              placeholder="Enter FY MCOM college name"
                              value={courseRegistrationForm.fyMcomCollegeName}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyMcomCollegeName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY MCOM University Name
                            </label>
                            <Input
                              placeholder="Enter FY MCOM university name"
                              value={
                                courseRegistrationForm.fyMcomUniversityName
                              }
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyMcomUniversityName",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 20: FY MCOM Semester two Seat Number and FY MCOM Passing Year */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY MCOM Semester two Seat Number
                            </label>
                            <Input
                              placeholder="Enter FY MCOM sem 2 seat number"
                              value={
                                courseRegistrationForm.fyMcomSem2SeatNumber
                              }
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyMcomSem2SeatNumber",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY MCOM Passing Year
                            </label>
                            <Input
                              placeholder="Enter FY MCOM passing year"
                              value={courseRegistrationForm.fyMcomPassingYear}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyMcomPassingYear",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>

                        {/* Row 21: FY MCOM Total Marks, FY MCOM Obtained Marks, FY MCOM Percentage */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY MCOM Total Marks
                            </label>
                            <Input
                              placeholder="Enter FY MCOM total marks"
                              value={courseRegistrationForm.fyMcomTotalMarks}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyMcomTotalMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY MCOM Obtained Marks
                            </label>
                            <Input
                              placeholder="Enter FY MCOM obtained marks"
                              value={courseRegistrationForm.fyMcomObtainedMarks}
                              onChange={(e) =>
                                handleCourseRegistrationChange(
                                  "fyMcomObtainedMarks",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              FY MCOM Percentage
                            </label>
                            <Input
                              placeholder="Auto-calculated"
                              value={courseRegistrationForm.fyMcomPercentage}
                              readOnly
                            />
                          </div>
                        </div>

                        {/* Row 22: FY MCOM Result and FY MCOM Sem 2 Marksheet Upload */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Result: Pass/Fail with A T K T :
                            </label>
                            <Select
                              value={courseRegistrationForm.fyMcomResult}
                              onValueChange={(value) =>
                                handleCourseRegistrationChange(
                                  "fyMcomResult",
                                  value,
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select result" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Pass">Pass</SelectItem>
                                <SelectItem value="Fail">Fail</SelectItem>
                                <SelectItem value="Pass with ATKT">
                                  Pass with ATKT
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Upload First Year MCOM Sem 2 Marksheet in PDF
                              Format (Should not be greater than 500 kb)
                            </label>
                            {marksheetUrls.fy_mcom ? (
                              <div className="mt-1 flex items-center gap-3 flex-wrap">
                                <a
                                  href={marksheetUrls.fy_mcom}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-sm text-blue-600 hover:underline"
                                >
                                  View uploaded marksheet
                                </a>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleMarksheetRemove(
                                      "fy_mcom",
                                      "fyMcomSem2Marksheet",
                                    )
                                  }
                                  disabled={
                                    uploadingMarksheetKey === "fy_mcom" ||
                                    removingMarksheetKey === "fy_mcom"
                                  }
                                >
                                  {removingMarksheetKey === "fy_mcom"
                                    ? "Removing..."
                                    : "Remove"}
                                </Button>
                              </div>
                            ) : (
                              <Input
                                type="file"
                                accept=".pdf"
                                onChange={handleFyMcomSem2MarksheetChange}
                                disabled={
                                  uploadingMarksheetKey === "fy_mcom" ||
                                  removingMarksheetKey === "fy_mcom"
                                }
                              />
                            )}
                            {uploadingMarksheetKey === "fy_mcom" && (
                              <p className="text-xs text-slate-500 mt-1">
                                Uploading...
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="border-b border-slate-200" />
                      </>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-slate-600">
                    Set Fee Payment Status to Paid in Step 1 to fill academic
                    details.
                  </p>
                )}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-2 animate-in fade-in duration-500">
                <h2 className="text-xl font-bold text-slate-800">
                  Declaration by Students and Signatures
                </h2>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                  <p className="text-sm leading-6 text-slate-700">
                    I, the undersigned, hereby declare that I have carefully
                    read and understood all the rules and regulations of the
                    college as stated above. I fully accept and agree to abide
                    by these rules throughout my period of study. I understand
                    that maintaining a minimum of 75% attendance, always wearing
                    my identity card on campus, appearing for all examinations,
                    and following all academic and disciplinary requirements are
                    mandatory.
                  </p>

                  <p className="text-sm leading-6 text-slate-700">
                    I acknowledge that failure to comply with these rules may
                    result in disciplinary action, penalties, or even
                    cancellation of my term or admission, depending on the
                    severity of the violation. I also accept my responsibility
                    to stay informed about notices displayed by the college, to
                    protect and respect college property and to uphold the
                    cleanliness, discipline, and decorum of the institution. I
                    understand that acts such as ragging, smoking on campus,
                    unauthorized use of mobile phones and damage to college
                    property are serious offenses and will lead to strict action
                    as per college policy and law.
                  </p>

                  <p className="text-sm leading-6 text-slate-700">
                    I further commit in keeping the college informed of any
                    changes in my contact information and in maintaining open
                    communication with my parents or guardians regarding my
                    academic performance and conduct.
                  </p>

                  <p className="text-sm leading-6 text-slate-700 font-medium">
                    By signing this declaration, I pledge to honour the values
                    of the institution and to contribute positively to the
                    college community. I will conduct myself responsibly and
                    respectfully, always upholding the reputation and dignity of
                    the college.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Date
                      </label>
                      <Input
                        type="date"
                        value={signatures.date}
                        onChange={(e) =>
                          handleSignatureChange("date", e.target.value)
                        }
                      />
                      {attemptedStep4Submit &&
                        !!getDeclarationFieldError("date") && (
                          <p className="mt-1 text-xs text-red-600">
                            {getDeclarationFieldError("date")}
                          </p>
                        )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Place
                      </label>
                      <Input
                        placeholder="Enter place"
                        value={signatures.place}
                        onChange={(e) =>
                          handleSignatureChange("place", e.target.value)
                        }
                      />
                      {attemptedStep4Submit &&
                        !!getDeclarationFieldError("place") && (
                          <p className="mt-1 text-xs text-red-600">
                            {getDeclarationFieldError("place")}
                          </p>
                        )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Time
                      </label>
                      <Input
                        type="time"
                        value={signatures.time}
                        onChange={(e) =>
                          handleSignatureChange("time", e.target.value)
                        }
                      />
                      {attemptedStep4Submit &&
                        !!getDeclarationFieldError("time") && (
                          <p className="mt-1 text-xs text-red-600">
                            {getDeclarationFieldError("time")}
                          </p>
                        )}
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
                    I have read and understood the declaration and hereby agree
                    to comply with all the rules, regulations, and policies of
                    the institution.
                  </span>
                </label>
                {attemptedStep4Submit &&
                  !!getDeclarationFieldError("declaration") && (
                    <p className="-mt-3 text-xs text-red-600">
                      {getDeclarationFieldError("declaration")}
                    </p>
                  )}
              </div>
            )}
          </fieldset>
        </div>

        <div className="mt-12 flex justify-between border-t pt-2">
          <button
            type="button"
            onClick={() => setStep((current) => Math.max(1, current - 1))}
            disabled={step === 1 || isSubmittingDeclaration}
            className="flex items-center px-6 py-2 text-slate-600 font-medium disabled:opacity-30"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </button>

          <div className="flex items-center gap-3">
            {step === totalSteps && isDeclarationSubmitted && (
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </Button>
            )}
            {step === totalSteps && isDeclarationSubmitted && (
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadPdf}
                className="ml-2 bg-red-600 text-white hover:bg-red-700"
              >
                Download PDF
              </Button>
            )}

            <button
              type="button"
              onClick={handleNextStep}
              disabled={isNextButtonDisabled}
              className={`flex items-center px-8 py-2 bg-indigo-600 text-white rounded-lg font-bold transition ${
                isNextButtonDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "hover:bg-indigo-700 shadow-lg shadow-indigo-200"
              }`}
            >
              {(step === 1 && isSavingStep1) ||
              (step === 2 && isSavingStep2) ||
              (step === 3 && isSavingStep3)
                ? "Saving..."
                : step === totalSteps
                  ? isSubmittingDeclaration
                    ? "Submitting..."
                    : isDeclarationSubmitted
                      ? "Registration Submitted"
                      : "Submit Registration"
                  : isDeclarationSubmitted
                    ? "Next Step"
                    : "Save and Next Step"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppPage;
