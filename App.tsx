import React, { useState, useEffect } from 'react';
import { AppState, Member, Transaction, Tab, ChatMessage, Grievance, Notice, BotMessage, Holiday } from './types';
import { 
  getMembers, saveMembers, 
  getTransactions, saveTransactions, 
  getChatMessages, saveChatMessages, 
  getManagerCreds, saveManagerCreds, 
  getGrievances, saveGrievances,
  getNotices, saveNotices,
  getMeetingLink, saveMeetingLink,
  getBotMessages, saveBotMessages,
  getHolidays, saveHolidays
} from './services/storageService';
import Dashboard from './components/Dashboard';
import Members from './components/Members';
import Finances from './components/Finances';
import Communication from './components/Communication';
import Liaison from './components/Liaison';
import NoticeBoard from './components/NoticeBoard';
import Login from './components/Login';
import { LayoutDashboard, Users, IndianRupee, MessageCircle, Lock, Settings, ShieldAlert, Bell, LogOut, X, KeyRound, Smartphone, RefreshCw, ChevronRight, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<'MEMBER' | 'MANAGER' | 'LIAISON' | null>(null);
  const [currentUserMember, setCurrentUserMember] = useState<Member | null>(null);
  
  const [appVersion, setAppVersion] = useState("1.0.6");
  const [data, setData] = useState<AppState>({
    members: [],
    transactions: [],
    chatMessages: [],
    grievances: [],
    notices: [],
    meetingLink: '',
    botMessages: [],
    holidays: []
  });

  // Settings Modal State
  const [showSettings, setShowSettings] = useState(false);
  const [settingsView, setSettingsView] = useState<'MENU' | 'VERIFY' | 'UPDATE'>('MENU');
  const [otpSent, setOtpSent] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [newCreds, setNewCreds] = useState({ mobile: '', password: '' });

  // Load data on mount
  useEffect(() => {
    setData({
      members: getMembers(),
      transactions: getTransactions(),
      chatMessages: getChatMessages(),
      grievances: getGrievances(),
      notices: getNotices(),
      meetingLink: getMeetingLink(),
      botMessages: getBotMessages(),
      holidays: getHolidays()
    });
  }, []);

  const handleLogin = (role: 'MEMBER' | 'MANAGER' | 'LIAISON', member?: Member) => {
    setUserRole(role);
    if (member) {
      setCurrentUserMember(member);
    }
    setIsLoggedIn(true);
    // Determine default tab based on role
    if (role === 'LIAISON') {
      setActiveTab(Tab.LIAISON);
    } else {
      setActiveTab(Tab.DASHBOARD);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole(null);
    setCurrentUserMember(null);
  };

  const isAdmin = userRole === 'MANAGER';
  const isLiaison = userRole === 'LIAISON';

  // Handlers for Data Updates
  const addMember = (member: Member) => {
    const updatedMembers = [...data.members, member];
    setData(prev => ({ ...prev, members: updatedMembers }));
    saveMembers(updatedMembers);
  };

  const updateMember = (updatedMember: Member) => {
    const updatedMembers = data.members.map(m => m.id === updatedMember.id ? updatedMember : m);
    setData(prev => ({ ...prev, members: updatedMembers }));
    saveMembers(updatedMembers);
  };

  const deleteMember = (id: string) => {
    const updatedMembers = data.members.filter(m => m.id !== id);
    setData(prev => ({ ...prev, members: updatedMembers }));
    saveMembers(updatedMembers);
  };

  const addTransaction = (transaction: Transaction) => {
    const updatedTransactions = [...data.transactions, transaction];
    setData(prev => ({ ...prev, transactions: updatedTransactions }));
    saveTransactions(updatedTransactions);
  };

  const addChatMessage = (message: ChatMessage) => {
    const updatedMessages = [...data.chatMessages, message];
    setData(prev => ({ ...prev, chatMessages: updatedMessages }));
    saveChatMessages(updatedMessages);
  };

  const addBotMessage = (message: BotMessage) => {
    const updatedMessages = [...data.botMessages, message];
    setData(prev => ({ ...prev, botMessages: updatedMessages }));
    saveBotMessages(updatedMessages);
  };

  const addGrievance = (grievance: Grievance) => {
    const updatedGrievances = [...data.grievances, grievance];
    setData(prev => ({ ...prev, grievances: updatedGrievances }));
    saveGrievances(updatedGrievances);
  };

  const updateGrievance = (grievance: Grievance) => {
    const updatedGrievances = data.grievances.map(g => g.id === grievance.id ? grievance : g);
    setData(prev => ({ ...prev, grievances: updatedGrievances }));
    saveGrievances(updatedGrievances);
  };

  const addNotice = (notice: Notice) => {
    const updatedNotices = [...data.notices, notice];
    setData(prev => ({ ...prev, notices: updatedNotices }));
    saveNotices(updatedNotices);
  };

  const deleteNotice = (id: string) => {
    const updatedNotices = data.notices.filter(n => n.id !== id);
    setData(prev => ({ ...prev, notices: updatedNotices }));
    saveNotices(updatedNotices);
  };

  const updateMeetingLink = (link: string) => {
    setData(prev => ({ ...prev, meetingLink: link }));
    saveMeetingLink(link);
  };

  const addHoliday = (holiday: Holiday) => {
    const updatedHolidays = [...data.holidays, holiday];
    setData(prev => ({ ...prev, holidays: updatedHolidays }));
    saveHolidays(updatedHolidays);
  };

  const deleteHoliday = (id: string) => {
    const updatedHolidays = data.holidays.filter(h => h.id !== id);
    setData(prev => ({ ...prev, holidays: updatedHolidays }));
    saveHolidays(updatedHolidays);
  };

  // --- SETTINGS LOGIC ---
  const handleOpenSettings = () => {
    if (!isAdmin) return;
    setShowSettings(true);
    setSettingsView('MENU');
  };

  const handleStartUpdateCreds = () => {
    const currentCreds = getManagerCreds();
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    setOtpSent(otp);
    setOtpInput('');
    setSettingsView('VERIFY');
    
    // Simulate SMS
    setTimeout(() => {
        alert(`SECURITY VERIFICATION:\nOTP sent to registered mobile (${currentCreds.mobile}): ${otp}`);
    }, 500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput === otpSent) {
        const currentCreds = getManagerCreds();
        setNewCreds({ mobile: currentCreds.mobile, password: '' });
        setSettingsView('UPDATE');
    } else {
        alert("Incorrect OTP. Please try again.");
    }
  };

  const handleUpdateCreds = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCreds.password.length < 4) {
        alert("Password must be at least 4 characters.");
        return;
    }
    saveManagerCreds(newCreds);
    alert("Credentials updated successfully! Please login again with new password.");
    setShowSettings(false);
    handleLogout();
  };

  const renderContent = () => {
    switch (activeTab) {
      case Tab.DASHBOARD:
        return (
          <Dashboard 
            members={data.members} 
            transactions={data.transactions} 
            grievances={data.grievances}
          />
        );
      case Tab.MEMBERS:
        return (
          <Members 
            members={data.members} 
            transactions={data.transactions}
            onAddMember={addMember} 
            onUpdateMember={updateMember}
            onDeleteMember={deleteMember} 
            isAdmin={isAdmin}
          />
        );
      case Tab.FINANCES:
        return (
          <Finances 
            transactions={data.transactions} 
            members={data.members} 
            onAddTransaction={addTransaction} 
            isAdmin={isAdmin}
          />
        );
      case Tab.LIAISON:
        return (
          <Liaison
            grievances={data.grievances}
            members={data.members}
            onAddGrievance={addGrievance}
            onUpdateGrievance={updateGrievance}
            userRole={userRole}
            isAdmin={isAdmin} // Used for report generation
          />
        );
      case Tab.NOTICES:
        return (
          <NoticeBoard
            notices={data.notices}
            meetingLink={data.meetingLink}
            holidays={data.holidays}
            isAdmin={isAdmin}
            userRole={userRole}
            onAddNotice={addNotice}
            onDeleteNotice={deleteNotice}
            onUpdateMeetingLink={updateMeetingLink}
            onAddHoliday={addHoliday}
            onDeleteHoliday={deleteHoliday}
          />
        );
      case Tab.COMMUNICATION:
        return (
          <Communication 
            messages={data.chatMessages}
            onSendMessage={addChatMessage}
            isAdmin={isAdmin}
            members={data.members}
            botMessages={data.botMessages}
            onSendBotMessage={addBotMessage}
            currentUserMember={currentUserMember}
          />
        );
      default:
        // Default fallbacks based on role if somehow landing on wrong tab
        if (isLiaison) {
           return <Liaison grievances={data.grievances} members={data.members} onAddGrievance={addGrievance} onUpdateGrievance={updateGrievance} userRole={userRole} isAdmin={isAdmin} />;
        }
        return <Dashboard members={data.members} transactions={data.transactions} grievances={data.grievances} />;
    }
  };

  if (!isLoggedIn) {
    return <Login members={data.members} onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans max-w-md mx-auto shadow-2xl overflow-hidden relative border-x border-slate-200 flex flex-col">
      
      {/* Top Bar - User Friendly Gradient */}
      <div className={`bg-gradient-to-r text-white p-4 shadow-lg sticky top-0 z-10 flex justify-between items-center rounded-b-xl ${isLiaison ? 'from-orange-600 via-amber-600 to-orange-500' : 'from-blue-700 via-indigo-600 to-violet-600'}`}>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight drop-shadow-sm">MDU SC/ST EWA</h1>
          <p className="text-white/80 text-[11px] font-medium opacity-90 flex items-center gap-1">
             {isAdmin && (
               <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                 <Lock size={10} /> Gen. Secretary Mode
               </span>
             )}
             {isLiaison && (
               <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                 <ShieldAlert size={10} /> Liaison / Responding Officer Mode
               </span>
             )}
             {!isAdmin && !isLiaison && (
               <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full">
                 <Users size={10} /> {currentUserMember ? currentUserMember.name : 'Member View'}
               </span>
             )}
          </p>
        </div>
        <div className="flex gap-3">
          {isAdmin && (
            <button onClick={handleOpenSettings} className="p-2 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition shadow-inner">
               <Settings size={18} />
            </button>
          )}
          <button 
            onClick={handleLogout} 
            className="p-2 bg-red-500/80 rounded-full hover:bg-red-600 transition shadow-lg border border-white/20"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="p-4 flex-1 overflow-y-auto no-scrollbar" style={{ paddingBottom: '90px' }}>
        {renderContent()}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-sm rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90%] animate-slide-up">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h3 className="font-bold text-slate-800 flex items-center gap-2">
                 <Settings size={18} className="text-slate-500" /> Settings
               </h3>
               <button onClick={() => setShowSettings(false)} className="p-1 rounded-full hover:bg-slate-200 transition">
                 <X size={20} className="text-slate-500" />
               </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              {settingsView === 'MENU' && (
                <div className="space-y-3">
                   <button 
                     onClick={handleStartUpdateCreds}
                     className="w-full bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between hover:bg-slate-50 transition group"
                   >
                     <div className="flex items-center gap-3">
                        <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                           <KeyRound size={20} />
                        </div>
                        <div className="text-left">
                           <h4 className="font-bold text-slate-800 text-sm">Change Credentials</h4>
                           <p className="text-[10px] text-slate-500">Update Password & Mobile</p>
                        </div>
                     </div>
                     <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-500" />
                   </button>

                   <button 
                     onClick={() => alert(`App Version: ${appVersion}\nStatus: Up to date`)}
                     className="w-full bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between hover:bg-slate-50 transition group"
                   >
                     <div className="flex items-center gap-3">
                        <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
                           <RefreshCw size={20} />
                        </div>
                        <div className="text-left">
                           <h4 className="font-bold text-slate-800 text-sm">Check Updates</h4>
                           <p className="text-[10px] text-slate-500">Current v{appVersion}</p>
                        </div>
                     </div>
                     <ChevronRight size={18} className="text-slate-300 group-hover:text-emerald-500" />
                   </button>
                </div>
              )}

              {settingsView === 'VERIFY' && (
                <div className="space-y-4">
                   <div className="text-center mb-4">
                      <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600">
                         <ShieldCheck size={24} />
                      </div>
                      <h4 className="font-bold text-slate-800">Security Check</h4>
                      <p className="text-xs text-slate-500">Please enter the OTP sent to your registered mobile number to proceed.</p>
                   </div>
                   
                   <form onSubmit={handleVerifyOtp} className="space-y-4">
                      <input 
                        type="text" 
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        className="w-full text-center text-2xl font-mono tracking-widest p-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition"
                        placeholder="XXXX"
                        maxLength={4}
                        autoFocus
                      />
                      <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">
                        Verify OTP
                      </button>
                      <button type="button" onClick={() => setSettingsView('MENU')} className="w-full text-xs text-slate-400 font-medium py-2">
                         Cancel
                      </button>
                   </form>
                </div>
              )}

              {settingsView === 'UPDATE' && (
                <div className="space-y-4">
                   <div className="text-center mb-4">
                      <h4 className="font-bold text-slate-800">Update Credentials</h4>
                      <p className="text-xs text-slate-500">Set new login details for General Secretary.</p>
                   </div>

                   <form onSubmit={handleUpdateCreds} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase">New Mobile</label>
                        <div className="relative">
                           <Smartphone className="absolute left-3 top-3 text-slate-400" size={18} />
                           <input 
                              type="tel"
                              value={newCreds.mobile}
                              onChange={(e) => setNewCreds({...newCreds, mobile: e.target.value})}
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                              required
                           />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase">New Password</label>
                        <div className="relative">
                           <KeyRound className="absolute left-3 top-3 text-slate-400" size={18} />
                           <input 
                              type="text"
                              value={newCreds.password}
                              onChange={(e) => setNewCreds({...newCreds, password: e.target.value})}
                              placeholder="Min 4 chars"
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                              required
                           />
                        </div>
                      </div>
                      <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition">
                        Save & Logout
                      </button>
                      <button type="button" onClick={() => setSettingsView('MENU')} className="w-full text-xs text-slate-400 font-medium py-2">
                         Cancel
                      </button>
                   </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation - Restricted for Liaison */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] grid grid-cols-6 py-2 z-20 max-w-md mx-auto pb-4">
        {!isLiaison && (
          <NavButton 
            active={activeTab === Tab.DASHBOARD} 
            onClick={() => setActiveTab(Tab.DASHBOARD)} 
            icon={<LayoutDashboard size={20} />} 
            label="Home"
            color="text-indigo-600"
          />
        )}
        
        {!isLiaison && (
          <NavButton 
            active={activeTab === Tab.MEMBERS} 
            onClick={() => setActiveTab(Tab.MEMBERS)} 
            icon={<Users size={20} />} 
            label="Mem" 
            color="text-blue-600"
          />
        )}
        
        {!isLiaison && (
          <NavButton 
            active={activeTab === Tab.FINANCES} 
            onClick={() => setActiveTab(Tab.FINANCES)} 
            icon={<IndianRupee size={20} />} 
            label="Fin" 
            color="text-emerald-600"
          />
        )}
        
        {/* Liaison Tab - Visible to All, but central for Liaison */}
        <div className={isLiaison ? 'col-span-3' : ''}>
          <NavButton 
            active={activeTab === Tab.LIAISON} 
            onClick={() => setActiveTab(Tab.LIAISON)} 
            icon={<ShieldAlert size={20} />} 
            label="LO" 
            color="text-orange-600"
          />
        </div>
        
        {/* Notices Tab - Visible to All */}
        <div className={isLiaison ? 'col-span-3' : ''}>
           <NavButton 
            active={activeTab === Tab.NOTICES} 
            onClick={() => setActiveTab(Tab.NOTICES)} 
            icon={<Bell size={20} />} 
            label="Note" 
            color="text-pink-600"
          />
        </div>

        {!isLiaison && (
          <NavButton 
            active={activeTab === Tab.COMMUNICATION} 
            onClick={() => setActiveTab(Tab.COMMUNICATION)} 
            icon={<MessageCircle size={20} />} 
            label="Chat" 
            color="text-violet-600"
          />
        )}
      </div>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; color: string }> = ({ active, onClick, icon, label, color }) => (
  <button 
    onClick={onClick} 
    className={`flex flex-col items-center gap-1 py-1 rounded-xl w-full transition-all duration-300 ${active ? `${color} bg-slate-50 scale-110 font-bold` : 'text-slate-400 hover:text-slate-600'}`}
  >
    {icon}
    <span className="text-[10px] font-medium truncate">{label}</span>
  </button>
);

export default App;