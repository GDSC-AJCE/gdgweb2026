"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus,
    Trash2,
    ChevronUp,
    ChevronDown,
    FileText,
    Hash,
    ListFilter,
    Users,
    CheckSquare,
    User
} from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/base/buttons/button";

import { Chip } from "@/components/base/badges/chip";
export interface FormField {
    id: string;
    type: "text" | "textarea" | "radio" | "checkbox" | "select" | "number" | "email" | "phone";
    label: string;
    required: boolean;
    options?: string[];
    placeholder?: string;
}

export interface TeamMemberField {
    id: string;
    label: string;
    type: "text" | "email" | "phone" | "number" | "select";
    required: boolean;
    placeholder?: string;
    options?: string[];
}

export interface TeamConfig {
    enabled: boolean;
    minMembers: number;
    maxMembers: number;
    teamNameRequired?: boolean;
    memberFields: TeamMemberField[];
}

interface CustomFormBuilderProps {
    fields: FormField[];
    onChange: (fields: FormField[]) => void;
    teamConfig?: TeamConfig;
    onTeamConfigChange?: (config: TeamConfig) => void;
    eventType?: "solo" | "team";
    onEventTypeChange?: (type: "solo" | "team") => void;
    hideParticipationFormat?: boolean;
}

const fieldTypeLabels: Record<FormField["type"], string> = {
    text: "Short Text",
    textarea: "Paragraph Text",
    radio: "Single Choice (Radio)",
    checkbox: "Multiple Choice (Checkbox)",
    select: "Dropdown Menu",
    number: "Numeric Input",
    email: "Email Address",
    phone: "Phone Number"
};

export default function CustomFormBuilder({
    fields,
    onChange,
    teamConfig,
    onTeamConfigChange,
    eventType = "solo",
    onEventTypeChange,
    hideParticipationFormat = false
}: CustomFormBuilderProps) {
    const [expandedField, setExpandedField] = useState<string | null>(null);

    const generateId = () => `field_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const currentTeamConfig: TeamConfig = teamConfig || {
        enabled: eventType === "team",
        minMembers: 2,
        maxMembers: 4,
        teamNameRequired: true,
        memberFields: [
            { id: "member_name", label: "Full Name", type: "text", required: true, placeholder: "Teammate name" },
            { id: "member_email", label: "Email Address", type: "email", required: true, placeholder: "teammate@example.com" },
            { id: "member_phone", label: "Phone Number", type: "phone", required: false, placeholder: "+91 XXXXX XXXXX" }
        ]
    };

    const handleFormatChange = (type: "solo" | "team") => {
        if (onEventTypeChange) onEventTypeChange(type);
        if (onTeamConfigChange) {
            onTeamConfigChange({
                ...currentTeamConfig,
                enabled: type === "team"
            });
        }
    };

    const addField = (type: FormField["type"]) => {
        const newField: FormField = {
            id: generateId(),
            type,
            label: `Question ${fields.length + 1}`,
            required: false,
            placeholder: type === "text" || type === "textarea" ? "Your answer" : "",
            options: ["radio", "checkbox", "select"].includes(type) ? ["Option 1", "Option 2"] : []
        };
        onChange([...fields, newField]);
        setExpandedField(newField.id);
    };

    const removeField = (id: string) => {
        onChange(fields.filter(f => f.id !== id));
        if (expandedField === id) setExpandedField(null);
    };

    const updateField = (id: string, updates: Partial<FormField>) => {
        onChange(fields.map(f => f.id === id ? { ...f, ...updates } : f));
    };

    const moveField = (index: number, direction: "up" | "down") => {
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= fields.length) return;
        const newFields = [...fields];
        const temp = newFields[index];
        newFields[index] = newFields[targetIndex];
        newFields[targetIndex] = temp;
        onChange(newFields);
    };

    return (
        <div className="space-y-6">
            {/* Event Participation Type Selector - only for events */}
            {!hideParticipationFormat && (
                <div className="p-5 rounded-2xl bg-background-secondary-default border border-separator-border space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-sm font-bold text-text-primary tracking-tight">Participation Format</h4>
                            <p className="text-xs text-text-tertiary mt-0.5">Determine if participants register individually or as a squad.</p>
                        </div>
                        <Chip color="neutral" variant="caption">FORMAT</Chip>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <button
                            type="button"
                            onClick={() => handleFormatChange("solo")}
                            className={`p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                                eventType === "solo"
                                    ? "bg-background-primary-default border-2 border-[#4285F4] text-text-primary shadow-sm"
                                    : "bg-background-primary-default/70 border-separator-border text-text-tertiary hover:border-[#2c2e2a]/30 hover:bg-background-primary-default"
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-bold text-text-primary flex items-center gap-2">
                                    <User className="w-4 h-4 text-[#4285F4]" />
                                    Individual / Solo
                                </span>
                                {eventType === "solo" && (
                                    <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                                )}
                            </div>
                            <span className="text-xs text-text-tertiary">Each attendee registers and checks in separately.</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleFormatChange("team")}
                            className={`p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                                eventType === "team"
                                    ? "bg-background-primary-default border-2 border-[#34A853] text-text-primary shadow-sm"
                                    : "bg-background-primary-default/70 border-separator-border text-text-tertiary hover:border-[#2c2e2a]/30 hover:bg-background-primary-default"
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-bold text-text-primary flex items-center gap-2">
                                    <Users className="w-4 h-4 text-[#34A853]" />
                                    Team / Squad
                                </span>
                                {eventType === "team" && (
                                    <span className="w-2 h-2 rounded-full bg-[#34A853]" />
                                )}
                            </div>
                            <span className="text-xs text-text-tertiary">Team leader registers and manages teammates.</span>
                        </button>
                    </div>

                    {eventType === "team" && onTeamConfigChange && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="pt-4 border-t border-separator-border grid grid-cols-2 gap-4"
                        >
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-text-primary">Min Team Size</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={currentTeamConfig.maxMembers}
                                    value={currentTeamConfig.minMembers}
                                    onChange={(e) => onTeamConfigChange({
                                        ...currentTeamConfig,
                                        minMembers: Math.max(1, parseInt(e.target.value) || 1)
                                    })}
                                    className="font-bold"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-text-primary">Max Team Size</Label>
                                <Input
                                    type="number"
                                    min={currentTeamConfig.minMembers}
                                    max={10}
                                    value={currentTeamConfig.maxMembers}
                                    onChange={(e) => onTeamConfigChange({
                                        ...currentTeamConfig,
                                        maxMembers: Math.max(currentTeamConfig.minMembers, parseInt(e.target.value) || 4)
                                    })}
                                    className="font-bold"
                                />
                            </div>
                        </motion.div>
                    )}
                </div>
            )}

            {/* Custom Question Builder */}
            <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                        <h4 className="text-sm font-bold text-text-primary tracking-tight">Custom Questions</h4>
                        <p className="text-xs text-text-tertiary">Collect tailored information and responses from applicants.</p>
                    </div>
                    <Chip color="neutral" variant="caption">{fields.length} Questions</Chip>
                </div>

                {/* Quick Add Buttons at Top */}
                <div className="p-3.5 rounded-2xl bg-background-secondary-default border border-separator-border flex items-center justify-between flex-wrap gap-2 shadow-2xs">
                    <span className="text-xs font-semibold text-text-tertiary flex items-center gap-1.5">
                        <Plus className="w-3.5 h-3.5 text-[#4285F4]" /> Quick Add:
                    </span>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="secondary" size="small" leadingIcon={FileText} onClick={() => addField("text")}>
Short Text
</Button>
                        <Button type="button" variant="secondary" size="small" leadingIcon={FileText} onClick={() => addField("textarea")}>
Paragraph
</Button>
                        <Button type="button" variant="secondary" size="small" leadingIcon={ListFilter} onClick={() => addField("select")}>
Dropdown
</Button>
                        <Button type="button" variant="secondary" size="small" leadingIcon={CheckSquare} onClick={() => addField("checkbox")}>
Checkbox
</Button>
                        <Button type="button" variant="secondary" size="small" leadingIcon={Hash} onClick={() => addField("number")}>
Number
</Button>
                    </div>
                </div>

                {/* Field List */}
                <div className="space-y-3">
                    {fields.map((field, idx) => (
                        <div
                            key={field.id}
                            className="p-4.5 rounded-2xl bg-background-primary-default border border-separator-border space-y-3.5 transition-all shadow-xs hover:border-[#a0a29f]"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                    <span className="w-6 h-6 rounded-lg bg-[#ebe7dc] text-[11px] font-mono font-bold flex items-center justify-center text-text-primary shrink-0">
                                        {idx + 1}
                                    </span>
                                    <span className="text-xs font-bold text-text-primary truncate">
                                        {field.label || "Untitled Question"}
                                    </span>
                                    <Chip color="neutral" variant="caption">{fieldTypeLabels[field.type]}</Chip>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => moveField(idx, "up")}
                                        disabled={idx === 0}
                                        className="w-7 h-7 rounded-lg bg-background-primary-default border border-separator-border flex items-center justify-center text-text-tertiary hover:text-text-primary hover:border-[#2c2e2a]/40 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer shadow-2xs"
                                        title="Move up"
                                    >
                                        <ChevronUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveField(idx, "down")}
                                        disabled={idx === fields.length - 1}
                                        className="w-7 h-7 rounded-lg bg-background-primary-default border border-separator-border flex items-center justify-center text-text-tertiary hover:text-text-primary hover:border-[#2c2e2a]/40 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer shadow-2xs"
                                        title="Move down"
                                    >
                                        <ChevronDown className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removeField(field.id)}
                                        className="w-7 h-7 rounded-lg bg-background-primary-default border border-[#EA4335]/30 flex items-center justify-center text-[#EA4335] hover:bg-[#EA4335]/10 transition ml-1 cursor-pointer shadow-2xs"
                                        title="Remove question"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            {/* Field Details */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-separator-border">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold text-text-primary">Question Title</Label>
                                    <Input
                                        type="text"
                                        value={field.label}
                                        onChange={(e) => updateField(field.id, { label: e.target.value })}
                                        placeholder="e.g. GitHub Profile or Dietary preference"
                                    />
                                </div>
                                <div className="flex items-center justify-between sm:justify-end pt-3 sm:pt-6">
                                    <label className="flex items-center gap-2.5 text-xs font-semibold text-text-primary cursor-pointer">
                                        <Checkbox
                                            checked={field.required}
                                            onCheckedChange={(c) => updateField(field.id, { required: Boolean(c) })}
                                        />
                                        <span>Mandatory / Required</span>
                                    </label>
                                </div>
                            </div>

                            {/* Options Editor for Select/Radio/Checkbox */}
                            {["radio", "checkbox", "select"].includes(field.type) && (
                                <div className="space-y-2 pt-2 border-t border-separator-border">
                                    <Label className="text-xs font-semibold text-text-tertiary">Options</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {field.options?.map((opt, oIdx) => (
                                            <div key={oIdx} className="flex items-center gap-2 px-3 py-1 bg-background-secondary-default border border-separator-border rounded-lg text-xs font-medium text-text-primary">
                                                <span>{opt}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const updated = field.options?.filter((_, i) => i !== oIdx);
                                                        updateField(field.id, { options: updated });
                                                    }}
                                                    className="text-text-tertiary hover:text-[#EA4335] cursor-pointer font-bold text-sm"
                                                >
                                                    &times;
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-1">
                                        <Input
                                            type="text"
                                            id={`new-opt-${field.id}`}
                                            placeholder="Type option and press Enter to add..."
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    const input = e.currentTarget;
                                                    if (input.value.trim()) {
                                                        const current = field.options || [];
                                                        updateField(field.id, { options: [...current, input.value.trim()] });
                                                        input.value = "";
                                                    }
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Add Question Toolbar */}
                <div className="p-4 rounded-2xl bg-background-secondary-default border border-separator-border space-y-3 shadow-2xs">
                    <p className="text-xs font-semibold text-text-tertiary">Add Question Type:</p>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="secondary" size="small" leadingIcon={FileText} onClick={() => addField("text")}>
Short Text
</Button>
                        <Button type="button" variant="secondary" size="small" leadingIcon={FileText} onClick={() => addField("textarea")}>
Paragraph
</Button>
                        <Button type="button" variant="secondary" size="small" leadingIcon={ListFilter} onClick={() => addField("select")}>
Dropdown
</Button>
                        <Button type="button" variant="secondary" size="small" leadingIcon={CheckSquare} onClick={() => addField("checkbox")}>
Checkbox
</Button>
                        <Button type="button" variant="secondary" size="small" leadingIcon={Hash} onClick={() => addField("number")}>
Number
</Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
