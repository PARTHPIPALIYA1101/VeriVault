import React from 'react';
import { ShieldCheck, User as UserIcon } from 'lucide-react';
import { DEMO_USERS } from '../../services/authService';
import { documentService } from '../../services/documentService';

export const AdminUsers: React.FC = () => {
  const allDocs = documentService.getAllDocuments();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Authorized document holders and organization identity records.</p>
        </div>
      </div>

      <div className="table-container">
        <table className="vv-table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Organization</th>
              <th>Role</th>
              <th>Assigned Documents</th>
            </tr>
          </thead>
          <tbody>
            {DEMO_USERS.map(user => {
              const userDocsCount = allDocs.filter(d => d.ownerId === user.id).length;

              return (
                <tr key={user.id}>
                  <td className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {user.id}
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {user.name}
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {user.email}
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>
                    {user.organization}
                  </td>
                  <td>
                    {user.role === 'ADMIN' ? (
                      <span className="badge badge-active">
                        <ShieldCheck size={11} /> ADMIN
                      </span>
                    ) : (
                      <span className="badge badge-pending">
                        <UserIcon size={11} /> USER
                      </span>
                    )}
                  </td>
                  <td style={{ fontWeight: 600 }}>
                    {userDocsCount} {userDocsCount === 1 ? 'Document' : 'Documents'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
