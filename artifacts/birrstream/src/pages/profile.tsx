import { useGetUserProfile, getGetUserProfileQueryKey, useLogout } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Settings2, Receipt, Trash2, ChevronRight, LogOut, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { UpperScreenBg } from "@/components/upper-screen-bg";
import mainBalanceIcon from "@/assets/decor/profile-main-balance-card.svg";
import depositedIcon from "@/assets/decor/profile-deposited-card.svg";
import totalYieldIcon from "@/assets/decor/profile-total-yield-card.svg";
import withdrawnIcon from "@/assets/decor/profile-withdrawn-card.svg";

export default function Profile() {
  const { user: authUser, logout } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { data: profile } = useGetUserProfile({ query: { queryKey: getGetUserProfileQueryKey() } });
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        logout();
        setLocation("/login");
        toast({ title: "Signed out" });
      },
    });
  };

  const user = profile ?? authUser;
  const initials = user?.fullName?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() ?? "U";

  const sections = [
    {
      title: "Account",
      items: [
        { icon: Settings2, label: "Withdrawal Settings", href: "/withdrawal-settings", color: "bg-[#A8D5B5] text-[#2B7A4B]" },
        { icon: Receipt, label: "Transaction History", href: "/transactions", color: "bg-[#C9BDF5] text-[#5B44BE]" },
      ],
    },
    {
      title: "Network",
      items: [
        { icon: ChevronRight, label: "My Referral Code", href: "/referral", color: "bg-[#F5E6A3] text-[#8B7200]" },
        { icon: ChevronRight, label: "Affiliate Network", href: "/affiliate-network", color: "bg-primary/10 text-primary" },
        { icon: ChevronRight, label: "VIP Upgrade Goals", href: "/vip-upgrades", color: "bg-[#F2A89A] text-[#C0402E]" },
      ],
    },
    {
      title: "Danger Zone",
      items: [
        { icon: Trash2, label: "Delete Account", href: "/delete-account", color: "bg-[#F2A89A] text-[#C0402E]" },
      ],
    },
  ];

  return (
    <div className="px-4 py-6 max-w-md mx-auto relative">
      <UpperScreenBg />
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <Link href="/dashboard" className="w-9 h-9 bg-white/40 backdrop-blur-md rounded-full flex items-center justify-center border border-white/50 shadow-sm">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="backdrop-blur-md bg-white/40 rounded-2xl px-4 py-2 shadow-sm border border-white/50">
          <h1 className="text-xl font-bold text-foreground">Profile</h1>
        </div>
        <button onClick={handleLogout} className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors backdrop-blur-md bg-white/40 rounded-2xl px-3 py-2 border border-white/50 shadow-sm">
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>

      {/* Avatar & Name */}
      <div className="flex items-center gap-4 mb-6 relative z-10">
        <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary/25">
          {initials}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">{user?.fullName}</h2>
          <p className="text-muted-foreground text-sm">@{user?.username}</p>
          <p className="text-muted-foreground text-xs">{user?.email}</p>
        </div>
      </div>

      {/* Membership Card (green, like the profile screenshot) */}
      <div className="bg-[#A8D5B5] rounded-3xl p-5 mb-6 relative z-10">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[#2B7A4B] text-xs font-bold uppercase tracking-wider">BirrStream Member</p>
          <div className="w-6 h-6 bg-[#2B7A4B]/20 rounded-full" />
        </div>
        <div className="bg-[#2B7A4B]/10 rounded-2xl px-4 py-3 mb-2">
          <p className="font-mono font-bold text-[#2B7A4B] tracking-widest text-sm">{user?.referralCode}</p>
        </div>
        <p className="text-[#2B7A4B]/60 text-xs">Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</p>
      </div>

      {/* Balance summary */}
      <div className="grid grid-cols-2 gap-3 mb-6 relative z-10">
        {[
          { label: "Main Balance", value: user?.mainBalance ?? 0, color: "bg-[#1A1A1A] text-white", icon: mainBalanceIcon },
          { label: "Total Yield", value: user?.totalYield ?? 0, color: "bg-[#F5E6A3] text-[#8B7200]", icon: totalYieldIcon },
          { label: "Deposited", value: user?.totalDeposited ?? 0, color: "bg-[#C9BDF5] text-[#5B44BE]", icon: depositedIcon },
          { label: "Withdrawn", value: user?.totalWithdrawn ?? 0, color: "bg-[#F2A89A] text-[#C0402E]", icon: withdrawnIcon },
        ].map(item => (
          <div key={item.label} className={`${item.color} rounded-2xl p-3 relative overflow-hidden`}>
            <img
              src={item.icon}
              alt=""
              aria-hidden="true"
              className="absolute -right-2 -bottom-2 h-12 w-12 object-contain pointer-events-none select-none opacity-90"
            />
            <div className="relative z-10">
              <p className="text-xs opacity-60 mb-0.5">{item.label}</p>
              <p className="font-bold">{item.value.toLocaleString("en-ET", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              <p className="text-xs opacity-50">ETB</p>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Sections */}
      {sections.map(section => (
        <div key={section.title} className="mb-5 relative z-10">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-1">{section.title}</p>
          <div className="bg-card rounded-3xl border border-border overflow-hidden">
            {section.items.map((item, i) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center justify-between px-4 py-4 hover:bg-muted/30 transition-colors ${i < section.items.length - 1 ? "border-b border-border" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-sm text-foreground">{item.label}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
