"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { PlayerProfile } from "@/types/player";
import { API_URL } from "@/lib/api/client";

// ย่อขนาดรูปที่เลือกจากเครื่องให้อัตโนมัติเพื่อให้โหลดไวและบันทึกลง DB ได้ทันที
function compressImageFile(
  file: File,
  maxWidth: number,
  maxHeight: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/webp", 0.85));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Modal สำหรับกดไอคอนดินสอแก้ Avatar หรือ Banner โดยตรง
export function ImageUploadModal({
  mode,
  profile,
  accessToken,
  onClose,
}: {
  mode: "avatar" | "banner";
  profile: PlayerProfile;
  accessToken: string | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAvatar = mode === "avatar";

  const [imageUrl, setImageUrl] = useState(
    isAvatar ? profile.avatar || "" : profile.banner || ""
  );
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("กรุณาเลือกไฟล์รูปภาพเท่านั้น");
      return;
    }

    setProcessing(true);
    setErrorMsg(null);
    try {
      const dataUrl = await compressImageFile(
        file,
        isAvatar ? 400 : 1440,
        isAvatar ? 400 : 480
      );
      setImageUrl(dataUrl);
    } catch {
      setErrorMsg("ไม่สามารถอ่านไฟล์รูปภาพได้");
    } finally {
      setProcessing(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || processing) return;

    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${API_URL}/api/players/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          display_name: profile.name,
          bio: profile.bio,
          avatar_url: isAvatar ? imageUrl : profile.avatar || "",
          banner_url: isAvatar ? profile.banner || "" : imageUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "บันทึกรูปภาพไม่สำเร็จ");
        return;
      }

      router.refresh();
      onClose();
    } catch {
      setErrorMsg("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[10px] border border-gray-800 bg-zinc-900 p-6 text-stone-100 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <h2 className="font-['Space_Grotesk'] text-lg font-bold">
            {isAvatar ? "Edit profile picture" : "Edit banner"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-zinc-400 hover:text-stone-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 flex flex-col gap-4">
          {/* Preview */}
          <div className="flex items-center justify-center rounded-[8px] border border-gray-800 bg-neutral-900 p-4">
            {isAvatar ? (
              <img
                src={imageUrl || "https://placehold.co/120x120"}
                alt="Avatar preview"
                className="h-28 w-28 rounded-full border-4 border-zinc-800 object-cover"
              />
            ) : (
              <div className="relative h-32 w-full overflow-hidden rounded-[6px] bg-zinc-800">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Banner preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                    No banner selected
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ปุ่มเลือกไฟล์จากเครื่อง */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={processing}
              className="flex w-full items-center justify-center gap-2 rounded-[6px] border border-dashed border-zinc-700 bg-neutral-900/80 py-3 text-xs font-semibold text-stone-100 transition hover:border-lime-300 hover:text-lime-300"
            >
              <span>📁</span>
              <span>
                {processing
                  ? "Processing image..."
                  : "Upload image from computer"}
              </span>
            </button>
          </div>

          {/* ช่องวาง URL */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-zinc-400">
              Or paste image URL
            </label>
            <input
              type="text"
              value={imageUrl.startsWith("data:") ? "" : imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="h-10 rounded-[5px] border border-gray-800 bg-neutral-900 px-3 text-xs text-stone-100 placeholder:text-zinc-600 focus:border-lime-300 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="rounded-[5px] border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs text-red-400">
              {errorMsg}
            </div>
          )}

          <div className="mt-1 flex items-center justify-between gap-3">
            {imageUrl ? (
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="text-xs text-zinc-400 hover:text-red-400"
              >
                Remove
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-[5px] border border-gray-800 bg-neutral-900 px-4 text-xs font-semibold text-zinc-300 hover:text-stone-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || processing}
                className="h-10 rounded-[5px] bg-lime-300 px-5 text-xs font-semibold text-stone-900 hover:bg-lime-200 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// Modal แก้ไขโปรไฟล์ทั้งหมด (ชื่อ, Bio, รูปโปร, Banner)
export function EditProfileModal({
  profile,
  accessToken,
  onClose,
}: {
  profile: PlayerProfile;
  accessToken: string | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const avatarFileRef = useRef<HTMLInputElement>(null);
  const bannerFileRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(profile.name || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar || "");
  const [bannerUrl, setBannerUrl] = useState(profile.banner || "");

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePickFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "avatar" | "banner"
  ) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const dataUrl = await compressImageFile(
      file,
      target === "avatar" ? 400 : 1440,
      target === "avatar" ? 400 : 480
    );
    if (target === "avatar") setAvatarUrl(dataUrl);
    else setBannerUrl(dataUrl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${API_URL}/api/players/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          display_name: displayName,
          bio,
          avatar_url: avatarUrl,
          banner_url: bannerUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "บันทึกข้อมูลไม่สำเร็จ");
        return;
      }

      router.refresh();
      onClose();
    } catch {
      setErrorMsg("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[10px] border border-gray-800 bg-zinc-900 p-6 text-stone-100 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <h2 className="font-['Space_Grotesk'] text-xl font-bold">
            Edit profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-zinc-400 hover:text-stone-100"
          >
            ✕
          </button>
        </div>

        {/* Live Preview */}
        <div className="mt-4 overflow-hidden rounded-[8px] border border-gray-800 bg-neutral-900">
          <div className="relative h-24 w-full bg-zinc-800">
            {bannerUrl && (
              <img
                src={bannerUrl}
                alt="Banner preview"
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="relative -mt-8 flex items-end gap-3 px-4 pb-4">
            <img
              src={avatarUrl || "https://placehold.co/64x64"}
              alt="Avatar preview"
              className="h-16 w-16 shrink-0 rounded-full border-4 border-neutral-900 object-cover"
            />
            <div className="flex flex-col">
              <span className="font-['Space_Grotesk'] text-base font-bold text-stone-100">
                {displayName || profile.username}
              </span>
              <span className="text-xs text-zinc-400">@{profile.username}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="modal_display_name" className="font-semibold">
                Display name
              </label>
              <span className="text-zinc-500">{displayName.length}/40</span>
            </div>
            <input
              id="modal_display_name"
              type="text"
              maxLength={40}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="h-10 rounded-[5px] border border-gray-800 bg-neutral-900 px-3 text-xs text-stone-100 focus:border-lime-300 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="modal_bio" className="font-semibold">
                Bio
              </label>
              <span className="text-zinc-500">{bio.length}/160</span>
            </div>
            <textarea
              id="modal_bio"
              rows={3}
              maxLength={160}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="rounded-[5px] border border-gray-800 bg-neutral-900 p-3 text-xs text-stone-100 focus:border-lime-300 focus:outline-none"
            />
          </div>

          {/* Avatar File + URL */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold">Profile picture</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={avatarUrl.startsWith("data:") ? "" : avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="Paste image URL or upload →"
                className="h-10 flex-1 rounded-[5px] border border-gray-800 bg-neutral-900 px-3 text-xs text-stone-100 focus:border-lime-300 focus:outline-none"
              />
              <input
                ref={avatarFileRef}
                type="file"
                accept="image/*"
                onChange={(e) => handlePickFile(e, "avatar")}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarFileRef.current?.click()}
                className="h-10 shrink-0 rounded-[5px] border border-gray-700 bg-zinc-800 px-3 text-xs font-semibold text-stone-100 hover:border-lime-300 hover:text-lime-300"
              >
                Upload
              </button>
            </div>
          </div>

          {/* Banner File + URL */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold">Banner image</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={bannerUrl.startsWith("data:") ? "" : bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                placeholder="Paste image URL or upload →"
                className="h-10 flex-1 rounded-[5px] border border-gray-800 bg-neutral-900 px-3 text-xs text-stone-100 focus:border-lime-300 focus:outline-none"
              />
              <input
                ref={bannerFileRef}
                type="file"
                accept="image/*"
                onChange={(e) => handlePickFile(e, "banner")}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => bannerFileRef.current?.click()}
                className="h-10 shrink-0 rounded-[5px] border border-gray-700 bg-zinc-800 px-3 text-xs font-semibold text-stone-100 hover:border-lime-300 hover:text-lime-300"
              >
                Upload
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-[5px] border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
              {errorMsg}
            </div>
          )}

          <div className="mt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-[5px] border border-gray-800 bg-neutral-900 px-4 text-xs font-semibold text-zinc-300 hover:text-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-[5px] bg-lime-300 px-5 text-xs font-semibold text-stone-900 hover:bg-lime-200 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}