import { Plus, Trash2 } from "lucide-react";

export default function RepeatableList({ items, blank, onChange, addLabel, emptyText, titleOf, renderFields }) {
  const update = (index, patch) => onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const remove = (index) => onChange(items.filter((_, i) => i !== index));

  return (
    <div className="repeat">
      {items.length === 0 && <p className="repeat-empty">{emptyText}</p>}
      {items.map((item, index) => (
        <div className="repeat-item" key={index}>
          <div className="repeat-head">
            <span className="repeat-title">{titleOf(item) || `${addLabel.replace(/^Add /, "")} ${index + 1}`}</span>
            <button type="button" className="icon-btn icon-btn-danger" onClick={() => remove(index)} aria-label={`Remove entry ${index + 1}`}>
              <Trash2 size={15} />
            </button>
          </div>
          <div className="form-grid">{renderFields(item, (patch) => update(index, patch))}</div>
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-block" onClick={() => onChange([...items, { ...blank }])}>
        <Plus size={16} /> {addLabel}
      </button>
    </div>
  );
}
