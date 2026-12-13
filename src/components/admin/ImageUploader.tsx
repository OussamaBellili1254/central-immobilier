import { useMemo, useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import {
  Upload,
  Camera,
  X,
  Star,
  GripVertical,
  Loader2,
  AlertCircle,
  ImagePlus,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/format';

export interface UploadedImage {
  id: string;
  property_id: string;
  storage_path: string;
  url: string;
  is_cover: boolean;
  sort_order: number;
  created_at?: string;
}

interface LocalImage {
  localId: string;
  fileName: string;
  previewUrl: string;
  status: 'compressing' | 'uploading' | 'error';
  error?: string;
}

interface ImageUploaderProps {
  propertyId: string;
  images: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
  disabled?: boolean;
}

const MAX_IMAGES = 30;
const BUCKET = 'property-images';

export function ImageUploader({ propertyId, images, onImagesChange, disabled }: ImageUploaderProps) {
  const libraryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [localImages, setLocalImages] = useState<LocalImage[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const sortedImages = useMemo(() => {
    return [...images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [images]);

  const canAddMore = sortedImages.length + localImages.length < MAX_IMAGES;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    const remainingSlots = MAX_IMAGES - sortedImages.length - localImages.length;
    const files = incoming.slice(0, Math.max(0, remainingSlots));

    if (files.length === 0) {
      alert(`Vous pouvez ajouter au maximum ${MAX_IMAGES} photos par bien.`);
      return;
    }

    // Reset inputs so selecting the same file again works
    if (libraryInputRef.current) libraryInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';

    for (const file of files) {
      await processAndUpload(file);
    }
  };

  // Keep a mutable ref in sync with props so async upload loops see the latest list.
  const imagesRef = useRef<UploadedImage[]>(images);
  imagesRef.current = images;
  const getCurrentImages = () => imagesRef.current;

  const getNextSortOrder = () => {
    const all = imagesRef.current;
    if (all.length === 0) return 0;
    return Math.max(...all.map((i) => i.sort_order ?? 0)) + 1;
  };

  const commitImages = (next: UploadedImage[]) => {
    imagesRef.current = next;
    onImagesChange(next);
  };

  const processAndUpload = async (file: File) => {
    const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const previewUrl = createPreviewUrl(file);

    setLocalImages((prev) => [
      ...prev,
      { localId, fileName: file.name, previewUrl, status: 'compressing' },
    ]);

    try {
      // Compress / convert
      let fileToUpload: File = file;
      try {
        const compressed = await imageCompression(file, {
          maxSizeMB: 1.8,
          maxWidthOrHeight: 2400,
          useWebWorker: true,
          fileType: 'image/jpeg',
          initialQuality: 0.84,
          preserveExif: false,
        });
        const name = buildFileName(file.name, 'jpg');
        fileToUpload = new File([compressed], name, { type: 'image/jpeg' });
      } catch (compressionErr) {
        console.warn('[upload] compression failed, using original file', compressionErr);
        // Fallback: use original file (may be HEIC, but storage will accept it)
        fileToUpload = file;
      }

      setLocalImages((prev) =>
        prev.map((it) => (it.localId === localId ? { ...it, status: 'uploading' } : it))
      );

      const ext = getExtension(fileToUpload.name) || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const storagePath = `properties/${propertyId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(storagePath, fileToUpload, {
          cacheControl: '31536000',
          upsert: false,
          contentType: fileToUpload.type || 'image/jpeg',
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
      const url = publicData.publicUrl;

      // Insert DB row
      const nextSortOrder = getNextSortOrder();
      const hasCoverAlready = imagesRef.current.some((img) => img.is_cover);

      const { data: inserted, error: insertError } = await supabase
        .from('property_images')
        .insert({
          property_id: propertyId,
          storage_path: storagePath,
          url,
          is_cover: !hasCoverAlready,
          sort_order: nextSortOrder,
        })
        .select('*')
        .single();

      if (insertError) throw insertError;

      const insertedImage = inserted as UploadedImage;
      const next = [...imagesRef.current, insertedImage];
      commitImages(next);

      // Remove local placeholder
      setLocalImages((prev) => prev.filter((it) => it.localId !== localId));
      revokePreviewUrl(previewUrl);
    } catch (err: any) {
      console.error('[upload] error', err);
      const message = friendlyUploadError(err);
      setLocalImages((prev) =>
        prev.map((it) => (it.localId === localId ? { ...it, status: 'error', error: message } : it))
      );
    }
  };

  const removeLocal = (localId: string) => {
    setLocalImages((prev) => {
      const item = prev.find((i) => i.localId === localId);
      if (item) revokePreviewUrl(item.previewUrl);
      return prev.filter((i) => i.localId !== localId);
    });
  };

  const handleDelete = async (image: UploadedImage) => {
    const ok = window.confirm('Supprimer cette photo ?');
    if (!ok) return;

    try {
      // Delete DB row first
      const { error: dbError } = await supabase.from('property_images').delete().eq('id', image.id);
      if (dbError) throw dbError;

      // Remove from storage only if not referenced elsewhere
      if (image.storage_path && !image.storage_path.startsWith('http')) {
        const { data: remaining } = await supabase
          .from('property_images')
          .select('id')
          .eq('storage_path', image.storage_path)
          .limit(1);
        if (!remaining || remaining.length === 0) {
          await supabase.storage.from(BUCKET).remove([image.storage_path]);
        }
      }

      let next = imagesRef.current.filter((i) => i.id !== image.id);
      // Ensure one cover remains
      if (next.length > 0 && !next.some((i) => i.is_cover)) {
        next = next.map((img, idx) => ({ ...img, is_cover: idx === 0 }));
        await supabase.from('property_images').update({ is_cover: true }).eq('id', next[0].id);
      }
      // Resequence sort_order
      next = next.map((img, idx) => ({ ...img, sort_order: idx }));
      onImagesChange(next);
    } catch (err) {
      console.error('[delete image]', err);
      alert('La suppression de la photo a échoué. Veuillez réessayer.');
    }
  };

  const setAsCover = async (image: UploadedImage) => {
    try {
      const previousCover = imagesRef.current.find((i) => i.is_cover);
      const updates: PromiseLike<any>[] = [];
      updates.push(supabase.from('property_images').update({ is_cover: true }).eq('id', image.id));
      if (previousCover && previousCover.id !== image.id) {
        updates.push(supabase.from('property_images').update({ is_cover: false }).eq('id', previousCover.id));
      }
      await Promise.all(updates);
      onImagesChange(imagesRef.current.map((img) => ({ ...img, is_cover: img.id === image.id })));
    } catch (err) {
      console.error(err);
      alert('Impossible de définir la photo principale.');
    }
  };

  // Drag and drop reorder (desktop) + move buttons for mobile
  const moveImage = async (from: number, to: number) => {
    const current = [...imagesRef.current].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    if (to < 0 || to >= current.length || from === to) return;
    const reordered = [...current];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    const withOrder = reordered.map((img, idx) => ({ ...img, sort_order: idx }));
    commitImages(withOrder);

    // Persist order
    try {
      await Promise.all(
        withOrder.map((img) => supabase.from('property_images').update({ sort_order: img.sort_order }).eq('id', img.id))
      );
    } catch (err) {
      console.error('[reorder]', err);
    }
  };

  const onDragStart = (index: number) => setDragIndex(index);
  const onDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };
  const onDrop = async (index: number) => {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    await moveImage(dragIndex, index);
    setDragIndex(null);
    setDragOverIndex(null);
  };
  const onDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => libraryInputRef.current?.click()}
          disabled={disabled || !canAddMore}
          className="btn-primary flex-1"
        >
          <Upload size={16} />
          Ajouter des photos
        </button>
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          disabled={disabled || !canAddMore}
          className="btn-outline flex-1"
        >
          <Camera size={16} />
          Prendre une photo
        </button>

        {/* Library input */}
        <input
          ref={libraryInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {/* Camera input */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      <p className="text-xs text-sand-500 leading-relaxed">
        Formats acceptés : JPEG, PNG, HEIC. Les photos sont optimisées automatiquement avant l'envoi.
        Vous pouvez ajouter jusqu'à {MAX_IMAGES} photos. La première photo (ou celle marquée « Principale ») sera utilisée comme couverture.
      </p>

      {(sortedImages.length > 0 || localImages.length > 0) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {sortedImages.map((img, index) => (
            <div
              key={img.id}
              className={cn(
                'relative group border bg-sand-100 overflow-hidden',
                img.is_cover ? 'border-navy-900 ring-1 ring-navy-900' : 'border-sand-200',
                dragOverIndex === index && dragIndex !== index ? 'ring-2 ring-navy-900' : ''
              )}
              draggable
              onDragStart={() => onDragStart(index)}
              onDragOver={(e) => onDragOver(e, index)}
              onDrop={() => onDrop(index)}
              onDragEnd={onDragEnd}
            >
              <div className="aspect-[4/3] overflow-hidden bg-sand-100">
                <img src={img.url} alt="" className="h-full w-full object-cover" loading="lazy" />
              </div>

              {img.is_cover && (
                <div className="absolute top-2 left-2 bg-navy-900 text-white px-2 py-1 text-[9px] font-semibold tracking-[0.1em] uppercase">
                  Principale
                </div>
              )}

              <div className="absolute top-2 right-2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleDelete(img)}
                  className="inline-flex h-8 w-8 items-center justify-center bg-white/95 text-sand-700 hover:text-[#B83D2E] shadow-sm border border-sand-200"
                  aria-label="Supprimer la photo"
                  title="Supprimer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="p-2 bg-white border-t border-sand-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveImage(index, index - 1)}
                    disabled={index === 0}
                    className="inline-flex h-8 w-8 items-center justify-center text-sand-500 hover:text-navy-900 disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label="Déplacer vers la gauche"
                    title="Déplacer"
                  >
                    <span className="text-sm">←</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(index, index + 1)}
                    disabled={index === sortedImages.length - 1}
                    className="inline-flex h-8 w-8 items-center justify-center text-sand-500 hover:text-navy-900 disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label="Déplacer vers la droite"
                    title="Déplacer"
                  >
                    <span className="text-sm">→</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setAsCover(img)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.04em] uppercase border transition-colors',
                    img.is_cover
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-sand-600 border-sand-200 hover:border-navy-900 hover:text-navy-900'
                  )}
                  title="Définir comme photo principale"
                >
                  <Star size={11} className={img.is_cover ? 'fill-white' : ''} />
                  <span className="hidden sm:inline">{img.is_cover ? 'Principale' : 'Couvrir'}</span>
                </button>
              </div>

              <div className="absolute bottom-[52px] left-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:block">
                <span className="inline-flex items-center gap-1 bg-white/90 border border-sand-200 px-2 py-1 text-[10px] text-sand-600">
                  <GripVertical size={12} /> Glisser
                </span>
              </div>
            </div>
          ))}

          {localImages.map((item) => (
            <div key={item.localId} className="relative border border-sand-200 bg-sand-100 overflow-hidden">
              <div className="aspect-[4/3] overflow-hidden bg-sand-100">
                {item.previewUrl ? (
                  <img src={item.previewUrl} alt="" className="h-full w-full object-cover opacity-60" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <ImagePlus size={24} className="text-sand-300" />
                  </div>
                )}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                {item.status === 'error' ? (
                  <div className="bg-white/95 border border-[#F0D2CE] px-3 py-3 mx-3 text-center">
                    <AlertCircle size={18} className="text-[#B83D2E] mx-auto mb-2" />
                    <p className="text-[11px] text-[#8E332A] leading-relaxed">{item.error || 'Erreur'}</p>
                    <button type="button" onClick={() => removeLocal(item.localId)} className="mt-2 text-[11px] font-medium underline text-navy-900">Retirer</button>
                  </div>
                ) : (
                  <div className="bg-white/92 px-4 py-3 text-center shadow-soft">
                    <Loader2 size={20} className="animate-spin text-navy-900 mx-auto mb-2" />
                    <p className="text-[11px] font-medium text-navy-900">
                      {item.status === 'compressing' ? 'Optimisation…' : 'Envoi…'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {sortedImages.length === 0 && localImages.length === 0 && (
        <div className="border border-dashed border-sand-300 bg-sand-50 px-6 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white border border-sand-200 text-sand-500 mb-4">
            <ImagePlus size={22} />
          </div>
          <p className="font-medium text-navy-900">Aucune photo pour le moment</p>
          <p className="mt-2 text-sm text-sand-600 max-w-sm mx-auto leading-relaxed">
            Ajoutez des photos depuis votre iPhone ou votre ordinateur. La première photo sera affichée comme couverture.
          </p>
        </div>
      )}
    </div>
  );
}

function createPreviewUrl(file: File): string {
  try {
    return URL.createObjectURL(file);
  } catch {
    return '';
  }
}

function revokePreviewUrl(url: string) {
  if (url && url.startsWith('blob:')) {
    try { URL.revokeObjectURL(url); } catch { /* ignore */ }
  }
}

function getExtension(name: string): string {
  const parts = name.split('.');
  if (parts.length < 2) return '';
  return parts.pop()!.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function buildFileName(original: string, forcedExt?: string): string {
  const base = original.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'photo';
  const ext = forcedExt || getExtension(original) || 'jpg';
  return `${base}.${ext}`;
}

function friendlyUploadError(err: any): string {
  const msg = String(err?.message || err || '').toLowerCase();
  if (msg.includes('bucket') && (msg.includes('not found') || msg.includes('does not exist'))) {
    return "Le stockage n'est pas configuré (bucket manquant).";
  }
  if (msg.includes('row-level security') || msg.includes('policy') || msg.includes('permission') || msg.includes('not authorized')) {
    return "Permission refusée. Vérifiez la configuration Supabase.";
  }
  if (msg.includes('payload too large') || msg.includes('size')) {
    return 'Fichier trop volumineux.';
  }
  if (msg.includes('network') || msg.includes('fetch') || msg.includes('load failed')) {
    return 'Erreur réseau. Réessayez.';
  }
  return "Échec de l'envoi.";
}
