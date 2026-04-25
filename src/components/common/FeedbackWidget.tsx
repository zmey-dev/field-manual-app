import React, { useState } from 'react';
import { addFeedback } from '../../db/database';

interface FeedbackWidgetProps {
  page: string;
  exerciseNumber?: number;
}

export default function FeedbackWidget({ page, exerciseNumber }: FeedbackWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    await addFeedback({
      timestamp: new Date().toISOString(),
      page,
      rating,
      comment,
      exerciseNumber,
    });
    setSubmitted(true);
    setTimeout(() => { setIsOpen(false); setSubmitted(false); setRating(0); setComment(''); }, 2000);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-calm-500 text-white p-3 rounded-full shadow-calm-lg hover:bg-calm-600 transition-colors z-40"
        aria-label="Give feedback"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 bg-white rounded-calm shadow-calm-lg p-5 w-80 z-40 slide-up border border-warmGray-100">
      {submitted ? (
        <div className="text-center py-4">
          <p className="text-calm-600 font-medium">Thank you for your feedback</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-warmGray-800">How is this page?</h3>
            <button onClick={() => setIsOpen(false)} className="text-warmGray-400 hover:text-warmGray-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="flex gap-2 mb-4">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                onClick={() => setRating(n)}
                className={`w-10 h-10 rounded-lg text-lg transition-all ${
                  n <= rating ? 'bg-calm-500 text-white' : 'bg-warmGray-100 hover:bg-warmGray-200'
                }`}
              >
                {n <= 2 ? '😔' : n === 3 ? '😐' : '😊'}
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us more (optional)..."
            className="textarea-field mb-4 min-h-[80px]"
          />
          <button onClick={handleSubmit} className="btn-primary w-full" disabled={rating === 0}>
            Send Feedback
          </button>
        </>
      )}
    </div>
  );
}
