import { useState } from "react";
import authApiClient from "../../services/auth-api-client";
import { PageHeader } from "../../components/ui/PageHeader";
import { Ic } from "../../components/ui/Icons";

export function Profile({ user }) {
  const [first, setFirst] = useState(user?.first_name || "");
  const [last, setLast] = useState(user?.last_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone_number || "");
  const [address, setAddress] = useState(user?.profile?.address || "");
  const [latitude, setLatitude] = useState(user?.profile?.latitude ?? "");
  const [longitude, setLongitude] = useState(user?.profile?.longitude ?? "");
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [notice, setNotice] = useState(null);

  const initials =
    ((user?.first_name?.[0] || "") + (user?.last_name?.[0] || "")).toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  // Re-sync the form when a different user profile loads.
  const [syncedUser, setSyncedUser] = useState(user);
  if (user !== syncedUser) {
    setSyncedUser(user);
    setFirst(user?.first_name || "");
    setLast(user?.last_name || "");
    setEmail(user?.email || "");
    setPhone(user?.phone_number || "");
    setAddress(user?.profile?.address || "");
    setLatitude(user?.profile?.latitude ?? "");
    setLongitude(user?.profile?.longitude ?? "");
    setIsEditing(false);
  }

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const profile = { address };
      if (latitude !== "" && longitude !== "") {
        profile.latitude = Number(latitude).toFixed(6);
        profile.longitude = Number(longitude).toFixed(6);
      }
      await authApiClient.patch("auth/users/me/", {
        first_name: first,
        last_name: last,
        phone_number: phone,
        profile,
      });
      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);
        await authApiClient.patch("auth/users/me/", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setAvatarFile(null);
      }
      setNotice({ type: "success", message: "Profile updated successfully." });
      setIsEditing(false);
    } catch (error) {
      console.error("Update failed:", error);
      setNotice({ type: "error", message: "Something went wrong. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFirst(user?.first_name || "");
    setLast(user?.last_name || "");
    setPhone(user?.phone_number || "");
    setAddress(user?.profile?.address || "");
    setLatitude(user?.profile?.latitude ?? "");
    setLongitude(user?.profile?.longitude ?? "");
    setNotice(null);
    setIsEditing(false);
  };

  const fields = [
    { id: "profile-first", label: "First name", value: first, set: setFirst, autoComplete: "given-name" },
    { id: "profile-last", label: "Last name", value: last, set: setLast, autoComplete: "family-name" },
  ];

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-7">
      <PageHeader title="Profile" subtitle="Manage your account." />

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={
            notice.type === "error"
              ? "alert-error mb-4"
              : "mb-4 flex items-center gap-2 rounded-md border border-line bg-success-soft px-4 py-3 text-sm font-medium text-ink"
          }
        >
          {notice.type === "success" && <Ic n="check" s={16} />}
          {notice.message}
        </div>
      )}

      <div className="grid items-start gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
        {/* Avatar card */}
        <section className="card flex flex-col items-center gap-3 p-6 text-center" aria-label="Account summary">
          <span className="flex h-20 w-20 items-center justify-center rounded-md bg-primary font-display text-2xl font-extrabold text-on-primary">
            {initials}
          </span>
          <div>
            <p className="font-semibold break-words text-ink">
              {[first, last].filter(Boolean).join(" ") || email}
            </p>
            <p className="mt-0.5 text-[13px] text-muted capitalize">{user?.role || "User"}</p>
          </div>
          {user?.role?.toUpperCase() === "RECYCLER" ? (
            user?.is_verified_recycler ? (
              <span className="badge">
                <Ic n="shield" s={13} /> Verified recycler
              </span>
            ) : (
              <span className="badge">
                <Ic n="clock" s={13} /> Recycler approval pending
              </span>
            )
          ) : (
            <span className="badge">
              <Ic n="shield" s={13} /> Verified account
            </span>
          )}
          {user?.profile?.profile_pic && (
            <img
              src={user.profile.profile_pic}
              alt="Profile"
              className="h-20 w-20 rounded-md border border-line object-cover"
            />
          )}
        </section>

        {/* Form */}
        <section className="card p-5 sm:p-6" aria-label="Profile details">
          <div className="grid gap-4 min-[480px]:grid-cols-2">
            {fields.map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id} className="label">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  value={field.value}
                  autoComplete={field.autoComplete}
                  readOnly={!isEditing}
                  onChange={(e) => field.set(e.target.value)}
                  className={`input ${!isEditing ? "bg-soft" : ""}`}
                />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label htmlFor="profile-phone" className="label">
              Phone number
            </label>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              readOnly={!isEditing}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Add your phone number"
              className={`input ${!isEditing ? "bg-soft" : ""}`}
            />
          </div>

          <div className="mt-4">
            <label htmlFor="profile-address" className="label">
              Address
            </label>
            <input
              id="profile-address"
              type="text"
              autoComplete="street-address"
              value={address}
              readOnly={!isEditing}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, road, area, city"
              className={`input ${!isEditing ? "bg-soft" : ""}`}
            />
          </div>

          <div className="mt-4 grid gap-4 min-[480px]:grid-cols-2">
            <div>
              <label htmlFor="profile-latitude" className="label">
                Latitude <span className="font-normal">(optional)</span>
              </label>
              <input
                id="profile-latitude"
                type="number"
                step="0.000001"
                min="-90"
                max="90"
                value={latitude}
                readOnly={!isEditing}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="23.746100"
                className={`input ${!isEditing ? "bg-soft" : ""}`}
              />
            </div>
            <div>
              <label htmlFor="profile-longitude" className="label">
                Longitude <span className="font-normal">(optional)</span>
              </label>
              <input
                id="profile-longitude"
                type="number"
                step="0.000001"
                min="-180"
                max="180"
                value={longitude}
                readOnly={!isEditing}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="90.374200"
                className={`input ${!isEditing ? "bg-soft" : ""}`}
              />
            </div>
          </div>

          {isEditing && (
            <div className="mt-4">
              <label htmlFor="profile-avatar" className="label">
                Profile picture <span className="font-normal">(optional)</span>
              </label>
              <input
                id="profile-avatar"
                type="file"
                accept="image/*"
                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                className="input"
              />
            </div>
          )}

          <div className="mt-4">
            <label htmlFor="profile-email" className="label">
              Email
            </label>
            <input id="profile-email" type="email" value={email} disabled className="input bg-soft" />
            <p className="mt-1.5 text-xs text-muted">Email cannot be changed here.</p>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-end">
            {!isEditing ? (
              <button type="button" onClick={() => setIsEditing(true)} className="btn-primary w-full sm:w-auto">
                Edit profile
              </button>
            ) : (
              <>
                <button type="button" onClick={handleCancel} className="btn-outline w-full sm:w-auto">
                  Cancel
                </button>
                <button type="button" onClick={handleSave} disabled={saving} className="btn-primary w-full sm:w-auto">
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
