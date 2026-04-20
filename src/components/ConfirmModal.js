import React from "react";

// Props allow us to reuse this for Logout, Delete, etc.
const ConfirmModal = ({ 
  show, 
  onClose, 
  onConfirm, 
  title, 
  description, 
  image, 
  confirmText = "Confirm", 
  loading = false 
}) => {
  if (!show) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-box warning_modal" 
        onClick={(e) => e.stopPropagation()} 
      >
        <div className="warning_box">
          {/* Dynamic Image */}
          {image && <img src={image} alt="Status Icon" />}
          
          {/* Dynamic Title/Description */}
          <p>{title}</p>
          {description && <span className="modal_desc">{description}</span>}
          
          <div className="flex_box">
            <button 
              className="btn outline" 
              onClick={onClose} 
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              className="btn" 
              onClick={onConfirm} 
              disabled={loading}
            >
              {loading ? "Processing..." : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;