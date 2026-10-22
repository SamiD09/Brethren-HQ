'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Trash2, Shield, Globe, Lock, Search } from 'lucide-react';
import { Tabs } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import {
  addAuthorizedEmailAction,
  bulkAddAuthorizedEmailsAction,
  revokeAuthorizedEmailAction,
  toggleUserRoleAction,
  toggleProjectVisibilityAction,
  deleteProjectAdminAction,
} from '@/server/actions/admin';

interface AdminConsoleProps {
  initialData: {
    whitelist: Array<{
      id: string;
      email: string;
      notes: string | null;
      invitedBy: string | null;
      status: 'pending' | 'active' | 'revoked';
      createdAt: Date | string;
      acceptedAt: Date | string | null;
    }>;
    members: Array<{
      id: string;
      name: string;
      email: string;
      role: string;
      image: string | null;
      createdAt: Date | string;
      slug: string | null;
      displayName: string | null;
      isPublic: boolean | null;
    }>;
    projects: Array<{
      id: string;
      title: string;
      projectType: string;
      source: string;
      isPublic: boolean;
      createdAt: Date | string;
      ownerId: string;
      ownerName: string;
    }>;
    auditLogs: Array<{
      id: string;
      action: string;
      targetType: string;
      targetId: string | null;
      metadata: unknown;
      createdAt: Date | string;
      actorName: string | null;
      actorEmail: string | null;
    }>;
  };
}

export function AdminConsole({ initialData }: AdminConsoleProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState('whitelist');

  // Whitelist state
  const [whitelist, setWhitelist] = React.useState(initialData.whitelist);
  const [newEmail, setNewEmail] = React.useState('');
  const [newNotes, setNewNotes] = React.useState('');
  const [isAddingEmail, setIsAddingEmail] = React.useState(false);
  const [whitelistSearch, setWhitelistSearch] = React.useState('');
  const [isBulkModalOpen, setIsBulkModalOpen] = React.useState(false);
  const [bulkEmailsText, setBulkEmailsText] = React.useState('');
  const [bulkNotes, setBulkNotes] = React.useState('');
  const [isSubmittingBulk, setIsSubmittingBulk] = React.useState(false);

  // Members state
  const [members, setMembers] = React.useState(initialData.members);
  const [memberSearch, setMemberSearch] = React.useState('');

  // Projects state
  const [projects, setProjects] = React.useState(initialData.projects);
  const [projectSearch, setProjectSearch] = React.useState('');

  // Audit Logs state
  const [auditLogs] = React.useState(initialData.auditLogs);

  const tabs = [
    { id: 'whitelist', label: 'Invite Whitelist', badge: whitelist.length },
    { id: 'members', label: 'Members', badge: members.length },
    { id: 'projects', label: 'Projects Moderation', badge: projects.length },
    { id: 'audit', label: 'Audit Log' },
  ];

  // Whitelist handlers
  const handleAddEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;

    setIsAddingEmail(true);
    try {
      const res = await addAuthorizedEmailAction(newEmail.trim(), newNotes.trim() || undefined);
      if (!res.success) {
        alert(res.error || 'Failed to authorize email.');
        return;
      }
      setWhitelist((prev) => [
        {
          id: Math.random().toString(),
          email: newEmail.trim().toLowerCase(),
          notes: newNotes.trim() || null,
          invitedBy: null,
          status: 'active',
          createdAt: new Date(),
          acceptedAt: null,
        },
        ...prev,
      ]);
      setNewEmail('');
      setNewNotes('');
      router.refresh();
    } catch {
      alert('Failed to authorize email.');
    } finally {
      setIsAddingEmail(false);
    }
  };

  const handleBulkAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkEmailsText.trim()) return;

    setIsSubmittingBulk(true);
    try {
      const res = await bulkAddAuthorizedEmailsAction(bulkEmailsText, bulkNotes || undefined);
      if (!res.success) {
        alert(res.error || 'Bulk authorization failed.');
        return;
      }
      alert(`Successfully added ${res.data?.addedCount} emails. (${res.data?.skippedCount} skipped/duplicates)`);
      setIsBulkModalOpen(false);
      setBulkEmailsText('');
      setBulkNotes('');
      router.refresh();
    } catch {
      alert('Error during bulk authorization.');
    } finally {
      setIsSubmittingBulk(false);
    }
  };

  const handleRevokeEmail = async (email: string) => {
    if (!confirm(`Revoke whitelist authorization for ${email}?`)) return;
    try {
      const res = await revokeAuthorizedEmailAction(email);
      if (!res.success) {
        alert(res.error || 'Failed to revoke email.');
        return;
      }
      setWhitelist((prev) => prev.filter((w) => w.email !== email));
      router.refresh();
    } catch {
      alert('Failed to revoke email.');
    }
  };

  // Member handlers
  const handleToggleRole = async (targetUserId: string, currentRole: string) => {
    const newRole: 'admin' | 'member' = currentRole === 'admin' ? 'member' : 'admin';
    if (!confirm(`Change member role to ${newRole}?`)) return;

    try {
      const res = await toggleUserRoleAction(targetUserId, newRole);
      if (!res.success) {
        alert(res.error || 'Failed to update role.');
        return;
      }
      setMembers((prev) =>
        prev.map((m) => (m.id === targetUserId ? { ...m, role: newRole } : m)),
      );
      router.refresh();
    } catch {
      alert('Failed to update role.');
    }
  };

  // Project moderation handlers
  const handleToggleProjectVisibility = async (projectId: string, currentVisibility: boolean) => {
    const nextVisibility = !currentVisibility;
    try {
      const res = await toggleProjectVisibilityAction(projectId, nextVisibility);
      if (!res.success) {
        alert(res.error || 'Failed to change project visibility.');
        return;
      }
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, isPublic: nextVisibility } : p)),
      );
      router.refresh();
    } catch {
      alert('Failed to change visibility.');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Permanently delete this project from the archive?')) return;
    try {
      const res = await deleteProjectAdminAction(projectId);
      if (!res.success) {
        alert(res.error || 'Failed to delete project.');
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      router.refresh();
    } catch {
      alert('Failed to delete project.');
    }
  };

  const filteredWhitelist = whitelist.filter((w) =>
    w.email.toLowerCase().includes(whitelistSearch.toLowerCase()) ||
    (w.notes && w.notes.toLowerCase().includes(whitelistSearch.toLowerCase())),
  );

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
    m.email.toLowerCase().includes(memberSearch.toLowerCase()) ||
    (m.slug && m.slug.toLowerCase().includes(memberSearch.toLowerCase())),
  );

  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
    p.ownerName.toLowerCase().includes(projectSearch.toLowerCase()),
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2 border-b border-[var(--line)] pb-6">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--ember)] border border-[var(--ember)]/30 px-2 py-0.5 rounded bg-[var(--ember-subtle)]">
          <Shield className="w-3.5 h-3.5" />
          <span>Workshop Administration</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Collective Ledger & Governance
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Manage member invites, review catalogued projects, and audit security events.
        </p>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Panel 1: Whitelist */}
      {activeTab === 'whitelist' && (
        <div className="space-y-6">
          {/* Add Whitelist Form */}
          <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
            <h3 className="font-serif text-lg font-medium text-[var(--ink)]">
              Authorize an Email Address
            </h3>
            <form onSubmit={handleAddEmail} className="flex flex-col sm:flex-row gap-3">
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="brother@craft.dev"
                className="flex-1"
                required
              />
              <Input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Vouched by / Notes"
                className="flex-1"
              />
              <div className="flex gap-2 shrink-0">
                <Button type="submit" variant="primary" size="md" disabled={isAddingEmail}>
                  {isAddingEmail ? 'Authorizing...' : 'Authorize'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setIsBulkModalOpen(true)}
                >
                  Bulk Add
                </Button>
              </div>
            </form>
          </div>

          {/* Search bar */}
          <div className="flex items-center justify-between gap-4">
            <div className="relative w-64">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
              <input
                type="search"
                value={whitelistSearch}
                onChange={(e) => setWhitelistSearch(e.target.value)}
                placeholder="Search whitelist..."
                className="h-9 pl-9 pr-3 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] w-full focus:outline-none focus:border-[var(--ember)]"
              />
            </div>
            <span className="font-mono text-xs text-[var(--muted)]">
              {filteredWhitelist.length} authorized addresses
            </span>
          </div>

          {/* Whitelist Table */}
          <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email Address</TableHead>
                  <TableHead>Notes / Referral</TableHead>
                  <TableHead>Authorized Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWhitelist.map((w) => (
                  <TableRow key={w.email}>
                    <TableCell className="font-mono text-xs font-medium text-[var(--ink)]">
                      {w.email}
                    </TableCell>
                    <TableCell className="font-sans text-xs text-[var(--muted)]">
                      {w.notes || '—'}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[var(--muted)]">
                      {new Date(w.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRevokeEmail(w.email)}
                        className="text-[var(--danger)] hover:bg-[var(--danger)]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Panel 2: Members */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="relative w-64">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
              <input
                type="search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search members..."
                className="h-9 pl-9 pr-3 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] w-full focus:outline-none focus:border-[var(--ember)]"
              />
            </div>
            <span className="font-mono text-xs text-[var(--muted)]">
              {filteredMembers.length} registered members
            </span>
          </div>

          <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Governance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>
                      {m.slug ? (
                        <Link
                          href={`/profile/${m.slug}`}
                          className="font-medium text-xs hover:text-[var(--ember)] transition-colors"
                        >
                          {m.displayName || m.name}
                        </Link>
                      ) : (
                        <span className="font-medium text-xs">{m.displayName || m.name}</span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[var(--muted)]">
                      {m.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant={m.role === 'admin' ? 'ember' : 'default'} className="uppercase">
                        {m.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[var(--muted)]">
                      {new Date(m.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleToggleRole(m.id, m.role)}
                        className="text-xs h-7"
                      >
                        {m.role === 'admin' ? 'Demote to Member' : 'Promote to Admin'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Panel 3: Projects Moderation */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="relative w-64">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
              <input
                type="search"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder="Search projects or owners..."
                className="h-9 pl-9 pr-3 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] w-full focus:outline-none focus:border-[var(--ember)]"
              />
            </div>
            <span className="font-mono text-xs text-[var(--muted)]">
              {filteredProjects.length} catalogued entries
            </span>
          </div>

          <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project Title</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Type & Source</TableHead>
                  <TableHead>Visibility</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProjects.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Link
                        href={`/project/${p.id}`}
                        className="font-medium text-xs hover:text-[var(--ember)] transition-colors"
                      >
                        {p.title}
                      </Link>
                    </TableCell>
                    <TableCell className="font-sans text-xs text-[var(--muted)]">
                      {p.ownerName}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs uppercase text-[var(--muted)]">
                        {p.projectType} / {p.source}
                      </span>
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => handleToggleProjectVisibility(p.id, p.isPublic)}
                        className="inline-flex items-center gap-1 font-mono text-xs cursor-pointer hover:underline"
                      >
                        {p.isPublic ? (
                          <span className="text-[var(--moss)] inline-flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            <span>Public</span>
                          </span>
                        ) : (
                          <span className="text-[var(--muted)] inline-flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            <span>Private Draft</span>
                          </span>
                        )}
                      </button>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteProject(p.id)}
                        className="text-[var(--danger)] hover:bg-[var(--danger)]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Panel 4: Audit Log */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[var(--muted)]">
              Last {auditLogs.length} governance records
            </span>
          </div>

          <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Metadata</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs text-[var(--muted)] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[var(--ink)]">
                      {log.actorName || log.actorEmail || 'System'}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--paper)] border border-[var(--line)] text-[var(--ember)]">
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[var(--muted)]">
                      {log.targetType}:{log.targetId || 'all'}
                    </TableCell>
                    <TableCell className="font-mono text-[10px] text-[var(--muted)] max-w-xs truncate">
                      {JSON.stringify(log.metadata)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Bulk Add Whitelist Modal */}
      <Modal
        open={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Bulk Authorize Invites"
        description="Paste email addresses separated by commas, spaces, or newlines."
      >
        <form onSubmit={handleBulkAdd} className="space-y-4">
          <textarea
            value={bulkEmailsText}
            onChange={(e) => setBulkEmailsText(e.target.value)}
            rows={6}
            placeholder="brother1@domain.com&#10;brother2@domain.com, brother3@domain.com"
            className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--ember)] resize-none"
            required
          />

          <Input
            label="Notes / Referral source"
            value={bulkNotes}
            onChange={(e) => setBulkNotes(e.target.value)}
            placeholder="e.g. October 2026 Batch Invites"
          />

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--line)]">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsBulkModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmittingBulk}>
              {isSubmittingBulk ? 'Authorizing...' : 'Authorize All'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
