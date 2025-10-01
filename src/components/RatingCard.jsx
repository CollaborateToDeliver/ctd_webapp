import React, { useState } from 'react';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiStar } = FiIcons;

const RatingCard = ({ title, description, icon, iconColor, rating, onRatingChange, disabled }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const handleStarClick = (starRating) => {
    if (disabled) return;
    onRatingChange(starRating);
  };

  const handleStarHover = (starRating) => {
    if (disabled) return;
    setHoverRating(starRating);
  };

  const handleStarLeave = () => {
    if (disabled) return;
    setHoverRating(0);
  };

  const displayRating = hoverRating || rating;

  return (
    <div className={`bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow ${disabled ? 'opacity-75' : ''}`}>
      <div className="flex items-center mb-4">
        <SafeIcon icon={icon} className={`h-8 w-8 ${iconColor} mr-3`} />
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
        </div>
      </div>
      
      <p className="text-gray-600 mb-6 text-sm leading-relaxed">
        {description}
      </p>
      
      <div className="space-y-4">
        <div className="flex items-center justify-center space-x-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => handleStarClick(star)}
              onMouseEnter={() => handleStarHover(star)}
              onMouseLeave={handleStarLeave}
              disabled={disabled}
              className={`focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded p-1 transition-transform ${
                disabled ? 'cursor-not-allowed' : 'hover:scale-110 cursor-pointer'
              }`}
            >
              <SafeIcon
                icon={FiStar}
                className={`h-8 w-8 transition-colors ${
                  star <= displayRating
                    ? 'text-yellow-400'
                    : 'text-gray-300'
                }`}
                style={{
                  fill: star <= displayRating ? 'currentColor' : 'none'
                }}
              />
            </button>
          ))}
        </div>
        
        <div className="text-center">
          {rating > 0 ? (
            <div className="space-y-1">
              <div className="text-lg font-semibold text-gray-900">
                {rating} von 5 Sternen
              </div>
              <div className="text-sm text-gray-500">
                {rating === 1 && 'Sehr schlecht'}
                {rating === 2 && 'Schlecht'}
                {rating === 3 && 'Durchschnittlich'}
                {rating === 4 && 'Gut'}
                {rating === 5 && 'Ausgezeichnet'}
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-400">
              {disabled ? 'Wird gespeichert...' : 'Klicken Sie auf die Sterne zum Bewerten'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RatingCard;