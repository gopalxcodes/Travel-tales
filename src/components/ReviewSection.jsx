/**
 * Honest Reviews Section (Feature 7)
 * Interactive star rating, localStorage persistence, honest demo labeling
 */

import { useState } from 'react';
import { useTravel } from '../context/travelContextBase.js';
import './ReviewSection.css';

// Sample demonstration reviews clearly flagged as prototype demo data
const DEMO_SAMPLE_REVIEWS = {
  mathura: [
    {
      id: 'demo-rev-1',
      author: 'Kavita M.',
      rating: 5,
      date: '2026-03-12',
      comment: 'Vishram Ghat evening aarti was deeply moving. Make sure to visit early to get a peaceful spot.',
      isDemo: true
    },
    {
      id: 'demo-rev-2',
      author: 'Sunil K.',
      rating: 4,
      date: '2026-02-05',
      comment: 'Mathura pedas are unmissable. Keep glasses and valuables safe near temple lanes due to monkeys!',
      isDemo: true
    }
  ],
  vrindavan: [
    {
      id: 'demo-rev-3',
      author: 'Ananya S.',
      rating: 5,
      date: '2026-03-14',
      comment: 'Prem Mandir light show after dusk is magical for both kids and grandparents. Highly recommended.',
      isDemo: true
    }
  ],
  jaipur: [
    {
      id: 'demo-rev-4',
      author: 'Vikram R.',
      rating: 5,
      date: '2026-01-20',
      comment: 'Amber Palace mirror hall (Sheesh Mahal) is breathtaking. Taking the morning jeep saves climbing in the sun.',
      isDemo: true
    }
  ],
  rishikesh: [
    {
      id: 'demo-rev-5',
      author: 'Devendra P.',
      rating: 5,
      date: '2026-02-18',
      comment: 'The Ganga rafting from Shivpuri was exhilarating! Parmarth Niketan aarti afterwards was pure peace.',
      isDemo: true
    }
  ]
};

export default function ReviewSection({ destinationId, destinationName }) {
  const { userReviews, addUserReview, deleteUserReview } = useTravel();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');

  const localReviews = userReviews[destinationId] || [];
  const demoReviews = DEMO_SAMPLE_REVIEWS[destinationId] || [
    {
      id: `default-demo-${destinationId}`,
      author: 'Traveller Guest',
      rating: 5,
      date: '2026-01-10',
      comment: `Visiting ${destinationName} is an enriching cultural experience with wonderful local heritage.`,
      isDemo: true
    }
  ];

  const allReviews = [...localReviews, ...demoReviews];

  // Calculate local aggregate only
  const totalScore = allReviews.reduce((sum, r) => sum + r.rating, 0);
  const avgRating = (totalScore / allReviews.length).toFixed(1);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!authorName.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!comment.trim()) {
      setFormError('Please write a short review.');
      return;
    }
    if (comment.trim().length > 500) {
      setFormError('Review must be under 500 characters.');
      return;
    }

    addUserReview(destinationId, {
      author: authorName.trim(),
      rating,
      comment: comment.trim(),
      date: new Date().toISOString().split('T')[0]
    });

    setAuthorName('');
    setComment('');
    setRating(5);
  };

  return (
    <div className="review-section-container">
      <div className="review-header-bar">
        <div>
          <h4 className="review-heading">Community Reviews & Notes</h4>
          <span className="review-demo-disclaimer">
            Average: ⭐ {avgRating}/5 ({allReviews.length} demo & local reviews)
          </span>
        </div>
      </div>

      {/* Review Submission Form */}
      <form className="review-form-card" onSubmit={handleSubmit}>
        <h5 className="review-form-title">Write a Note / Review</h5>

        {formError && <div className="review-error-banner">{formError}</div>}

        <div className="review-rating-selector" role="group" aria-label="Select star rating">
          <span className="rating-label">Rating:</span>
          <div className="star-buttons-row">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                className={`star-select-btn ${(hoverRating || rating) >= star ? 'active' : ''}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                aria-label={`${star} star${star > 1 ? 's' : ''}`}
              >
                ★
              </button>
            ))}
          </div>
          <span className="star-rating-count">({rating} of 5 stars)</span>
        </div>

        <div className="form-group">
          <input
            type="text"
            className="form-control"
            placeholder="Your name or initials"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            maxLength={60}
          />
        </div>

        <div className="form-group">
          <textarea
            className="form-control"
            rows="3"
            placeholder="Share what you loved, crowd tips, best timing..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
          />
          <div className="char-count">{comment.length}/500</div>
        </div>

        <button type="submit" className="btn btn-emerald btn-sm">
          Submit Local Review
        </button>
      </form>

      {/* Reviews List */}
      <div className="reviews-list">
        {allReviews.map((rev) => (
          <div key={rev.id} className="review-item-card">
            <div className="review-item-top">
              <div className="review-author-meta">
                <span className="review-author-name">{rev.author}</span>
                <span className="review-stars">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                <span className="review-date">{rev.date}</span>
              </div>

              {rev.isLocalUser ? (
                <div className="review-tag-actions">
                  <span className="badge badge-local">Your review (saved on device)</span>
                  <button
                    type="button"
                    className="delete-review-btn"
                    onClick={() => deleteUserReview(destinationId, rev.id)}
                    title="Delete your review"
                  >
                    🗑️
                  </button>
                </div>
              ) : (
                <span className="badge badge-demo">Demo sample review, not from a real traveller</span>
              )}
            </div>

            <p className="review-comment-text">{rev.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
