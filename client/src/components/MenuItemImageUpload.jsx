import React, { useState } from 'react';
import './MenuItemImageUpload.css';

export default function MenuItemImageUpload({ onImageSelect, defaultImage = '' }) {
  const [preview, setPreview] = useState(defaultImage);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      setPreview(localUrl);
      if (onImageSelect) {
        onImageSelect(file);
      }
    }
  };

  const handleRemoveImage = () => {
    setPreview('');
    if (onImageSelect) {
      onImageSelect(null);
    }
  };

  return (
    <div className="menu-image-upload-container">
      <label className="upload-label">Menu Item Image</label>
      <div className="upload-dropzone">
        {preview ? (
          <div className="preview-container">
            <img src={preview} alt="Menu item preview" className="image-preview" />
            <button type="button" className="remove-btn" onClick={handleRemoveImage}>✕ Remove</button>
          </div>
        ) : (
          <label className="file-input-label">
            <input type="file" accept="image/*" onChange={handleFileChange} className="file-input" />
            <div className="placeholder-content">
              <span>📷 Click to upload menu photo</span>
              <span className="sub-text">PNG, JPG, WEBP up to 5MB</span>
            </div>
          </label>
        )}
      </div>
    </div>
  );
}
