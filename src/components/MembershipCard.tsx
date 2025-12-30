import { Shield, User, Users, CreditCard } from 'lucide-react';

interface MembershipCardProps {
  name: string;
  fatherName: string;
  epicNumber: string;
  phoneNumber: string;
}

export function MembershipCard({ name, fatherName, epicNumber, phoneNumber }: MembershipCardProps) {
  return (
    <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-xl p-6 text-white shadow-xl">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="w-6 h-6" />
        <h3 className="font-bold text-lg">Digital Membership Card</h3>
      </div>

      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 space-y-3">
        <div className="flex items-start gap-3">
          <User className="w-5 h-5 mt-1 flex-shrink-0" />
          <div>
            <p className="text-xs text-red-100 uppercase tracking-wide">Name</p>
            <p className="font-semibold text-lg">{name}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Users className="w-5 h-5 mt-1 flex-shrink-0" />
          <div>
            <p className="text-xs text-red-100 uppercase tracking-wide">Father's Name</p>
            <p className="font-semibold">{fatherName}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <CreditCard className="w-5 h-5 mt-1 flex-shrink-0" />
          <div>
            <p className="text-xs text-red-100 uppercase tracking-wide">EPIC Number</p>
            <p className="font-semibold font-mono tracking-wider">{epicNumber}</p>
          </div>
        </div>

        <div className="pt-3 border-t border-white/20">
          <p className="text-xs text-red-100">Mobile: {phoneNumber}</p>
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-sm font-semibold">Tamil Nadu Victory Society</p>
        <p className="text-xs text-red-100">AIyutham Campaign</p>
      </div>
    </div>
  );
}
