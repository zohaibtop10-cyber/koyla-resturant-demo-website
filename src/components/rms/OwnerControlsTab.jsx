import React, { useState, useMemo, useRef } from 'react';
import {
  Crown,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Sliders,
  DollarSign,
  History,
  DatabaseBackup,
  Check,
  X,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  AlertTriangle,
  Download,
  Upload,
  RotateCcw,
  LogOut,
  Power,
  Search,
  Trash2,
  Save,
  UserCheck,
  UserX,
  Clock,
  Sparkles,
  Megaphone,
  Target,
  PackageCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { MENU_ITEMS } from '../flavoro/FullMenuCatalog';
import {
  DEFAULT_ROLE_PERMISSIONS,
  DEFAULT_CHARGE_TEMPLATES,
  getStaffDirectory,
  saveStaffMember,
  saveFullPermissions,
  getOwnerSettings,
  saveOwnerSettings,
  getAuditLogs,
  appendAuditLog,
  clearAuditLogs,
  forceLogoutNonOwners,
  exportFullRmsBackup,
  importFullRmsBackup,
  selectiveResetRms,
  toggleDishStock,
  restockIngredient,
} from '../../services/restaurantStore';
import { sound } from '../../utils/audio';

const ROLES = [
  { key: 'manager', label: 'Manager' },
  { key: 'chef', label: 'Chef' },
  { key: 'staff', label: 'Staff' },
  { key: 'reception', label: 'Reception' },
  { key: 'rider', label: 'Rider' },
];

const SUBSYSTEM_FEATURES = [
  { key: 'sales_money', label: '1. Complete System Dashboard (Sales, Margin & Profit)' },
  { key: 'online_orders', label: '2. Online Orders (6-Stage Dispatch)' },
  { key: 'rider_dispatch', label: '3. Rider System & Live Delivery Portal' },
  { key: 'offline_orders', label: '4. Physical Orders (Dining Tables & Counter)' },
  { key: 'tables', label: '5. Tables & Bookings (Floorplan)' },
  { key: 'cms', label: '6. Complete Website CMS (Logo, Pages & Preview)' },
  { key: 'staff_payroll', label: '7. Staff Attendance, Salary & Behavior' },
];

const ACTION_GUARDRAILS = [
  { key: 'can_delete_orders', label: 'Delete or Cancel Orders', desc: 'Allows cancelling active orders or permanently deleting bills.' },
  { key: 'can_edit_prices', label: 'Edit Order Prices & Apply Discounts', desc: 'Allows editing item totals or applying manual order discounts.' },
  { key: 'can_refund_void', label: 'Issue Refunds & Void Bills', desc: 'Allows voiding completed tickets or issuing cash drawer payouts.' },
  { key: 'can_export_reports', label: 'Export Financial Z-Reports & CSV', desc: 'Allows printing end-of-day Z-reports and exporting revenue ledgers.' },
  { key: 'can_edit_payroll', label: 'Modify Staff Salaries & Mark Paid', desc: 'Allows editing base rates, bonuses, deductions, and settling payroll.' },
  { key: 'can_delete_reservations', label: 'Delete or Reject Table Bookings', desc: 'Allows removing reservations or rejecting incoming website requests.' },
  { key: 'can_publish_cms', label: 'Publish Live Website CMS Edits', desc: 'Allows pushing text, price, and image updates live to public site.' },
];

const OWNER_TABS = [
  { id: 'permissions', label: 'Role & Action Permissions', icon: ShieldCheck },
  { id: 'security', label: 'Staff PINs & Security Vault', icon: KeyRound },
  { id: 'operations', label: 'Storefront & Service Switches', icon: Power },
  { id: 'finance', label: 'Tax, Delivery & Discount Rules', icon: DollarSign },
  { id: 'menu_stock', label: 'Menu Stock & Kitchen Cutoff', icon: PackageCheck },
  { id: 'targets_broadcast', label: 'Daily Targets & Broadcast', icon: Megaphone },
  { id: 'audit', label: 'Owner Activity Audit Log', icon: History },
  { id: 'vault', label: 'Backup & Safe Reset', icon: DatabaseBackup },
];

export default function OwnerControlsTab({
  currentStaff,
  rolePermissions,
  onTogglePermission,
  setRolePermissionsState,
  ownerSettings,
  setOwnerSettingsState,
  auditLogs,
  setAuditLogsState,
  orders = [],
  inventory = {},
  setInventory,
  rawIngredients = [],
  setRawIngredients,
  onRefreshAll,
}) {
  const [subTab, setSubTab] = useState('permissions');
  const [staffDirectory, setStaffDirectory] = useState(() => getStaffDirectory());
  const [showPins, setShowPins] = useState(false);
  const [editingPinId, setEditingPinId] = useState(null);
  const [pinDraft, setPinDraft] = useState('');
  const [pinStatusMsg, setPinStatusMsg] = useState(null);

  const [settingsDraft, setSettingsDraft] = useState(() => ownerSettings || getOwnerSettings());
  const [settingsSavedBanner, setSettingsSavedBanner] = useState(false);
  const [dishStockSearch, setDishStockSearch] = useState('');
  const [newTplLabel, setNewTplLabel] = useState('');
  const [newTplType, setNewTplType] = useState('fixed');
  const [newTplVal, setNewTplVal] = useState('');
  const [newTplScope, setNewTplScope] = useState('all');

  const [auditSearch, setAuditSearch] = useState('');
  const [auditCategory, setAuditCategory] = useState('all');

  const [confirmResetScope, setConfirmResetScope] = useState(null);
  const [vaultFeedback, setVaultFeedback] = useState(null);
  const restoreInputRef = useRef(null);

  const actorName = currentStaff?.name || 'Malik Usman';

  const syncSettings = (nextPartial, auditAction, auditDetail, category = 'settings') => {
    sound.playChime();
    const next = saveOwnerSettings(nextPartial);
    setSettingsDraft(next);
    if (setOwnerSettingsState) setOwnerSettingsState(next);
    const logs = appendAuditLog({
      actor: actorName,
      role: 'Owner',
      category,
      action: auditAction,
      detail: auditDetail,
    });
    if (setAuditLogsState) setAuditLogsState(logs);
    setSettingsSavedBanner(true);
    setTimeout(() => setSettingsSavedBanner(false), 2000);
  };

  const applyPreset = (presetId) => {
    sound.playChime();
    const base = JSON.parse(JSON.stringify(DEFAULT_ROLE_PERMISSIONS));
    let next = base;
    let label = 'Default Matrix';

    if (presetId === 'lock_non_owner') {
      label = 'Strict Lockdown (Non-Owner Blocked)';
      ROLES.forEach(({ key }) => {
        Object.keys(next[key]).forEach((k) => {
          next[key][k] = false;
        });
      });
    } else if (presetId === 'operations_only') {
      label = 'Operations Only (No Finance/CMS/Delete)';
      ROLES.forEach(({ key }) => {
        if (key === 'rider') {
          next[key] = { ...base.rider };
        } else if (key === 'chef') {
          next[key] = { ...base.chef };
        } else {
          next[key] = {
            ...base[key],
            online_orders: true,
            rider_dispatch: true,
            offline_orders: true,
            tables: true,
            cms: false,
            sales_money: false,
            staff_payroll: false,
            can_delete_orders: false,
            can_edit_prices: false,
            can_refund_void: false,
            can_export_reports: false,
            can_edit_payroll: false,
            can_delete_reservations: false,
            can_publish_cms: false,
          };
        }
      });
    } else if (presetId === 'manager_full') {
      label = 'Full Access for Floor Manager';
      Object.keys(next.manager).forEach((k) => {
        if (k !== 'owner_permissions') next.manager[k] = true;
      });
    }

    const saved = saveFullPermissions(next);
    setRolePermissionsState(saved);
    const logs = appendAuditLog({
      actor: actorName,
      role: 'Owner',
      category: 'permissions',
      action: `Applied Preset: ${label}`,
      detail: 'Updated role subsystem visibility and sensitive action guardrails.',
    });
    if (setAuditLogsState) setAuditLogsState(logs);
  };

  const handleSaveStaffPin = (staffMember) => {
    const cleaned = pinDraft.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length !== 4) {
      setPinStatusMsg({ type: 'error', text: 'PIN must be exactly 4 digits.' });
      return;
    }
    const conflict = staffDirectory.find((s) => s.id !== staffMember.id && s.pin === cleaned);
    if (conflict) {
      setPinStatusMsg({ type: 'error', text: `PIN ${cleaned} is already assigned to ${conflict.name}.` });
      return;
    }
    sound.playChime();
    const updatedDir = saveStaffMember({ ...staffMember, pin: cleaned });
    setStaffDirectory(updatedDir);
    setEditingPinId(null);
    setPinDraft('');
    setPinStatusMsg({ type: 'success', text: `Updated 4-digit PIN for ${staffMember.name}.` });
    const logs = appendAuditLog({
      actor: actorName,
      role: 'Owner',
      category: 'security',
      action: 'Updated Staff PIN',
      detail: `Changed login PIN for ${staffMember.name} (${staffMember.postTitle || staffMember.role}).`,
    });
    if (setAuditLogsState) setAuditLogsState(logs);
    setTimeout(() => setPinStatusMsg(null), 3000);
  };

  const handleToggleSuspend = (staffMember) => {
    if (staffMember.roleKey === 'owner' || staffMember.id === 'staff-0') return;
    sound.playPop();
    const nextSuspended = !staffMember.isSuspended;
    const updatedDir = saveStaffMember({ ...staffMember, isSuspended: nextSuspended });
    setStaffDirectory(updatedDir);
    const logs = appendAuditLog({
      actor: actorName,
      role: 'Owner',
      category: 'security',
      action: nextSuspended ? 'Suspended Staff Terminal Access' : 'Reactivated Staff Access',
      detail: `${staffMember.name} (${staffMember.postTitle || staffMember.role}) ${nextSuspended ? 'locked out of PIN login' : 'restored'}.`,
    });
    if (setAuditLogsState) setAuditLogsState(logs);
  };

  const handleForceLogoutAll = () => {
    sound.playChime();
    forceLogoutNonOwners(actorName);
    setAuditLogsState(getAuditLogs());
    setPinStatusMsg({ type: 'success', text: 'Broadcasted remote lockout signal to all non-owner terminals.' });
    setTimeout(() => setPinStatusMsg(null), 3500);
  };

  const filteredLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return (auditLogs || []).filter((log) => {
      if (auditCategory !== 'all' && log.category !== auditCategory) return false;
      if (!q) return true;
      return (
        (log.action || '').toLowerCase().includes(q) ||
        (log.detail || '').toLowerCase().includes(q) ||
        (log.actor || '').toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditSearch, auditCategory]);

  const handleExportAuditCsv = () => {
    const rows = [
      ['Timestamp', 'Actor', 'Role', 'Category', 'Action', 'Detail'],
      ...filteredLogs.map((l) => [
        l.timestamp,
        l.actor,
        l.role,
        l.category,
        (l.action || '').replace(/"/g, '""'),
        (l.detail || '').replace(/"/g, '""'),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flavoro-owner-audit-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadBackup = () => {
    sound.playChime();
    const payload = exportFullRmsBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flavoro-rms-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    const logs = appendAuditLog({
      actor: actorName,
      role: 'Owner',
      category: 'backup',
      action: 'Exported Full System Snapshot',
      detail: 'Downloaded complete RMS & CMS JSON backup.',
    });
    if (setAuditLogsState) setAuditLogsState(logs);
    setVaultFeedback({ type: 'success', text: 'Full RMS & Website backup downloaded.' });
    setTimeout(() => setVaultFeedback(null), 3000);
  };

  const handleRestoreBackupFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      importFullRmsBackup(parsed);
      sound.playChime();
      setStaffDirectory(getStaffDirectory());
      setSettingsDraft(getOwnerSettings());
      if (onRefreshAll) onRefreshAll();
      setVaultFeedback({ type: 'success', text: `Successfully restored backup from "${file.name}".` });
    } catch (err) {
      setVaultFeedback({ type: 'error', text: `Restore failed: ${err.message || 'Invalid JSON file'}` });
    } finally {
      e.target.value = '';
    }
  };

  const handleSelectiveReset = (scope) => {
    sound.playChime();
    selectiveResetRms(scope);
    setConfirmResetScope(null);
    setSettingsDraft(getOwnerSettings());
    setRolePermissionsState((prev) => ({ ...DEFAULT_ROLE_PERMISSIONS, ...(scope === 'permissions' ? DEFAULT_ROLE_PERMISSIONS : prev) }));
    if (onRefreshAll) onRefreshAll();
    setVaultFeedback({ type: 'success', text: `Completed reset for "${scope}".` });
    setTimeout(() => setVaultFeedback(null), 3000);
  };

  const activeLockdown = !!settingsDraft.emergencyLockdown;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Top Executive Banner */}
      <div className="bg-[#120F0D] border border-amber-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-serif font-bold text-2xl text-white">Owner Control Center</h3>
                {activeLockdown && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-[10px] font-black uppercase tracking-wider animate-pulse">
                    Emergency Lockdown Active
                  </span>
                )}
                {!settingsDraft.acceptOnlineOrders && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold uppercase">
                    Web Orders Paused
                  </span>
                )}
              </div>
              <p className="text-xs text-white/55 mt-0.5">
                Executive authority for <strong className="text-amber-400">{actorName}</strong> — manage role guardrails, staff PIN security, storefront intake, taxes/discounts, audit logs & backups.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() =>
                syncSettings(
                  { emergencyLockdown: !activeLockdown },
                  !activeLockdown ? 'Activated Emergency Lockdown' : 'Lifted Emergency Lockdown',
                  !activeLockdown ? 'Blocked non-owner terminal sign-ins.' : 'Normal staff login restored.',
                  'security'
                )
              }
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition cursor-pointer ${
                activeLockdown
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30'
                  : 'bg-red-500/15 border-red-500/35 text-red-300 hover:bg-red-500/25'
              }`}
            >
              {activeLockdown ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {activeLockdown ? 'Lift Emergency Lockdown' : 'Emergency Lockdown'}
            </button>
            <button
              onClick={handleForceLogoutAll}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 flex items-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-amber-400" />
              Lock All Staff Terminals
            </button>
          </div>
        </div>

        {/* Sub-Navigation Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-4 border-t border-white/10">
          {OWNER_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  sound.playPop();
                  setSubTab(t.id);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/20'
                    : 'bg-white/[0.03] text-white/65 border-white/10 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
          {settingsSavedBanner && (
            <span className="ml-auto text-xs font-bold text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Synced across portals
            </span>
          )}
        </div>
      </div>

      {/* =====================================================================
          1. ROLE & ACTION PERMISSIONS MATRIX
      ===================================================================== */}
      {subTab === 'permissions' && (
        <div className="space-y-6">
          <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-serif font-bold text-lg text-white">One-Click Role Presets</h4>
                <p className="text-xs text-white/50">Instantly reconfigure access levels across every non-owner role.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => applyPreset('manager_full')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 inline mr-1" /> Full Manager Power
                </button>
                <button
                  onClick={() => applyPreset('operations_only')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/15 border border-amber-500/35 text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                >
                  Operations Only
                </button>
                <button
                  onClick={() => applyPreset('lock_non_owner')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-500/15 border border-red-500/35 text-red-300 hover:bg-red-500/25 cursor-pointer"
                >
                  Freeze All Staff Access
                </button>
                <button
                  onClick={() => applyPreset('defaults')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 inline mr-1" /> Reset Defaults
                </button>
              </div>
            </div>

            {/* Subsystem Visibility Table */}
            <div className="overflow-x-auto border border-white/5 rounded-2xl">
              <table className="w-full text-left text-xs text-white/80">
                <thead className="bg-white/[0.04] text-white/55 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3.5">Subsystem Tab Access</th>
                    {ROLES.map((r) => (
                      <th key={r.key} className="p-3.5 text-center">{r.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {SUBSYSTEM_FEATURES.map((feat) => (
                    <tr key={feat.key} className="hover:bg-white/[0.02]">
                      <td className="p-3.5 font-bold text-white">{feat.label}</td>
                      {ROLES.map(({ key: roleKey }) => {
                        const isGranted = !!rolePermissions[roleKey]?.[feat.key];
                        return (
                          <td key={roleKey} className="p-3.5 text-center">
                            <button
                              onClick={() => {
                                onTogglePermission(roleKey, feat.key, isGranted);
                                const logs = appendAuditLog({
                                  actor: actorName,
                                  role: 'Owner',
                                  category: 'permissions',
                                  action: `${!isGranted ? 'Enabled' : 'Disabled'} ${feat.key}`,
                                  detail: `Role "${roleKey}" ${!isGranted ? 'granted' : 'revoked'} access to "${feat.label}".`,
                                });
                                if (setAuditLogsState) setAuditLogsState(logs);
                              }}
                              className={`w-8 h-8 rounded-xl border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                                isGranted
                                  ? 'bg-emerald-500 border-emerald-500 text-black'
                                  : 'bg-white/5 border-white/10 text-white/25 hover:border-white/30'
                              }`}
                            >
                              {isGranted ? <Check className="w-4 h-4 stroke-[3]" /> : <X className="w-3.5 h-3.5" />}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sensitive Action Guardrails */}
          <div className="bg-[#120F0D] border border-amber-500/20 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <div>
                <h4 className="font-serif font-bold text-lg text-white">Sensitive Action Guardrails</h4>
                <p className="text-xs text-white/50">Control high-risk capabilities independently from tab visibility (Owner always retains 100% access).</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-white/5 rounded-2xl">
              <table className="w-full text-left text-xs text-white/80">
                <thead className="bg-white/[0.04] text-white/55 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3.5">Restricted Capability</th>
                    {ROLES.map((r) => (
                      <th key={r.key} className="p-3.5 text-center">{r.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {ACTION_GUARDRAILS.map((guard) => (
                    <tr key={guard.key} className="hover:bg-white/[0.02]">
                      <td className="p-3.5">
                        <div className="font-bold text-white">{guard.label}</div>
                        <div className="text-[11px] text-white/45">{guard.desc}</div>
                      </td>
                      {ROLES.map(({ key: roleKey }) => {
                        const isGranted = !!rolePermissions[roleKey]?.[guard.key];
                        return (
                          <td key={roleKey} className="p-3.5 text-center">
                            <button
                              onClick={() => {
                                onTogglePermission(roleKey, guard.key, isGranted);
                                const logs = appendAuditLog({
                                  actor: actorName,
                                  role: 'Owner',
                                  category: 'permissions',
                                  action: `Guardrail ${guard.key}: ${!isGranted ? 'ALLOW' : 'BLOCK'}`,
                                  detail: `Updated "${guard.label}" for role "${roleKey}".`,
                                });
                                if (setAuditLogsState) setAuditLogsState(logs);
                              }}
                              className={`w-8 h-8 rounded-xl border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                                isGranted
                                  ? 'bg-[#FF5500] border-[#FF5500] text-white'
                                  : 'bg-white/5 border-white/10 text-white/25 hover:border-white/30'
                              }`}
                            >
                              {isGranted ? <Check className="w-4 h-4 stroke-[3]" /> : <X className="w-3.5 h-3.5" />}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          2. STAFF PINS & SECURITY VAULT
      ===================================================================== */}
      {subTab === 'security' && (
        <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-serif font-bold text-lg text-white">Staff 4-Digit PIN Vault & Terminal Access</h4>
              <p className="text-xs text-white/50">Rotate staff or owner PINs, suspend accounts immediately, and enforce terminal auto-lock.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-white/60">Auto-Lock:</span>
                <select
                  value={settingsDraft.autoLockMinutes || 0}
                  onChange={(e) =>
                    syncSettings(
                      { autoLockMinutes: Number(e.target.value) },
                      'Updated Auto-Lock Timer',
                      `Terminal inactivity timeout set to ${e.target.value === '0' ? 'Disabled' : `${e.target.value} minutes`}.`,
                      'security'
                    )
                  }
                  className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                >
                  <option value={0} className="bg-[#120F0D]">Disabled</option>
                  <option value={5} className="bg-[#120F0D]">5 Mins</option>
                  <option value={15} className="bg-[#120F0D]">15 Mins</option>
                  <option value={30} className="bg-[#120F0D]">30 Mins</option>
                </select>
              </div>
              <button
                onClick={() => setShowPins((p) => !p)}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                {showPins ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPins ? 'Mask PINs' : 'Reveal PINs'}
              </button>
            </div>
          </div>

          {pinStatusMsg && (
            <div
              className={`p-3 rounded-2xl text-xs font-bold border ${
                pinStatusMsg.type === 'error'
                  ? 'bg-red-950/40 border-red-500/40 text-red-300'
                  : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              }`}
            >
              {pinStatusMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {staffDirectory.map((member) => {
              const isOwnerRow = member.roleKey === 'owner' || member.id === 'staff-0';
              const isEditing = editingPinId === member.id;
              return (
                <div
                  key={member.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    member.isSuspended
                      ? 'bg-red-950/20 border-red-500/35'
                      : isOwnerRow
                      ? 'bg-amber-500/[0.06] border-amber-500/35'
                      : 'bg-black/40 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-11 h-11 rounded-xl object-cover border border-white/10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-white truncate">{member.name}</span>
                        {isOwnerRow && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-white/50 truncate">
                        {member.postTitle || member.role} {member.isRider ? '• Rider' : ''}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                        member.isSuspended
                          ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                      }`}
                    >
                      {member.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </div>

                  {/* PIN Edit Row */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5 w-full">
                        <input
                          type="text"
                          maxLength={4}
                          value={pinDraft}
                          onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                          placeholder="4-digit PIN"
                          className="w-24 px-2.5 py-1.5 rounded-lg bg-black/70 border border-amber-500/50 text-white font-mono text-xs focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveStaffPin(member)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-bold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingPinId(null);
                            setPinDraft('');
                          }}
                          className="px-2 py-1.5 rounded-lg bg-white/5 text-white/60 text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="text-xs">
                          <span className="text-white/45 mr-2">PIN:</span>
                          <span className="font-mono font-bold text-amber-400 tracking-widest">
                            {showPins ? member.pin : '••••'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingPinId(member.id);
                              setPinDraft(member.pin || '');
                              setPinStatusMsg(null);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-white cursor-pointer"
                          >
                            Change PIN
                          </button>
                          {!isOwnerRow && (
                            <button
                              onClick={() => handleToggleSuspend(member)}
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                                member.isSuspended
                                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                  : 'bg-red-500/15 border-red-500/35 text-red-300'
                              }`}
                              title={member.isSuspended ? 'Restore Access' : 'Suspend Account'}
                            >
                              {member.isSuspended ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                              {member.isSuspended ? 'Restore' : 'Suspend'}
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          3. STOREFRONT & SERVICE MASTER SWITCHES
      ===================================================================== */}
      {subTab === 'operations' && (
        <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-6 shadow-xl">
          <div>
            <h4 className="font-serif font-bold text-lg text-white">Storefront & Restaurant Service Switches</h4>
            <p className="text-xs text-white/50">Control what ordering and booking channels are live on the Public Website (`:3000`) and RMS (`:3001`).</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                key: 'acceptOnlineOrders',
                title: 'Online Delivery & Pickup',
                desc: 'Allow customers on the public website to place new online orders.',
              },
              {
                key: 'acceptTableBookings',
                title: 'Online Table Reservations',
                desc: 'Allow guests to submit web booking requests via Book a Table.',
              },
              {
                key: 'dineInOpen',
                title: 'Dine-In Floor Service',
                desc: 'Enable new dine-in table tickets across waiter POS stations.',
              },
              {
                key: 'counterPosOpen',
                title: 'Counter Takeaway POS',
                desc: 'Enable walk-in counter takeaway ticket logging.',
              },
              {
                key: 'riderDispatchEnabled',
                title: 'Rider Dispatch Broadcast',
                desc: 'Push Ready delivery orders to the Rider Portal queue (`:3002`).',
              },
              {
                key: 'requireCancelReason',
                title: 'Mandatory Cancel Notes',
                desc: 'Require staff to log a reason before cancelling active orders.',
              },
            ].map((item) => {
              const enabled = !!settingsDraft[item.key];
              return (
                <div
                  key={item.key}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                    enabled ? 'bg-emerald-950/15 border-emerald-500/30' : 'bg-red-950/15 border-red-500/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-white">{item.title}</span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                          enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {enabled ? 'LIVE' : 'PAUSED'}
                      </span>
                    </div>
                    <p className="text-xs text-white/50 mt-1.5">{item.desc}</p>
                  </div>
                  <button
                    onClick={() =>
                      syncSettings(
                        { [item.key]: !enabled },
                        `${!enabled ? 'Enabled' : 'Paused'} ${item.title}`,
                        `Owner switched "${item.title}" to ${!enabled ? 'LIVE' : 'PAUSED'}.`
                      )
                    }
                    className={`w-full py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      enabled
                        ? 'bg-red-500/15 border-red-500/35 text-red-300 hover:bg-red-500/25'
                        : 'bg-emerald-500 border-emerald-500 text-black hover:bg-emerald-400'
                    }`}
                  >
                    {enabled ? 'Pause Channel' : 'Resume Channel'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Maintenance Notice & Operating Hours */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/70 block">Website Pause / Maintenance Banner Notice</label>
              <textarea
                rows={2}
                value={settingsDraft.maintenanceNotice || ''}
                onChange={(e) => setSettingsDraft((p) => ({ ...p, maintenanceNotice: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-amber-500 focus:outline-none"
                placeholder="Shown on Website Checkout or Booking modal when paused..."
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-white/70 block mb-1.5">Opening Time</label>
                <input
                  type="text"
                  value={settingsDraft.openTime || ''}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, openTime: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-white/70 block mb-1.5">Closing Time</label>
                <input
                  type="text"
                  value={settingsDraft.closeTime || ''}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, closeTime: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-white/70 block mb-1.5">Owner Escalation Phone</label>
                <input
                  type="text"
                  value={settingsDraft.ownerNotificationPhone || ''}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, ownerNotificationPhone: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() =>
                syncSettings(
                  {
                    maintenanceNotice: settingsDraft.maintenanceNotice,
                    openTime: settingsDraft.openTime,
                    closeTime: settingsDraft.closeTime,
                    ownerNotificationPhone: settingsDraft.ownerNotificationPhone,
                  },
                  'Saved Storefront Hours & Maintenance Notice',
                  `Hours ${settingsDraft.openTime}–${settingsDraft.closeTime}`
                )
              }
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save Operations Settings
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          4. FINANCIAL, TAX, DELIVERY & DISCOUNT RULES
      ===================================================================== */}
      {subTab === 'finance' && (
        <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-6 shadow-xl">
          <div>
            <h4 className="font-serif font-bold text-lg text-white">Pricing, Tax, Delivery & Discount Authority</h4>
            <p className="text-xs text-white/50">Control GST tax calculation, delivery charges, and maximum staff discount caps across checkout and POS.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <label className="text-xs font-bold text-white/70 block">Sales Tax / GST Rate (%)</label>
              <input
                type="number"
                min={0}
                max={50}
                step={0.5}
                value={settingsDraft.taxRate ?? 16}
                onChange={(e) => setSettingsDraft((p) => ({ ...p, taxRate: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-sm font-mono font-bold text-white focus:border-amber-500 focus:outline-none"
              />
              <p className="text-[11px] text-white/40">Used in checkout, Z-Reports & net profit estimates.</p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <label className="text-xs font-bold text-white/70 block">Dine-In Service Charge (%)</label>
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={settingsDraft.serviceChargeRate ?? 0}
                onChange={(e) => setSettingsDraft((p) => ({ ...p, serviceChargeRate: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-sm font-mono font-bold text-white focus:border-amber-500 focus:outline-none"
              />
              <p className="text-[11px] text-white/40">Applied automatically to physical dining bills if &gt; 0.</p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <label className="text-xs font-bold text-white/70 block">Currency Display Symbol</label>
              <select
                value={settingsDraft.currencySymbol || '$'}
                onChange={(e) => setSettingsDraft((p) => ({ ...p, currencySymbol: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-sm font-bold text-white focus:border-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="$" className="bg-[#120F0D]">$ (USD)</option>
                <option value="Rs." className="bg-[#120F0D]">Rs. (PKR)</option>
                <option value="PKR " className="bg-[#120F0D]">PKR</option>
              </select>
              <p className="text-[11px] text-white/40">Reference currency label for financial summaries.</p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <label className="text-xs font-bold text-white/70 block">Flat Delivery Fee</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={settingsDraft.deliveryFee ?? 0}
                onChange={(e) => setSettingsDraft((p) => ({ ...p, deliveryFee: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-sm font-mono font-bold text-white focus:border-amber-500 focus:outline-none"
              />
              <p className="text-[11px] text-white/40">Added to online delivery orders below free-delivery threshold.</p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <label className="text-xs font-bold text-white/70 block">Free Delivery Threshold</label>
              <input
                type="number"
                min={0}
                step={1}
                value={settingsDraft.freeDeliveryAbove ?? 50}
                onChange={(e) => setSettingsDraft((p) => ({ ...p, freeDeliveryAbove: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-sm font-mono font-bold text-white focus:border-amber-500 focus:outline-none"
              />
              <p className="text-[11px] text-white/40">Orders at or above this subtotal ship free.</p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <label className="text-xs font-bold text-white/70 block">Max Non-Owner Discount Cap (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={settingsDraft.maxStaffDiscountPct ?? 10}
                onChange={(e) => setSettingsDraft((p) => ({ ...p, maxStaffDiscountPct: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-sm font-mono font-bold text-white focus:border-amber-500 focus:outline-none"
              />
              <p className="text-[11px] text-white/40">Maximum % discount managers/staff can grant without Owner.</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/[0.06] border border-amber-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-amber-300">High-Value Bill Owner Alert Threshold</div>
              <div className="text-[11px] text-white/55">Flag any single order above this amount for Owner review in the audit log.</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/60 font-mono">{settingsDraft.currencySymbol || '$'}</span>
              <input
                type="number"
                min={0}
                value={settingsDraft.requireOwnerApprovalOverAmount ?? 250}
                onChange={(e) => setSettingsDraft((p) => ({ ...p, requireOwnerApprovalOverAmount: Number(e.target.value) }))}
                className="w-28 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-sm font-mono font-bold text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Auto-Apply GST + Custom Saved Charge Templates */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <h5 className="text-sm font-bold text-white">Billing Charges & Tax Templates (GST, Packaging, Surcharges)</h5>
                <p className="text-[11px] text-white/50">Create saved charge presets that appear in every Online & Physical order bill or auto-apply on checkout.</p>
              </div>
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 cursor-pointer text-xs font-bold text-emerald-300">
                <input
                  type="checkbox"
                  checked={!!settingsDraft.autoApplyGst}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSettingsDraft((p) => ({ ...p, autoApplyGst: checked }));
                    syncSettings(
                      { autoApplyGst: checked },
                      checked ? 'Enabled Auto-GST on New Orders' : 'Disabled Auto-GST on New Orders',
                      `GST ${settingsDraft.taxRate ?? 16}% auto-apply ${checked ? 'enabled' : 'disabled'}.`
                    );
                  }}
                  className="w-4 h-4 accent-emerald-400"
                />
                <span>Auto-Apply GST ({settingsDraft.taxRate ?? 16}%) on New Orders</span>
              </label>
            </div>

            <div className="space-y-2">
              {(settingsDraft.chargeTemplates || DEFAULT_CHARGE_TEMPLATES).map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-[160px]">
                    <span className="font-bold text-white">{tpl.label}</span>
                    <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[10px] text-[#FFA000]">
                      {tpl.type === 'pct' ? `${tpl.value}%` : `${settingsDraft.currencySymbol || '$'}${tpl.value}`}
                    </span>
                    <span className="text-[10px] text-white/45 uppercase">{tpl.appliesTo || 'all'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 text-[11px] text-white/75 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!tpl.enabledByDefault}
                        onChange={(e) => {
                          const updatedTpls = (settingsDraft.chargeTemplates || DEFAULT_CHARGE_TEMPLATES).map((item) =>
                            item.id === tpl.id ? { ...item, enabledByDefault: e.target.checked } : item
                          );
                          setSettingsDraft((p) => ({ ...p, chargeTemplates: updatedTpls }));
                          syncSettings(
                            { chargeTemplates: updatedTpls },
                            `Updated Charge Preset: ${tpl.label}`,
                            `Auto-apply set to ${e.target.checked}.`
                          );
                        }}
                        className="accent-amber-400"
                      />
                      <span>Auto-Apply</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const updatedTpls = (settingsDraft.chargeTemplates || DEFAULT_CHARGE_TEMPLATES).filter((item) => item.id !== tpl.id);
                        setSettingsDraft((p) => ({ ...p, chargeTemplates: updatedTpls }));
                        syncSettings({ chargeTemplates: updatedTpls }, `Removed Charge Preset`, tpl.label);
                      }}
                      className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer"
                      title="Delete Charge Preset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2">
              <input
                type="text"
                value={newTplLabel}
                onChange={(e) => setNewTplLabel(e.target.value)}
                placeholder="New charge name (e.g. City Tax, Box Fee)..."
                className="sm:col-span-4 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
              <select
                value={newTplType}
                onChange={(e) => setNewTplType(e.target.value)}
                className="sm:col-span-2 bg-black/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-amber-300"
              >
                <option value="fixed" className="bg-[#120F0D]">Fixed ({settingsDraft.currencySymbol || '$'})</option>
                <option value="pct" className="bg-[#120F0D]">Percent (%)</option>
              </select>
              <input
                type="number"
                min={0}
                step="0.5"
                value={newTplVal}
                onChange={(e) => setNewTplVal(e.target.value)}
                placeholder="Value"
                className="sm:col-span-2 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-white"
              />
              <select
                value={newTplScope}
                onChange={(e) => setNewTplScope(e.target.value)}
                className="sm:col-span-2 bg-black/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white"
              >
                <option value="all" className="bg-[#120F0D]">All Orders</option>
                <option value="dine_in" className="bg-[#120F0D]">Dine-In Only</option>
                <option value="online_delivery" className="bg-[#120F0D]">Delivery Only</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  const lbl = newTplLabel.trim();
                  const val = Number(newTplVal);
                  if (!lbl || Number.isNaN(val) || val < 0) return;
                  const nextList = [
                    ...(settingsDraft.chargeTemplates || DEFAULT_CHARGE_TEMPLATES),
                    {
                      id: `tpl-${Date.now().toString(36)}`,
                      label: lbl,
                      type: newTplType,
                      value: val,
                      appliesTo: newTplScope,
                      enabledByDefault: false,
                    },
                  ];
                  setSettingsDraft((p) => ({ ...p, chargeTemplates: nextList }));
                  syncSettings({ chargeTemplates: nextList }, `Added Charge Preset: ${lbl}`, `${newTplType === 'pct' ? `${val}%` : val} (${newTplScope})`);
                  setNewTplLabel('');
                  setNewTplVal('');
                }}
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black cursor-pointer"
              >
                + Add Preset
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() =>
                syncSettings(
                  {
                    taxRate: Number(settingsDraft.taxRate) || 0,
                    autoApplyGst: Boolean(settingsDraft.autoApplyGst),
                    serviceChargeRate: Number(settingsDraft.serviceChargeRate) || 0,
                    deliveryFee: Number(settingsDraft.deliveryFee) || 0,
                    freeDeliveryAbove: Number(settingsDraft.freeDeliveryAbove) || 0,
                    currencySymbol: settingsDraft.currencySymbol || '$',
                    maxStaffDiscountPct: Number(settingsDraft.maxStaffDiscountPct) || 0,
                    requireOwnerApprovalOverAmount: Number(settingsDraft.requireOwnerApprovalOverAmount) || 0,
                  },
                  'Updated Financial & Tax Rules',
                  `Tax: ${settingsDraft.taxRate}%, Delivery: ${settingsDraft.deliveryFee}, Free >= ${settingsDraft.freeDeliveryAbove}, Max Discount: ${settingsDraft.maxStaffDiscountPct}%`
                )
              }
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save Financial Governance
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          5. OWNER ACTIVITY AUDIT LOG
      ===================================================================== */}
      {subTab === 'audit' && (
        <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-5 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h4 className="font-serif font-bold text-lg text-white">Real-Time Owner Activity Audit Trail</h4>
              <p className="text-xs text-white/50">Tracks PIN changes, permission edits, deletions, lockouts, and settings updates.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search audit log..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
                />
              </div>
              <select
                value={auditCategory}
                onChange={(e) => setAuditCategory(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white cursor-pointer"
              >
                <option value="all" className="bg-[#120F0D]">All Categories</option>
                <option value="security" className="bg-[#120F0D]">Security & PINs</option>
                <option value="permissions" className="bg-[#120F0D]">Permissions</option>
                <option value="settings" className="bg-[#120F0D]">Settings</option>
                <option value="orders" className="bg-[#120F0D]">Orders & Finance</option>
                <option value="backup" className="bg-[#120F0D]">Backups</option>
                <option value="danger" className="bg-[#120F0D]">Resets & Deletions</option>
              </select>
              <button
                onClick={handleExportAuditCsv}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" /> CSV
              </button>
              <button
                onClick={() => {
                  clearAuditLogs();
                  if (setAuditLogsState) setAuditLogsState([]);
                }}
                className="px-3 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-xs font-bold text-red-300 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-white/5 rounded-2xl max-h-[420px] overflow-y-auto">
            <table className="w-full text-left text-xs text-white/80">
              <thead className="bg-white/[0.04] text-white/50 uppercase font-mono text-[10px] sticky top-0">
                <tr>
                  <th className="p-3">Time</th>
                  <th className="p-3">Actor</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-white/40">No audit entries matching your filter.</td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.02]">
                      <td className="p-3 font-mono text-[11px] text-white/55 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="p-3 font-bold text-white whitespace-nowrap">{log.actor}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] uppercase font-bold text-amber-300">
                          {log.category}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-white">{log.action}</td>
                      <td className="p-3 text-white/60">{log.detail}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          6. BACKUP VAULT & SAFE SELECTIVE RESETS
      ===================================================================== */}
      {subTab === 'vault' && (
        <div className="space-y-6">
          {vaultFeedback && (
            <div
              className={`p-4 rounded-2xl text-xs font-bold border ${
                vaultFeedback.type === 'error'
                  ? 'bg-red-950/40 border-red-500/40 text-red-300'
                  : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              }`}
            >
              {vaultFeedback.text}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#120F0D] border border-emerald-500/25 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-lg text-white">Export Full RMS Snapshot</h4>
                  <p className="text-xs text-white/50">Orders, Bookings, Floorplan, Payroll, Expenses, Website CMS, Staff & Settings.</p>
                </div>
              </div>
              <button
                onClick={handleDownloadBackup}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Complete JSON Backup
              </button>
            </div>

            <div className="bg-[#120F0D] border border-blue-500/25 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-lg text-white">Restore From Backup File</h4>
                  <p className="text-xs text-white/50">Upload a previously exported `.json` snapshot and sync across all 3 portals.</p>
                </div>
              </div>
              <input
                ref={restoreInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleRestoreBackupFile}
                className="hidden"
              />
              <button
                onClick={() => restoreInputRef.current?.click()}
                className="w-full py-3 rounded-xl bg-blue-500 hover:bg-blue-400 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Choose JSON Snapshot to Restore
              </button>
            </div>
          </div>

          <div className="bg-[#120F0D] border border-red-500/25 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-red-400">
              <AlertTriangle className="w-5 h-5" />
              <h4 className="font-serif font-bold text-lg text-white">Scoped Reset Controls (Owner Confirmation Required)</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                { scope: 'permissions', label: 'Reset Role Permissions', danger: false },
                { scope: 'owner_settings', label: 'Reset Store Rules & Tax', danger: false },
                { scope: 'cms', label: 'Reset Website CMS', danger: true },
                { scope: 'orders', label: 'Clear All Orders', danger: true },
                { scope: 'reservations', label: 'Clear All Bookings', danger: true },
              ].map((item) => {
                const armed = confirmResetScope === item.scope;
                return (
                  <div key={item.scope} className="p-3.5 rounded-2xl bg-black/50 border border-white/10 flex flex-col justify-between gap-3">
                    <span className="text-xs font-bold text-white">{item.label}</span>
                    {armed ? (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleSelectiveReset(item.scope)}
                          className="flex-1 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmResetScope(null)}
                          className="px-2 py-1.5 rounded-lg bg-white/10 text-white/70 text-[11px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmResetScope(item.scope)}
                        className={`w-full py-2 rounded-xl text-[11px] font-bold border cursor-pointer ${
                          item.danger
                            ? 'bg-red-500/15 border-red-500/35 text-red-300 hover:bg-red-500/25'
                            : 'bg-white/5 border-white/10 text-white/75 hover:bg-white/10'
                        }`}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          7. MENU STOCK & KITCHEN CUTOFF CONTROLS
      ===================================================================== */}
      {subTab === 'menu_stock' && (
        <div className="space-y-6">
          <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-serif font-bold text-lg text-white">Dish Availability & Kitchen Prep Rules</h4>
                <p className="text-xs text-white/50">Instantly mark any dish Sold Out / Available across the Public Website & Physical POS.</p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={dishStockSearch}
                  onChange={(e) => setDishStockSearch(e.target.value)}
                  placeholder="Filter menu dishes..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-3 border-b border-white/10">
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                <label className="text-[11px] font-bold text-white/70 block">Est. Prep / Delivery Time (Mins)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={5}
                    max={120}
                    value={settingsDraft.prepTimeMinutes ?? 25}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, prepTimeMinutes: Number(e.target.value) }))}
                    className="w-24 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      syncSettings(
                        { prepTimeMinutes: Number(settingsDraft.prepTimeMinutes) || 25 },
                        'Updated Est. Prep Time',
                        `Prep time set to ${settingsDraft.prepTimeMinutes} minutes.`
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                <label className="text-[11px] font-bold text-white/70 block">Happy Hour Discount (%)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={settingsDraft.happyHourDiscountPct ?? 0}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, happyHourDiscountPct: Number(e.target.value) }))}
                    className="w-24 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      syncSettings(
                        { happyHourDiscountPct: Number(settingsDraft.happyHourDiscountPct) || 0 },
                        'Updated Happy Hour Discount',
                        `Storewide happy hour promo set to ${settingsDraft.happyHourDiscountPct}%.`
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                <label className="text-[11px] font-bold text-white/70 block">Low-Stock Raw Ingredient Threshold</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={settingsDraft.lowStockAlertThreshold ?? 5}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, lowStockAlertThreshold: Number(e.target.value) }))}
                    className="w-24 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      syncSettings(
                        { lowStockAlertThreshold: Number(settingsDraft.lowStockAlertThreshold) || 5 },
                        'Updated Low-Stock Alert',
                        `Alert threshold set to ${settingsDraft.lowStockAlertThreshold} units.`
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-bold cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {MENU_ITEMS.filter((d) =>
                !dishStockSearch.trim() ? true : d.name.toLowerCase().includes(dishStockSearch.trim().toLowerCase())
              ).map((dish) => {
                const isSoldOut = inventory?.[dish.id] === false;
                return (
                  <div
                    key={dish.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                      isSoldOut ? 'bg-red-950/25 border-red-500/35' : 'bg-black/40 border-white/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-xs text-white truncate block">{dish.name}</span>
                      <span className="text-[10px] font-mono text-[#FFA000]">${dish.price} • {dish.category}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playPop();
                        const nextInv = toggleDishStock(dish.id);
                        if (setInventory) setInventory(nextInv);
                        appendAuditLog({
                          actor: actorName,
                          role: 'Owner',
                          category: 'settings',
                          action: isSoldOut ? `Restored Dish: ${dish.name}` : `Marked Sold Out: ${dish.name}`,
                          detail: `Website & POS stock updated.`,
                        });
                        if (setAuditLogsState) setAuditLogsState(getAuditLogs());
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase cursor-pointer shrink-0 ${
                        isSoldOut ? 'bg-red-500 text-white' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                      }`}
                    >
                      {isSoldOut ? 'Sold Out' : 'In Stock ✓'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {rawIngredients.length > 0 && (
            <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-3">
              <h4 className="font-serif font-bold text-base text-white">Raw Ingredients Inventory Quick Restock</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {rawIngredients.map((ing) => {
                  const low = Number(ing.stock) <= Number(settingsDraft.lowStockAlertThreshold ?? ing.threshold ?? 5);
                  return (
                    <div
                      key={ing.id}
                      className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${
                        low ? 'bg-red-950/20 border-red-500/40' : 'bg-black/40 border-white/10'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-white block">{ing.name}</span>
                        <span className={`text-xs font-mono font-bold ${low ? 'text-red-300' : 'text-emerald-300'}`}>
                          {ing.stock} {ing.unit}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          const nextRaw = restockIngredient(ing.id, 10);
                          if (setRawIngredients) setRawIngredients(nextRaw);
                        }}
                        className="py-1.5 rounded-lg bg-white/10 hover:bg-emerald-500 hover:text-black text-[11px] font-bold text-white cursor-pointer transition"
                      >
                        + Restock 10 {ing.unit}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          8. DAILY TARGETS & LIVE TERMINAL BROADCAST
      ===================================================================== */}
      {subTab === 'targets_broadcast' && (
        <div className="space-y-6">
          {/* Live Daily Targets */}
          {(() => {
            const validOrders = (orders || []).filter((o) => o.status !== 'cancelled');
            const todayRev = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
            const revTarget = Math.max(1, Number(settingsDraft.dailyRevenueTarget || 1500));
            const ordTarget = Math.max(1, Number(settingsDraft.dailyOrdersTarget || 30));
            const revPct = Math.min(100, Math.round((todayRev / revTarget) * 100));
            const ordPct = Math.min(100, Math.round((validOrders.length / ordTarget) * 100));
            const cur = settingsDraft.currencySymbol || '$';

            return (
              <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-5 shadow-xl">
                <div className="flex items-center gap-2.5">
                  <Target className="w-5 h-5 text-amber-400" />
                  <div>
                    <h4 className="font-serif font-bold text-lg text-white">Daily Revenue & Order Targets</h4>
                    <p className="text-xs text-white/50">Track daily restaurant performance goals in real time.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white/75">Revenue Progress</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {cur}{todayRev.toFixed(0)} / {cur}{revTarget} ({revPct}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#FF5500] to-emerald-400 transition-all" style={{ width: `${revPct}%` }} />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-white/50">Target ({cur}):</label>
                      <input
                        type="number"
                        min={100}
                        value={settingsDraft.dailyRevenueTarget ?? 1500}
                        onChange={(e) => setSettingsDraft((p) => ({ ...p, dailyRevenueTarget: Number(e.target.value) }))}
                        className="w-28 px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white/75">Order Volume Progress</span>
                      <span className="font-mono font-bold text-amber-300">
                        {validOrders.length} / {ordTarget} orders ({ordPct}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-500 to-cyan-400 transition-all" style={{ width: `${ordPct}%` }} />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-white/50">Target Orders:</label>
                      <input
                        type="number"
                        min={1}
                        value={settingsDraft.dailyOrdersTarget ?? 30}
                        onChange={(e) => setSettingsDraft((p) => ({ ...p, dailyOrdersTarget: Number(e.target.value) }))}
                        className="w-28 px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      syncSettings(
                        {
                          dailyRevenueTarget: Number(settingsDraft.dailyRevenueTarget) || 1500,
                          dailyOrdersTarget: Number(settingsDraft.dailyOrdersTarget) || 30,
                        },
                        'Updated Daily Targets',
                        `Targets set to ${cur}${settingsDraft.dailyRevenueTarget} / ${settingsDraft.dailyOrdersTarget} orders.`
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black cursor-pointer"
                  >
                    Save Daily Targets
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Live Owner Shift Announcement Broadcast */}
          <div className="bg-[#120F0D] border border-amber-500/30 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5">
              <Megaphone className="w-5 h-5 text-amber-400" />
              <div>
                <h4 className="font-serif font-bold text-lg text-white">Broadcast Notice to All Staff & Rider Terminals</h4>
                <p className="text-xs text-white/50">Pin an urgent shift announcement across RMS (`:3001`) and the Rider App (`:3002`).</p>
              </div>
            </div>

            <textarea
              rows={2}
              value={settingsDraft.ownerAnnouncement || ''}
              onChange={(e) => setSettingsDraft((p) => ({ ...p, ownerAnnouncement: e.target.value }))}
              placeholder="e.g. VIP Wedding Family Dinner at 8:30 PM — keep BBQ grill & riders standby!"
              className="w-full p-3.5 rounded-2xl bg-black/60 border border-white/15 text-xs text-white focus:border-amber-500 focus:outline-none"
            />

            <div className="flex flex-wrap gap-1.5">
              {[
                'VIP Party Tonight — Keep BBQ & Hearth Priority!',
                'Rush Hour Active — Confirm Phone Orders Fast!',
                'Riders: Verify COD Cash & Change Before Leaving Gate!',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSettingsDraft((p) => ({ ...p, ownerAnnouncement: preset }))}
                  className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-white/75 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() =>
                  syncSettings(
                    { ownerAnnouncement: '', ownerAnnouncementAt: '' },
                    'Cleared Owner Broadcast',
                    'Removed shift announcement banner from terminals.'
                  )
                }
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white/70 cursor-pointer"
              >
                Clear Banner
              </button>
              <button
                type="button"
                onClick={() =>
                  syncSettings(
                    {
                      ownerAnnouncement: (settingsDraft.ownerAnnouncement || '').trim(),
                      ownerAnnouncementAt: new Date().toISOString(),
                    },
                    'Published Owner Shift Broadcast',
                    settingsDraft.ownerAnnouncement || ''
                  )
                }
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#FF5500] to-amber-500 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Megaphone className="w-3.5 h-3.5" /> Broadcast Live Now
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
