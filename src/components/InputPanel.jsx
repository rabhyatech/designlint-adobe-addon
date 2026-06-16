import React, { useRef, useState, useCallback } from 'react';
import { DESIGN_TYPES } from '../engine/imageAnalyzer';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const ACCEPTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

function isAcceptedFile(file) {
  if (!file) return false;
  if (ACCEPTED_TYPES.includes(file.type)) return true;
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export function InputPanel({
  uploadedImage,
  onImageUpload,
  onImageRemove,
  designType,
  onDesignTypeChange,
  onRunAudit,
  isAuditing,
  auditError,
  auditComplete,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const openFilePicker = useCallback(() => {
    setUploadError(null);
    fileInputRef.current?.click();
  }, []);

  const processFile = useCallback(
    (file) => {
      if (!file) return;

      if (!isAcceptedFile(file)) {
        setUploadError('Unsupported format. Please upload PNG, JPG, JPEG, or WEBP.');
        return;
      }

      setUploadError(null);
      onImageUpload(file);
    },
    [onImageUpload]
  );

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  };

  const handleReplace = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openFilePicker();
  };

  const handleRemove = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setUploadError(null);
    onImageRemove();
  };

  const canAudit = Boolean(uploadedImage) && !isAuditing;
  const selectedType = DESIGN_TYPES.find((t) => t.id === designType);
  const dropZoneClass = `upload-zone${isDragging ? ' upload-zone--dragging' : ''}`;

  return (
    <section className="panel input-panel" aria-labelledby="input-panel-title">
      <div className="panel__header">
        <h2 id="input-panel-title" className="panel__title">
          Design Audit
        </h2>
        <p className="panel__description">
          Upload your design and run an intelligent quality check
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="upload-zone__input"
        onChange={handleFileChange}
        aria-hidden="true"
        tabIndex={-1}
      />

      <div className="input-panel__workflow">
        <div className="workflow-step">
          <span className="workflow-step__number">1</span>
          <span className="workflow-step__label">Upload Design</span>
        </div>

        {!uploadedImage ? (
          <div
            className={dropZoneClass}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={openFilePicker}
            onKeyDown={(e) => e.key === 'Enter' && openFilePicker()}
            role="button"
            tabIndex={0}
            aria-label="Upload design image"
          >
            <div className="upload-zone__icon" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M24 32V16M24 16l-6 6M24 16l6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 32v4a4 4 0 004 4h24a4 4 0 004-4v-4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="upload-zone__text">
              Drop your design here or <span>browse files</span>
            </p>
            <p className="upload-zone__hint">PNG, JPG, JPEG, or WEBP</p>
          </div>
        ) : (
          <div
            className={`image-preview${isDragging ? ' image-preview--dragging' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="image-preview__frame">
              <img
                src={uploadedImage.previewUrl}
                alt={`Preview of ${uploadedImage.name}`}
                className="image-preview__img"
              />
            </div>
            <div className="image-preview__meta">
              <span className="image-preview__name" title={uploadedImage.name}>
                {uploadedImage.name}
              </span>
              {uploadedImage.dimensions && (
                <span className="image-preview__dims">
                  {uploadedImage.dimensions.width}×{uploadedImage.dimensions.height}px
                </span>
              )}
            </div>
            <div className="image-preview__actions">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleReplace}
              >
                Replace
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm btn--danger"
                onClick={handleRemove}
              >
                Remove
              </button>
            </div>
            {isDragging && (
              <p className="image-preview__drop-hint">Drop to replace image</p>
            )}
          </div>
        )}

        <div className="workflow-step">
          <span className="workflow-step__number">2</span>
          <span className="workflow-step__label">Select Design Type</span>
        </div>

        <div className="form-field">
          <label htmlFor="designType" className="form-field__label">
            Design Type
          </label>
          <select
            id="designType"
            className="form-field__select"
            value={designType}
            onChange={(e) => onDesignTypeChange(e.target.value)}
          >
            {DESIGN_TYPES.map((type) => (
              <option key={type.id} value={type.id}>
                {type.label}
              </option>
            ))}
          </select>
          {selectedType && (
            <span className="form-field__hint">{selectedType.description}</span>
          )}
        </div>

        <div className="workflow-step">
          <span className="workflow-step__number">3</span>
          <span className="workflow-step__label">Run Audit</span>
        </div>
      </div>

      {uploadError && (
        <p className="input-panel__error" role="alert">
          {uploadError}
        </p>
      )}

      {auditError && (
        <p className="input-panel__error" role="alert">
          {auditError}
        </p>
      )}

      <button
        type="button"
        className="btn btn--primary btn--full"
        onClick={onRunAudit}
        disabled={!canAudit}
        aria-busy={isAuditing}
      >
        {isAuditing ? (
          <>
            <span className="btn__spinner" aria-hidden="true" />
            Analyzing design…
          </>
        ) : (
          'Run Design Audit'
        )}
      </button>

      {!uploadedImage && !isAuditing && (
        <p className="input-panel__helper">Upload a design to begin analysis</p>
      )}

      {auditComplete && !isAuditing && uploadedImage && (
        <p className="input-panel__helper" role="status">
          Audit completed
        </p>
      )}
    </section>
  );
}
