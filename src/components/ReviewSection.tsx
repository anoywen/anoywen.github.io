import { CheckCircle2, Flag, MessageSquare, Pencil, ThumbsUp, Trash2, Upload, X } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { ReviewItem, ReviewsResponse } from '../types';
import { formatShortDate } from '../utils/format';
import { PartImage } from './PartImage';
import { StarDisplay, StarInput } from './StarRating';

interface ReviewSectionProps {
  productId: number;
  onRatingUpdated?: (avgRating: number, reviewCount: number) => void;
}

export function ReviewSection({ productId, onRatingUpdated }: ReviewSectionProps) {
  const { user, apiFetch } = useAuth();
  const location = useLocation();

  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<'newest' | 'highest' | 'lowest'>('newest');
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  // Write / Edit form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [reviewFiles, setReviewFiles] = useState<File[]>([]);
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reply & Report inline states
  const [replyTargetId, setReplyTargetId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [reportTargetId, setReportTargetId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ sort, page: String(page) });
      if (starFilter) params.set('star', String(starFilter));
      const res = await apiFetch(`/api/products/${productId}/reviews?${params.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as ReviewsResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [apiFetch, productId, sort, page, starFilter]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files ?? []);
    if (chosen.length > 2) {
      setFormError('You can attach at most 2 photos per review.');
      return;
    }
    for (const file of chosen) {
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        setFormError('Review photos must be JPG or PNG files.');
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        setFormError('Each review photo must be 3 MB or smaller.');
        return;
      }
    }
    setFormError('');
    setReviewFiles(chosen);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (rating < 1 || rating > 5) {
      setFormError('Please pick a rating from 1 to 5 stars.');
      return;
    }
    if (!comment.trim()) {
      setFormError('Please enter a review comment.');
      return;
    }

    setSubmitting(true);
    try {
      let res: Response;
      if (editingReviewId) {
        res = await apiFetch(`/api/reviews/${editingReviewId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rating, title, comment }),
        });
      } else {
        const formData = new FormData();
        formData.append('rating', String(rating));
        formData.append('title', title);
        formData.append('comment', comment);
        reviewFiles.forEach((file) => formData.append('images', file));
        res = await apiFetch(`/api/products/${productId}/reviews`, {
          method: 'POST',
          body: formData,
        });
      }

      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || 'Could not save review.');
        return;
      }

      setFormSuccess(editingReviewId ? 'Review updated.' : 'Thank you! Your verified review is live.');
      setTitle('');
      setComment('');
      setRating(5);
      setReviewFiles([]);
      setEditingReviewId(null);
      if (onRatingUpdated && typeof json.avgRating === 'number') {
        onRatingUpdated(json.avgRating, json.reviewCount);
      }
      await loadReviews();
    } finally {
      setSubmitting(false);
    }
  };

  const startEditReview = (rev: ReviewItem) => {
    setEditingReviewId(rev.id);
    setRating(rev.rating);
    setTitle(rev.title);
    setComment(rev.comment);
    setFormError('');
    setFormSuccess('');
    document.getElementById('review-composer')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteReview = async (reviewId: number) => {
    const res = await apiFetch(`/api/reviews/${reviewId}`, { method: 'DELETE' });
    const json = await res.json();
    if (res.ok) {
      setActionMsg('Your review was deleted.');
      if (editingReviewId === reviewId) setEditingReviewId(null);
      if (onRatingUpdated && typeof json.avgRating === 'number') {
        onRatingUpdated(json.avgRating, json.reviewCount);
      }
      await loadReviews();
    }
  };

  const handleHelpful = async (reviewId: number) => {
    if (!user) {
      setActionMsg('Please sign in to vote a review as helpful.');
      return;
    }
    const res = await apiFetch(`/api/reviews/${reviewId}/helpful`, { method: 'POST' });
    if (res.ok) {
      await loadReviews();
    }
  };

  const handleSellerReplySubmit = async (reviewId: number) => {
    if (!replyText.trim()) return;
    const res = await apiFetch(`/api/reviews/${reviewId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reply: replyText }),
    });
    const json = await res.json();
    if (res.ok) {
      setReplyTargetId(null);
      setReplyText('');
      setActionMsg('Seller reply posted.');
      await loadReviews();
    } else {
      setActionMsg(json.error || 'Could not post reply.');
    }
  };

  const handleReportSubmit = async (reviewId: number) => {
    if (!reportReason.trim()) return;
    const res = await apiFetch(`/api/reviews/${reviewId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: reportReason }),
    });
    const json = await res.json();
    if (res.ok) {
      setReportTargetId(null);
      setReportReason('');
      setActionMsg(json.message || 'Review flagged for admin review.');
    } else {
      setActionMsg(json.error || 'Could not report review.');
    }
  };

  const showComposer = Boolean(data?.eligibility.canReview || editingReviewId);

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="pt-8 border-t border-[#252A36]">
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* Left Column: Amazon-Style Rating Summary & Breakdown */}
        <div className="lg:w-80 shrink-0 space-y-5">
          <div>
            <h2 id="reviews-heading" className="font-display text-2xl font-bold text-zinc-100">
              Customer Reviews
            </h2>
            {data && (
              <div className="mt-2 flex items-center gap-2.5">
                <StarDisplay rating={data.avgRating} size="md" />
                <span className="text-base font-semibold text-zinc-100 font-mono-num">
                  {data.reviewCount > 0 ? `${data.avgRating.toFixed(1)} out of 5` : 'No ratings yet'}
                </span>
              </div>
            )}
            {data && (
              <p className="text-xs text-zinc-400 mt-1 font-mono-num">
                {data.reviewCount} verified {data.reviewCount === 1 ? 'review' : 'reviews'}
              </p>
            )}
          </div>

          {/* 5 to 1 Star Horizontal Breakdown */}
          {data && (
            <div className="space-y-2">
              {data.breakdown.map((bucket) => {
                const isSelected = starFilter === bucket.stars;
                return (
                  <button
                    key={bucket.stars}
                    type="button"
                    onClick={() => {
                      setStarFilter(isSelected ? null : bucket.stars);
                      setPage(1);
                    }}
                    className={`w-full flex items-center gap-3 text-xs py-1 px-1.5 rounded transition-colors cursor-pointer ${
                      isSelected ? 'bg-amber-500/15 text-amber-300' : 'hover:bg-[#1B1F29] text-zinc-300'
                    }`}
                  >
                    <span className="w-12 text-left font-mono-num shrink-0">{bucket.stars} star</span>
                    <div className="flex-1 h-2.5 bg-[#1B1F29] border border-[#2A303D] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-200"
                        style={{ width: `${bucket.percent}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono-num text-zinc-400 shrink-0">
                      {bucket.percent}%
                    </span>
                  </button>
                );
              })}

              {starFilter !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setStarFilter(null);
                    setPage(1);
                  }}
                  className="text-xs text-amber-400 hover:underline mt-1 cursor-pointer"
                >
                  Clear {starFilter}-star filter
                </button>
              )}
            </div>
          )}

          {/* Eligibility / Sign-in Guidance */}
          {data && !showComposer && (
            <div className="p-4 bg-[#171A21] border border-[#252A36] rounded-xl text-xs text-zinc-300 space-y-2">
              <p className="font-semibold text-zinc-100">Review this part</p>
              <p className="text-zinc-400 leading-relaxed">{data.eligibility.reason}</p>
              {!user && (
                <Link
                  to="/login"
                  state={{ from: location.pathname + location.search }}
                  className="inline-block mt-1 px-3 py-1.5 bg-amber-500 text-zinc-950 font-semibold rounded-md"
                >
                  Sign in to review
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Composer + Sort + Review List */}
        <div className="flex-1 space-y-6">
          {/* Review Composer (for eligible verified buyer or editing owner) */}
          {showComposer && (
            <form
              id="review-composer"
              onSubmit={handleSubmitReview}
              className="p-5 bg-[#171A21] border border-[#2A303D] rounded-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-zinc-100">
                  {editingReviewId ? 'Edit Your Review' : 'Write a Verified Purchase Review'}
                </h3>
                {editingReviewId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingReviewId(null);
                      setTitle('');
                      setComment('');
                      setRating(5);
                    }}
                    className="text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Overall Rating
                </label>
                <StarInput value={rating} onChange={setRating} idPrefix="composer" />
              </div>

              <div>
                <label htmlFor="review-title" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Review Title (optional)
                </label>
                <input
                  id="review-title"
                  type="text"
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summarize your fitment or riding experience"
                  className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="review-comment" className="text-xs font-medium text-zinc-300">
                    Written Review
                  </label>
                  <span className="text-[11px] text-zinc-500 font-mono-num">
                    {comment.length} / 500
                  </span>
                </div>
                <textarea
                  id="review-comment"
                  rows={3}
                  maxLength={500}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How did this part fit your bike? Any tips for other riders or mechanics?"
                  className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {!editingReviewId && (
                <div>
                  <label htmlFor="review-photos" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Add Photos (optional, max 2 JPG/PNG up to 3 MB each)
                  </label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 bg-[#1D212B] hover:bg-[#252A36] border border-[#2F3646] rounded-lg text-xs text-zinc-200 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>
                      {reviewFiles.length > 0
                        ? `${reviewFiles.length} photo(s) selected`
                        : 'Upload install photos'}
                    </span>
                    <input
                      id="review-photos"
                      type="file"
                      accept="image/jpeg,image/png"
                      multiple
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Saving...'
                  : editingReviewId
                  ? 'Save Changes'
                  : 'Submit Review'}
              </button>
            </form>
          )}

          {formSuccess && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300">
              {formSuccess}
            </div>
          )}

          {actionMsg && (
            <div className="p-3 bg-[#1A1E27] border border-[#2B3140] rounded-lg text-xs text-zinc-200 flex items-center justify-between">
              <span>{actionMsg}</span>
              <button
                type="button"
                onClick={() => setActionMsg('')}
                aria-label="Dismiss notice"
                className="text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Sort Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#252A36]">
            <p className="text-sm text-zinc-300">
              {data
                ? `Showing ${data.reviews.length} of ${data.filteredTotal} review${
                    data.filteredTotal === 1 ? '' : 's'
                  }`
                : 'Loading reviews...'}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="review-sort" className="text-xs text-zinc-400">
                Sort by
              </label>
              <select
                id="review-sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as 'newest' | 'highest' | 'lowest');
                  setPage(1);
                }}
                className="bg-[#171A21] border border-[#2B3140] rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="newest">Newest first</option>
                <option value="highest">Highest rating</option>
                <option value="lowest">Lowest rating</option>
              </select>
            </div>
          </div>

          {/* Review List / Empty State */}
          {loading ? (
            <p className="text-sm text-zinc-400 py-6">Loading customer reviews...</p>
          ) : data && data.reviews.length === 0 ? (
            <div className="py-10 px-6 bg-[#171A21] border border-[#252A36] rounded-xl text-center">
              <p className="text-sm text-zinc-300">
                {starFilter
                  ? `No ${starFilter}-star reviews for this part yet.`
                  : 'No reviews yet. Buy this part and be the first to review it.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {data?.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-5 bg-[#171A21] border border-[#252A36] rounded-xl space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-100">
                          {rev.reviewerName}
                        </span>
                        <span aria-hidden="true" className="text-zinc-600">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Verified purchase</span>
                        </span>
                        <span aria-hidden="true" className="text-zinc-600">
                          ·
                        </span>
                        <span className="text-xs text-zinc-400">
                          {formatShortDate(rev.createdAt)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2.5">
                        <StarDisplay rating={rev.rating} size="sm" />
                        {rev.title && (
                          <h4 className="text-sm font-semibold text-zinc-100">{rev.title}</h4>
                        )}
                      </div>
                    </div>

                    {rev.isOwner && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditReview(rev)}
                          className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-amber-400 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                    {rev.comment}
                  </p>

                  {rev.images.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {rev.images.map((url, idx) => (
                        <PartImage
                          key={idx}
                          src={url}
                          alt={`Customer photo ${idx + 1} by ${rev.reviewerName}`}
                          className="w-20 h-20 object-cover rounded-lg border border-[#2B3140]"
                        />
                      ))}
                    </div>
                  )}

                  {/* Public Seller Reply */}
                  {rev.sellerReply && (
                    <div className="mt-3 p-3.5 bg-[#12151C] rounded-lg space-y-1">
                      <p className="text-xs font-semibold text-amber-400">Seller response</p>
                      <p className="text-xs text-zinc-300 leading-relaxed">{rev.sellerReply}</p>
                    </div>
                  )}

                  {/* Action bar: Helpful vote, Seller reply trigger, Report */}
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() => handleHelpful(rev.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                        rev.hasVotedHelpful
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-[#1D212B] border-[#2B3140] text-zinc-300 hover:text-white'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Helpful</span>
                      <span className="font-mono-num">({rev.helpfulCount})</span>
                    </button>

                    {rev.canSellerReply && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTargetId(replyTargetId === rev.id ? null : rev.id);
                          setReplyText('');
                        }}
                        className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reply as seller</span>
                      </button>
                    )}

                    {user && !rev.isOwner && (
                      <button
                        type="button"
                        onClick={() => {
                          setReportTargetId(reportTargetId === rev.id ? null : rev.id);
                          setReportReason('');
                        }}
                        className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-300 ml-auto cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Report</span>
                      </button>
                    )}
                  </div>

                  {/* Inline Seller Reply Box */}
                  {replyTargetId === rev.id && (
                    <div className="pt-2 space-y-2">
                      <label htmlFor={`reply-${rev.id}`} className="sr-only">
                        Public seller reply
                      </label>
                      <textarea
                        id={`reply-${rev.id}`}
                        rows={2}
                        maxLength={400}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write one public reply to this buyer..."
                        className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3 py-2 text-xs text-zinc-100"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSellerReplySubmit(rev.id)}
                          className="px-3 py-1.5 bg-amber-500 text-zinc-950 font-semibold text-xs rounded-md cursor-pointer"
                        >
                          Post Reply
                        </button>
                        <button
                          type="button"
                          onClick={() => setReplyTargetId(null)}
                          className="px-3 py-1.5 text-xs text-zinc-400 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Inline Report Box */}
                  {reportTargetId === rev.id && (
                    <div className="pt-2 space-y-2">
                      <label htmlFor={`report-${rev.id}`} className="block text-xs text-zinc-300">
                        Reason for reporting this review
                      </label>
                      <div className="flex gap-2">
                        <input
                          id={`report-${rev.id}`}
                          type="text"
                          maxLength={250}
                          value={reportReason}
                          onChange={(e) => setReportReason(e.target.value)}
                          placeholder="e.g., Spam, offensive language, or misleading info"
                          className="flex-1 bg-[#0F1115] border border-[#2B3140] rounded-lg px-3 py-1.5 text-xs text-zinc-100"
                        />
                        <button
                          type="button"
                          onClick={() => handleReportSubmit(rev.id)}
                          className="px-3 py-1.5 bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-semibold rounded-md cursor-pointer"
                        >
                          Submit Flag
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {/* Pagination (5 per page) */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3.5 py-1.5 text-xs font-medium bg-[#171A21] border border-[#2B3140] rounded-lg text-zinc-200 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs text-zinc-400 font-mono-num">
                Page {data.page} of {data.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                className="px-3.5 py-1.5 text-xs font-medium bg-[#171A21] border border-[#2B3140] rounded-lg text-zinc-200 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
