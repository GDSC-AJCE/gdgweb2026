"use client";

import { useRef, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { MemberFieldsForm, CustomFieldsForm } from "@/components/CustomFormRenderer";
import DualUPIPayment from "@/components/DualUPIPayment";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ProgramData, RegistrationStep } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any -- form value shapes come from the loosely typed CustomFormRenderer */

const STEP_TITLE: Record<RegistrationStep, string> = {
    team_name: "Team Registration",
    team_members: "Add Teammates",
    custom_form: "Attendee Survey",
    payment: "UPI Registration Fee",
    review: "Confirm Details",
};

const FIELD_INPUT = "rounded-site-control border-site-line bg-site-wash text-[14px] text-site-ink focus-visible:border-site-ink focus-visible:bg-white";

/** Radix supplies focus trapping, Escape and focus return; framer-motion supplies enter and exit. */
function ModalShell({ label, onClose, children, className }: { label: string; onClose: () => void; children: ReactNode; className: string }) {
    const openerRef = useRef<HTMLElement | null>(null);

    return (
        <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
            <Dialog.Overlay asChild>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-site-ink/60 backdrop-blur-sm" />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
                <Dialog.Content
                    asChild
                    aria-describedby={undefined}
                    onOpenAutoFocus={() => {
                        openerRef.current = document.activeElement as HTMLElement | null;
                    }}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        openerRef.current?.focus();
                    }}
                >
                    <motion.div
                        data-lenis-prevent
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        className={`relative w-full rounded-site-card bg-white shadow-[var(--site-shadow-lift)] outline-none ${className}`}
                    >
                        <Dialog.Title className="sr-only">{label}</Dialog.Title>
                        {children}
                    </motion.div>
                </Dialog.Content>
            </div>
        </Dialog.Root>
    );
}

export interface RegistrationWizardProps {
    open: boolean;
    onClose: () => void;
    data: ProgramData;
    steps: RegistrationStep[];
    currentStepIndex: number;
    currentStepId: RegistrationStep;
    isLastStep: boolean;
    stepError: string | null;
    registering: boolean;
    teamName: string;
    onTeamNameChange: (value: string) => void;
    teamMembers: any[];
    onTeamMembersChange: (members: any[]) => void;
    customFormValues: Record<string, any>;
    onCustomFormValuesChange: (values: Record<string, any>) => void;
    customFormErrors: Record<string, string>;
    paymentUpiId: string;
    onPaymentUpiIdChange: (value: string) => void;
    paymentUtr: string;
    onPaymentUtrChange: (value: string) => void;
    onBack: () => void;
    onNext: () => void;
}

/** Multi-step registration dialog. Pure presentation — all state and validation live in the page. */
export function RegistrationWizard(props: RegistrationWizardProps) {
    const { open, onClose, data, steps, currentStepIndex, currentStepId, isLastStep, stepError, registering } = props;

    return (
        <AnimatePresence>
            {open && (
                <ModalShell label="Event registration" onClose={onClose} className="flex max-h-[90vh] max-w-lg flex-col p-6 sm:p-8">
                    <div className="flex items-center justify-between border-b border-site-line pb-4">
                        <div>
                            <span className="site-kicker text-g-blue">
                                Step {currentStepIndex + 1} of {steps.length}
                            </span>
                            <h3 className="site-title mt-0.5 text-[22px] leading-tight">{STEP_TITLE[currentStepId]}</h3>
                        </div>
                        <button
                            type="button"
                            aria-label="Close registration dialog"
                            onClick={onClose}
                            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-site-line text-site-ink transition-colors hover:border-site-ink focus-visible:outline-2 focus-visible:outline-g-blue"
                        >
                            <X className="h-5 w-5" aria-hidden />
                        </button>
                    </div>

                    {stepError && (
                        <div role="alert" className="mt-4 rounded-site-control bg-tag-red px-3 py-2.5 text-[13px] font-medium text-site-ink">
                            {stepError}
                        </div>
                    )}

                    <div className="flex-1 space-y-4 overflow-y-auto py-6">
                        {currentStepId === "team_name" && (
                            <div className="space-y-2.5">
                                <label htmlFor="team-name-input" className="block text-[13px] font-semibold text-site-ink">Team Name *</label>
                                <Input
                                    id="team-name-input"
                                    type="text"
                                    value={props.teamName}
                                    onChange={(e) => props.onTeamNameChange(e.target.value)}
                                    placeholder="e.g. Google Cloud Architects"
                                    className={FIELD_INPUT}
                                />
                            </div>
                        )}

                        {currentStepId === "team_members" && (
                            <div className="space-y-4">
                                <MemberFieldsForm
                                    member={props.teamMembers[0] || {}}
                                    index={0}
                                    memberFields={data.teamConfig?.memberFields || []}
                                    onChange={(fieldId, val) => {
                                        const updated = [...props.teamMembers];
                                        updated[0] = { ...(updated[0] || {}), [fieldId]: val };
                                        props.onTeamMembersChange(updated);
                                    }}
                                    errors={props.customFormErrors}
                                />
                            </div>
                        )}

                        {currentStepId === "custom_form" && (
                            <CustomFieldsForm
                                fields={data.customFields || []}
                                values={props.customFormValues}
                                onChange={props.onCustomFormValuesChange}
                                errors={props.customFormErrors}
                            />
                        )}

                        {currentStepId === "payment" && (
                            <div className="space-y-4">
                                <DualUPIPayment amount={data.paymentAmount || 0} payeeName={data.title || "GDG Event"} />
                                <div className="space-y-3 pt-3">
                                    <div>
                                        <label htmlFor="payment-upi-input" className="mb-1.5 block text-[13px] font-medium text-site-ink">Your UPI ID *</label>
                                        <Input
                                            id="payment-upi-input"
                                            type="text"
                                            value={props.paymentUpiId}
                                            onChange={(e) => props.onPaymentUpiIdChange(e.target.value)}
                                            placeholder="user@upi"
                                            className={`${FIELD_INPUT} font-mono`}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="payment-utr-input" className="mb-1.5 block text-[13px] font-medium text-site-ink">12-Digit UTR / Transaction ID *</label>
                                        <Input
                                            id="payment-utr-input"
                                            type="text"
                                            value={props.paymentUtr}
                                            onChange={(e) => props.onPaymentUtrChange(e.target.value)}
                                            placeholder="12 digit UTR from payment app"
                                            className={`${FIELD_INPUT} font-mono`}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {currentStepId === "review" && (
                            <div className="space-y-2 rounded-site-media bg-site-wash p-4 text-[14px]">
                                <p className="text-site-body">
                                    Review your registration details for <strong className="text-site-ink">{data.title}</strong>.
                                </p>
                                <p className="text-site-body">
                                    Ticket Type:{" "}
                                    <span className="font-semibold text-site-ink">
                                        {data.isPaid ? `Paid (₹${data.paymentAmount})` : "Complimentary Access"}
                                    </span>
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between border-t border-site-line pt-4">
                        {currentStepIndex > 0 ? (
                            <Button type="button" variant="frame" size="square" onClick={props.onBack}>
                                Back
                            </Button>
                        ) : (
                            <div />
                        )}
                        <Button type="button" variant="blue" size="square" onClick={props.onNext} disabled={registering}>
                            {registering ? "Registering..." : isLastStep ? "Complete Registration" : "Next"}
                        </Button>
                    </div>
                </ModalShell>
            )}
        </AnimatePresence>
    );
}

interface LoginPromptProps {
    open: boolean;
    onClose: () => void;
    onSignIn: () => void;
}

/** Google sign-in gate shown before registration. */
export function LoginPrompt({ open, onClose, onSignIn }: LoginPromptProps) {
    return (
        <AnimatePresence>
            {open && (
                <ModalShell label="Sign in required" onClose={onClose} className="max-w-sm space-y-4 p-6 text-center sm:p-8">
                    <h3 className="site-title text-[24px] leading-tight">Sign in required</h3>
                    <p className="text-[14px] text-site-body">Sign in with your Google Account to secure your registration.</p>
                    <Button type="button" variant="blue" size="square" onClick={onSignIn} className="w-full">
                        Sign in with Google
                    </Button>
                </ModalShell>
            )}
        </AnimatePresence>
    );
}
