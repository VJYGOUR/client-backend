import { useEffect, useMemo, useState } from "react";

// Web font import for Book Antiqua alternative (PT Serif)
// Book Antiqua is not available on Google Fonts, so we use PT Serif as a close match
const ptSerifFontLink = document.createElement('link');
ptSerifFontLink.rel = 'stylesheet';
ptSerifFontLink.href = 'https://fonts.googleapis.com/css2?family=PT+Serif:wght@700&display=swap';
if (!document.head.querySelector(`link[href='${ptSerifFontLink.href}']`)) {
  document.head.appendChild(ptSerifFontLink);
}
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { AuthSessionStore } from "@/lib/auth-session";

type VwApplicationRow = {
  id: string | null;
  created_by: string | null;
  name: string | null;
  year: number | null;
  status: string | null;
};

type ApplicationRow = {
  id: string;
  full_name: string | null;
  dob: string | null;
  aadhar: string | null;
  apar: string | null;
  blood: string | null;
  gender: string | null;
  mobile: string | null;
  email: string | null;
  passportphotourl: string | null;
  signatureurl: string | null;
  presentaddress: string | null;
  permaddress: string | null;
  sameaddress: boolean | null;
  religion: string | null;
  caste: string | null;
  category: string | null;
  hobby: string | null;
  nss: string | null;
  diffabled: string | null;
  distype: string | null;
  discerturl: string | null;
  casteurl: string | null;
  decdate: string | null;
  decplace: string | null;
  dectime: string | null;
  declaration: boolean | null;
  maritalstatus: string;
  nationality: string;
  eligibilitynumber: string | null;
  birthplace: string | null;
};

type ApplicantRelationRow = {
  relation: string;
  name: string | null;
  contact: string | null;
  email: string | null;
  occupation: string | null;
  income: string | null;
};

type EduHistoryRow = {
  course: string | null;
  jaihind: boolean;
  mucc: boolean;
  eligibilitynumber: string | null;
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

const staticHeaderLines = [
  "Jai Hind Sindhu Education Trust’s",
  "Manghanmal Udharam College of Commerce",
  "Pimpri, Pune – 411017.",
  "(Affiliated to Savitribai Phule Pune University)", 
  "Online Admission Form" 
];

const formatDate = (value: string | null | undefined): string => {
  if (!value) {
    return "-";
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return parsedDate.toLocaleDateString("en-GB");
};

const formatBoolean = (value: boolean | null | undefined): string => {
  if (value === null || value === undefined) {
    return "-";
  }

  return value ? "Yes" : "No";
};

const normalizeCourseLabel = (course: string | null | undefined): string => {
  const normalized = (course ?? "").trim().toLowerCase();

  if (normalized === "hsc") return "HSC";
  if (normalized === "fy_bcom") return "FY B.Com";
  if (normalized === "sy_bcom") return "SY B.Com";
  if (normalized === "graduation") return "Graduation";
  if (normalized === "fy_mcom") return "FY M.Com";

  return course ?? "Academic Record";
};

const getCourseKey = (className: string): string => {
  if (className.slice(0, 11) === "F.Y. B.Com.") return "hsc";
  if (className.slice(0, 11) === "S.Y. B.Com.") return "fy_bcom";
  if (className.slice(0, 11) === "T.Y. B.Com.") return "sy_bcom";
  if (className.slice(0, 11) === "F.Y. M.Com.") return "graduation";
  if (className.slice(0, 11) === "S.Y. M.Com.") return "fy_mcom";
  return "";
};

const loadLogoDataUrl = async (): Promise<string | null> => {
  try {
    const response = await fetch("/JHSETrust.png");
    if (!response.ok) {
      return null;
    }

    const blob = await response.blob();

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Failed to read logo file."));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
};

const loadImageDataUrl = async (url: string | null | undefined): Promise<string | null> => {
  if (!url) return null;

  // Keep backward compatibility for previously stored Dropbox links.
  let directUrl = url.includes("dropbox.com") && !url.includes("raw=1")
    ? `${url}${url.includes("?") ? "&" : "?"}raw=1`
    : url;

  // 2. Use a free public CORS proxy (this is the only way on pure client-side)
  //const proxiedUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(directUrl)}`;
  const proxiedUrl = `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(directUrl)}`;
  
  try {
    const response = await fetch(proxiedUrl, {
      method: 'GET',
      mode: 'cors',           // Must be 'cors' (not 'no-cors')
      credentials: 'omit',
      cache: 'no-cache',
    });

    if (!response.ok) {
      console.error(`Proxy fetch failed: ${response.status} ${response.statusText}`);
      return null;
    }

    const blob = await response.blob();

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Failed to read image file."));
      reader.readAsDataURL(blob);
    });

  } catch (error) {
    console.error("Failed to load image:", error);
    return null;
  }
};

const imageFormatFromDataUrl = (dataUrl: string): "PNG" | "JPEG" => {
  if (dataUrl.startsWith("data:image/png")) {
    return "PNG";
  }

  return "JPEG";
};

const getImageDimensions = (dataUrl: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      reject(new Error("Failed to load image for dimensions"));
    };
    img.src = dataUrl;
  });
};

const ApplicationPdfDownload = () => {
  const navigate = useNavigate();
  const { applicationId } = useParams<{ applicationId: string }>();

  const [isLoading, setIsLoading] = useState(true);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [vwApplication, setVwApplication] = useState<VwApplicationRow | null>(null);
  const [application, setApplication] = useState<ApplicationRow | null>(null);
  const [relationRows, setRelationRows] = useState<ApplicantRelationRow[]>([]);
  const [educationRows, setEducationRows] = useState<EduHistoryRow[]>([]);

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

    const loadData = async () => {
      setIsLoading(true);

      try {
        const byIdResponse = await supabase
          .from("vw_application")
          .select("id, created_by, name, year, status")
          .eq("id", applicationId)
          .maybeSingle();

        let viewRow = byIdResponse.data as unknown as VwApplicationRow | null;
        let viewError = byIdResponse.error;

        if (!viewRow) {
          const byApplicationIdResponse = await supabase
            .from("vw_application")
            .select("id, created_by, name, year, status")
            .eq("id", applicationId)
            .maybeSingle();

          viewRow = byApplicationIdResponse.data as unknown as VwApplicationRow | null;
          viewError = byApplicationIdResponse.error;
        }

        if (viewError || !viewRow) {
          throw viewError ?? new Error("Application not found.");
        }

        if (viewRow.created_by && viewRow.created_by !== authSession.user.id) {
          navigate("/dashboard", { replace: true });
          return;
        }

        const resolvedApplicationId = viewRow.id;
        if (!resolvedApplicationId) {
          throw new Error("Invalid application id.");
        }

        const [{ data: applicationData, error: applicationError }, { data: relationData, error: relationError }, { data: educationData, error: educationError }] = await Promise.all([
          supabase
            .from("vw_application")
            .select(
              "id, full_name, dob, aadhar, apar, blood, gender, mobile, email, passportphotourl, signatureurl, presentaddress, permaddress, sameaddress, religion, caste, category, hobby, nss, diffabled, distype, discerturl, casteurl, decdate, decplace, dectime, declaration, nationality, maritalstatus, eligibilitynumber, birthplace",
            )
            .eq("id", resolvedApplicationId)
            .maybeSingle(),
          supabase
            .from("applicantrelation")
            .select("relation, name, contact, email, occupation, income")
            .eq("application_id", resolvedApplicationId)
            .order("id", { ascending: true }),
          supabase
            .from("eduhistory")
            .select(
              "course, jaihind, mucc, eligibilitynumber, rollnumber, university, college, board, seat, examprn, passingyear, totalmarks, obtainedmarks, percentage, result, marksheeturl",
            )
            .eq("application_id", resolvedApplicationId)
            .order("id", { ascending: true }),
        ]);

        //console.log("Loaded application data:", { applicationData, relationData, educationData });
        if (applicationError || !applicationData) {
          throw applicationError ?? new Error("Application details not found.");
        }

        if (relationError) {
          throw relationError;
        }

        if (educationError) {
          throw educationError;
        }

        const resolvedApplication = applicationData as unknown as ApplicationRow;
        const resolvedRelations = (relationData ?? []) as ApplicantRelationRow[];
        const resolvedEducation = (educationData ?? []) as EduHistoryRow[];

        setVwApplication(viewRow);
        setApplication(resolvedApplication);
        setRelationRows(resolvedRelations);
        setEducationRows(resolvedEducation);
        /*console.log("Application data loaded successfully.", {
          application: resolvedApplication,
          relations: resolvedRelations,
          education: resolvedEducation,
        });*/

        const blob = await generatePdf({
          applicationData: resolvedApplication,
          relationData: resolvedRelations,
          educationData: resolvedEducation,
          className: viewRow.name ?? "-",
        });
        const url = URL.createObjectURL(blob);
        setPdfBlobUrl(url);
      } catch (error) {
        console.error("Failed to load application PDF data", error);
        toast.error("Failed to load PDF data.");
        navigate("/dashboard", { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [applicationId, navigate]);

  const classDisplayName = useMemo(() => {
    if (!vwApplication) {
      return "-";
    }

    return vwApplication.name ?? vwApplication.name ?? "-";
  }, [vwApplication]);

  const generatePdf = async ({
    applicationData,
    relationData,
    educationData,
    className,
  }: {
    applicationData: ApplicationRow;
    relationData: ApplicantRelationRow[];
    educationData: EduHistoryRow[];
    className: string;
  }): Promise<Blob> => {

    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 12;
    const contentWidth = pageWidth - margin * 2;
    let y = margin;

    const ensureSpace = (requiredHeight: number) => {
      if (y + requiredHeight <= pageHeight - margin) {
        return;
      }

      doc.addPage();
      y = margin;
    };

    const fieldMarker = "__PDF_FIELD__";
    const fieldSeparator = ":::";

    const toFieldCellText = (label: string, value: string | null | undefined): string => {
      return `${fieldMarker}${label}${fieldSeparator}${value ?? "-"}`;
    };

    const parseFieldCellText = (text: string): { label: string; value: string } | null => {
      if (!text.startsWith(fieldMarker)) {
        return null;
      }

      const payload = text.slice(fieldMarker.length);
      const separatorIndex = payload.indexOf(fieldSeparator);
      if (separatorIndex === -1) {
        return null;
      }

      const label = payload.slice(0, separatorIndex);
      const value = payload.slice(separatorIndex + fieldSeparator.length) || "-";
      return { label, value };
    };

    const getCellLineCount = (text: string, width: number): number => {
      if (!text) {
        return 1;
      }

      const parsedField = parseFieldCellText(text);
      if (!parsedField) {
        return doc.splitTextToSize(text, width).length;
      }

      const labelLines = doc.splitTextToSize(`${parsedField.label}:`, width).length;
      const valueLines = doc.splitTextToSize(parsedField.value, width).length;
      return labelLines + valueLines;
    };

    const drawField = (label: string, value: string, x = margin, fieldWidth = contentWidth) => {
      const labelText = `${label}:`;
      const valueText = ` ${value || "-"}`;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      const labelWidth = doc.getTextWidth(labelText);
      ensureSpace(6);
      doc.text(labelText, x, y);
      doc.setFont("helvetica", "bold");
      doc.text(valueText, x + labelWidth, y);
      doc.setFont("helvetica", "normal");
      y += 6;
    };

    const drawSectionTitle = (title: string) => {
      ensureSpace(10);
      y += 2;
      doc.setDrawColor(31, 41, 55);
      doc.line(margin, y + 1, pageWidth - margin, y + 1);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(title, margin, y);
      y += 4;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
    };

    const drawTableCell = (x: number, topY: number, width: number, height: number, text: string) => {
      const padding = 2;
      doc.rect(x, topY, width, height);
      const maxWidth = Math.max(8, width - padding * 2);
      const parsedField = parseFieldCellText(text);

      if (parsedField) {
        const labelLines = doc.splitTextToSize(`${parsedField.label}:`, maxWidth);
        doc.setFont("helvetica", "normal");
        doc.text(labelLines, x + padding, topY + 4);

        const valueTopY = topY + 4 + labelLines.length * 4;
        const valueLines = doc.splitTextToSize(parsedField.value, maxWidth);
        doc.setFont("helvetica", "bold");
        doc.text(valueLines, x + padding, valueTopY);
        doc.setFont("helvetica", "normal");
        return;
      }

      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, x + padding, topY + 4);
    };

    const logoDataUrl = await loadLogoDataUrl();
    if (logoDataUrl) {
      doc.addImage(logoDataUrl, "PNG", margin, y, 22, 22);
    }

    // Draw static header lines with custom styles
    let headerY = y;
    const centerX = pageWidth / 2;

    // 1st Line: Bold, 13, Black
    doc.setFont("times", "bold");
    doc.setFontSize(13);
    doc.setTextColor(0, 0, 0);
    doc.text("Jai Hind Sindhu Education Trust’s", centerX, headerY, { align: "center" });
    headerY += 7;

    // 2nd Line: Bold, 24, Red
    doc.setFontSize(24);
    doc.setTextColor(220, 38, 38); // Tailwind red-600
    doc.text("          Manghanmal Udharam College of Commerce", centerX, headerY, { align: "center" });
    headerY += 5;

    // 3rd Line: Bold, 13, Black
    doc.setFontSize(13);
    doc.setTextColor(0, 0, 0);
    doc.text("Pimpri, Pune – 411017.", centerX, headerY, { align: "center" });
    headerY += 6;

    // 4th Line: Bold, 13, Blue
    doc.setFontSize(13);
    doc.setTextColor(37, 99, 235); // Tailwind blue-600
    doc.text("(Affiliated to Savitribai Phule Pune University)", centerX, headerY, { align: "center" });
    headerY += 6;

    // 5th Line: Bold, 12, Red
    doc.setFontSize(12);
    doc.setTextColor(220, 38, 38); // Tailwind red-600
    doc.text("Online Admission Form", centerX, headerY, { align: "center" });
    headerY += 6;

    y += 30;
    // Reset font and color for rest of document
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    // Switch back to default font for rest of the document
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    const classLabelText = "Class:";
    const classValueText = ` ${className}`;
    doc.setFont("helvetica", "normal");
    const classLabelWidth = doc.getTextWidth(classLabelText);
    doc.setFont("helvetica", "bold");
    const classValueWidth = doc.getTextWidth(classValueText);
    const classTextStartX = (pageWidth - (classLabelWidth + classValueWidth)) / 2;
    doc.setFont("helvetica", "normal");
    doc.text(classLabelText, classTextStartX, y);
    doc.setFont("helvetica", "bold");
    doc.text(classValueText, classTextStartX + classLabelWidth, y);
    doc.setFont("helvetica", "normal");
    y += 4;
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;

    doc.setFont("helvet4ica", "normal");
    doc.setFontSize(12);

    // Special table for course-specific fields
    const courseKey = getCourseKey(className);
    console.log("Determined course key:", courseKey, "for class name:", className, "education data:", educationData );
    const eduData = educationData.find(edu => edu.course?.toLowerCase() === courseKey);
    let statusText = "";
    if (className.slice(0, 11) === "F.Y. B.Com.") {
      //console.log("Found education data for FY B.Com:", eduData); 
      statusText = eduData?.jaihind ? "Jai Hind" : "Non Jai Hind";
    } else if (className.slice(0, 11) === "F.Y. M.Com.") {
      statusText = eduData.mucc ? "MUCC" : "Non MUCC";
    } else {
      statusText = applicationData.eligibilitynumber ?? "";
    }

      //const eligibilityNumber = eduData.eligibilitynumber ?? "";
      //const rollNumber = eduData.rollnumber ?? "";

      ensureSpace(15);
      const tableHeight0 = 8;
      const colWidth = contentWidth / 3;

      // Draw table header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      let header1 = "";
      let header2 = "Roll Number";
      let header3 = "Fee Paid";
      if (className.slice(0, 11) === "F.Y. B.Com.") {
        header1 = "Jai Hind / Non Jai Hind";
      } else if (className.slice(0, 11) === "F.Y. M.Com.") {
        header1 = "MUCC / Non MUCC";
      } else {
        header1 = "Eligibility Number";
      }

      if (header1) drawTableCell(margin, y, colWidth, tableHeight0, header1);
      if (header2) drawTableCell(margin + colWidth, y, colWidth, tableHeight0, header2);
      if (header3) drawTableCell(margin + 2 * colWidth, y, colWidth, tableHeight0, header3);
      y += tableHeight0;

      // Draw table data
      doc.setFont("helvetica", "normal");
      if (header1) drawTableCell(margin, y, colWidth, tableHeight0, statusText);
      if (header2) drawTableCell(margin + colWidth, y, colWidth, tableHeight0, "");
      if (header3) drawTableCell(margin + 2 * colWidth, y, colWidth, tableHeight0, "");
      //if (header3) drawTableCell(margin + 2 * colWidth, y, colWidth, tableHeight0, "Yes");
      y += tableHeight0 + 5;

    drawSectionTitle("Student Details");

    const studentGap = 0;
    const rightSectionWidth = (contentWidth - studentGap) / 5;
    const leftSectionWidth = rightSectionWidth * 4;
    const leftX = margin;
    const rightX = leftX + leftSectionWidth + studentGap;

    const fullNameText = toFieldCellText("Full Name", applicationData.full_name ?? "-");
    const row2Col1Text = toFieldCellText("Email", applicationData.email ?? "-");
    const row2Col2Text = toFieldCellText("Contact", applicationData.mobile ?? "-");
    const row3Col1Text = toFieldCellText("Date of Birth", formatDate(applicationData.dob));
    const row3Col2Text = toFieldCellText("Aadhar Number", applicationData.aadhar ?? "-");
    const row4Col1Text = toFieldCellText("ABC/APAR", applicationData.apar ?? "-");
    const row4Col2Text = toFieldCellText("Blood Group", applicationData.blood ?? "-");
    const row4Col3Text = toFieldCellText("Gender", (applicationData.gender === "M" ? "Male" : "Female"));
    const row5Col1Text = toFieldCellText("Nationality", applicationData.nationality ?? "-");
    const row5Col2Text = toFieldCellText("Marital Status", applicationData.maritalstatus ?? "-");
    const row5Col3Text = toFieldCellText("Place of Birth", applicationData.birthplace ?? "-");

    const lineHeight = 4;
    const minRowHeight = 10;

    const row1Height = Math.max(minRowHeight, getCellLineCount(fullNameText, leftSectionWidth - 4) * lineHeight + 4);
    const row2CellWidth = leftSectionWidth / 2;
    const row2Height = Math.max(
      minRowHeight,
      Math.max(
        getCellLineCount(row2Col1Text, row2CellWidth - 4),
        getCellLineCount(row2Col2Text, row2CellWidth - 4),
      ) * lineHeight + 4,
    );
    const row3Height = Math.max(
      minRowHeight,
      Math.max(
        getCellLineCount(row3Col1Text, row2CellWidth - 4),
        getCellLineCount(row3Col2Text, row2CellWidth - 4),
      ) * lineHeight + 4,
    );
    const row4CellWidth = leftSectionWidth / 3;
    const row4Height = Math.max(
      minRowHeight,
      Math.max(
        getCellLineCount(row4Col1Text, row4CellWidth - 4),
        getCellLineCount(row4Col2Text, row4CellWidth - 4),
        getCellLineCount(row4Col3Text, row4CellWidth - 4),
      ) * lineHeight + 4,
    );
    const row5Height = Math.max(
      minRowHeight,
      Math.max(
        getCellLineCount(row5Col1Text, row4CellWidth - 4),
        getCellLineCount(row5Col2Text, row4CellWidth - 4),
        getCellLineCount(row5Col3Text, row4CellWidth - 4),
      ) * lineHeight + 4,
    );

    const tableHeight = row1Height + row2Height + row3Height + row4Height + row5Height;
    const imageGap = 3;
    const totalImageHeight = tableHeight - imageGap;
    const passportHeight = totalImageHeight * (1.5 / 2.0);
    const signatureHeight = totalImageHeight * (0.5 / 2.0);
    const studentSectionHeight = Math.max(tableHeight, passportHeight + signatureHeight + imageGap);

    ensureSpace(studentSectionHeight + 1);
    const sectionTopY = y;

    let rowY = sectionTopY;
    drawTableCell(leftX, rowY, leftSectionWidth, row1Height, fullNameText);
    rowY += row1Height;
    drawTableCell(leftX, rowY, row2CellWidth, row2Height, row2Col1Text);
    drawTableCell(leftX + row2CellWidth, rowY, row2CellWidth, row2Height, row2Col2Text);
    rowY += row2Height;
    drawTableCell(leftX, rowY, row2CellWidth, row3Height, row3Col1Text);
    drawTableCell(leftX + row2CellWidth, rowY, row2CellWidth, row3Height, row3Col2Text);
    rowY += row3Height;
    drawTableCell(leftX, rowY, row4CellWidth, row4Height, row4Col1Text);
    drawTableCell(leftX + row4CellWidth, rowY, row4CellWidth, row4Height, row4Col2Text);
    drawTableCell(leftX + row4CellWidth * 2, rowY, row4CellWidth, row4Height, row4Col3Text);
    rowY += row4Height;
    drawTableCell(leftX, rowY, row4CellWidth, row5Height, row5Col1Text);
    drawTableCell(leftX + row4CellWidth, rowY, row4CellWidth, row5Height, row5Col2Text);
    drawTableCell(leftX + row4CellWidth * 2, rowY, row4CellWidth, row5Height, row5Col3Text);

    const passportTopY = sectionTopY;
    const signatureTopY = passportTopY + passportHeight + imageGap;
    const passportImageDataUrl = await loadImageDataUrl(applicationData.passportphotourl);
    const signatureImageDataUrl = await loadImageDataUrl(applicationData.signatureurl);

    const drawImageBox = async (topY: number, label: string, imageDataUrl: string | null, height: number) => {
      doc.rect(rightX, topY, rightSectionWidth, height);

      if (!imageDataUrl) {
        doc.setFontSize(8);
        doc.text(label, rightX + rightSectionWidth / 2, topY + height / 2, { align: "center" });
        doc.setFontSize(10);
        return;
      }

      try {
        // Get original image dimensions
        const originalDimensions = await getImageDimensions(imageDataUrl);
        const originalAspectRatio = originalDimensions.width / originalDimensions.height;

        // Available space dimensions
        const availableWidth = rightSectionWidth - 1;
        const availableHeight = height - 1;
        const availableAspectRatio = availableWidth / availableHeight;

        let finalWidth: number;
        let finalHeight: number;

        if (originalAspectRatio > availableAspectRatio) {
          // Image is wider relative to height - fit by width
          finalWidth = availableWidth;
          finalHeight = availableWidth / originalAspectRatio;
        } else {
          // Image is taller relative to width - fit by height
          finalHeight = availableHeight;
          finalWidth = availableHeight * originalAspectRatio;
        }

        // Center the image in the available space
        const offsetX = (availableWidth - finalWidth) / 2;
        const offsetY = (availableHeight - finalHeight) / 2;

        doc.addImage(
          imageDataUrl,
          imageFormatFromDataUrl(imageDataUrl),
          rightX + 0.5 + offsetX,
          topY + 0.5 + offsetY,
          finalWidth,
          finalHeight,
        );
      } catch {
        doc.setFontSize(8);
        doc.text(label, rightX + rightSectionWidth / 2, topY + height / 2, { align: "center" });
        doc.setFontSize(10);
      }
    };

    await drawImageBox(passportTopY, "Passport Photo", passportImageDataUrl, passportHeight);
    await drawImageBox(signatureTopY, "Signature", signatureImageDataUrl, signatureHeight);
    y += studentSectionHeight + 5;

    drawSectionTitle("Address Details");

    // Address table with 2 columns
    const addressTableWidth = contentWidth;
    const addressValueWidth = addressTableWidth * 0.5; // 50% for values

    const presentAddressText = toFieldCellText("Present Address", applicationData.presentaddress ?? "-");
    const permanentAddressText = toFieldCellText("Permanent Address", applicationData.permaddress ?? "-");

    // Calculate row heights based on content
    const presentAddressLines = getCellLineCount(presentAddressText, addressValueWidth - 4);
    const permanentAddressLines = getCellLineCount(permanentAddressText, addressValueWidth - 4);

    const rowHeight = Math.max(12, Math.max(presentAddressLines, permanentAddressLines) * 4 + 4);
    ensureSpace(rowHeight + 2);

    const addressTableTopY = y;
    let addressRowY = addressTableTopY;
    y += rowHeight + 5;

    // Present Address row
    drawTableCell(margin, addressRowY, addressValueWidth, rowHeight, presentAddressText);
    drawTableCell(margin + addressValueWidth, addressRowY, addressValueWidth, rowHeight, permanentAddressText);

    // Additional details table below address details
    const detailsTableGap = 3;
    const detailsTableTopY = y;
    const row1ColWidth = contentWidth / 4;
    const row2ColWidth = contentWidth / 3;
    const row3ColWidth = contentWidth / 2;

    const row1Cells = [
      toFieldCellText("Religion", applicationData.religion ?? "-"),
      toFieldCellText("Caste", applicationData.caste ?? "-"),
      toFieldCellText("Category", applicationData.category ?? "-"),
      toFieldCellText("Caste Certificate Uploaded", applicationData.casteurl ? "Yes" : "No"),
    ];
    const row2Cells = [
      toFieldCellText("Differently Abled", applicationData.diffabled ?? "-"),
      toFieldCellText("Wish to Join NSS", applicationData.nss ?? "-"),
      toFieldCellText("Hobbies", applicationData.hobby ?? "-"),
    ];
    const row3Cells = [
      toFieldCellText("Type of Disability", applicationData.distype ?? "-"),
      toFieldCellText("Disability Certificate Uploaded", applicationData.discerturl ? "Yes" : "No"),
    ];

    const detailsLineHeight = 4;
    const detailsMinRowHeight = 10;
    const detailsRow1Height = Math.max(
      detailsMinRowHeight,
      Math.max(...row1Cells.map((cell) => getCellLineCount(cell, row1ColWidth - 4))) * detailsLineHeight + 4,
    );
    const detailsRow2Height = Math.max(
      detailsMinRowHeight,
      Math.max(...row2Cells.map((cell) => getCellLineCount(cell, row2ColWidth - 4))) * detailsLineHeight + 4,
    );
    const detailsRow3Height = Math.max(
      detailsMinRowHeight,
      Math.max(...row3Cells.map((cell) => getCellLineCount(cell, row3ColWidth - 4))) * detailsLineHeight + 4,
    );

    const detailsTableHeight = detailsRow1Height + detailsRow2Height + detailsRow3Height;
    ensureSpace(detailsTableGap + detailsTableHeight + 2);

    let detailsRowY = detailsTableTopY + detailsTableGap;
    drawTableCell(margin, detailsRowY, row1ColWidth, detailsRow1Height, row1Cells[0]);
    drawTableCell(margin + row1ColWidth, detailsRowY, row1ColWidth, detailsRow1Height, row1Cells[1]);
    drawTableCell(margin + row1ColWidth * 2, detailsRowY, row1ColWidth, detailsRow1Height, row1Cells[2]);
    drawTableCell(margin + row1ColWidth * 3, detailsRowY, row1ColWidth, detailsRow1Height, row1Cells[3]);

    detailsRowY += detailsRow1Height;
    drawTableCell(margin, detailsRowY, row2ColWidth, detailsRow2Height, row2Cells[0]);
    drawTableCell(margin + row2ColWidth, detailsRowY, row2ColWidth, detailsRow2Height, row2Cells[1]);
    drawTableCell(margin + row2ColWidth * 2, detailsRowY, row2ColWidth, detailsRow2Height, row2Cells[2]);

    detailsRowY += detailsRow2Height;
    drawTableCell(margin, detailsRowY, row3ColWidth, detailsRow3Height, row3Cells[0]);
    drawTableCell(margin + row3ColWidth, detailsRowY, row3ColWidth, detailsRow3Height, row3Cells[1]);

    y += detailsTableGap + detailsTableHeight + 5;

    drawSectionTitle("Academic Details");
    if (educationData.length === 0) {
      drawField("Details", "No education history records available.");
    } else {
      const hasText = (value: string | null | undefined): value is string => {
        return typeof value === "string" && value.trim().length > 0;
      };

      const fieldTextOrEmpty = (label: string, value: string | null | undefined): string => {
        return hasText(value) ? toFieldCellText(label, value.trim()) : "";
      };

      const calcRowHeight = (cells: string[], width: number) => {
        const maxLines = Math.max(
          1,
          ...cells.map((cell) => (cell ? getCellLineCount(cell, width - 4) : 1)),
        );
        return Math.max(10, maxLines * 4 + 4);
      };

      educationData.forEach((row, index) => {
        const col3Width = contentWidth / 3;
        const col2Width = contentWidth / 2;

        const academicRow1 = [
          fieldTextOrEmpty("College Name", row.college),
          fieldTextOrEmpty("Board Name", row.board),
          fieldTextOrEmpty("University Name", row.university),
        ];

        const academicRow2 = [
          fieldTextOrEmpty("Seat Number", row.seat),
          fieldTextOrEmpty("Examination PRN", row.examprn),
          fieldTextOrEmpty("Passing Year", row.passingyear),
        ];

        const academicRow3 = [
          fieldTextOrEmpty("Total Marks", row.totalmarks),
          fieldTextOrEmpty("Obtained Marks", row.obtainedmarks),
          fieldTextOrEmpty("Percentage", row.percentage),
        ];

        const academicRow4 = [
          fieldTextOrEmpty("Result", row.result),
          toFieldCellText("MarkSheet Uploaded", hasText(row.marksheeturl) ? "Yes" : "No"),
        ];

        const recordTitle = hasText(row.course)
          ? normalizeCourseLabel(row.course) : "";

        const academicRow1Height = calcRowHeight(academicRow1, col3Width);
        const academicRow2Height = calcRowHeight(academicRow2, col3Width);
        const academicRow3Height = calcRowHeight(academicRow3, col3Width);
        const academicRow4Height = calcRowHeight(academicRow4, col2Width);
        const academicTableHeight = academicRow1Height + academicRow2Height + academicRow3Height + academicRow4Height;

        ensureSpace(academicTableHeight + 10);
        doc.setFont("helvetica", "bold");
        doc.text(recordTitle, margin, y);
        doc.setFont("helvetica", "normal");
        y += 4;

        let academicY = y;
        drawTableCell(margin, academicY, col3Width, academicRow1Height, academicRow1[0]);
        drawTableCell(margin + col3Width, academicY, col3Width, academicRow1Height, academicRow1[1]);
        drawTableCell(margin + col3Width * 2, academicY, col3Width, academicRow1Height, academicRow1[2]);

        academicY += academicRow1Height;
        drawTableCell(margin, academicY, col3Width, academicRow2Height, academicRow2[0]);
        drawTableCell(margin + col3Width, academicY, col3Width, academicRow2Height, academicRow2[1]);
        drawTableCell(margin + col3Width * 2, academicY, col3Width, academicRow2Height, academicRow2[2]);

        academicY += academicRow2Height;
        drawTableCell(margin, academicY, col3Width, academicRow3Height, academicRow3[0]);
        drawTableCell(margin + col3Width, academicY, col3Width, academicRow3Height, academicRow3[1]);
        drawTableCell(margin + col3Width * 2, academicY, col3Width, academicRow3Height, academicRow3[2]);

        academicY += academicRow3Height;
        drawTableCell(margin, academicY, col2Width, academicRow4Height, academicRow4[0]);
        drawTableCell(margin + col2Width, academicY, col2Width, academicRow4Height, academicRow4[1]);

        y = academicY + academicRow4Height + 4;
      });
    }

    drawSectionTitle("Family Details");
    const familyHeaders = ["Relation", "Name", "Contact", "E-mail", "Occupation", "Annual Income"];
    const familyColumnWidths = [0.14, 0.18, 0.15, 0.23, 0.15, 0.15].map((fraction) => contentWidth * fraction);
    const familyHeaderHeight = 10;
    const familyLineHeight = 4;
    const familyMinRowHeight = 10;

    const drawFamilyHeaderRow = () => {
      ensureSpace(familyHeaderHeight + 1);
      doc.setFont("helvetica", "bold");
      let familyHeaderX = margin;
      familyHeaders.forEach((header, index) => {
        drawTableCell(familyHeaderX, y, familyColumnWidths[index], familyHeaderHeight, header);
        familyHeaderX += familyColumnWidths[index];
      });
      doc.setFont("helvetica", "normal");
      y += familyHeaderHeight;
    };

    drawFamilyHeaderRow();

    if (relationData.length === 0) {
      const emptyHeight = 12;
      ensureSpace(emptyHeight + 1);
      drawTableCell(margin, y, contentWidth, emptyHeight, "No relation records available.");
      y += emptyHeight + 2;
    } else {
      relationData.forEach((row) => {
        const cells = [
          row.relation ?? "-",
          row.name ?? "-",
          row.contact ?? "-",
          row.email ?? "-",
          row.occupation ?? "-",
          row.income ?? "-",
        ];

        const familyRowHeight = Math.max(
          familyMinRowHeight,
          Math.max(
            ...cells.map((cell, index) => doc.splitTextToSize(cell, familyColumnWidths[index] - 4).length),
          ) * familyLineHeight + 4,
        );

        if (y + familyRowHeight > pageHeight - margin) {
          doc.addPage();
          y = margin;
          drawFamilyHeaderRow();
        }

        let familyRowX = margin;
        cells.forEach((cell, index) => {
          drawTableCell(familyRowX, y, familyColumnWidths[index], familyRowHeight, cell);
          familyRowX += familyColumnWidths[index];
        });

        y += familyRowHeight;
      });

      y += 8;
    }


    drawSectionTitle("Declaration");

    // Declaration paragraphs
    const declarationParagraphs = [
      "I, the undersigned, hereby declare that I have carefully read and understood all the rules and regulations of the college as stated above. I fully accept and agree to abide by these rules throughout my period of study. I understand that maintaining a minimum of 75% attendance, always wearing my identity card on campus, appearing for all examinations, and following all academic and disciplinary requirements are mandatory.",
      "I acknowledge that failure to comply with these rules may result in disciplinary action, penalties, or even cancellation of my term or admission, depending on the severity of the violation. I also accept my responsibility to stay informed about notices displayed by the college, to protect and respect college property and to uphold the cleanliness, discipline, and decorum of the institution. I understand that acts such as ragging, smoking on campus, unauthorized use of mobile phones and damage to college property are serious offenses and will lead to strict action as per college policy and law.",
      "I further commit in keeping the college informed of any changes in my contact information and in maintaining open communication with my parents or guardians regarding my academic performance and conduct.",
      "By signing this declaration, I pledge to honour the values of the institution and to contribute positively to the college community. I will conduct myself responsibly and respectfully, always upholding the reputation and dignity of the college.",
    ];

    // Calculate heights for each paragraph
    const paraHeights = declarationParagraphs.map((para, idx) => {
      const lines = doc.splitTextToSize(para, contentWidth - 4);
      // Slightly more space for bold last paragraph
      return Math.max(14, lines.length * 4 + 6);
    });
    const totalParaHeight = paraHeights.reduce((a, b) => a + b, 0);

    ensureSpace(totalParaHeight + 2);
    let paraY = y;
    for (let i = 0; i < declarationParagraphs.length; ++i) {
      if (i === declarationParagraphs.length - 1) {
        doc.setFont("helvetica", "bold");
      } else {
        doc.setFont("helvetica", "normal");
      }
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(declarationParagraphs[i], contentWidth - 4);
      doc.text(lines, margin + 2, paraY + 6);
      paraY += paraHeights[i];
    }
    doc.setFont("helvetica", "normal");
    y += totalParaHeight + 4;

    // Now draw the table of date, time, and place below the declaration paragraphs
    const declarationColWidth = contentWidth / 3;
    const declarationRow1 = [
      toFieldCellText("Date", formatDate(applicationData.decdate)),
      toFieldCellText("Place", applicationData.decplace ?? "-"),
      toFieldCellText("Time", applicationData.dectime ?? "-"),
    ];
    const declarationRow1Height = Math.max(
      10,
      Math.max(
        ...declarationRow1.map((cell) => getCellLineCount(cell, declarationColWidth - 4)),
      ) * 4 + 4,
    );
    ensureSpace(declarationRow1Height + 2);
    const declarationTableY = y;
    drawTableCell(margin, declarationTableY, declarationColWidth, declarationRow1Height, declarationRow1[0]);
    drawTableCell(margin + declarationColWidth, declarationTableY, declarationColWidth, declarationRow1Height, declarationRow1[1]);
    drawTableCell(margin + declarationColWidth * 2, declarationTableY, declarationColWidth, declarationRow1Height, declarationRow1[2]);
    y += declarationRow1Height + 4;

    ensureSpace(34);
    y += 12;

    const signatureWidth = (contentWidth - 12) / 3;
    const signatureY = y;

    const drawSignatureSlot = (x: number, label: string) => {
      doc.line(x, signatureY, x + signatureWidth, signatureY);
      doc.text(label, x + signatureWidth / 2, signatureY + 6, { align: "center" });
    };

    drawSignatureSlot(margin, "Signature of Student");
    drawSignatureSlot(margin + signatureWidth + 6, "Signature of Parent");
    drawSignatureSlot(margin + (signatureWidth + 6) * 2, "Receiving Clerk's Signature");

    return doc.output("blob");
  };

  const handleDownloadPdf = () => {
    if (!pdfBlobUrl) {
      toast.error("PDF not ready.");
      return;
    }

    const link = document.createElement("a");
    link.href = pdfBlobUrl;
    link.download = `JH_Application_${application?.id || applicationId || "application"}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("PDF downloaded successfully.");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-8">
        <AppHeader />
        <div className="w-5/6 mx-auto mt-8 p-8 bg-white rounded-2xl shadow-xl border border-slate-100">
          <p className="text-sm text-slate-600">Loading application for PDF download...</p>
        </div>
      </div>
    );
  }

  // If status is draft, do not render PDF, show message
  if (vwApplication?.status?.toLowerCase() === 'draft') {
    return (
      <div className="min-h-screen bg-slate-50 pb-2">
        <AppHeader />
        <div className="w-5/6 mx-auto mt-4 p-4 bg-white rounded-2xl shadow-xl border border-slate-100">
          <h1 className="text-2xl font-bold text-slate-800 mb-2" style={{ fontFamily: 'Book Antiqua, \"PT Serif\", serif' }}>
            Registration PDF Download
          </h1>
          <p className="text-sm text-slate-600 mb-4">Status: Draft</p>
          <p className="text-base text-red-600 font-semibold">Please submit your application to create the PDF for download.</p>
          <div className="mt-6 flex gap-2">
            <Button type="button" variant="outline" onClick={() => navigate(`/app/${applicationId}`)}>
              Open Application Form
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate("/dashboard")}> 
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-2">
      <AppHeader />
      <div className="w-5/6 mx-auto mt-2 p-2 bg-white rounded-2xl shadow-xl border border-slate-100 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
          <div>
            <h1
              className="text-2xl font-bold text-slate-800"
              style={{ fontFamily: 'Book Antiqua, \"PT Serif\", serif' }}
            >
              Registration PDF Download
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Class: <span className="font-semibold">{classDisplayName}</span>
            </p>
            <p className="text-sm text-slate-600">
              Registration: {vwApplication?.name ?? "-"}
              {vwApplication?.year ? ` (${vwApplication.year})` : ""}
            </p>
            <p className="text-sm text-slate-600">Status: {vwApplication?.status ?? "-"}</p>
          </div>
          <div className="flex flex-wrap gap-1">
            <Button type="button" onClick={handleDownloadPdf} disabled={!pdfBlobUrl}>
              Download PDF
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate(`/app/${applicationId}`)}>
              Open Application Form
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate("/dashboard")}> 
              Back to Dashboard
            </Button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          {pdfBlobUrl ? (
            <iframe src={pdfBlobUrl} width="100%" height="600px" title="PDF Preview"></iframe>
          ) : (
            <p className="text-sm text-slate-700">Generating PDF...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationPdfDownload;
