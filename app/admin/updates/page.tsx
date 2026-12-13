"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  DEFAULT_UPDATES,
  UPDATE_CATEGORIES,
  type UpdateCategory,
  type UpdatePost,
} from "@/lib/updates-data";

type FormState = {
  title: string;
  caption: string;
  category: UpdateCategory;
  image: string;
  date: string;
  location: string;
};

const emptyForm: FormState = {
  title: "",
  caption: "",
  category: "Happy Customers",
  image: "",
  date: new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  }),
  location: "Galle Fort",
};

export default function AdminUpdatesPage() {
  const [updates, setUpdates] = useState<UpdatePost[]>([]);
  const [savedUpdates, setSavedUpdates] = useState<UpdatePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Add/Edit form state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [uploading, setUploading] = useState(false);

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 3000);
    },
    []
  );

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/updates");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.updates)) {
            setUpdates(data.updates);
            setSavedUpdates(data.updates);
          }
        } else {
          showToast("Failed to load updates", "error");
        }
      } catch {
        showToast("Failed to load updates", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [showToast]);

  const isDirty = useMemo(
    () => JSON.stringify(updates) !== JSON.stringify(savedUpdates),
    [updates, savedUpdates]
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (post: UpdatePost) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      caption: post.caption,
      category: post.category,
      image: post.image,
      date: post.date,
      location: post.location,
    });
    setModalOpen(true);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url }));
      } else {
        showToast(data?.error || "Image upload failed", "error");
      }
    } catch {
      showToast("Image upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  const persistUpdates = async (nextUpdates: UpdatePost[], successMessage: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/updates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: nextUpdates }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data?.updates)) {
        setUpdates(data.updates);
        setSavedUpdates(data.updates);
        showToast(successMessage);
        return true;
      }
      showToast(data?.error || "Failed to save updates", "error");
      return false;
    } catch {
      showToast("Failed to save updates", "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.title.trim() || !form.image.trim()) {
      showToast("Title and image are required", "error");
      return;
    }

    let nextUpdates: UpdatePost[];
    if (editingId) {
      nextUpdates = updates.map((item) =>
        item.id === editingId
          ? {
              ...item,
              title: form.title.trim(),
              caption: form.caption.trim(),
              category: form.category,
              image: form.image.trim(),
              date: form.date.trim() || "Galle Fort",
              location: form.location.trim() || "Galle Fort",
            }
          : item
      );
    } else {
      const newPost: UpdatePost = {
        id: `update-${Date.now()}`,
        title: form.title.trim(),
        caption: form.caption.trim(),
        category: form.category,
        image: form.image.trim(),
        date: form.date.trim() || "Galle Fort",
        location: form.location.trim() || "Galle Fort",
      };
      nextUpdates = [newPost, ...updates];
    }

    setUpdates(nextUpdates);
    setModalOpen(false);
    await persistUpdates(
      nextUpdates,
      editingId ? "Moment updated & published!" : "Moment added & published!"
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    setUpdates((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = async (id: string) => {
    const nextUpdates = updates.filter((item) => item.id !== id);
    setUpdates(nextUpdates);
    await persistUpdates(nextUpdates, "Moment removed & published!");
  };

  const handleSaveChanges = async () => {
    await persistUpdates(updates, "Updates published!");
  };

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <Camera size={20} className="text-[#0a0a0a]" />
            <h1 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
              Updates &amp; Happy Customers
            </h1>
          </div>
          <p className="text-sm text-[#737373] mt-1">
            Curate, reorder, and publish Happy Customers photos and boutique moments shown on /updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setUpdates(DEFAULT_UPDATES)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-xs font-medium text-[#737373] hover:text-[#0a0a0a] hover:border-[#0a0a0a] transition-colors"
          >
            <RotateCcw size={14} />
            Reset Default
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0a0a0a] bg-white px-3.5 py-2.5 text-xs font-medium text-[#0a0a0a] hover:bg-[#fafafa] transition-colors"
          >
            <Plus size={14} />
            Add Moment
          </button>
          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={!isDirty || saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0a0a0a] px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-[#1a1a1a] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Check size={14} />
            )}
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-[#737373]" />
        </div>
      ) : (
        <div className="rounded-xl border border-[#e5e5e5] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-medium uppercase tracking-widest text-[#737373]">
              Published Moments ({updates.length})
            </h2>
            {isDirty ? (
              <span className="text-[11px] font-medium text-amber-600">
                Unsaved changes — click Save Changes to publish
              </span>
            ) : null}
          </div>

          {updates.length === 0 ? (
            <div className="text-center py-14 rounded-lg border border-dashed border-[#e5e5e5]">
              <Camera className="w-8 h-8 mx-auto mb-2 text-[#d4d4d4]" />
              <p className="text-sm text-[#737373]">No updates yet</p>
              <p className="text-xs text-[#a3a3a3] mt-1">
                Click &ldquo;Add Moment&rdquo; to upload a customer photo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {updates.map((post, idx) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#f0f0f0] bg-[#fafafa] p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 text-center text-xs font-medium text-[#737373] shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="relative h-16 w-16 rounded-md overflow-hidden bg-[#ece9e2] shrink-0">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0a0a0a] truncate">
                        {post.title}
                      </p>
                      <p className="text-xs text-[#737373] truncate">
                        {post.category} · {post.date} · {post.location}
                      </p>
                      {post.caption ? (
                        <p className="text-xs text-[#a3a3a3] truncate mt-0.5">
                          {post.caption}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-md text-[#737373] hover:text-[#0a0a0a] hover:bg-white disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === updates.length - 1}
                      className="p-1.5 rounded-md text-[#737373] hover:text-[#0a0a0a] hover:bg-white disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(post)}
                      className="p-1.5 rounded-md text-[#737373] hover:text-[#0a0a0a] hover:bg-white"
                      title="Edit moment"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(post.id)}
                      className="p-1.5 rounded-md text-[#737373] hover:text-red-600 hover:bg-red-50"
                      title="Remove moment"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl border border-[#e5e5e5]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-medium text-[#0a0a0a]">
                {editingId ? "Edit Update Moment" : "Add New Update Moment"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-md text-[#737373] hover:text-[#0a0a0a]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#737373] mb-1.5">
                  Photo
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-3.5 py-2 text-xs font-medium text-[#0a0a0a] hover:bg-[#f0f0f0]">
                    {uploading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Upload size={14} />
                    )}
                    <span>{uploading ? "Uploading…" : "Upload File"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(file);
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, image: e.target.value }))
                    }
                    placeholder="/images/updates/... or https://..."
                    className="flex-1 rounded-lg border border-[#e5e5e5] px-3 py-2 text-xs text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none"
                  />
                </div>
                {form.image ? (
                  <div className="mt-2 h-28 w-28 overflow-hidden rounded-lg border border-[#e5e5e5]">
                    <img
                      src={form.image}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#737373] mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. Evening Showcase at Galle Fort"
                  className="w-full rounded-lg border border-[#e5e5e5] px-3 py-2 text-sm text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#737373] mb-1.5">
                  Caption
                </label>
                <textarea
                  rows={3}
                  value={form.caption}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, caption: e.target.value }))
                  }
                  placeholder="Short description of the customer visit or piece..."
                  className="w-full rounded-lg border border-[#e5e5e5] px-3 py-2 text-sm text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#737373] mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as UpdateCategory,
                      }))
                    }
                    className="w-full rounded-lg border border-[#e5e5e5] bg-white px-3 py-2 text-xs text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none"
                  >
                    {UPDATE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#737373] mb-1.5">
                    Date
                  </label>
                  <input
                    type="text"
                    value={form.date}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    placeholder="December 2026"
                    className="w-full rounded-lg border border-[#e5e5e5] px-3 py-2 text-xs text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#737373] mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="Galle Fort"
                    className="w-full rounded-lg border border-[#e5e5e5] px-3 py-2 text-xs text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#e5e5e5] px-4 py-2 text-xs font-medium text-[#737373] hover:text-[#0a0a0a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0a0a0a] px-4 py-2 text-xs font-medium text-white hover:bg-[#1a1a1a]"
                >
                  {editingId ? "Update Moment" : "Add to List"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Toast */}
      {toast ? (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-medium shadow-lg ${
            toast.type === "error"
              ? "bg-red-600 text-white"
              : "bg-[#0a0a0a] text-white"
          }`}
        >
          {toast.type === "error" ? (
            <AlertTriangle size={14} />
          ) : (
            <Check size={14} />
          )}
          <span>{toast.message}</span>
        </div>
      ) : null}
    </div>
  );
}
