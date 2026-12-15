import React, { useState, useEffect } from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  DollarSign,
  Star,
  Calendar,
  Award,
  UserPlus,
  Edit3,
  Trash2,
  Check,
  X,
  RotateCcw,
  FileText,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  GraduationCap,
  ShieldAlert,
  UserCheck,
  MessageSquare,
} from 'lucide-react';
import {
  getStaffDirectory,
  saveStaffMember,
  deleteStaffMember,
  getAttendanceRecords,
  markStaffAttendance,
  deleteAttendanceRecord,
  getStaffBehaviorLogs,
  addStaffBehaviorLog,
  editStaffBehaviorLog,
  deleteStaffBehaviorLog,
  updateStaffPayrollRecord,
  deleteStaffPayrollRecord,
  toggleStaffClock,
} from '../../services/restaurantStore';
import MediaDropzone from './MediaDropzone';
import { sound } from '../../utils/audio';

const ATTENDANCE_STATUSES = [
  { id: 'present', label: 'Present', badge: 'bg-emerald-500 text-black' },
  { id: 'absent', label: 'Absent', badge: 'bg-red-500 text-white' },
  { id: 'on_leave', label: 'On Leave', badge: 'bg-blue-500 text-white' },
  { id: 'late', label: 'Late', badge: 'bg-amber-400 text-black' },
  { id: 'half_day', label: 'Half Day', badge: 'bg-purple-500 text-white' },
];

const EMPTY_EMP_FORM = {
  name: '',
  postTitle: '',
  role: 'Staff',
  pin: '4444',
  phone: '',
  email: '',
  cnic: '',
  address: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  joiningDate: new Date().toISOString().split('T')[0],
  bio: '',
  skillsText: '',
  experience: '',
  education: '',
  vehicle: '',
  vehiclePlate: '',
  licenseNumber: '',
  deliveryZones: '',
  isRider: false,
  baseRate: '1200',
  shiftStart: '12:00 PM',
  shiftEnd: '10:00 PM',
  avatar: '',
};

const QUICK_POST_SUGGESTIONS = [
  'Delivery Rider',
  'Waiter / Server',
  'Tandoor Master',
  'Head Chef',
  'BBQ Helper',
  'Cashier',
  'Receptionist',
  'Dishwasher',
  'Cleaner / Steward',
  'Security Guard',
];

export default function StaffManagementTab({
  currentStaff,
  clockRecords,
  setClockRecords,
  staffPayroll,
  setStaffPayrollState,
}) {
  const [subTab, setSubTab] = useState('attendance'); // 'attendance' | 'worktime' | 'salary' | 'behavior' | 'profiles'
  const [selectedProfileId, setSelectedProfileId] = useState('staff-0');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [directory, setDirectory] = useState(() => getStaffDirectory());
  const [attendance, setAttendance] = useState(() => getAttendanceRecords());
  const [behaviorLogs, setBehaviorLogs] = useState(() => getStaffBehaviorLogs());

  // Add / Edit Employee State
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [newEmp, setNewEmp] = useState(EMPTY_EMP_FORM);

  // Inline Behavior Evaluation Edit State
  const [editingBehaviorId, setEditingBehaviorId] = useState(null);
  const [behaviorDraft, setBehaviorDraft] = useState({
    hospitalityScore: 5,
    speedScore: 5,
    disciplineScore: 5,
    tablesServed: 10,
    note: '',
  });

  // Behavior Evaluation Form
  const [evalForm, setEvalForm] = useState({
    staffId: 'staff-3',
    hospitalityScore: 5,
    speedScore: 5,
    disciplineScore: 5,
    tablesServed: 15,
    note: '',
  });

  useEffect(() => {
    setDirectory(getStaffDirectory());
    setAttendance(getAttendanceRecords());
    setBehaviorLogs(getStaffBehaviorLogs());
  }, []);

  const getAttForStaff = (staffId) => {
    return (
      attendance.find((a) => a.staffId === staffId && a.date === selectedDate) || {
        staffId,
        date: selectedDate,
        status: 'present',
        checkIn: '12:00 PM',
        checkOut: '',
        hoursWorked: 8,
        overtimeHours: 0,
        note: '',
      }
    );
  };

  const handleMarkStatus = (staffId, status) => {
    sound.playPop();
    const updated = markStaffAttendance(staffId, selectedDate, { status });
    setAttendance(updated);
  };

  const handleUpdateAttField = (staffId, field, value) => {
    const updated = markStaffAttendance(staffId, selectedDate, { [field]: value });
    setAttendance(updated);
  };

  const handleSaveEmployee = (e) => {
    e.preventDefault();
    if (!newEmp.name.trim()) return;
    sound.playChime();
    const roleKey = newEmp.role.toLowerCase();
    const cleanPost = newEmp.postTitle.trim() || newEmp.role;
    const isRiderPost = Boolean(newEmp.isRider || cleanPost.toLowerCase().includes('rider'));
    const targetId = editingStaffId || `staff-${Date.now().toString().slice(-4)}`;
    const existingMember = editingStaffId ? directory.find((s) => s.id === editingStaffId) : null;
    const skillsArray = (newEmp.skillsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const updatedDir = saveStaffMember({
      id: targetId,
      name: newEmp.name.trim(),
      postTitle: cleanPost,
      role: newEmp.role,
      roleKey,
      pin: newEmp.pin || existingMember?.pin || '4444',
      phone: newEmp.phone.trim(),
      email: newEmp.email.trim(),
      cnic: newEmp.cnic.trim(),
      address: newEmp.address.trim(),
      emergencyContactName: newEmp.emergencyContactName.trim(),
      emergencyContactPhone: newEmp.emergencyContactPhone.trim(),
      joiningDate: newEmp.joiningDate || existingMember?.joiningDate || new Date().toISOString().split('T')[0],
      bio: newEmp.bio.trim(),
      skills: skillsArray,
      experience: newEmp.experience.trim(),
      education: newEmp.education.trim(),
      vehicle: newEmp.vehicle.trim(),
      vehiclePlate: newEmp.vehiclePlate.trim(),
      licenseNumber: newEmp.licenseNumber.trim(),
      deliveryZones: newEmp.deliveryZones.trim(),
      hotBagVerified: existingMember?.hotBagVerified ?? isRiderPost,
      isRider: isRiderPost,
      avatar:
        newEmp.avatar ||
        existingMember?.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    });
    setDirectory(updatedDir);
    const updatedPay = updateStaffPayrollRecord(targetId, {
      id: targetId,
      name: newEmp.name.trim(),
      role: newEmp.role,
      postTitle: cleanPost,
      salaryType: 'monthly',
      baseRate: Number(newEmp.baseRate) || 1200,
      shiftStart: newEmp.shiftStart || '12:00 PM',
      shiftEnd: newEmp.shiftEnd || '10:00 PM',
      ...(editingStaffId
        ? {}
        : {
            overtimeBonus: 0,
            leaveDeduction: 0,
            advances: 0,
            tipShare: 0,
            isPaid: false,
            breakMins: 30,
          }),
    });
    setStaffPayrollState(updatedPay);
    setNewEmp(EMPTY_EMP_FORM);
    setEditingStaffId(null);
    setShowAddStaff(false);
  };

  const handleStartEditStaff = (st) => {
    sound.playPop();
    const payInfo = staffPayroll.find((p) => p.id === st.id) || {};
    setEditingStaffId(st.id);
    setNewEmp({
      name: st.name || '',
      postTitle: st.postTitle || st.role || '',
      role: st.role || 'Staff',
      pin: st.pin || '4444',
      phone: st.phone || '',
      email: st.email || '',
      cnic: st.cnic || '',
      address: st.address || '',
      emergencyContactName: st.emergencyContactName || '',
      emergencyContactPhone: st.emergencyContactPhone || '',
      joiningDate: st.joiningDate || '',
      bio: st.bio || '',
      skillsText: Array.isArray(st.skills) ? st.skills.join(', ') : (st.skills || ''),
      experience: st.experience || '',
      education: st.education || '',
      vehicle: st.vehicle || '',
      vehiclePlate: st.vehiclePlate || '',
      licenseNumber: st.licenseNumber || '',
      deliveryZones: st.deliveryZones || '',
      isRider: Boolean(st.isRider || (st.postTitle || '').toLowerCase().includes('rider')),
      baseRate: String(payInfo.baseRate ?? 1200),
      shiftStart: payInfo.shiftStart || '12:00 PM',
      shiftEnd: payInfo.shiftEnd || '10:00 PM',
      avatar: st.avatar || '',
    });
    setShowAddStaff(true);
  };

  const handleDeleteStaff = (staffId) => {
    if (staffId === currentStaff?.id) return;
    sound.playPop();
    setDirectory(deleteStaffMember(staffId));
    setStaffPayrollState(deleteStaffPayrollRecord(staffId));
    if (editingStaffId === staffId) {
      setEditingStaffId(null);
      setShowAddStaff(false);
      setNewEmp(EMPTY_EMP_FORM);
    }
  };

  const handleSubmitBehavior = (e) => {
    e.preventDefault();
    if (!evalForm.note.trim()) return;
    sound.playChime();
    const emp = directory.find((s) => s.id === evalForm.staffId) || directory[0];
    const updated = addStaffBehaviorLog({
      staffId: emp.id,
      staffName: emp.name,
      role: emp.role,
      hospitalityScore: Number(evalForm.hospitalityScore),
      speedScore: Number(evalForm.speedScore),
      disciplineScore: Number(evalForm.disciplineScore),
      tablesServed: Number(evalForm.tablesServed),
      note: evalForm.note.trim(),
      evaluatedBy: `${currentStaff?.name || 'Malik Usman'} (${currentStaff?.role || 'Owner'})`,
    });
    setBehaviorLogs(updated);
    setEvalForm((prev) => ({ ...prev, note: '' }));
  };

  // Daily Attendance Counters
  const todayStatuses = directory.map((s) => getAttForStaff(s.id).status);
  const presentCount = todayStatuses.filter((st) => st === 'present' || st === 'late' || st === 'half_day').length;
  const absentCount = todayStatuses.filter((st) => st === 'absent').length;
  const leaveCount = todayStatuses.filter((st) => st === 'on_leave').length;
  const lateCount = todayStatuses.filter((st) => st === 'late').length;

  const totalPendingSalary = staffPayroll
    .filter((p) => !p.isPaid)
    .reduce((sum, p) => sum + (Number(p.baseRate || 0) + Number(p.overtimeBonus || 0) + Number(p.tipShare || 0) - Number(p.leaveDeduction || 0) - Number(p.advances || 0)), 0);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header & Add Staff Button */}
      <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#FF5500]" />
            <h2 className="font-serif font-bold text-2xl text-white">Staff Attendance, Salary, Work Time & Server Behavior</h2>
          </div>
          <p className="text-xs text-white/50 mt-0.5">
            Track daily Present/Absent/Leave status, shift hours, monthly salaries, and how each waiter behaves and performs with guests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playPop();
            if (showAddStaff) {
              setShowAddStaff(false);
              setEditingStaffId(null);
              setNewEmp(EMPTY_EMP_FORM);
            } else {
              setEditingStaffId(null);
              setNewEmp(EMPTY_EMP_FORM);
              setShowAddStaff(true);
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow"
        >
          <UserPlus className="w-4 h-4" />
          <span>{showAddStaff ? 'Close Form' : '+ Add Staff Member'}</span>
        </button>
      </div>

      {/* Add / Edit Staff Form */}
      {showAddStaff && (
        <form onSubmit={handleSaveEmployee} className="bg-[#15110E] border border-[#FF5500]/40 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-serif font-bold text-lg text-white">
              {editingStaffId ? 'Edit Staff Profile & Payroll Info' : 'Add New Restaurant Staff Member'}
            </h4>
            {editingStaffId && (
              <button
                type="button"
                onClick={() => {
                  setEditingStaffId(null);
                  setNewEmp(EMPTY_EMP_FORM);
                  setShowAddStaff(false);
                }}
                className="text-xs text-white/60 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Cancel Edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-start">
            <div>
              <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="e.g. Bilal Khan"
                value={newEmp.name}
                onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
                required
                className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#FFA000] block mb-1">
                Custom Staff Post / Job Title (Type Any Post) *
              </label>
              <input
                type="text"
                placeholder="e.g. Delivery Rider, Tandoor Ustaz, Cleaner..."
                value={newEmp.postTitle}
                onChange={(e) =>
                  setNewEmp({
                    ...newEmp,
                    postTitle: e.target.value,
                    isRider: e.target.value.toLowerCase().includes('rider') ? true : newEmp.isRider,
                  })
                }
                required
                className="w-full bg-black/60 border border-[#FF5500]/50 rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#FF5500]"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">
                System Permission Level
              </label>
              <select
                value={newEmp.role}
                onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value })}
                className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
              >
                <option value="Staff">Staff Access (Waiter / Rider / General)</option>
                <option value="Chef">Chef Access</option>
                <option value="Reception">Reception Access</option>
                <option value="Manager">Manager Access</option>
                <option value="Owner">Owner Access</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Phone & PIN</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="+92 300..."
                  value={newEmp.phone}
                  onChange={(e) => setNewEmp({ ...newEmp, phone: e.target.value })}
                  className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono"
                />
                <input
                  type="text"
                  placeholder="PIN"
                  value={newEmp.pin}
                  onChange={(e) => setNewEmp({ ...newEmp, pin: e.target.value })}
                  className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Quick-fill post chips (Optional helpers — user can still write anything freely) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-white/40 uppercase font-bold mr-1">Quick Posts:</span>
            {QUICK_POST_SUGGESTIONS.map((post) => (
              <button
                key={post}
                type="button"
                onClick={() =>
                  setNewEmp({
                    ...newEmp,
                    postTitle: post,
                    isRider: post.toLowerCase().includes('rider'),
                  })
                }
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                  newEmp.postTitle === post
                    ? 'bg-[#FF5500] text-white border-[#FF5500]'
                    : 'bg-white/5 text-white/65 border-white/10 hover:text-white'
                }`}
              >
                {post}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Monthly Salary ($)</label>
              <input
                type="number"
                placeholder="1200"
                value={newEmp.baseRate}
                onChange={(e) => setNewEmp({ ...newEmp, baseRate: e.target.value })}
                className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Shift Hours</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="12:00 PM"
                  value={newEmp.shiftStart}
                  onChange={(e) => setNewEmp({ ...newEmp, shiftStart: e.target.value })}
                  className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="10:00 PM"
                  value={newEmp.shiftEnd}
                  onChange={(e) => setNewEmp({ ...newEmp, shiftEnd: e.target.value })}
                  className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-cyan-300 block mb-1">
                Bike / Vehicle (If Rider)
              </label>
              <input
                type="text"
                placeholder="e.g. Honda CD-70 (MNL-123)"
                value={newEmp.vehicle}
                onChange={(e) => setNewEmp({ ...newEmp, vehicle: e.target.value })}
                className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
              />
            </div>
            <label className="flex items-center gap-2 p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-xl cursor-pointer text-xs font-bold text-cyan-300">
              <input
                type="checkbox"
                checked={!!newEmp.isRider}
                onChange={(e) => setNewEmp({ ...newEmp, isRider: e.target.checked })}
                className="w-4 h-4 accent-cyan-400"
              />
              <span>Show in Rider Delivery Portal</span>
            </label>
          </div>

          {newEmp.isRider && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
              <div>
                <label className="text-[10px] font-bold uppercase text-cyan-300 block mb-1">Number Plate</label>
                <input
                  type="text"
                  placeholder="e.g. MNL-4821"
                  value={newEmp.vehiclePlate}
                  onChange={(e) => setNewEmp({ ...newEmp, vehiclePlate: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-cyan-300 block mb-1">Driving License #</label>
                <input
                  type="text"
                  placeholder="e.g. DL-MN-99412"
                  value={newEmp.licenseNumber}
                  onChange={(e) => setNewEmp({ ...newEmp, licenseNumber: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-cyan-300 block mb-1">Delivery Zones</label>
                <input
                  type="text"
                  placeholder="Cantt, Model Town, DHA..."
                  value={newEmp.deliveryZones}
                  onChange={(e) => setNewEmp({ ...newEmp, deliveryZones: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
            </div>
          )}

          {/* Contact & CV Details (For Staff Profile Dossier) */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block">
              Staff Contact Info & CV Details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="name@restaurant.com"
                  value={newEmp.email}
                  onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">CNIC / National ID</label>
                <input
                  type="text"
                  placeholder="36302-1234567-1"
                  value={newEmp.cnic}
                  onChange={(e) => setNewEmp({ ...newEmp, cnic: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Joining Date</label>
                <input
                  type="date"
                  value={newEmp.joiningDate}
                  onChange={(e) => setNewEmp({ ...newEmp, joiningDate: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Home Address</label>
                <input
                  type="text"
                  placeholder="Street, Area, City"
                  value={newEmp.address}
                  onChange={(e) => setNewEmp({ ...newEmp, address: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Emergency Contact Name</label>
                <input
                  type="text"
                  placeholder="Father / Brother / Spouse"
                  value={newEmp.emergencyContactName}
                  onChange={(e) => setNewEmp({ ...newEmp, emergencyContactName: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Emergency Contact Phone</label>
                <input
                  type="text"
                  placeholder="+92 300 ..."
                  value={newEmp.emergencyContactPhone}
                  onChange={(e) => setNewEmp({ ...newEmp, emergencyContactPhone: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Education / Certificates</label>
                <input
                  type="text"
                  placeholder="e.g. Culinary Diploma, BS Hospitality"
                  value={newEmp.education}
                  onChange={(e) => setNewEmp({ ...newEmp, education: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Skills (Comma-Separated)</label>
                <input
                  type="text"
                  placeholder="BBQ Grill, POS Billing, Customer Care"
                  value={newEmp.skillsText}
                  onChange={(e) => setNewEmp({ ...newEmp, skillsText: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">CV Summary / Bio</label>
                <textarea
                  rows={2}
                  placeholder="Brief overview of role, strengths, and responsibilities..."
                  value={newEmp.bio}
                  onChange={(e) => setNewEmp({ ...newEmp, bio: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/50 block mb-1">Previous Work Experience</label>
                <textarea
                  rows={2}
                  placeholder="Years of experience, previous restaurants, specialties..."
                  value={newEmp.experience}
                  onChange={(e) => setNewEmp({ ...newEmp, experience: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-8">
              <MediaDropzone
                label="Staff Avatar Photo (Drag & Drop or Click to Upload)"
                value={newEmp.avatar}
                onChange={(url) => setNewEmp({ ...newEmp, avatar: url })}
                accept="image/*"
                compact
              />
            </div>
            <div className="lg:col-span-4 flex justify-end">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase cursor-pointer"
              >
                {editingStaffId ? 'Update Employee ✓' : 'Save Employee ✓'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-[#120F0D] border border-emerald-500/30 rounded-2xl p-4">
          <span className="text-[10px] text-white/50 uppercase font-bold block">Present Today</span>
          <span className="font-serif font-black text-2xl text-emerald-400">{presentCount} / {directory.length}</span>
        </div>
        <div className="bg-[#120F0D] border border-red-500/30 rounded-2xl p-4">
          <span className="text-[10px] text-white/50 uppercase font-bold block">Absent</span>
          <span className="font-serif font-black text-2xl text-red-400">{absentCount}</span>
        </div>
        <div className="bg-[#120F0D] border border-blue-500/30 rounded-2xl p-4">
          <span className="text-[10px] text-white/50 uppercase font-bold block">On Leave</span>
          <span className="font-serif font-black text-2xl text-blue-400">{leaveCount}</span>
        </div>
        <div className="bg-[#120F0D] border border-amber-400/30 rounded-2xl p-4">
          <span className="text-[10px] text-white/50 uppercase font-bold block">Late Arrivals</span>
          <span className="font-serif font-black text-2xl text-amber-400">{lateCount}</span>
        </div>
        <div className="bg-[#120F0D] border border-white/10 rounded-2xl p-4 col-span-2 sm:col-span-1">
          <span className="text-[10px] text-white/50 uppercase font-bold block">Pending Salaries</span>
          <span className="font-serif font-black text-2xl text-[#FFA000]">${totalPendingSalary.toFixed(0)}</span>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'attendance', label: '1. Attendance (Present / Absent / Leave)', icon: CheckCircle2 },
            { id: 'worktime', label: '2. Work Time & Shifts', icon: Clock },
            { id: 'salary', label: '3. Salary & Payroll', icon: DollarSign },
            { id: 'behavior', label: '4. Server Behavior & Performance', icon: Star },
            { id: 'profiles', label: '5. Staff Profiles, Contact & CVs', icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sound.playPop();
                  setSubTab(tab.id);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                  active
                    ? 'bg-[#FF5500] text-white shadow-lg shadow-[#FF5500]/25'
                    : 'bg-white/[0.04] text-white/60 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#FFA000]" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-black/60 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
          />
        </div>
      </div>

      {/* =====================================================================
          SUB-TAB 1: ATTENDANCE TRACKER (PRESENT / ABSENT / ON LEAVE / LATE / HALF DAY)
      ===================================================================== */}
      {subTab === 'attendance' && (
        <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
          <div className="space-y-3">
            {directory.map((st) => {
              const rec = getAttForStaff(st.id);
              return (
                <div
                  key={st.id}
                  className="p-4 bg-black/40 border border-white/[0.06] rounded-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-[210px]">
                    <img src={st.avatar} alt={st.name} className="w-11 h-11 rounded-xl object-cover border border-white/10" />
                    <div className="flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          setSelectedProfileId(st.id);
                          setSubTab('profiles');
                        }}
                        className="font-bold text-sm text-white hover:text-[#FFA000] text-left cursor-pointer"
                        title="Open Full Staff Profile & CV"
                      >
                        {st.name}
                      </button>
                      <span className="text-[11px] font-mono text-[#FFA000] block">
                        {st.postTitle || st.role}
                        {st.postTitle && st.postTitle !== st.role ? ` • ${st.role}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          setSelectedProfileId(st.id);
                          setSubTab('profiles');
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-amber-500/20 text-white/60 hover:text-amber-300 cursor-pointer"
                        title="View Profile & CV"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEditStaff(st)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-white/50 hover:text-blue-300 cursor-pointer"
                        title="Edit Staff Profile"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {st.id !== currentStaff?.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteStaff(st.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 cursor-pointer"
                          title="Delete Staff Member"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 5 Explicit Attendance Status Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ATTENDANCE_STATUSES.map((btn) => {
                      const selected = rec.status === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          onClick={() => handleMarkStatus(st.id, btn.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            selected
                              ? `${btn.badge} shadow-md scale-105`
                              : 'bg-white/[0.05] text-white/55 hover:text-white border border-white/10'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Daily Note & Clear Attendance */}
                  <div className="flex items-center gap-2 w-full lg:w-auto">
                    <input
                      type="text"
                      value={rec.note || ''}
                      onChange={(e) => handleUpdateAttField(st.id, 'note', e.target.value)}
                      placeholder="Reason / Arrival note..."
                      className="w-full lg:w-56 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-[#FF5500]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        sound.playPop();
                        setAttendance(deleteAttendanceRecord(st.id, selectedDate));
                      }}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white/50 hover:text-white cursor-pointer shrink-0"
                      title="Clear / Reset Attendance Record for Selected Date"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 2: WORK TIME, SHIFTS & OVERTIME
      ===================================================================== */}
      {subTab === 'worktime' && (
        <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-white/80">
              <thead className="bg-white/[0.04] text-white/50 uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-3.5">Staff Member</th>
                  <th className="p-3.5">Assigned Shift</th>
                  <th className="p-3.5">Check-In Time</th>
                  <th className="p-3.5">Check-Out Time</th>
                  <th className="p-3.5 text-center">Hours Worked</th>
                  <th className="p-3.5 text-center">Overtime (hrs)</th>
                  <th className="p-3.5 text-right">Live Shift Punch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {directory.map((st) => {
                  const rec = getAttForStaff(st.id);
                  const payInfo = staffPayroll.find((p) => p.id === st.id) || {};
                  const isOnShift = clockRecords.some((c) => c.staffId === st.id && c.status === 'on_shift');

                  return (
                    <tr key={st.id} className="hover:bg-white/[0.02]">
                      <td className="p-3.5">
                        <span className="font-bold text-white block">{st.name}</span>
                        <span className="text-[10px] text-[#FFA000] font-mono">{st.postTitle || st.role}</span>
                      </td>
                      <td className="p-3.5 font-mono text-white/70">
                        {payInfo.shiftStart || '12:00 PM'} – {payInfo.shiftEnd || '10:00 PM'}
                      </td>
                      <td className="p-3.5">
                        <input
                          type="text"
                          value={rec.checkIn || ''}
                          onChange={(e) => handleUpdateAttField(st.id, 'checkIn', e.target.value)}
                          placeholder="12:00 PM"
                          className="w-24 bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono text-white"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="text"
                          value={rec.checkOut || ''}
                          onChange={(e) => handleUpdateAttField(st.id, 'checkOut', e.target.value)}
                          placeholder="10:00 PM"
                          className="w-24 bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono text-white"
                        />
                      </td>
                      <td className="p-3.5 text-center">
                        <input
                          type="number"
                          step="0.5"
                          value={rec.hoursWorked ?? 8}
                          onChange={(e) => handleUpdateAttField(st.id, 'hoursWorked', Number(e.target.value))}
                          className="w-16 bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono text-center text-white"
                        />
                      </td>
                      <td className="p-3.5 text-center">
                        <input
                          type="number"
                          step="0.5"
                          value={rec.overtimeHours ?? 0}
                          onChange={(e) => handleUpdateAttField(st.id, 'overtimeHours', Number(e.target.value))}
                          className="w-16 bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono text-center text-emerald-400"
                        />
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playPop();
                            setClockRecords(toggleStaffClock(st.id));
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase cursor-pointer ${
                            isOnShift ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500 text-black'
                          }`}
                        >
                          {isOnShift ? 'Punch Out' : 'Punch In'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 3: COMPLETE SALARY & PAYROLL MANAGER
      ===================================================================== */}
      {subTab === 'salary' && (
        <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-white/80">
              <thead className="bg-white/[0.04] text-white/50 uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-3.5">Employee & Role</th>
                  <th className="p-3.5">Base Salary ($)</th>
                  <th className="p-3.5">Overtime Bonus ($)</th>
                  <th className="p-3.5">Tips Share ($)</th>
                  <th className="p-3.5">Leave Deduction ($)</th>
                  <th className="p-3.5">Advances ($)</th>
                  <th className="p-3.5">Net Payable</th>
                  <th className="p-3.5 text-right">Salary Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {staffPayroll.map((emp) => {
                  const netPay =
                    Number(emp.baseRate || 0) +
                    Number(emp.overtimeBonus || 0) +
                    Number(emp.tipShare || 0) -
                    Number(emp.leaveDeduction || 0) -
                    Number(emp.advances || 0);

                  const updatePay = (field, val) => {
                    const updated = updateStaffPayrollRecord(emp.id, { [field]: val });
                    setStaffPayrollState(updated);
                  };

                  return (
                    <tr key={emp.id} className="hover:bg-white/[0.02]">
                      <td className="p-3.5">
                        <span className="font-bold text-white block">{emp.name}</span>
                        <span className="text-[10px] text-[#FFA000] font-mono">{emp.role}</span>
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          value={emp.baseRate || 0}
                          onChange={(e) => updatePay('baseRate', Number(e.target.value))}
                          className="w-20 bg-black/60 border border-white/15 rounded-lg p-1.5 text-xs font-mono text-white"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          value={emp.overtimeBonus || 0}
                          onChange={(e) => updatePay('overtimeBonus', Number(e.target.value))}
                          className="w-20 bg-black/60 border border-white/15 rounded-lg p-1.5 text-xs font-mono text-emerald-400"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          value={emp.tipShare || 0}
                          onChange={(e) => updatePay('tipShare', Number(e.target.value))}
                          className="w-20 bg-black/60 border border-white/15 rounded-lg p-1.5 text-xs font-mono text-emerald-400"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          value={emp.leaveDeduction || 0}
                          onChange={(e) => updatePay('leaveDeduction', Number(e.target.value))}
                          className="w-20 bg-black/60 border border-white/15 rounded-lg p-1.5 text-xs font-mono text-red-400"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          value={emp.advances || 0}
                          onChange={(e) => updatePay('advances', Number(e.target.value))}
                          className="w-20 bg-black/60 border border-white/15 rounded-lg p-1.5 text-xs font-mono text-red-400"
                        />
                      </td>
                      <td className="p-3.5 font-mono font-black text-base text-[#FFA000]">
                        ${netPay.toFixed(2)}
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playChime();
                              updatePay('isPaid', !emp.isPaid);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase cursor-pointer ${
                              emp.isPaid
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                : 'bg-[#FF5500] text-white'
                            }`}
                          >
                            {emp.isPaid ? '✓ Paid' : 'Mark Paid'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playPop();
                              setStaffPayrollState(deleteStaffPayrollRecord(emp.id));
                            }}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 cursor-pointer"
                            title="Delete Payroll Row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 4: SERVER BEHAVIOR & WORK PERFORMANCE TRACKER
      ===================================================================== */}
      {subTab === 'behavior' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Log Behavior Evaluation */}
          <form onSubmit={handleSubmitBehavior} className="lg:col-span-5 bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4 h-fit">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#FF5500]" />
              <h3 className="font-serif font-bold text-xl text-white">Log Server Behavior & Work Review</h3>
            </div>
            <p className="text-xs text-white/50">Record how a waiter or staff member behaves with guests, handles tables, and communicates orders verbally to the chef.</p>

            <div>
              <label className="text-xs font-bold text-white/70 block mb-1">Select Staff / Server:</label>
              <select
                value={evalForm.staffId}
                onChange={(e) => setEvalForm({ ...evalForm, staffId: e.target.value })}
                className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
              >
                {directory.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#120F0D] text-white">
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-white/70 block mb-1">Customer Hospitality (1-5):</label>
                <select
                  value={evalForm.hospitalityScore}
                  onChange={(e) => setEvalForm({ ...evalForm, hospitalityScore: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-[#FFA000] font-bold"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-white/70 block mb-1">Service Speed (1-5):</label>
                <select
                  value={evalForm.speedScore}
                  onChange={(e) => setEvalForm({ ...evalForm, speedScore: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-emerald-400 font-bold"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-white/70 block mb-1">Discipline & Uniform (1-5):</label>
                <select
                  value={evalForm.disciplineScore}
                  onChange={(e) => setEvalForm({ ...evalForm, disciplineScore: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-blue-400 font-bold"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-white/70 block mb-1">Tables Served Today:</label>
                <input
                  type="number"
                  value={evalForm.tablesServed}
                  onChange={(e) => setEvalForm({ ...evalForm, tablesServed: e.target.value })}
                  className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-white/70 block mb-1">Manager / Owner Behavior Notes:</label>
              <textarea
                rows={3}
                value={evalForm.note}
                onChange={(e) => setEvalForm({ ...evalForm, note: e.target.value })}
                placeholder="e.g. Greeted families politely, accurate verbal communication with chef, zero customer complaints..."
                required
                className="w-full bg-black/60 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-[#FF5500]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow"
            >
              Save Server Behavior Review ✓
            </button>
          </form>

          {/* Right: Server Behavior & Performance Feed */}
          <div className="lg:col-span-7 bg-[#120F0D] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <h3 className="font-serif font-bold text-xl text-white">Staff Behavior & Floor Performance Logs</h3>
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {behaviorLogs.map((log) =>
                editingBehaviorId === log.id ? (
                  <div key={log.id} className="p-4 bg-black/60 border border-[#FF5500]/40 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-sm text-white">Edit Review: {log.staffName}</h4>
                        <span className="text-[10px] font-mono text-[#FFA000]">{log.role} • {log.date}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingBehaviorId(null)}
                        className="p-1.5 rounded-lg bg-white/10 text-white/70 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div>
                        <label className="text-[10px] text-white/50 block mb-1">Hospitality (1-5)</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={behaviorDraft.hospitalityScore}
                          onChange={(e) => setBehaviorDraft((d) => ({ ...d, hospitalityScore: Number(e.target.value) }))}
                          className="w-full bg-black/60 border border-white/15 rounded-lg p-1.5 text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-white/50 block mb-1">Speed (1-5)</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={behaviorDraft.speedScore}
                          onChange={(e) => setBehaviorDraft((d) => ({ ...d, speedScore: Number(e.target.value) }))}
                          className="w-full bg-black/60 border border-white/15 rounded-lg p-1.5 text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-white/50 block mb-1">Discipline (1-5)</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={behaviorDraft.disciplineScore}
                          onChange={(e) => setBehaviorDraft((d) => ({ ...d, disciplineScore: Number(e.target.value) }))}
                          className="w-full bg-black/60 border border-white/15 rounded-lg p-1.5 text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-white/50 block mb-1">Tables Served</label>
                        <input
                          type="number"
                          min={0}
                          value={behaviorDraft.tablesServed}
                          onChange={(e) => setBehaviorDraft((d) => ({ ...d, tablesServed: Number(e.target.value) }))}
                          className="w-full bg-black/60 border border-white/15 rounded-lg p-1.5 text-white font-mono"
                        />
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={behaviorDraft.note}
                      onChange={(e) => setBehaviorDraft((d) => ({ ...d, note: e.target.value }))}
                      className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playChime();
                          setBehaviorLogs(
                            editStaffBehaviorLog(log.id, {
                              hospitalityScore: Math.min(5, Math.max(1, Number(behaviorDraft.hospitalityScore) || 5)),
                              speedScore: Math.min(5, Math.max(1, Number(behaviorDraft.speedScore) || 5)),
                              disciplineScore: Math.min(5, Math.max(1, Number(behaviorDraft.disciplineScore) || 5)),
                              tablesServed: Math.max(0, Number(behaviorDraft.tablesServed) || 0),
                              note: behaviorDraft.note.trim() || log.note,
                            })
                          );
                          setEditingBehaviorId(null);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-black font-bold text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Review</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div key={log.id} className="p-4 bg-black/40 border border-white/[0.06] rounded-2xl space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-sm text-white">{log.staffName}</h4>
                        <span className="text-[10px] font-mono text-[#FFA000]">{log.role} • {log.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-white/80">
                          🍽️ {log.tablesServed} Tables Served
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playPop();
                            setEditingBehaviorId(log.id);
                            setBehaviorDraft({
                              hospitalityScore: log.hospitalityScore,
                              speedScore: log.speedScore,
                              disciplineScore: log.disciplineScore,
                              tablesServed: log.tablesServed,
                              note: log.note || '',
                            });
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-white/50 hover:text-blue-300 cursor-pointer"
                          title="Edit Behavior Log"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playPop();
                            setBehaviorLogs(deleteStaffBehaviorLog(log.id));
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 cursor-pointer"
                          title="Delete Behavior Log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div className="bg-white/[0.03] rounded-xl p-2 text-center">
                        <span className="text-white/50 block text-[9px] uppercase">Hospitality</span>
                        <span className="text-[#FFA000] font-bold">{'★'.repeat(log.hospitalityScore)} ({log.hospitalityScore}/5)</span>
                      </div>
                      <div className="bg-white/[0.03] rounded-xl p-2 text-center">
                        <span className="text-white/50 block text-[9px] uppercase">Service Speed</span>
                        <span className="text-emerald-400 font-bold">{'★'.repeat(log.speedScore)} ({log.speedScore}/5)</span>
                      </div>
                      <div className="bg-white/[0.03] rounded-xl p-2 text-center">
                        <span className="text-white/50 block text-[9px] uppercase">Discipline</span>
                        <span className="text-blue-400 font-bold">{'★'.repeat(log.disciplineScore)} ({log.disciplineScore}/5)</span>
                      </div>
                    </div>

                    <p className="text-xs text-white/80 leading-relaxed bg-black/40 p-3 rounded-xl border border-white/5">
                      “{log.note}”
                    </p>
                    <span className="text-[10px] text-white/40 block text-right">Logged by: {log.evaluatedBy}</span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 5: FULL STAFF PROFILE PAGES, CONTACT INFO & CV DOSSIERS
      ===================================================================== */}
      {subTab === 'profiles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 4 Cols: Staff Selector Directory */}
          <div className="lg:col-span-4 bg-[#120F0D] border border-white/[0.08] rounded-3xl p-4 space-y-3 h-fit">
            <div className="flex items-center justify-between px-2">
              <h3 className="font-serif font-bold text-base text-white">Staff Directory ({directory.length})</h3>
              <span className="text-[10px] font-mono text-white/40">Select to view CV</span>
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {directory.map((emp) => {
                const isSelected = selectedProfileId === emp.id || (!directory.some((d) => d.id === selectedProfileId) && directory[0]?.id === emp.id);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      setSelectedProfileId(emp.id);
                    }}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center gap-3 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#FF5500]/15 border-[#FF5500] shadow-lg'
                        : 'bg-black/40 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <img
                      src={emp.avatar}
                      alt={emp.name}
                      className="w-11 h-11 rounded-xl object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm text-white truncate">{emp.name}</div>
                      <div className="text-[11px] font-mono text-[#FFA000] truncate">{emp.postTitle || emp.role}</div>
                      <div className="text-[10px] text-white/45 truncate">{emp.phone || 'No phone on file'}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 8 Cols: Complete Staff Profile & CV Dossier */}
          {(() => {
            const emp = directory.find((s) => s.id === selectedProfileId) || directory[0];
            if (!emp) return null;
            const empPay = staffPayroll.find((p) => p.id === emp.id) || {};
            const empAttendance = attendance.filter((a) => a.staffId === emp.id);
            const empPresentDays = empAttendance.filter((a) => ['present', 'late', 'half_day'].includes(a.status)).length;
            const empHoursTotal = empAttendance.reduce((sum, a) => sum + Number(a.hoursWorked || 0), 0);
            const empBehaviors = behaviorLogs.filter((b) => b.staffId === emp.id);
            const empAvgRating =
              empBehaviors.length > 0
                ? (
                    empBehaviors.reduce(
                      (s, b) => s + (Number(b.hospitalityScore) + Number(b.speedScore) + Number(b.disciplineScore)) / 3,
                      0
                    ) / empBehaviors.length
                  ).toFixed(1)
                : '5.0';
            const empTablesServed = empBehaviors.reduce((s, b) => s + Number(b.tablesServed || 0), 0);
            const cleanPhone = (emp.phone || '').replace(/[^\d+]/g, '');
            const waPhone = cleanPhone.replace(/^\+/, '');
            const skillsList = Array.isArray(emp.skills)
              ? emp.skills
              : typeof emp.skills === 'string'
              ? emp.skills.split(',').map((s) => s.trim()).filter(Boolean)
              : [];

            return (
              <div className="lg:col-span-8 space-y-5">
                {/* Profile Hero Card */}
                <div className="bg-[#120F0D] border border-amber-500/25 rounded-3xl p-6 shadow-2xl space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        className="w-20 h-20 rounded-2xl object-cover border-2 border-[#FF5500]/50 shadow-xl"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-serif font-black text-2xl text-white">{emp.name}</h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              emp.isSuspended
                                ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            }`}
                          >
                            {emp.isSuspended ? 'Suspended' : 'Active Staff'}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-[#FFA000]">
                          {emp.postTitle || emp.role} • System Role: {emp.role}
                        </p>
                        <p className="text-xs text-white/50 mt-0.5">
                          Joined: {emp.joiningDate || '2023-01-01'} • Shift: {empPay.shiftStart || '12:00 PM'} – {empPay.shiftEnd || '10:00 PM'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStartEditStaff(emp)}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#FF5500] text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Profile & CV</span>
                    </button>
                  </div>

                  {/* Quick Contact Action Strip */}
                  <div className="flex flex-wrap gap-2.5 pt-3 border-t border-white/10">
                    {cleanPhone && (
                      <a
                        href={`tel:${cleanPhone}`}
                        className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call {emp.phone}</span>
                      </a>
                    )}
                    {waPhone && (
                      <a
                        href={`https://wa.me/${waPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 rounded-xl bg-green-500/15 hover:bg-green-500/25 border border-green-500/35 text-green-300 text-xs font-bold flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp Message</span>
                      </a>
                    )}
                    {emp.email && (
                      <a
                        href={`mailto:${emp.email}`}
                        className="px-4 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/35 text-blue-300 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{emp.email}</span>
                      </a>
                    )}
                  </div>

                  {/* Live Work Metrics Inside Restaurant */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/5 text-center">
                      <span className="text-[10px] uppercase text-white/45 block">Behavior Rating</span>
                      <span className="font-serif font-black text-xl text-[#FFA000]">{empAvgRating} ★</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/5 text-center">
                      <span className="text-[10px] uppercase text-white/45 block">Days Present</span>
                      <span className="font-serif font-black text-xl text-emerald-400">{empPresentDays}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/5 text-center">
                      <span className="text-[10px] uppercase text-white/45 block">Logged Hours</span>
                      <span className="font-serif font-black text-xl text-white">{empHoursTotal.toFixed(1)}h</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/5 text-center">
                      <span className="text-[10px] uppercase text-white/45 block">Base Salary</span>
                      <span className="font-serif font-black text-xl text-cyan-300">${Number(empPay.baseRate ?? 1200).toFixed(0)}</span>
                    </div>
                  </div>
                </div>

                {/* Contact, ID & Emergency Details */}
                <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] uppercase text-white/45 font-bold block">CNIC / National ID</span>
                    <span className="font-mono text-white font-semibold">{emp.cnic || 'Not added yet'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-white/45 font-bold block">Home Address</span>
                    <span className="text-white flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#FF5500]" />
                      {emp.address || 'Not added yet'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-white/45 font-bold block">Emergency Contact</span>
                    <span className="text-amber-300 font-semibold">
                      {emp.emergencyContactName || 'Not added'} ({emp.emergencyContactPhone || '—'})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-white/45 font-bold block">Vehicle / Tables Served</span>
                    <span className="text-white/80 block">
                      {emp.vehicle ? `Bike: ${emp.vehicle}${emp.vehiclePlate ? ` (${emp.vehiclePlate})` : ''}` : `Tables Served Recorded: ${empTablesServed}`}
                    </span>
                    {emp.isRider && (emp.licenseNumber || emp.deliveryZones) && (
                      <span className="text-[10px] text-cyan-300/80 block mt-0.5">
                        {emp.licenseNumber ? `DL: ${emp.licenseNumber}` : ''}{emp.licenseNumber && emp.deliveryZones ? ' • ' : ''}{emp.deliveryZones || ''}
                      </span>
                    )}
                  </div>
                </div>

                {/* CV Dossier Card */}
                <div className="bg-[#120F0D] border border-white/10 rounded-3xl p-6 space-y-5">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                    <Briefcase className="w-5 h-5 text-[#FF5500]" />
                    <h4 className="font-serif font-bold text-lg text-white">Staff Curriculum Vitae (CV) & Work Record</h4>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] uppercase font-bold text-white/50 block">Professional Summary</span>
                    <p className="text-xs text-white/85 leading-relaxed bg-black/40 p-3.5 rounded-2xl border border-white/5">
                      {emp.bio || 'No professional bio added yet. Click "Edit Profile & CV" above to fill this out.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <span className="text-[11px] uppercase font-bold text-white/50 flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-amber-400" /> Work Experience
                      </span>
                      <p className="text-xs text-white/80 bg-black/40 p-3.5 rounded-2xl border border-white/5">
                        {emp.experience || 'Experience details not entered.'}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <span className="text-[11px] uppercase font-bold text-white/50 flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-cyan-400" /> Education & Certifications
                      </span>
                      <p className="text-xs text-white/80 bg-black/40 p-3.5 rounded-2xl border border-white/5">
                        {emp.education || 'Education & hygiene certificates not entered.'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[11px] uppercase font-bold text-white/50 block">Skills & Specialties</span>
                    <div className="flex flex-wrap gap-2">
                      {skillsList.length === 0 ? (
                        <span className="text-xs text-white/40">No skills tagged yet.</span>
                      ) : (
                        skillsList.map((sk, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 rounded-full bg-[#FF5500]/15 border border-[#FF5500]/35 text-[#FFA000] text-xs font-bold"
                          >
                            {sk}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Performance & Work History inside Restaurant */}
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <span className="text-[11px] uppercase font-bold text-white/50 block">
                      Recent Work & Behavior Evaluations ({empBehaviors.length})
                    </span>
                    {empBehaviors.length === 0 ? (
                      <p className="text-xs text-white/40">No performance evaluations logged yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {empBehaviors.map((b) => (
                          <div key={b.id} className="p-3 rounded-2xl bg-black/40 border border-white/5 text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[#FFA000] font-bold">{b.date}</span>
                              <span className="text-white/60">
                                Hospitality {b.hospitalityScore}/5 • Speed {b.speedScore}/5 • Discipline {b.disciplineScore}/5
                              </span>
                            </div>
                            <p className="text-white/85">“{b.note}”</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </main>
  );
}
