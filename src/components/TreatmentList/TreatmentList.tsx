import React, { useState, useEffect } from 'react';
import type { Treatment } from '../../services/treatmentService';
import './TreatmentList.css';

interface TreatmentListProps {
  treatments: Treatment[];
  onEdit: (treatment: Treatment) => void;
  onDelete: (treatment: Treatment) => void;
}

export const TreatmentList: React.FC<TreatmentListProps> = ({
  treatments,
  onEdit,
  onDelete
}) => {
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    if (lightboxImage) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightboxImage]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setLightboxImage(null);
    }
  };

  useEffect(() => {
    if (lightboxImage) {
      window.addEventListener('keydown', handleKeyDown);
    } else {
      window.removeEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxImage]);

  if (treatments.length === 0) {
    return (
      <div className="treatment-list-empty">
        <p>Aucun traitement enregistré</p>
      </div>
    );
  }

  const formatDate = (date: string | null): string => {
    if (!date) return 'Non renseignée';
    return new Date(date).toLocaleDateString('fr-FR');
  };

  const handleDownloadDocument = (documentUrl: string, treatmentName: string) => {
    try {
      const link = document.createElement('a');

      if (documentUrl.startsWith('data:application/pdf;base64,')) {
        const base64Data = documentUrl.replace('data:application/pdf;base64,', '');

        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);

        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const blobUrl = URL.createObjectURL(blob);

        link.href = blobUrl;
        link.download = `traitement_${treatmentName.replace(/\s/g, '_')}_${Date.now()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(blobUrl);
      } else {
        link.href = documentUrl;
        link.download = `traitement_${treatmentName.replace(/\s/g, '_')}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      alert('Impossible de télécharger le document');
    }
  };

  const handleViewPhoto = (photoUrl: string, treatmentName: string) => {
    setLightboxImage({ url: photoUrl, title: treatmentName });
  };

  const closeLightbox = () => {
    setLightboxImage(null);
  };

  return (
    <>
      <div className="treatment-list">
        <div className="treatment-list-header">
          <div className="header-name">Nom du traitement</div>
          <div className="header-frequency">Fréquence</div>
          <div className="header-end-date">Date de fin</div>
          <div className="header-photo">Photo</div>
          <div className="header-document">Document</div>
          <div className="header-actions">Actions</div>
        </div>

        {treatments.map((treatment) => (
          <div key={treatment.id} className="treatment-item">
            <div className="item-name">
              <strong>{treatment.treatment_name}</strong>
            </div>
            <div className="item-frequency">
              {treatment.frequency || 'Non spécifiée'}
            </div>
            <div className="item-end-date">
              {formatDate(treatment.end_date)}
            </div>
            <div className="item-photo">
              {treatment.photo_url ? (
                <button 
                  className="btn-view-photo"
                  onClick={() => handleViewPhoto(treatment.photo_url!, treatment.treatment_name)}
                  title="Voir la photo"
                >
                  🖼️ Voir photo
                </button>
              ) : (
                <span className="no-photo">Aucune</span>
              )}
            </div>
            <div className="item-document">
              {treatment.document_url ? (
                <button 
                  className="btn-download-document"
                  onClick={() => handleDownloadDocument(treatment.document_url!, treatment.treatment_name)}
                  title="Télécharger le document"
                >
                  📄 Télécharger PDF
                </button>
              ) : (
                <span className="no-document">Aucun</span>
              )}
            </div>
            <div className="item-actions">
              <button 
                className="btn-edit"
                onClick={() => onEdit(treatment)}
                title="Modifier"
              >
                ✏️
              </button>
              <button 
                className="btn-delete"
                onClick={() => onDelete(treatment)}
                title="Supprimer"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {lightboxImage && (
        <div className="lightbox-overlay" onClick={closeLightbox}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={closeLightbox}>
              ✕
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.title}
              className="lightbox-image"
            />
            <div className="lightbox-footer">
              <div className="lightbox-info">
                <span>{lightboxImage.title}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};