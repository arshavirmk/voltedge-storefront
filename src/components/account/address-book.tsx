"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AccountLayout } from "@/components/account/account-layout";
import {
  AccountLoadingSkeleton,
  AccountRequired,
} from "@/components/account/account-required";
import { useCurrentUser } from "@/components/account/use-current-user";
import { useToast } from "@/components/providers/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { COUNTRIES } from "@/data/users";
import { addressSchema, type AddressValues } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/store/use-demo-store";
import type { DemoUser, SavedAddress } from "@/types";

const ADDRESS_ERROR_KEYS = [
  "label",
  "fullName",
  "phone",
  "street",
  "city",
  "state",
  "postalCode",
  "country",
] as const;

export function AddressBook() {
  const { hydrated, user } = useCurrentUser();

  if (!hydrated) return <AccountLoadingSkeleton />;
  if (!user) return <AccountRequired redirect="/account/addresses" />;

  return (
    <AccountLayout active="addresses">
      <AddressBookContent user={user} />
    </AccountLayout>
  );
}

function AddressBookContent({ user }: { user: DemoUser }) {
  const { toast } = useToast();
  const setDefaultAddress = useDemoStore((state) => state.setDefaultAddress);
  const removeAddress = useDemoStore((state) => state.removeAddress);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const addresses = [...user.addresses].sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault) || a.label.localeCompare(b.label),
  );

  const openAdd = () => {
    setEditingAddress(null);
    setDeletingId(null);
    setModalOpen(true);
  };

  const openEdit = (address: SavedAddress) => {
    setEditingAddress(address);
    setDeletingId(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingAddress(null);
  };

  const handleSetDefault = (address: SavedAddress) => {
    const result = setDefaultAddress(address.id);
    if (result.ok) {
      toast({ title: "Default address updated", description: result.message, variant: "success" });
    } else {
      toast({ title: "Could not update default", description: result.message, variant: "error" });
    }
  };

  const handleDelete = (address: SavedAddress) => {
    const result = removeAddress(address.id);
    setDeletingId(null);
    if (result.ok) {
      toast({
        title: "Address removed",
        description: `${address.label} was removed from your saved addresses.`,
        variant: "info",
      });
    } else {
      toast({ title: "Could not remove address", description: result.message, variant: "error" });
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="type-condensed text-3xl leading-tight tracking-[-0.035em] text-ink">
            Saved addresses
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600">
            Keep delivery addresses handy for faster demo checkout. Addresses are stored only in this
            browser for your local demo account.
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={openAdd}>
          <Plus size={16} aria-hidden="true" />
          Add address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <div className="mt-5 rounded-[28px] border border-dashed border-line bg-white p-8 text-center sm:p-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-[20px] bg-ink text-aqua">
            <MapPin size={25} aria-hidden="true" />
          </span>
          <h3 className="type-condensed mt-5 text-2xl tracking-[-0.03em] text-ink">
            No saved addresses yet
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Add a delivery address and it will be available to prefill the demo checkout. The first
            address you add becomes your default.
          </p>
          <Button type="button" variant="secondary" className="mt-5" onClick={openAdd}>
            <Plus size={16} aria-hidden="true" />
            Add your first address
          </Button>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address.id}
              className={cn(
                "flex flex-col rounded-[24px] border bg-white p-5 shadow-[0_24px_50px_-42px_rgba(14,34,56,0.35)]",
                address.isDefault
                  ? "border-volt ring-1 ring-inset ring-volt/30"
                  : "border-line",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                    {address.label}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{address.fullName}</p>
                </div>
                {address.isDefault ? <Badge tone="dark">Default</Badge> : null}
              </div>

              <address className="mt-3 flex-1 text-sm not-italic leading-relaxed text-slate-600">
                <span className="block">{address.street}</span>
                <span className="block">
                  {address.city}, {address.state} {address.postalCode}
                </span>
                <span className="block">{address.country}</span>
                <span className="mt-1.5 block text-xs text-slate-500">Phone: {address.phone}</span>
              </address>

              {deletingId === address.id ? (
                <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3.5">
                  <p className="text-xs font-semibold leading-relaxed text-red-800">
                    Remove {address.label}? Orders already placed keep their delivery details.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(address)}
                    >
                      Remove address
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeletingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(address)}
                  >
                    <Pencil size={13} aria-hidden="true" />
                    Edit
                  </Button>
                  {!address.isDefault ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetDefault(address)}
                    >
                      <Star size={13} aria-hidden="true" />
                      Set as default
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-700 hover:bg-red-50 hover:text-red-800"
                    onClick={() => setDeletingId(address.id)}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <p className="mt-5 text-xs leading-relaxed text-slate-500">
        There is no address limit in this demo. Saved addresses live only in this browser and are not
        synced anywhere.
      </p>

      {modalOpen ? (
        <AddressFormModal
          key={editingAddress?.id ?? "new-address"}
          address={editingAddress}
          user={user}
          onClose={closeModal}
        />
      ) : null}
    </div>
  );
}

function AddressFormModal({
  address,
  user,
  onClose,
}: {
  address: SavedAddress | null;
  user: DemoUser;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const addAddress = useDemoStore((state) => state.addAddress);
  const updateAddress = useDemoStore((state) => state.updateAddress);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isEditing = Boolean(address);
  const isCurrentDefault = Boolean(address?.isDefault);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: address?.label ?? "",
      fullName: address?.fullName ?? user.name,
      phone: address?.phone ?? user.phone,
      street: address?.street ?? "",
      city: address?.city ?? "",
      state: address?.state ?? "",
      postalCode: address?.postalCode ?? "",
      country: address?.country ?? "United States",
      isDefault: address?.isDefault ?? user.addresses.length === 0,
    },
  });

  const onSubmit = (values: AddressValues) => {
    setSubmitError(null);
    const input = {
      label: values.label,
      fullName: values.fullName,
      phone: values.phone,
      street: values.street,
      city: values.city,
      state: values.state,
      postalCode: values.postalCode,
      country: values.country,
      isDefault: Boolean(values.isDefault),
    };
    const result = address ? updateAddress(address.id, input) : addAddress(input);

    if (result.ok) {
      toast({
        title: isEditing ? "Address updated" : "Address saved",
        description: isEditing
          ? "Your saved delivery address was updated."
          : "You can now pick it at demo checkout.",
        variant: "success",
      });
      onClose();
      return;
    }

    const fieldErrors = result.fieldErrors ?? {};
    for (const key of ADDRESS_ERROR_KEYS) {
      const message = fieldErrors[key];
      if (message) setError(key, { type: "server", message });
    }
    setSubmitError(result.message);
    toast({ title: "Could not save address", description: result.message, variant: "error" });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEditing ? "Edit address" : "Add address"}
      description="Saved to your local demo account in this browser only."
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="p-5 sm:p-6">
        {submitError ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-900"
          >
            <CircleAlert size={16} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Address label"
            htmlFor="address-label"
            error={errors.label?.message}
            hint="Such as Home or Warehouse."
          >
            <Input
              id="address-label"
              placeholder="Home"
              autoComplete="off"
              aria-invalid={Boolean(errors.label)}
              aria-describedby={errors.label ? "address-label-error" : "address-label-hint"}
              {...register("label")}
            />
          </FormField>
          <FormField
            label="Recipient full name"
            htmlFor="address-full-name"
            error={errors.fullName?.message}
          >
            <Input
              id="address-full-name"
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "address-full-name-error" : undefined}
              {...register("fullName")}
            />
          </FormField>

          <FormField
            label="Phone number"
            htmlFor="address-phone"
            error={errors.phone?.message}
            className="sm:col-span-2"
          >
            <Input
              id="address-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(206) 555-0142"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "address-phone-error" : undefined}
              {...register("phone")}
            />
          </FormField>

          <FormField
            label="Street address"
            htmlFor="address-street"
            error={errors.street?.message}
            className="sm:col-span-2"
          >
            <Input
              id="address-street"
              autoComplete="street-address"
              placeholder="Street, number, suite or unit"
              aria-invalid={Boolean(errors.street)}
              aria-describedby={errors.street ? "address-street-error" : undefined}
              {...register("street")}
            />
          </FormField>

          <FormField label="City" htmlFor="address-city" error={errors.city?.message}>
            <Input
              id="address-city"
              autoComplete="address-level2"
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? "address-city-error" : undefined}
              {...register("city")}
            />
          </FormField>
          <FormField
            label="State / region"
            htmlFor="address-state"
            error={errors.state?.message}
          >
            <Input
              id="address-state"
              autoComplete="address-level1"
              aria-invalid={Boolean(errors.state)}
              aria-describedby={errors.state ? "address-state-error" : undefined}
              {...register("state")}
            />
          </FormField>

          <FormField
            label="Postal code"
            htmlFor="address-postal-code"
            error={errors.postalCode?.message}
          >
            <Input
              id="address-postal-code"
              autoComplete="postal-code"
              aria-invalid={Boolean(errors.postalCode)}
              aria-describedby={errors.postalCode ? "address-postal-code-error" : undefined}
              {...register("postalCode")}
            />
          </FormField>
          <FormField
            label="Country / region"
            htmlFor="address-country"
            error={errors.country?.message}
          >
            <Select
              id="address-country"
              autoComplete="country-name"
              aria-invalid={Boolean(errors.country)}
              aria-describedby={errors.country ? "address-country-error" : undefined}
              {...register("country")}
            >
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <label className="mt-4 flex items-start gap-2.5 text-sm text-slate-700">
          <input
            type="checkbox"
            disabled={isCurrentDefault}
            className="mt-0.5 size-4 shrink-0 rounded-[4px] border-slate-300 accent-volt disabled:opacity-60"
            {...register("isDefault")}
          />
          <span>
            <span className="font-semibold text-ink">Set as default address</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
              {isCurrentDefault
                ? "This is already your default address. Set another address as default to change it."
                : "The default address is pre-selected at demo checkout."}
            </span>
          </span>
        </label>

        <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{isEditing ? "Save changes" : "Save address"}</Button>
        </div>
      </form>
    </Modal>
  );
}
