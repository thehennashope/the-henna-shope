import React from 'react';

export default function EmptyState({
  icon: Icon = null,
  title = 'Nothing here yet',
  description = '',
  action = null,
}) {
  return (
    <div className="empty-state-card">
      {Icon && (
        <div className="empty-state-icon" aria-hidden="true">
          <Icon size={28} />
        </div>
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
