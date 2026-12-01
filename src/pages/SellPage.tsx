import { Upload, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { PartImage } from '../components/PartImage';
import { useAuth } from '../context/AuthContext';
import type { Brand, Category, Country, Product, ProductImage } from '../types';

interface SellPageProps {
  categories: Category[];
}

export function SellPage({ categories }: SellPageProps) {
  const { id } = useParams();
  const editingId = id ? Number(id) : null;
  const { user, apiFetch } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id || 1);
  const [brandId, setBrandId] = useState<string>('');
  const [customBrand, setCustomBrand] = useState('');
  const [countryId, setCountryId] = useState<string>('');
  const [condition, setCondition] = useState<'New' | 'Used'>('New');
  const [pricePhp, setPricePhp] = useState('');
  const [stock, setStock] = useState('1');
  const [compatibility, setCompatibility] = useState('');
  const [description, setDescription] = useState('');

  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);

  const [loading, setLoading] = useState(Boolean(editingId));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/brands')
      .then((res) => res.json())
      .then((json) => {
        const loadedBrands = (json.brands ?? []) as Brand[];
        setBrands(loadedBrands);
        if (!editingId && loadedBrands.length > 0) {
          setBrandId((prev) => prev || String(loadedBrands[0].id));
          setCountryId((prev) => prev || String(loadedBrands[0].countryId));
        }
      })
      .catch(() => {});

    fetch('/api/countries')
      .then((res) => res.json())
      .then((json) => {
        const loadedCountries = (json.countries ?? []) as Country[];
        setCountries(loadedCountries);
        if (!editingId && loadedCountries.length > 0) {
          setCountryId((prev) => prev || String(loadedCountries[0].id));
        }
      })
      .catch(() => {});
  }, [editingId]);

  useEffect(() => {
    if (!editingId && categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [categories, editingId, categoryId]);

  useEffect(() => {
    if (!editingId || !user) return;
    setLoading(true);
    fetch(`/api/products/${editingId}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Listing not found.');
        return json.product as Product;
      })
      .then((p) => {
        if (p.sellerId !== user.id) {
          setError('You can only edit listings you created.');
          return;
        }
        setName(p.name);
        setCategoryId(p.categoryId);
        if (p.brandId) {
          setBrandId(String(p.brandId));
          setCustomBrand('');
        } else {
          setBrandId('other');
          setCustomBrand(p.brandName === 'Other' ? '' : p.brandName);
        }
        if (p.countryId) {
          setCountryId(String(p.countryId));
        }
        setCondition(p.condition);
        setPricePhp(String(p.pricePhp));
        setStock(String(p.stock));
        setCompatibility(p.compatibility);
        setDescription(p.description);
        setExistingImages(p.images);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load listing.'))
      .finally(() => setLoading(false));
  }, [editingId, user]);

  useEffect(() => {
    return () => {
      newPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newPreviews]);

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const handleBrandChange = (nextBrandId: string) => {
    setBrandId(nextBrandId);
    if (nextBrandId === 'other') {
      const unverified = countries.find((c) => c.name === 'Unverified');
      if (unverified) setCountryId(String(unverified.id));
    } else {
      const matchedBrand = brands.find((b) => String(b.id) === nextBrandId);
      if (matchedBrand) {
        setCountryId(String(matchedBrand.countryId));
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    const totalCount = existingImages.length + newFiles.length + selected.length;
    if (totalCount > 5) {
      setError('Maximum 5 images allowed per listing.');
      return;
    }

    for (const file of selected) {
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        setError(`"${file.name}" is not a JPG or PNG image.`);
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        setError(`"${file.name}" exceeds the 3 MB size limit.`);
        return;
      }
    }

    setError('');
    const nextUrls = selected.map((file) => URL.createObjectURL(file));
    setNewFiles((prev) => [...prev, ...selected]);
    setNewPreviews((prev) => [...prev, ...nextUrls]);
    e.target.value = '';
  };

  const removeNewFile = (idx: number) => {
    URL.revokeObjectURL(newPreviews[idx]);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeExistingImage = (imgId: number) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== imgId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (brandId === 'other' && customBrand.trim().length < 2) {
      setError('Please enter a custom brand name (at least 2 characters).');
      return;
    }

    if (existingImages.length + newFiles.length === 0) {
      setError('Please upload at least 1 JPG or PNG image (max 5 images, 3 MB each).');
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('categoryId', String(categoryId));
    formData.append('brandId', brandId || 'other');
    if (brandId === 'other') {
      formData.append('customBrand', customBrand.trim());
    }
    if (countryId) {
      formData.append('countryId', countryId);
    }
    formData.append('condition', condition);
    formData.append('pricePhp', pricePhp);
    formData.append('stock', stock);
    formData.append('compatibility', compatibility);
    formData.append('description', description);

    if (editingId) {
      formData.append('keepImageIds', JSON.stringify(existingImages.map((i) => i.id)));
    }
    newFiles.forEach((f) => formData.append('images', f));

    setSubmitting(true);
    try {
      const endpoint = editingId ? `/api/products/${editingId}` : '/api/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await apiFetch(endpoint, { method, body: formData });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not save listing.');
        return;
      }
      navigate(`/products/${json.product.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <p className="text-sm text-zinc-400">Loading listing details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="border-b border-[#252A36] pb-4">
        <h1 className="font-display text-3xl font-bold text-zinc-100">
          {editingId ? 'Edit Part Listing' : 'Sell a Motorcycle Part'}
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Provide accurate brand, country of origin, motorcycle compatibility, and clear photos.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#171A21] border border-[#252A36] rounded-xl p-6 space-y-5"
      >
        <div>
          <label htmlFor="part-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
            Part Title
          </label>
          <input
            id="part-name"
            type="text"
            required
            minLength={3}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., KOSO Digital Speedometer Gauge"
            className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Brand & Country of Origin */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="part-brand" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Brand
            </label>
            <select
              id="part-brand"
              value={brandId}
              onChange={(e) => handleBrandChange(e.target.value)}
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              {brands.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.name}
                </option>
              ))}
              <option value="other">Other (enter brand name)</option>
            </select>
          </div>

          <div>
            <label htmlFor="part-country" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Country of Origin (Made in)
            </label>
            <select
              id="part-country"
              value={countryId}
              onChange={(e) => setCountryId(e.target.value)}
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              {countries.map((co) => (
                <option key={co.id} value={String(co.id)}>
                  {co.flagEmoji} {co.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {brandId === 'other' && (
          <div>
            <label
              htmlFor="part-custom-brand"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Custom Brand Name
            </label>
            <input
              id="part-custom-brand"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={customBrand}
              onChange={(e) => setCustomBrand(e.target.value)}
              placeholder="Enter brand name (e.g., OEM Honda, Daytona)"
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="part-category"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Category
            </label>
            <select
              id="part-category"
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="part-condition"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Condition
            </label>
            <select
              id="part-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as 'New' | 'Used')}
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="New">New</option>
              <option value="Used">Used</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="part-price" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Price (PHP ₱)
            </label>
            <input
              id="part-price"
              type="number"
              required
              min="1"
              max="1000000"
              step="0.01"
              value={pricePhp}
              onChange={(e) => setPricePhp(e.target.value)}
              placeholder="e.g., 2450"
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 font-mono-num focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label htmlFor="part-stock" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Available Stock
            </label>
            <input
              id="part-stock"
              type="number"
              required
              min="0"
              max="10000"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 font-mono-num focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="part-compat" className="block text-xs font-medium text-zinc-300 mb-1.5">
            Motorcycle Compatibility (Brand, Model, Year Range)
          </label>
          <input
            id="part-compat"
            type="text"
            required
            maxLength={200}
            value={compatibility}
            onChange={(e) => setCompatibility(e.target.value)}
            placeholder="e.g., Yamaha NMAX / Aerox 155 (2020-2024)"
            className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label htmlFor="part-desc" className="block text-xs font-medium text-zinc-300 mb-1.5">
            Description &amp; Notes
          </label>
          <textarea
            id="part-desc"
            rows={4}
            required
            minLength={10}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe condition, included hardware/gaskets, mileage (if used), and reason for selling..."
            className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Image Uploader with Previews */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="part-images" className="text-xs font-medium text-zinc-300">
              Photos (JPG / PNG only, max 5 images, 3 MB each)
            </label>
            <span className="text-xs text-zinc-400 font-mono-num">
              {existingImages.length + newFiles.length} / 5 selected
            </span>
          </div>

          <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#2E3545] hover:border-amber-500/60 bg-[#101319] rounded-xl cursor-pointer transition-colors">
            <Upload className="w-6 h-6 text-amber-400 mb-2" aria-hidden="true" />
            <span className="text-xs font-semibold text-zinc-200">
              Click to select JPG or PNG photos
            </span>
            <span className="text-[11px] text-zinc-500 mt-0.5">
              Saved locally to /uploads on the server
            </span>
            <input
              id="part-images"
              type="file"
              accept="image/jpeg,image/png"
              multiple
              onChange={handleFileSelect}
              className="sr-only"
            />
          </label>

          {(existingImages.length > 0 || newPreviews.length > 0) && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
              {existingImages.map((img) => (
                <div
                  key={`ex-${img.id}`}
                  className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#2B3140]"
                >
                  <PartImage
                    src={img.imageUrl}
                    alt="Existing listing photo"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove existing photo"
                    onClick={() => removeExistingImage(img.id)}
                    className="absolute top-1.5 right-1.5 p-1 bg-black/75 text-white rounded-full hover:bg-red-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {newPreviews.map((url, idx) => (
                <div
                  key={`new-${idx}`}
                  className="relative aspect-[4/3] rounded-lg overflow-hidden border border-amber-500/40"
                >
                  <img
                    src={url}
                    alt={`Upload preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Remove selected photo ${idx + 1}`}
                    onClick={() => removeNewFile(idx)}
                    className="absolute top-1.5 right-1.5 p-1 bg-black/75 text-white rounded-full hover:bg-red-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
          >
            {submitting
              ? 'Saving...'
              : editingId
              ? 'Save Changes'
              : 'Publish Listing'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2.5 text-sm text-zinc-300 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
