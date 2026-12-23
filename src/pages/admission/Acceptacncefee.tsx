
import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  CreditCard,
  Building2,
  Smartphone,
  CheckCircle2,
  ArrowRight,
  X,
  GraduationCap,
} from "lucide-react"

import type { Track } from "./trackconfig"
import {
  getInvoices,
  initializeInvoicePayment,
  verifyPayment,
  acceptAdmission,
} from "../../lib/api"

import { useApplication } from "./ApplicationContext"

const naira = (n: number) => `₦${n.toLocaleString()}`

const paymentMethods = [
  { label: "Card", icon: CreditCard },
  { label: "Bank Transfer", icon: Building2 },
  { label: "USSD", icon: Smartphone },
]

export default function AcceptanceFeePage() {
  const { track: trackParam } = useParams<{ track: string }>()

  const track = (trackParam ?? "undergraduate") as Track
  const base = `/admission/apply/${track}`

  const navigate = useNavigate()

  const { data, isApplicationsLoading } = useApplication()

  const [method, setMethod] = useState("Card")
  const [processing, setProcessing] = useState(false)

  const [invoice, setInvoice] = useState<any>(null)
  const [loadingInvoice, setLoadingInvoice] = useState(true)
  const [error, setError] = useState("")

  const [showAcceptModal, setShowAcceptModal] = useState(false)
  const [acceptingAdmission, setAcceptingAdmission] = useState(false)
  const [admissionAccepted, setAdmissionAccepted] = useState(false)

  const isPaid = invoice?.status === "PAID"

  useEffect(() => {
    const loadInvoice = async () => {
      try {
        setLoadingInvoice(true)
        setError("")

        const response = await getInvoices()
        const invoices = response?.data ?? []

        const acceptanceInvoice = invoices.find(
          (item: any) => item.fee_type === "ACCEPTANCE_FEE"
        )

        setInvoice(acceptanceInvoice ?? null)
      } catch (err) {
        console.error("Failed to load acceptance fee invoice:", err)

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your acceptance fee invoice."
        )
      } finally {
        setLoadingInvoice(false)
      }
    }

    loadInvoice()
  }, [])

  const handlePay = async () => {
    if (!invoice || isPaid) return

    try {
      setProcessing(true)
      setError("")

      // 1. Initialize payment
      const initializeResponse = await initializeInvoicePayment(invoice.id)
      const payment = initializeResponse?.data

      if (!payment?.reference) {
        throw new Error("Payment reference was not returned.")
      }

      // 2. Verify payment
      await verifyPayment(payment.reference)

      // 3. Refresh invoices after verification
      const invoiceResponse = await getInvoices()
      const invoices = invoiceResponse?.data ?? []

      // 4. Confirm acceptance fee is PAID
      const paidInvoice = invoices.find(
        (item: any) =>
          item.fee_type === "ACCEPTANCE_FEE" &&
          item.status === "PAID"
      )

      if (!paidInvoice) {
        throw new Error(
          "Payment was verified, but your acceptance fee is not yet marked as paid."
        )
      }

      setInvoice(paidInvoice)
    } catch (err) {
      console.error("Acceptance fee payment failed:", err)

      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete acceptance fee payment."
      )
    } finally {
      setProcessing(false)
    }
  }

  const handleAcceptAdmission = async () => {
    if (!data.applicationId || !isPaid || admissionAccepted) return

    try {
      setAcceptingAdmission(true)
      setError("")

      await acceptAdmission(data.applicationId)

      setAdmissionAccepted(true)
      setShowAcceptModal(false)
    } catch (err) {
      console.error("Admission acceptance failed:", err)

      setError(
        err instanceof Error
          ? err.message
          : "Unable to accept your admission. Please try again."
      )
    } finally {
      setAcceptingAdmission(false)
    }
  }

  if (loadingInvoice) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <span className="font-mono text-xs tracking-[0.2em] uppercase text-black/40">
            Acceptance Fee
          </span>

          <h1 className="font-serif text-2xl md:text-3xl font-semibold text-black mt-2">
            Loading Payment Details
          </h1>
        </div>

        <div className="bg-white rounded-2xl border border-black/5 p-8 text-center">
          <div className="w-8 h-8 border-4 border-[#1E3A8A]/20 border-t-[#1E3A8A] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-black/55">
            Please wait while we retrieve your acceptance fee invoice.
          </p>
        </div>
      </div>
    )
  }

  if (admissionAccepted) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <span className="font-mono text-xs tracking-[0.2em] uppercase text-black/40">
            Admission
          </span>

          <h1 className="font-serif text-2xl md:text-3xl font-semibold text-black mt-2">
            Admission Accepted
          </h1>
        </div>

        <div className="bg-white rounded-2xl border border-green-200 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2
              size={30}
              strokeWidth={1.75}
              className="text-green-600"
            />
          </div>

          <h3 className="font-serif text-xl font-semibold text-black mb-2">
            Congratulations!
          </h3>

          <p className="text-sm text-black/55 max-w-md mx-auto">
            You have successfully accepted your admission offer.
            We look forward to welcoming you to EduNova University.
          </p>
        </div>

        <button
          onClick={() => navigate(base)}
          className="self-end flex items-center gap-2 bg-gradient-to-r from-[#14263F] to-[#1E3A8A] text-white text-sm font-semibold px-7 py-3.5 rounded-xl hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
        >
          Return to Dashboard
          <ArrowRight size={16} />
        </button>
      </div>
    )
  }

  if (isPaid) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <span className="font-mono text-xs tracking-[0.2em] uppercase text-black/40">
            Acceptance Fee
          </span>

          <h1 className="font-serif text-2xl md:text-3xl font-semibold text-black mt-2">
            Acceptance Fee Paid
          </h1>

          <p className="text-sm text-black/55 mt-2">
            Your acceptance fee has been received. You can now formally accept
            your admission offer.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-black/5 p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2
              size={26}
              strokeWidth={1.75}
              className="text-green-600"
            />
          </div>

          <h3 className="font-serif text-lg font-semibold text-black mb-1">
            Payment Received
          </h3>

          <p className="text-sm text-black/55">
            Your acceptance fee of{" "}
            {naira(Number(invoice.amount))} has been received successfully.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-black/5 p-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              <GraduationCap size={22} className="text-[#1E3A8A]" />
            </div>

            <div>
              <h3 className="font-semibold text-black">
                Accept Your Admission Offer
              </h3>

              <p className="text-sm text-black/55 mt-1">
                Confirm that you wish to accept the admission offered to you
                by EduNova University.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAcceptModal(true)}
            disabled={!data.applicationId || isApplicationsLoading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#14263F] to-[#1E3A8A] text-white text-sm font-semibold py-3.5 rounded-xl hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isApplicationsLoading
              ? "Loading Application..."
              : !data.applicationId
                ? "Application Details Unavailable"
                : "Accept Admission"}
            <ArrowRight size={16} />
          </button>

          {!data.applicationId && !isApplicationsLoading && (
            <p className="text-xs text-red-500 mt-3 text-center">
              Your application details could not be retrieved. Please refresh
              your application data or contact support.
            </p>
          )}
        </div>

        <button
          onClick={() => navigate(base)}
          className="flex items-center gap-1.5 text-sm text-black/50 hover:text-black transition-colors w-fit"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        {/* Admission confirmation modal */}
        {showAcceptModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 md:p-8"
              role="dialog"
              aria-modal="true"
              aria-labelledby="accept-admission-title"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                  <GraduationCap
                    size={25}
                    className="text-[#1E3A8A]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowAcceptModal(false)}
                  disabled={acceptingAdmission}
                  className="text-black/40 hover:text-black disabled:opacity-50"
                  aria-label="Close modal"
                >
                  <X size={21} />
                </button>
              </div>

              <h2
                id="accept-admission-title"
                className="font-serif text-2xl font-semibold text-black mb-3"
              >
                Confirm Admission Acceptance
              </h2>

              <p className="text-sm leading-6 text-black/60 mb-5">
                Are you sure you want to accept your admission offer?
                By confirming, you indicate that you intend to take up
                the admission offered to you by EduNova University.
              </p>

              <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 mb-6">
                <p className="text-xs text-[#1E3A8A] font-semibold uppercase tracking-wider mb-1">
                  Applicant
                </p>
                <p className="text-sm font-medium text-black">
                  {data.applicantName || "Applicant"}
                </p>
                <p className="text-xs text-black/55 mt-1">
                  Application Number: {data.applicationNumber || "Unavailable"}
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setShowAcceptModal(false)}
                  disabled={acceptingAdmission}
                  className="flex-1 px-5 py-3 rounded-xl border border-black/10 text-sm font-semibold text-black/65 hover:bg-black/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleAcceptAdmission}
                  disabled={acceptingAdmission}
                  className="flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-[#14263F] to-[#1E3A8A] text-white text-sm font-semibold disabled:opacity-60"
                >
                  {acceptingAdmission
                    ? "Accepting..."
                    : "Yes, Accept Admission"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-xs tracking-[0.2em] uppercase text-black/40">
          Acceptance Fee
        </span>

        <h1 className="font-serif text-2xl md:text-3xl font-semibold text-black mt-2">
          Pay Your Acceptance Fee
        </h1>

        <p className="text-sm text-black/55 mt-2">
          Congratulations on your admission! Pay your acceptance fee to confirm
          your acceptance of the admission offer.
        </p>
      </div>

      <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#0B1524] to-[#1E3A8A] p-7">
        <p className="font-mono text-xs tracking-widest uppercase text-[#B8901F] mb-1">
          Amount Due
        </p>

        <p className="font-serif text-white text-4xl font-semibold">
          {invoice ? naira(Number(invoice.amount)) : "Unavailable"}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {!invoice && !error && (
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-700">
          No acceptance fee invoice was found for your account. Please contact
          the admissions office if you have received an admission offer.
        </div>
      )}

      <div className="bg-white rounded-2xl border border-black/5 p-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#B8901F] mb-3">
          Payment Method
        </p>

        <div className="flex flex-col gap-2 mb-6">
          {paymentMethods.map((m) => {
            const Icon = m.icon
            const active = method === m.label

            return (
              <button
                key={m.label}
                onClick={() => setMethod(m.label)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "border-[#1E3A8A] bg-[#1E3A8A]/5 text-[#1E3A8A]"
                    : "border-black/10 text-black/60 hover:border-black/20"
                }`}
              >
                <Icon size={18} strokeWidth={1.75} />
                {m.label}

                {active && (
                  <CheckCircle2
                    size={16}
                    className="ml-auto text-[#1E3A8A]"
                  />
                )}
              </button>
            )
          })}
        </div>

        <button
          onClick={handlePay}
          disabled={processing || !invoice}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#14263F] to-[#1E3A8A] text-white text-sm font-semibold py-3.5 rounded-xl hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {processing
            ? "Processing..."
            : invoice
              ? `Pay ${naira(Number(invoice.amount))}`
              : "Pay Acceptance Fee"}
        </button>
      </div>

      <button
        onClick={() => navigate(base)}
        className="flex items-center gap-1.5 text-sm text-black/50 hover:text-black transition-colors w-fit"
      >
        <ArrowLeft size={16} />
        Back to Dashboard
      </button>
    </div>
  )
}
