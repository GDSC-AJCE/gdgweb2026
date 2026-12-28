"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  orderBy,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import {
  ArrowDown,
  ArrowUp,
  FolderPlus,
  ImagePlus,
  Images,
  Pencil,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { db, storage } from "@/lib/firebase";
import { createAuditLog } from "@/lib/audit";
import { processImageFile } from "@/lib/imageUpload";
import {
  slugifyAlbumTitle,
  toGalleryAlbum,
  toGalleryMemory,
  type GalleryAlbum,
  type GalleryMemory,
} from "@/components/gallery/galleryData";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@/components/ui";

interface GalleryTabProps {
  adminName?: string | null;
}

const NO_ALBUM_VALUE = "none";

interface AlbumFormState {
  title: string;
  slug: string;
  description: string;
  coverUrl: string;
  order: string;
  hidden: boolean;
}

const EMPTY_ALBUM_FORM: AlbumFormState = {
  title: "",
  slug: "",
  description: "",
  coverUrl: "",
  order: "0",
  hidden: false,
};

function cleanFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9.-]/g, "_");
}

function defaultCaptionFromFile(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  return base || "GDG AJCE event memory";
}

export default function GalleryTab({ adminName }: GalleryTabProps) {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [photos, setPhotos] = useState<GalleryMemory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<"photos" | "albums">("photos");

  // Upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploadAlbumId, setUploadAlbumId] = useState<string>(NO_ALBUM_VALUE);
  const [uploading, setUploading] = useState(false);

  // Photo filters & edit/delete state
  const [photoAlbumFilter, setPhotoAlbumFilter] = useState<string>("all");
  const [photoSearch, setPhotoSearch] = useState("");
  const [editingPhoto, setEditingPhoto] = useState<GalleryMemory | null>(null);
  const [editPhotoCaption, setEditPhotoCaption] = useState("");
  const [editPhotoAlbumId, setEditPhotoAlbumId] = useState<string>(NO_ALBUM_VALUE);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<GalleryMemory | null>(null);
  const [deletingPhoto, setDeletingPhoto] = useState(false);

  // Album create/edit/delete state
  const [albumDialogOpen, setAlbumDialogOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<GalleryAlbum | null>(null);
  const [albumForm, setAlbumForm] = useState<AlbumFormState>(EMPTY_ALBUM_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [savingAlbum, setSavingAlbum] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [albumToDelete, setAlbumToDelete] = useState<GalleryAlbum | null>(null);
  const [deletingAlbum, setDeletingAlbum] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [albumsSnap, photosSnap] = await Promise.all([
        getDocs(query(collection(db, "galleryAlbums"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "gallery"), orderBy("createdAt", "desc"))),
      ]);

      const loadedAlbums = albumsSnap.docs
        .map((d) => toGalleryAlbum(d.id, d.data()))
        .filter((a): a is GalleryAlbum => a !== null);

      const loadedPhotos = photosSnap.docs
        .map((d) => toGalleryMemory(d.id, d.data()))
        .filter((p): p is GalleryMemory => p !== null);

      setAlbums(loadedAlbums);
      setPhotos(loadedPhotos);
    } catch (error) {
      console.error("Failed to load gallery admin data:", error);
      toast.error("Failed to load gallery albums and photos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const albumMap = useMemo(() => {
    const map = new Map<string, GalleryAlbum>();
    for (const album of albums) {
      map.set(album.id, album);
    }
    return map;
  }, [albums]);

  const photoCountByAlbum = useMemo(() => {
    const counts = new Map<string, number>();
    for (const photo of photos) {
      if (photo.albumId) {
        counts.set(photo.albumId, (counts.get(photo.albumId) ?? 0) + 1);
      }
    }
    return counts;
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    const q = photoSearch.trim().toLowerCase();
    return photos.filter((photo) => {
      if (photoAlbumFilter === NO_ALBUM_VALUE && photo.albumId) return false;
      if (photoAlbumFilter !== "all" && photoAlbumFilter !== NO_ALBUM_VALUE && photo.albumId !== photoAlbumFilter) {
        return false;
      }
      if (!q) return true;
      const albumTitle = photo.albumId ? albumMap.get(photo.albumId)?.title || "" : "";
      return `${photo.caption} ${photo.category} ${albumTitle}`.toLowerCase().includes(q);
    });
  }, [photos, photoAlbumFilter, photoSearch, albumMap]);

  // --- Photo Upload ---
  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
  };

  const handleUploadPhotos = async () => {
    if (selectedFiles.length === 0) {
      toast.error("Select at least one image to upload.");
      return;
    }

    setUploading(true);
    const targetAlbumId = uploadAlbumId === NO_ALBUM_VALUE ? "" : uploadAlbumId;
    const targetAlbum = targetAlbumId ? albumMap.get(targetAlbumId) : undefined;
    const category = targetAlbum?.title || "Community";
    let uploadedCount = 0;

    try {
      for (const file of selectedFiles) {
        const { blob } = await processImageFile(file, 1920, 0.88);
        const storagePath = `gallery/${Date.now()}_${cleanFileName(file.name)}`;
        const storageRef = ref(storage, storagePath);
        const snapshot = await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
        const url = await getDownloadURL(snapshot.ref);

        const caption =
          selectedFiles.length === 1 && uploadCaption.trim()
            ? uploadCaption.trim()
            : uploadCaption.trim() || defaultCaptionFromFile(file.name);

        await addDoc(collection(db, "gallery"), {
          url,
          caption,
          category,
          albumId: targetAlbumId,
          storagePath,
          createdAt: Timestamp.now(),
          uploadedBy: adminName || "Admin",
        });

        uploadedCount += 1;
      }

      await createAuditLog("GALLERY_PHOTOS_UPLOADED", {
        count: uploadedCount,
        albumId: targetAlbumId || null,
        albumTitle: targetAlbum?.title || "All",
      });

      toast.success(`Uploaded ${uploadedCount} ${uploadedCount === 1 ? "photo" : "photos"} to gallery.`);
      setSelectedFiles([]);
      setUploadCaption("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      await loadData();
    } catch (error) {
      console.error("Error uploading gallery photos:", error);
      toast.error("Photo upload failed. Check storage permissions and try again.");
    } finally {
      setUploading(false);
    }
  };

  // --- Photo Actions ---
  const handleMovePhotoAlbum = async (photo: GalleryMemory, nextAlbumValue: string) => {
    const nextAlbumId = nextAlbumValue === NO_ALBUM_VALUE ? "" : nextAlbumValue;
    const nextAlbum = nextAlbumId ? albumMap.get(nextAlbumId) : undefined;
    const nextCategory = nextAlbum?.title || "Community";

    try {
      await updateDoc(doc(db, "gallery", photo.id), {
        albumId: nextAlbumId,
        category: nextCategory,
      });
      setPhotos((prev) =>
        prev.map((item) =>
          item.id === photo.id
            ? { ...item, albumId: nextAlbumId || undefined, category: nextCategory }
            : item
        )
      );
      await createAuditLog("GALLERY_PHOTO_MOVED", {
        photoId: photo.id,
        albumId: nextAlbumId || null,
        albumTitle: nextAlbum?.title || "All",
      });
      toast.success(nextAlbum ? `Moved to "${nextAlbum.title}".` : 'Moved to "All" (no album).');
    } catch (error) {
      console.error("Error moving photo:", error);
      toast.error("Could not update photo album.");
    }
  };

  const openEditPhotoDialog = (photo: GalleryMemory) => {
    setEditingPhoto(photo);
    setEditPhotoCaption(photo.caption);
    setEditPhotoAlbumId(photo.albumId || NO_ALBUM_VALUE);
  };

  const handleSavePhotoEdit = async () => {
    if (!editingPhoto) return;
    const trimmedCaption = editPhotoCaption.trim();
    if (!trimmedCaption) {
      toast.error("Caption cannot be empty.");
      return;
    }

    const nextAlbumId = editPhotoAlbumId === NO_ALBUM_VALUE ? "" : editPhotoAlbumId;
    const nextAlbum = nextAlbumId ? albumMap.get(nextAlbumId) : undefined;
    const nextCategory = nextAlbum?.title || "Community";

    setSavingPhoto(true);
    try {
      await updateDoc(doc(db, "gallery", editingPhoto.id), {
        caption: trimmedCaption,
        albumId: nextAlbumId,
        category: nextCategory,
      });
      await createAuditLog("GALLERY_PHOTO_UPDATED", {
        photoId: editingPhoto.id,
        caption: trimmedCaption,
        albumId: nextAlbumId || null,
      });
      toast.success("Photo details updated.");
      setEditingPhoto(null);
      await loadData();
    } catch (error) {
      console.error("Error updating photo:", error);
      toast.error("Failed to update photo.");
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleSetAlbumCoverFromPhoto = async (photo: GalleryMemory) => {
    if (!photo.albumId) {
      toast.error("Assign this photo to an album first.");
      return;
    }
    const album = albumMap.get(photo.albumId);
    if (!album) return;

    try {
      await updateDoc(doc(db, "galleryAlbums", album.id), { coverUrl: photo.src });
      setAlbums((prev) => prev.map((a) => (a.id === album.id ? { ...a, coverUrl: photo.src } : a)));
      await createAuditLog("GALLERY_ALBUM_COVER_SET", {
        albumId: album.id,
        albumTitle: album.title,
        photoId: photo.id,
      });
      toast.success(`Set as cover for "${album.title}".`);
    } catch (error) {
      console.error("Error setting album cover:", error);
      toast.error("Failed to set album cover.");
    }
  };

  const handleDeletePhoto = async () => {
    if (!photoToDelete) return;
    setDeletingPhoto(true);
    try {
      await deleteDoc(doc(db, "gallery", photoToDelete.id));
      if (photoToDelete.storagePath) {
        try {
          await deleteObject(ref(storage, photoToDelete.storagePath));
        } catch (storageErr) {
          console.warn("Best-effort Storage delete skipped/failed:", storageErr);
        }
      }
      await createAuditLog("GALLERY_PHOTO_DELETED", {
        photoId: photoToDelete.id,
        caption: photoToDelete.caption,
        storagePath: photoToDelete.storagePath || null,
      });
      toast.success("Photo deleted.");
      setPhotoToDelete(null);
      await loadData();
    } catch (error) {
      console.error("Error deleting photo:", error);
      toast.error("Failed to delete photo.");
    } finally {
      setDeletingPhoto(false);
    }
  };

  // --- Album Actions ---
  const openCreateAlbumDialog = () => {
    const nextOrder = albums.length > 0 ? Math.max(...albums.map((a) => a.order)) + 1 : 0;
    setEditingAlbum(null);
    setAlbumForm({ ...EMPTY_ALBUM_FORM, order: String(nextOrder) });
    setSlugTouched(false);
    setAlbumDialogOpen(true);
  };

  const openEditAlbumDialog = (album: GalleryAlbum) => {
    setEditingAlbum(album);
    setAlbumForm({
      title: album.title,
      slug: album.slug,
      description: album.description || "",
      coverUrl: album.coverUrl || "",
      order: String(album.order),
      hidden: album.hidden,
    });
    setSlugTouched(true);
    setAlbumDialogOpen(true);
  };

  const handleUploadAlbumCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const { blob } = await processImageFile(file, 1600, 0.88);
      const storagePath = `gallery/covers/${Date.now()}_${cleanFileName(file.name)}`;
      const snap = await uploadBytes(ref(storage, storagePath), blob, { contentType: "image/jpeg" });
      const url = await getDownloadURL(snap.ref);
      setAlbumForm((prev) => ({ ...prev, coverUrl: url }));
      toast.success("Cover image uploaded.");
    } catch (error) {
      console.error("Error uploading album cover:", error);
      toast.error("Failed to upload cover image.");
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const handleSaveAlbum = async () => {
    const title = albumForm.title.trim();
    if (!title) {
      toast.error("Album title is required.");
      return;
    }

    const slug = slugifyAlbumTitle(albumForm.slug || title) || slugifyAlbumTitle(title);
    const parsedOrder = Number.parseInt(albumForm.order, 10);
    const order = Number.isFinite(parsedOrder) ? parsedOrder : 0;

    setSavingAlbum(true);
    try {
      const payload = {
        title,
        slug,
        description: albumForm.description.trim(),
        coverUrl: albumForm.coverUrl.trim(),
        order,
        hidden: albumForm.hidden,
        updatedAt: Timestamp.now(),
      };

      if (editingAlbum) {
        await updateDoc(doc(db, "galleryAlbums", editingAlbum.id), payload);
        await createAuditLog("GALLERY_ALBUM_UPDATED", {
          albumId: editingAlbum.id,
          title,
          slug,
          hidden: albumForm.hidden,
        });
        toast.success(`Updated album "${title}".`);
      } else {
        const docRef = await addDoc(collection(db, "galleryAlbums"), {
          ...payload,
          createdAt: Timestamp.now(),
        });
        await createAuditLog("GALLERY_ALBUM_CREATED", {
          albumId: docRef.id,
          title,
          slug,
        });
        toast.success(`Created album "${title}".`);
      }

      setAlbumDialogOpen(false);
      await loadData();
    } catch (error) {
      console.error("Error saving album:", error);
      toast.error("Failed to save album.");
    } finally {
      setSavingAlbum(false);
    }
  };

  const handleToggleAlbumHidden = async (album: GalleryAlbum) => {
    const nextHidden = !album.hidden;
    try {
      await updateDoc(doc(db, "galleryAlbums", album.id), { hidden: nextHidden });
      setAlbums((prev) => prev.map((a) => (a.id === album.id ? { ...a, hidden: nextHidden } : a)));
      await createAuditLog("GALLERY_ALBUM_VISIBILITY", {
        albumId: album.id,
        title: album.title,
        hidden: nextHidden,
      });
      toast.success(nextHidden ? `"${album.title}" hidden from public gallery.` : `"${album.title}" is now visible.`);
    } catch (error) {
      console.error("Error toggling album visibility:", error);
      toast.error("Could not update album visibility.");
    }
  };

  const handleMoveAlbumOrder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= albums.length) return;

    const current = albums[index];
    const neighbor = albums[targetIndex];
    const currentOrder = current.order === neighbor.order ? index : current.order;
    const neighborOrder = current.order === neighbor.order ? targetIndex : neighbor.order;

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "galleryAlbums", current.id), { order: neighborOrder });
      batch.update(doc(db, "galleryAlbums", neighbor.id), { order: currentOrder });
      await batch.commit();

      await createAuditLog("GALLERY_ALBUMS_REORDERED", {
        movedAlbum: current.title,
        swappedWith: neighbor.title,
      });
      await loadData();
    } catch (error) {
      console.error("Error reordering albums:", error);
      toast.error("Failed to reorder albums.");
    }
  };

  const handleDeleteAlbum = async () => {
    if (!albumToDelete) return;
    setDeletingAlbum(true);
    try {
      const affectedPhotos = photos.filter((p) => p.albumId === albumToDelete.id);
      if (affectedPhotos.length > 0) {
        const batch = writeBatch(db);
        for (const photo of affectedPhotos) {
          batch.update(doc(db, "gallery", photo.id), { albumId: "", category: "Community" });
        }
        await batch.commit();
      }

      await deleteDoc(doc(db, "galleryAlbums", albumToDelete.id));
      await createAuditLog("GALLERY_ALBUM_DELETED", {
        albumId: albumToDelete.id,
        title: albumToDelete.title,
        detachedPhotos: affectedPhotos.length,
      });
      toast.success(`Deleted album "${albumToDelete.title}".`);
      setAlbumToDelete(null);
      await loadData();
    } catch (error) {
      console.error("Error deleting album:", error);
      toast.error("Failed to delete album.");
    } finally {
      setDeletingAlbum(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="tag-blue">{photos.length} photos</Badge>
          <Badge variant="tag-green">{albums.filter((a) => !a.hidden).length} visible albums</Badge>
          {albums.some((a) => a.hidden) && (
            <Badge variant="tag-outline">{albums.filter((a) => a.hidden).length} hidden</Badge>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="frame" size="square" onClick={loadData} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </Button>
          <Button type="button" variant="blue" size="square" onClick={openCreateAlbumDialog}>
            <FolderPlus /> New album
          </Button>
        </div>
      </div>

      <Tabs value={activeSubTab} onValueChange={(v) => setActiveSubTab(v as "photos" | "albums")}>
        <TabsList>
          <TabsTrigger value="photos">Photos ({photos.length})</TabsTrigger>
          <TabsTrigger value="albums">Albums ({albums.length})</TabsTrigger>
        </TabsList>

        {/* PHOTOS TAB */}
        <TabsContent value="photos" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[18px]">
                <ImagePlus className="h-5 w-5 text-g-blue" /> Upload chapter photos
              </CardTitle>
              <CardDescription>
                Images are resized to max 1920px JPEG and stored in Firebase Cloud Storage. Photos without an album
                appear under &ldquo;All&rdquo;.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="gallery-file-input">Image file(s)</Label>
                  <Input
                    id="gallery-file-input"
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelection}
                  />
                  {selectedFiles.length > 0 && (
                    <p className="text-[12px] text-site-muted">
                      {selectedFiles.length} {selectedFiles.length === 1 ? "file" : "files"} selected
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gallery-upload-caption">Caption (optional)</Label>
                  <Input
                    id="gallery-upload-caption"
                    placeholder="e.g. Build with AI workshop demo"
                    value={uploadCaption}
                    onChange={(e) => setUploadCaption(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gallery-upload-album">Assign to album</Label>
                  <Select value={uploadAlbumId} onValueChange={setUploadAlbumId}>
                    <SelectTrigger id="gallery-upload-album">
                      <SelectValue placeholder="All (no album)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_ALBUM_VALUE}>All (no album)</SelectItem>
                      {albums.map((album) => (
                        <SelectItem key={album.id} value={album.id}>
                          {album.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="blue"
                  size="square"
                  onClick={handleUploadPhotos}
                  disabled={uploading || selectedFiles.length === 0}
                >
                  <Upload /> {uploading ? "Uploading..." : `Upload ${selectedFiles.length || ""} photo${selectedFiles.length === 1 ? "" : "s"}`}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Filter Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-site-muted" />
              <Input
                placeholder="Search captions or albums..."
                value={photoSearch}
                onChange={(e) => setPhotoSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="w-full sm:w-56">
              <Select value={photoAlbumFilter} onValueChange={setPhotoAlbumFilter}>
                <SelectTrigger aria-label="Filter photos by album">
                  <SelectValue placeholder="All photos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All photos ({photos.length})</SelectItem>
                  <SelectItem value={NO_ALBUM_VALUE}>Unassigned (All only)</SelectItem>
                  {albums.map((album) => (
                    <SelectItem key={album.id} value={album.id}>
                      {album.title} ({photoCountByAlbum.get(album.id) ?? 0})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Photos Grid */}
          {filteredPhotos.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <Images className="h-8 w-8 text-site-muted" />
                <p className="text-[15px] font-semibold text-site-ink">No matching photos</p>
                <p className="text-[13px] text-site-muted">
                  Upload photos above or clear your album filter to view all items.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPhotos.map((photo) => {
                const assignedAlbum = photo.albumId ? albumMap.get(photo.albumId) : undefined;
                const isCover = Boolean(assignedAlbum && assignedAlbum.coverUrl === photo.src);

                return (
                  <Card key={photo.id} className="overflow-hidden">
                    <div className="relative aspect-[16/10] w-full bg-site-fill">
                      <Image
                        src={photo.src}
                        alt={photo.caption}
                        fill
                        sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                      {isCover && (
                        <Badge variant="tag-yellow" className="absolute left-3 top-3">
                          <Star className="mr-1 h-3 w-3" /> Album cover
                        </Badge>
                      )}
                    </div>

                    <CardContent className="space-y-3 p-4">
                      <div>
                        <p className="line-clamp-2 text-[14px] font-semibold text-site-ink">{photo.caption}</p>
                        <p className="mt-1 text-[12px] text-site-muted">
                          {assignedAlbum ? `Album: ${assignedAlbum.title}` : "Unassigned (All)"}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-[12px] text-site-muted">Move to album</Label>
                        <Select
                          value={photo.albumId || NO_ALBUM_VALUE}
                          onValueChange={(val) => handleMovePhotoAlbum(photo, val)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={NO_ALBUM_VALUE}>All (no album)</SelectItem>
                            {albums.map((album) => (
                              <SelectItem key={album.id} value={album.id}>
                                {album.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="frame"
                            size="sm"
                            onClick={() => openEditPhotoDialog(photo)}
                            aria-label={`Edit ${photo.caption}`}
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Button>
                          {assignedAlbum && !isCover && (
                            <Button
                              type="button"
                              variant="frame"
                              size="sm"
                              onClick={() => handleSetAlbumCoverFromPhoto(photo)}
                            >
                              <Star className="h-3.5 w-3.5" /> Set cover
                            </Button>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="red"
                          size="sm"
                          onClick={() => setPhotoToDelete(photo)}
                          aria-label={`Delete ${photo.caption}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ALBUMS TAB */}
        <TabsContent value="albums" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-[18px]">In-place gallery albums</CardTitle>
                <CardDescription>
                  Albums with at least one photo and visibility enabled appear on the public /gallery page.
                </CardDescription>
              </div>
              <Button type="button" variant="blue" size="square" onClick={openCreateAlbumDialog}>
                <FolderPlus /> Create album
              </Button>
            </CardHeader>
            <CardContent>
              {albums.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                  <p className="text-[15px] font-semibold text-site-ink">No albums created yet</p>
                  <p className="text-[13px] text-site-muted">
                    Create an album to group event photos together on the public gallery.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Album</TableHead>
                      <TableHead>Photos</TableHead>
                      <TableHead>Visible</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {albums.map((album, idx) => {
                      const count = photoCountByAlbum.get(album.id) ?? 0;
                      return (
                        <TableRow key={album.id}>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="frame"
                                size="sm"
                                disabled={idx === 0}
                                onClick={() => handleMoveAlbumOrder(idx, -1)}
                                aria-label={`Move ${album.title} up`}
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="frame"
                                size="sm"
                                disabled={idx === albums.length - 1}
                                onClick={() => handleMoveAlbumOrder(idx, 1)}
                                aria-label={`Move ${album.title} down`}
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {album.coverUrl ? (
                                <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-site-control bg-site-fill">
                                  <Image src={album.coverUrl} alt={album.title} fill sizes="64px" className="object-cover" />
                                </div>
                              ) : (
                                <div className="flex h-10 w-16 shrink-0 items-center justify-center rounded-site-control bg-site-wash text-site-muted">
                                  <Images className="h-4 w-4" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-semibold text-site-ink">{album.title}</p>
                                <p className="text-[12px] text-site-muted">/{album.slug}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={count > 0 ? "tag-blue" : "tag-outline"}>{count}</Badge>
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={!album.hidden}
                              onCheckedChange={() => handleToggleAlbumHidden(album)}
                              aria-label={`Toggle visibility for ${album.title}`}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                type="button"
                                variant="frame"
                                size="sm"
                                onClick={() => openEditAlbumDialog(album)}
                              >
                                <Pencil className="h-3.5 w-3.5" /> Edit
                              </Button>
                              <Button
                                type="button"
                                variant="red"
                                size="sm"
                                onClick={() => setAlbumToDelete(album)}
                                aria-label={`Delete ${album.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create / Edit Album Dialog */}
      <Dialog open={albumDialogOpen} onOpenChange={setAlbumDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingAlbum ? "Edit album" : "Create album"}</DialogTitle>
            <DialogDescription>
              Albums filter photos in place on the public /gallery page.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="album-title">Title</Label>
              <Input
                id="album-title"
                placeholder="e.g. DevFest Campus Edition"
                value={albumForm.title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setAlbumForm((prev) => ({
                    ...prev,
                    title: nextTitle,
                    slug: slugTouched ? prev.slug : slugifyAlbumTitle(nextTitle),
                  }));
                }}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="album-slug">Slug</Label>
                <Input
                  id="album-slug"
                  placeholder="devfest-campus"
                  value={albumForm.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setAlbumForm((prev) => ({ ...prev, slug: e.target.value }));
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="album-order">Display order</Label>
                <Input
                  id="album-order"
                  type="number"
                  value={albumForm.order}
                  onChange={(e) => setAlbumForm((prev) => ({ ...prev, order: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="album-description">Description</Label>
              <Textarea
                id="album-description"
                rows={3}
                placeholder="Short summary of the event or collection..."
                value={albumForm.description}
                onChange={(e) => setAlbumForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="album-cover-url">Cover image URL (optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="album-cover-url"
                  placeholder="https://... (defaults to first photo)"
                  value={albumForm.coverUrl}
                  onChange={(e) => setAlbumForm((prev) => ({ ...prev, coverUrl: e.target.value }))}
                />
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUploadAlbumCover}
                />
                <Button
                  type="button"
                  variant="frame"
                  size="square"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingCover}
                >
                  <Upload className="h-4 w-4" /> {uploadingCover ? "..." : "Upload"}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-site-control border border-site-line px-3.5 py-2.5">
              <div>
                <p className="text-[14px] font-medium text-site-ink">Hide from public gallery</p>
                <p className="text-[12px] text-site-muted">Hidden albums remain editable in admin.</p>
              </div>
              <Switch
                checked={albumForm.hidden}
                onCheckedChange={(checked) => setAlbumForm((prev) => ({ ...prev, hidden: checked }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="frame" onClick={() => setAlbumDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="blue" onClick={handleSaveAlbum} disabled={savingAlbum}>
              {savingAlbum ? "Saving..." : editingAlbum ? "Save changes" : "Create album"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Photo Dialog */}
      <Dialog open={Boolean(editingPhoto)} onOpenChange={(open) => !open && setEditingPhoto(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit photo</DialogTitle>
            <DialogDescription>Update the photo caption or assign it to a different album.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-photo-caption">Caption</Label>
              <Input
                id="edit-photo-caption"
                value={editPhotoCaption}
                onChange={(e) => setEditPhotoCaption(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-photo-album">Album</Label>
              <Select value={editPhotoAlbumId} onValueChange={setEditPhotoAlbumId}>
                <SelectTrigger id="edit-photo-album">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_ALBUM_VALUE}>All (no album)</SelectItem>
                  {albums.map((album) => (
                    <SelectItem key={album.id} value={album.id}>
                      {album.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="frame" onClick={() => setEditingPhoto(null)}>
              Cancel
            </Button>
            <Button type="button" variant="blue" onClick={handleSavePhotoEdit} disabled={savingPhoto}>
              {savingPhoto ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Photo Confirmation */}
      <AlertDialog open={Boolean(photoToDelete)} onOpenChange={(open) => !open && setPhotoToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete photo?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes &ldquo;{photoToDelete?.caption}&rdquo; from Firestore and deletes the uploaded file from
              Cloud Storage if present. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingPhoto}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePhoto} disabled={deletingPhoto}>
              {deletingPhoto ? "Deleting..." : "Delete photo"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Album Confirmation */}
      <AlertDialog open={Boolean(albumToDelete)} onOpenChange={(open) => !open && setAlbumToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete album &ldquo;{albumToDelete?.title}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              {albumToDelete && (photoCountByAlbum.get(albumToDelete.id) ?? 0) > 0
                ? `${photoCountByAlbum.get(albumToDelete.id)} photo(s) in this album will be kept and moved to "All" (no album).`
                : "This album has no photos and will be permanently removed."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingAlbum}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAlbum} disabled={deletingAlbum}>
              {deletingAlbum ? "Deleting..." : "Delete album"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
