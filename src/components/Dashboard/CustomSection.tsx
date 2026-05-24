import type { CustomField } from '../../services/dashboardCustomSectionsService';
import './CustomSection.css';

interface CustomSectionProps {
  id: number;
  title: string;
  fields: CustomField[];
  isEditMode: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
}

export function CustomSection({ id, title, fields, isEditMode, onDelete, onEdit }: CustomSectionProps) {
  console.log('id', id);
  return (
    <div className="custom-section">
      <div className="custom-section-header">
        <div className="custom-section-title">
          <span className="custom-section-icon">📋</span>
          <h4>{title}</h4>
        </div>
        <div className="custom-section-actions">
          {isEditMode && onEdit && (
            <button className="edit-section-btn" onClick={onEdit} title="Modifier cette section">
              ✏️
            </button>
          )}
          {isEditMode && onDelete && (
            <button className="delete-section-btn" onClick={onDelete} title="Supprimer cette section">
              🗑️
            </button>
          )}
        </div>
      </div>
      <div className="custom-section-body">
        {fields.length === 0 ? (
          <div className="custom-section-empty">
            <p>Aucune information disponible</p>
          </div>
        ) : (
          fields.map((field, index) => (
            <div key={index} className="custom-field">
              <span className="field-key">{field.key}</span>
              <span className="field-value">{field.value || '—'}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}