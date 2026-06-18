import { FaMapMarkerAlt } from 'react-icons/fa';
import StarRating from './StarRating';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const StoreCard = ({ store, onRateChange, ratingValue, onSubmit, onUpdate }) => {
  return (
    <motion.div whileHover={{ y: -4 }} className="card flex flex-col md:flex-row gap-4 items-start">
      <div className="flex-shrink-0 bg-gray-100 rounded-lg p-4">
        <FaMapMarkerAlt className="text-2xl text-primary" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold"><Link to={`/stores/${store.id}`}>{store.name}</Link></h3>
          <div className="flex items-center gap-2">
            <StarRating value={Number(store.average_rating) || 0} readOnly />
            <div className="text-sm text-gray-500">{(Number(store.average_rating) || 0).toFixed(1)}</div>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-1">{store.address}</p>

        <div className="mt-4 flex items-center gap-3">
          <StarRating value={ratingValue || 0} onChange={onRateChange} />
          <button onClick={() => onSubmit(store.id)} className="btn-primary">Submit</button>
          <button onClick={() => onUpdate(store.id)} className="btn-primary bg-green-500">Update</button>
        </div>
      </div>
    </motion.div>
  );
};

export default StoreCard;
