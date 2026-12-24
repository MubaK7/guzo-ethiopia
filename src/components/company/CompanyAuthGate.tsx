import React, { useState } from 'react';
import { ArrowRight, Building2, CheckCircle2, FileUp, Lock, LogIn } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo, Button, Card, CompanyLogoBadge, StatusBadge } from '../DesignSystem';

interface Props {
  onAuthenticated: (companyId: string) => void;
}

export const CompanyAuthGate: React.FC<Props> = ({ onAuthenticated }) => {
  const { lang, setLang, companies, registerCompany } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login state
  const [selectedId, setSelectedId] = useState<string>(companies[0]?.id || 'zemen-bus');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register state
  const [companyName, setCompanyName] = useState('');
  const [companyNameAm, setCompanyNameAm] = useState('');
  const [regNumber, setRegNumber] = useState('ET-MOT-2026-');
  const [tinNumber, setTinNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('+251 911 ');
  const [regEmail, setRegEmail] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onAuthenticated(selectedId);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const created = registerCompany({
      name: companyName,
      nameAm: companyNameAm || companyName,
      code: companyName.slice(0, 3).toUpperCase() || 'BUS',
      taglineEn: 'Verified Intercity Bus Partner',
      taglineAm: 'የተረጋገጠ የከተማ አቋራጭ አውቶቡስ አጋር',
      accentColor: '#006B3C',
      secondaryColor: '#F5C242',
      registrationNumber: regNumber,
      tinNumber,
      contactPerson,
      phone,
      email: regEmail,
      officeAddress,
      routesCovered: ['Addis Ababa'],
      documents: [
        { name: 'Business Registration Certificate.pdf', verified: false, uploadedAt: new Date().toISOString().slice(0, 10) },
        { name: 'Ministry of Transport Operator Permit.pdf', verified: false, uploadedAt: new Date().toISOString().slice(0, 10) },
      ],
    });
    setSubmittedName(created.name);
  };

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col">
      <header className="bg-[#003820] text-white px-4 sm:px-6 h-16 flex items-center justify-between">
        <BrandLogo dark compact lang={lang} />
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs font-semibold text-emerald-200">
            Bus Company Portal
          </span>
          <div className="flex items-center bg-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                lang === 'en' ? 'bg-[#F5C242] text-[#182822]' : 'text-white/80'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('am')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                lang === 'am' ? 'bg-[#F5C242] text-[#182822]' : 'text-white/80'
              }`}
            >
              አማ
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10">
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4ED] text-[#004D2C] text-xs font-bold mb-2">
            <Building2 className="h-3.5 w-3.5" />
            Guzo Ethiopia • Operator Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182822]">
            {mode === 'login' ? 'Sign In to Your Company Dashboard' : 'Register Your Bus Company'}
          </h1>
          <p className="text-sm text-[#66736D] mt-1">
            Manage your routes, towns, boarding times, ticket prices (+50 ETB Guzo fee), payment options & sales.
          </p>
        </div>

        {/* Toggle Switch */}
        <div className="flex bg-white border border-[#E2E8E4] p-1 rounded-2xl max-w-md mx-auto mb-6 shadow-xs">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setSubmittedName(null);
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              mode === 'login' ? 'bg-[#006B3C] text-white' : 'text-[#66736D] hover:text-[#182822]'
            }`}
          >
            Company Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setSubmittedName(null);
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              mode === 'register' ? 'bg-[#006B3C] text-white' : 'text-[#66736D] hover:text-[#182822]'
            }`}
          >
            Register Company
          </button>
        </div>

        {mode === 'login' ? (
          <Card className="max-w-lg mx-auto">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-2">
                  Select Your Bus Company
                </label>
                <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
                  {companies.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(c.id);
                        setEmail(c.email);
                      }}
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                        selectedId === c.id
                          ? 'border-[#006B3C] bg-[#E8F3ED]/60'
                          : 'border-[#E2E8E4] hover:bg-[#F8FAF9]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <CompanyLogoBadge company={c} size="sm" />
                        <div>
                          <p className="text-sm font-extrabold text-[#182822]">{c.name}</p>
                          <p className="text-xs text-[#66736D]">{c.email}</p>
                        </div>
                      </div>
                      <StatusBadge status={c.status} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Email (optional in demo)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operations@zemenbus.et"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Password (optional in demo)
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#66736D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                <LogIn className="h-4 w-4" />
                Open Company Dashboard
              </Button>
            </form>
          </Card>
        ) : submittedName ? (
          <Card className="text-center py-10">
            <CheckCircle2 className="h-12 w-12 text-[#006B3C] mx-auto mb-3" />
            <h2 className="text-xl font-extrabold text-[#182822]">
              {submittedName} Submitted — Status: Pending
            </h2>
            <p className="text-sm text-[#66736D] max-w-md mx-auto mt-2">
              Your registration has been sent to the Guzo Ethiopia Admin team for review. Once approved, you can publish departures and sell tickets.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button onClick={() => setMode('login')}>Sign In to Preview Portal</Button>
              <Button variant="outline" onClick={() => setSubmittedName(null)}>
                Register Another
              </Button>
            </div>
          </Card>
        ) : (
          <Card>
            <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Company Name (English) *
                </label>
                <input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Zemen Bus"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Company Name (Amharic)
                </label>
                <input
                  value={companyNameAm}
                  onChange={(e) => setCompanyNameAm(e.target.value)}
                  placeholder="ለምሳሌ ዘመን ባስ"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Business Registration No. *
                </label>
                <input
                  required
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  TIN Number *
                </label>
                <input
                  required
                  value={tinNumber}
                  onChange={(e) => setTinNumber(e.target.value)}
                  placeholder="00XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Contact Person *
                </label>
                <input
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Phone Number *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Office Address *
                </label>
                <input
                  required
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  placeholder="Bole, Addis Ababa"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="border-2 border-dashed border-[#B7DFCA] bg-[#F4FAF6] rounded-2xl p-4 text-center">
                  <FileUp className="h-6 w-6 text-[#006B3C] mx-auto mb-1.5" />
                  <p className="text-xs font-bold text-[#182822]">
                    Operator License, Business Registration, TIN & Fleet Insurance (PDF/PNG)
                  </p>
                </div>
              </div>

              <div className="sm:col-span-2 flex justify-end">
                <Button type="submit" variant="primary" size="lg">
                  Submit to Guzo Ethiopia
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </Card>
        )}
      </main>
    </div>
  );
};
