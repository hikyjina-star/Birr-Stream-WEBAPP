import { useGetVipUpgradeGoals, getGetVipUpgradeGoalsQueryKey } from "@workspace/api-client-react";
import { ArrowLeft, Lock, CheckCircle2, Users, TrendingUp } from "lucide-react";
import { Link } from "wouter";

function fmt(n: number) {
  return n.toLocaleString("en-ET", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

const GOAL_COLORS = [
  { bg: "bg-[#F5E6A3]", text: "text-[#8B7200]", bar: "bg-[#D4B61B]" },
  { bg: "bg-[#C9BDF5]", text: "text-[#5B44BE]", bar: "bg-[#5B44BE]" },
  { bg: "bg-[#F2A89A]", text: "text-[#C0402E]", bar: "bg-[#C0402E]" },
  { bg: "bg-[#1A1A1A]", text: "text-white", bar: "bg-primary" },
];

export default function VipUpgrades() {
  const { data: goals, isLoading } = useGetVipUpgradeGoals({ query: { queryKey: getGetVipUpgradeGoalsQueryKey() } });

  return (
    <div className="px-4 py-6 max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard" className="w-9 h-9 bg-card rounded-full flex items-center justify-center border border-border">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-xl font-bold text-foreground">VIP Upgrades</h1>
      </div>

      <div className="bg-[#1A1A1A] rounded-3xl p-5 mb-5 text-white">
        <p className="text-gray-400 text-sm">Earn premium VIP packages by growing your network. No cash purchase required.</p>
        <div className="mt-3 flex gap-3">
          <div className="flex items-center gap-1.5 text-gray-300 text-xs">
            <Users className="w-3.5 h-3.5" /> Direct referrals
          </div>
          <div className="flex items-center gap-1.5 text-gray-300 text-xs">
            <TrendingUp className="w-3.5 h-3.5" /> Network volume
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? Array(4).fill(0).map((_, i) => (
          <div key={i} className="h-48 bg-card rounded-3xl animate-pulse border border-border" />
        )) : goals?.map((goal, i) => {
          const colors = GOAL_COLORS[i % GOAL_COLORS.length];
          return (
            <div key={goal.id} className={`${colors.bg} rounded-3xl p-5`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className={`text-xs font-bold uppercase tracking-wider ${colors.text} opacity-60`}>Milestone</span>
                  <h3 className={`text-xl font-bold ${colors.text} mt-0.5`}>{goal.packageName}</h3>
                </div>
                {goal.isUnlocked
                  ? <CheckCircle2 className={`w-7 h-7 ${colors.text}`} />
                  : <Lock className={`w-6 h-6 ${colors.text} opacity-40`} />
                }
              </div>

              {/* Requirements */}
              <div className="space-y-3">
                {/* Direct Referrals */}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className={`text-xs font-semibold ${colors.text} opacity-70`}>Direct Referrals</span>
                    <span className={`text-xs font-bold ${colors.text}`}>
                      {goal.currentDirectReferrals}/{goal.requiredDirectReferrals}
                    </span>
                  </div>
                  <div className={`h-2 ${colors.text === "text-white" ? "bg-white/10" : "bg-black/10"} rounded-full overflow-hidden`}>
                    <div
                      className={`h-full ${colors.bar} rounded-full transition-all duration-500`}
                      style={{ width: `${Math.min(100, (goal.currentDirectReferrals / goal.requiredDirectReferrals) * 100)}%` }}
                    />
                  </div>
                </div>
                {/* Downline Volume */}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className={`text-xs font-semibold ${colors.text} opacity-70`}>Network Volume</span>
                    <span className={`text-xs font-bold ${colors.text}`}>
                      {fmt(goal.currentDownlineVolume)}/{fmt(goal.requiredDownlineVolume)} ETB
                    </span>
                  </div>
                  <div className={`h-2 ${colors.text === "text-white" ? "bg-white/10" : "bg-black/10"} rounded-full overflow-hidden`}>
                    <div
                      className={`h-full ${colors.bar} rounded-full transition-all duration-500`}
                      style={{ width: `${Math.min(100, (goal.currentDownlineVolume / goal.requiredDownlineVolume) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className={`mt-4 flex items-center justify-between`}>
                <span className={`text-sm font-bold ${colors.text}`}>Overall: {goal.progressPercent}%</span>
                {goal.isUnlocked ? (
                  <span className={`text-xs font-bold px-3 py-1 rounded-full bg-white/20 ${colors.text}`}>Unlocked!</span>
                ) : (
                  <span className={`text-xs ${colors.text} opacity-60`}>{100 - goal.progressPercent}% remaining</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
