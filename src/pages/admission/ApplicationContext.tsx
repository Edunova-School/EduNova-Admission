
import {
  getInvoices,
  getProfile,
  getApplications,
  getToken,
} from "../../lib/api"

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react"

import type { ReactNode } from "react"
import type { Track } from "./trackconfig"

export interface PersonalInfo {
  date_of_birth: string
  gender: string
  nationality: string
  state_of_origin: string
  lga_of_origin: string
  address: string
  phone_number: string
  alternate_phone_number: string
}

export interface Subject {
  subject: string
  grade: string
}

export interface EducationInfo {
  // O'Level mode
  schoolName: string
  examType: string
  examNumber: string
  examYear: string
  subjects: Subject[]
  jambNumber: string
  jambScore: string

  // Degree mode
  institution: string
  degree: string
  graduationYear: string
  classOfDegree: string
  cgpa: string
  certificate: string
  transcript: string
}

export interface Documents {
  primaryResult: string
  passportPhoto: string
  idDocument: string
  supporting: string
}

export type ApplicantType =
  | "eduNovaGraduate"
  | "external"
  | ""

interface ApplicationState {
  track: Track | null
  applicantId: string
  applicationNumber: string
  applicationId: string
  faculty: string
  department: string
  programmeTitle: string
  applicantType: ApplicantType
  isEduNovaGraduate: boolean
  applicantName: string
  applicantEmail: string
  accountCreated: boolean
  personal: PersonalInfo
  education: EducationInfo
  documents: Documents
  feePaid: boolean
  submitted: boolean
  applicationStatus: string;
}

interface ApplicationContextValue {
  data: ApplicationState

  // Loading states
  isProfileLoading: boolean
  isInvoiceLoading: boolean
  isApplicationsLoading: boolean

  // Error states
  profileError: string
  invoiceError: string
  applicationsError: string

  refreshProfile: () => Promise<void>
  resetApplication: () => void

  setTrack: (track: Track) => void
  setSelection: (
    faculty: string,
    department: string,
    programmeTitle: string
  ) => void

  setApplicantType: (type: ApplicantType) => void
  prefillFromEduNovaRecord: (studentId: string) => void
  setAccountCreated: (name: string, email: string) => void

  setPersonal: (info: PersonalInfo) => void
  setEducation: (info: EducationInfo) => void
  setDocuments: (docs: Documents) => void

  setFeePaid: (paid: boolean) => void
  setSubmitted: (val: boolean) => void

  isPersonalComplete: boolean
  isEducationComplete: (
    mode: "olevel" | "degree"
  ) => boolean
  isDocumentsComplete: boolean
  progressPercent: (
    mode: "olevel" | "degree"
  ) => number
}

const emptyEducation: EducationInfo = {
  schoolName: "",
  examType: "",
  examNumber: "",
  examYear: "",
  subjects: [],
  jambNumber: "",
  jambScore: "",

  institution: "",
  degree: "",
  graduationYear: "",
  classOfDegree: "",
  cgpa: "",
  certificate: "",
  transcript: "",
}

const defaultState: ApplicationState = {
  track: null,
  applicantId: "",
  applicationNumber: "",
  applicationId: "",
  faculty: "",
  department: "",
  programmeTitle: "",
  applicantType: "",
  isEduNovaGraduate: false,
  applicantName: "",
  applicantEmail: "",
  accountCreated: false,

  personal: {
    date_of_birth: "",
    gender: "",
    nationality: "",
    state_of_origin: "",
    lga_of_origin: "",
    address: "",
    phone_number: "",
    alternate_phone_number: "",
  },

  education: emptyEducation,

  documents: {
    primaryResult: "",
    passportPhoto: "",
    idDocument: "",
    supporting: "",
  },

  feePaid: false,
  submitted: false,
  applicationStatus: "",
}

const mockEduNovaRecord = {
  fullName: "Edwin Adeyi-Samuel",
  email: "edwin@example.com",
  previousProgramme: "B.Eng. Mechanical Engineering",
  graduationYear: "2026",
  classOfDegree: "Second Class Upper",
  cgpa: "4.32",
}

const ApplicationContext =
  createContext<ApplicationContextValue | undefined>(undefined)

export function ApplicationProvider({
  children,
}: {
  children: ReactNode
}) {
  const [data, setData] =
    useState<ApplicationState>(defaultState)

  // Loading states
  const [isProfileLoading, setIsProfileLoading] =
    useState(true)

  const [isInvoiceLoading, setIsInvoiceLoading] =
    useState(false)

  const [isApplicationsLoading, setIsApplicationsLoading] =
    useState(false)

  // Error states
  const [profileError, setProfileError] = useState("")
  const [invoiceError, setInvoiceError] = useState("")
  const [applicationsError, setApplicationsError] =
    useState("")

  // -----------------------------------------
  // RESET APPLICATION
  // -----------------------------------------

  const resetApplication = () => {
    localStorage.removeItem("edunova_selection")
    localStorage.removeItem("edunova_submitted")

    setData(defaultState)
    setIsProfileLoading(false)
  }

  // -----------------------------------------
  // REFRESH PROFILE
  // -----------------------------------------

  const refreshProfile = async (): Promise<void> => {
    if (!getToken()) {
      setIsProfileLoading(false)
      setIsInvoiceLoading(false)
      setIsApplicationsLoading(false)
      return
    }

    // Start all three requests independently.
    setIsProfileLoading(true)
    setIsInvoiceLoading(true)
    setIsApplicationsLoading(true)

    setProfileError("")
    setInvoiceError("")
    setApplicationsError("")

    // Each request clears its own loading state.
    const profileTask = getProfile().finally(() => {
      setIsProfileLoading(false)
    })

    const invoiceTask = getInvoices().finally(() => {
      setIsInvoiceLoading(false)
    })

    const applicationsTask = getApplications().finally(() => {
      setIsApplicationsLoading(false)
    })

    // One failed request must not cancel the others.
    const [
      profileResult,
      invoiceResult,
      applicationsResult,
    ] = await Promise.allSettled([
      profileTask,
      invoiceTask,
      applicationsTask,
    ])

    let applicationNumber = ""

    // -----------------------------------------
    // 1. PROFILE
    // -----------------------------------------

    if (profileResult.status === "fulfilled") {
      const profileResponse = profileResult.value
      console.log(
  "APPLICANT PROFILE RESPONSE:",
  profileResponse.data
)
      const profile = profileResponse?.data?.profile
      const application = profileResponse?.data?.application

      if (!profile) {
        setProfileError(
          "Profile information could not be found."
        )
      } else {
        applicationNumber =
          application?.application_number ?? ""

        setData((prev) => ({
          ...prev,

          applicantId: profile.id ?? "",

          applicantName:
            `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim(),

          applicantEmail: "",
          accountCreated: true,

          faculty: application?.faculty ?? "",
          department: application?.department ?? "",
          programmeTitle: application?.programme ?? "",
          applicationNumber,

          personal: {
            ...defaultState.personal,

            date_of_birth: profile.date_of_birth ?? "",
            gender: profile.gender ?? "",
            nationality: profile.nationality ?? "",
            state_of_origin: profile.state_of_origin ?? "",
            lga_of_origin: profile.lga_of_origin ?? "",
            address: profile.address ?? "",
            phone_number: profile.phone_number ?? "",

            alternate_phone_number:
              profile.alternate_phone_number ?? "",
          },

          education: {
            ...defaultState.education,

            schoolName:
              profile.secondary_school_attended ?? "",

            examType: profile.exam_type ?? "",
            examNumber: profile.exam_number ?? "",

            examYear:
              profile.exam_year?.toString() ?? "",

            jambNumber:
              profile.jamb_registration_number ?? "",

            jambScore:
              profile.jamb_score?.toString() ?? "",

            subjects: Array.isArray(profile.olevel_results)
              ? profile.olevel_results
              : [],
          },

          documents: {
            ...defaultState.documents,

            primaryResult:
              profile.olevel_result_url ?? "",

            passportPhoto:
              profile.passport_url ?? "",

            idDocument:
              profile.birth_certificate_url ?? "",

            supporting:
              profile.jamb_result_url ?? "",
          },
        }))
      }
    } else {
      setProfileError(
        profileResult.reason instanceof Error
          ? profileResult.reason.message
          : "Unable to load your profile. Please try again."
      )
    }

    // -----------------------------------------
    // 2. INVOICES
    // -----------------------------------------

    if (invoiceResult.status === "fulfilled") {
      const invoices =
        invoiceResult.value?.data ?? []

      if (Array.isArray(invoices)) {
        const registrationInvoice = invoices.find(
          (item: any) =>
            item.fee_type === "REGISTRATION_FEE"
        )

        setData((prev) => ({
          ...prev,
          feePaid:
            registrationInvoice?.status === "PAID",
        }))
      } else {
        setInvoiceError(
          "Invalid invoice response received."
        )
      }
    } else {
      setInvoiceError(
        invoiceResult.reason instanceof Error
          ? invoiceResult.reason.message
          : "Unable to load your invoices. Please try again."
      )
    }

    // -----------------------------------------
    // 3. APPLICATIONS
    // -----------------------------------------

    if (applicationsResult.status === "fulfilled") {
      const applications =
        applicationsResult.value?.data ?? []

      if (Array.isArray(applications)) {
        setData((prev) => {
          const currentApplicationNumber =
            applicationNumber || prev.applicationNumber

          const currentApplication = applications.find(
            (item: any) =>
              item.application_number ===
              currentApplicationNumber
          )

          const applicationStatus =
          String(currentApplication?.status ?? "").toUpperCase()

         const submittedStatuses = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "OFFERED",
  "REJECTED",
  "ACCEPTED",
]

          return {
    ...prev,

    applicationId:
        currentApplication?.id ?? "",

    applicationStatus,

    submitted:
        submittedStatuses.includes(applicationStatus),
}
        })
      } else {
        setApplicationsError(
          "Invalid applications response received."
        )
      }
    } else {
      setApplicationsError(
        applicationsResult.reason instanceof Error
          ? applicationsResult.reason.message
          : "Unable to load your applications. Please try again."
      )
    }
  }

  // -----------------------------------------
  // INITIAL PROFILE LOAD
  // -----------------------------------------

  useEffect(() => {
    if (!getToken()) {
      setIsProfileLoading(false)
      return
    }

    refreshProfile().catch((error) => {
      console.error(
        "Failed to load application profile:",
        error
      )
    })
  }, [])

  // -----------------------------------------
  // APPLICATION SETTERS
  // -----------------------------------------

  const setTrack = (track: Track) => {
    setData((prev) => ({
      ...prev,
      track,
    }))
  }

  const setSelection = (
    faculty: string,
    department: string,
    programmeTitle: string
  ) => {
    setData((prev) => ({
      ...prev,
      faculty,
      department,
      programmeTitle,
    }))

    localStorage.setItem(
      "edunova_selection",
      JSON.stringify({
        faculty,
        department,
        programmeTitle,
      })
    )
  }

  const setApplicantType = (type: ApplicantType) => {
    setData((prev) => ({
      ...prev,
      applicantType: type,
      isEduNovaGraduate: type === "eduNovaGraduate",
    }))
  }

  const prefillFromEduNovaRecord = (
    _studentId: string
  ) => {
    setData((prev) => ({
      ...prev,

      applicantName: mockEduNovaRecord.fullName,
      applicantEmail: mockEduNovaRecord.email,
      accountCreated: true,

      education: {
        ...prev.education,

        institution: "EduNova University",
        degree: mockEduNovaRecord.previousProgramme,
        graduationYear: mockEduNovaRecord.graduationYear,
        classOfDegree: mockEduNovaRecord.classOfDegree,
        cgpa: mockEduNovaRecord.cgpa,
      },
    }))
  }

  const setAccountCreated = (
    name: string,
    email: string
  ) => {
    setData((prev) => ({
      ...prev,
      accountCreated: true,
      applicantName: name,
      applicantEmail: email,
    }))
  }

  const setPersonal = (info: PersonalInfo) => {
    setData((prev) => ({
      ...prev,
      personal: info,
    }))
  }

  const setEducation = (info: EducationInfo) => {
    setData((prev) => ({
      ...prev,
      education: info,
    }))
  }

  const setDocuments = (docs: Documents) => {
    setData((prev) => ({
      ...prev,
      documents: docs,
    }))
  }

  const setFeePaid = (paid: boolean) => {
    setData((prev) => ({
      ...prev,
      feePaid: paid,
    }))
  }

  const setSubmitted = (val: boolean) => {
    setData((prev) => ({
      ...prev,
      submitted: val,
    }))

    localStorage.setItem(
      "edunova_submitted",
      String(val)
    )
  }

  // -----------------------------------------
  // COMPLETION CHECKS
  // -----------------------------------------

  const isPersonalComplete = !!(
    data.personal.date_of_birth &&
    data.personal.gender &&
    data.personal.nationality &&
    data.personal.state_of_origin &&
    data.personal.lga_of_origin &&
    data.personal.address &&
    data.personal.phone_number
  )

  const isEducationComplete = (
    mode: "olevel" | "degree"
  ) =>
    mode === "olevel"
      ? !!(
          data.education.schoolName &&
          data.education.examNumber &&
          data.education.subjects.length >= 5
        )
      : !!(
          data.education.institution &&
          data.education.degree &&
          data.education.graduationYear &&
          data.education.cgpa &&
          data.education.transcript
        )

  const isDocumentsComplete = !!(
    data.documents.primaryResult &&
    data.documents.passportPhoto &&
    data.documents.idDocument &&
    data.documents.supporting
  )

  // -----------------------------------------
  // PROGRESS PERCENTAGE
  // -----------------------------------------

  const progressPercent = (
    mode: "olevel" | "degree"
  ) => {
    const flags = [
      !!data.programmeTitle,
      isPersonalComplete,
      isEducationComplete(mode),
      isDocumentsComplete,
      data.feePaid,
      data.submitted,
    ]
    return Math.round(
      (flags.filter(Boolean).length / flags.length) * 100
    )
  }

  // -----------------------------------------
  // CONTEXT PROVIDER
  // -----------------------------------------

  return (
    <ApplicationContext.Provider
      value={{
        data,

        // Loading states
        isProfileLoading,
        isInvoiceLoading,
        isApplicationsLoading,

        // Error states
        profileError,
        invoiceError,
        applicationsError,

        // Methods
        refreshProfile,
        resetApplication,

        setTrack,
        setSelection,
        setApplicantType,
        prefillFromEduNovaRecord,
        setAccountCreated,

        setPersonal,
        setEducation,
        setDocuments,

        setFeePaid,
        setSubmitted,

        // Completion checks
        isPersonalComplete,
        isEducationComplete,
        isDocumentsComplete,
        progressPercent,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  )
}

// -----------------------------------------
// APPLICATION HOOK
// -----------------------------------------

export function useApplication() {
  const ctx = useContext(ApplicationContext)

  if (!ctx) {
    throw new Error(
      "useApplication must be used within an ApplicationProvider"
    )
  }

  return ctx
}
