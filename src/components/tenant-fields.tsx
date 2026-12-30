"use client";

import { Field, SelectField } from "@/components/ui";

export interface TenantFormValues {
  name: string;
  phone: string;
  email: string;
  gender: string;
  idProofType: string;
  idProofNumber: string;
  emergencyName: string;
  emergencyPhone: string;
}

export const emptyTenant: TenantFormValues = {
  name: "",
  phone: "",
  email: "",
  gender: "",
  idProofType: "",
  idProofNumber: "",
  emergencyName: "",
  emergencyPhone: "",
};

// The tenant form fields, shared by "Add tenant" and "Edit profile".
export function TenantFields({
  idPrefix,
  values,
  onChange,
  fields,
}: {
  idPrefix: string;
  values: TenantFormValues;
  onChange: (next: TenantFormValues) => void;
  fields: Record<string, string[]>;
}) {
  const set = (key: keyof TenantFormValues) => (e: { target: { value: string } }) => onChange({ ...values, [key]: e.target.value });
  return (
    <>
      <Field id={`${idPrefix}-name`} label="Full name" value={values.name} onChange={set("name")} error={fields.name?.[0]} autoComplete="off" required />
      <Field id={`${idPrefix}-phone`} label="Phone" type="tel" value={values.phone} onChange={set("phone")} error={fields.phone?.[0]} hint="At least 10 digits. Must be different for each tenant." required />
      <Field id={`${idPrefix}-email`} label="Email (optional)" type="email" value={values.email} onChange={set("email")} error={fields.email?.[0]} hint="Needed to send bills and to create their login." />
      <SelectField id={`${idPrefix}-gender`} label="Gender (optional)" value={values.gender} onChange={set("gender")}>
        <option value="">Not set</option>
        <option value="MALE">Male</option>
        <option value="FEMALE">Female</option>
        <option value="OTHER">Other</option>
      </SelectField>
      <Field id={`${idPrefix}-idt`} label="ID proof type (optional)" value={values.idProofType} onChange={set("idProofType")} placeholder="Aadhaar, PAN, Passport" />
      <Field id={`${idPrefix}-idn`} label="ID number (optional)" value={values.idProofNumber} onChange={set("idProofNumber")} />
      <Field id={`${idPrefix}-en`} label="Emergency contact name (optional)" value={values.emergencyName} onChange={set("emergencyName")} />
      <Field id={`${idPrefix}-ep`} label="Emergency contact phone (optional)" type="tel" value={values.emergencyPhone} onChange={set("emergencyPhone")} />
    </>
  );
}

// Builds the request body. Empty optional fields are left out, because the backend does not accept empty text for email or gender.
export function tenantBody(v: TenantFormValues) {
  return {
    name: v.name.trim(),
    phone: v.phone.trim(),
    ...(v.email.trim() ? { email: v.email.trim() } : {}),
    ...(v.gender ? { gender: v.gender } : {}),
    ...(v.idProofType.trim() ? { idProofType: v.idProofType.trim() } : {}),
    ...(v.idProofNumber.trim() ? { idProofNumber: v.idProofNumber.trim() } : {}),
    ...(v.emergencyName.trim() ? { emergencyName: v.emergencyName.trim() } : {}),
    ...(v.emergencyPhone.trim() ? { emergencyPhone: v.emergencyPhone.trim() } : {}),
  };
}
