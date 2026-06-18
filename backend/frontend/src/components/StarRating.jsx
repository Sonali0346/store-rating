import { useState } from 'react';
import { FaStar } from 'react-icons/fa';

const StarRating = ({ value = 0, onChange, readOnly }) => {
  const [hover, setHover] = useState(0);
  const current = hover || value;

  const handleClick = (v) => {
    if (readOnly) return;
    onChange && onChange(v);
  };

  return (
    <div className="flex items-center">
      {[1,2,3,4,5].map((i) => (
        <FaStar
          key={i}
          className={`cursor-${readOnly ? 'default' : 'pointer'} text-xl transition-colors ${i <= current ? 'text-yellow-400' : 'text-gray-300'}`}
          onMouseEnter={() => !readOnly && setHover(i)}
          onMouseLeave={() => !readOnly && setHover(0)}
          onClick={() => handleClick(i)}
        />
      ))}
    </div>
  );
};

export default StarRating;
