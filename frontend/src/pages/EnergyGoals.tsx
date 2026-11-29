import React, { useState } from "react";
import {
  Target,
  Award,
  Plus,
  CheckCircle2,
  TrendingDown,
  Sparkles,
  Trophy,
  Calendar,
  X,
  Trash2,
  Pencil,
} from "lucide-react";
import { Goal } from "../types";
import { calculateBillFromKwh, calculateKwhFromBill } from "../utils/calculatorLogic";

interface EnergyGoalsProps {
  goals: Goal[];
  onAddGoal: (goal: Goal) => void;
  onUpdateGoal: (goal: Goal) => void;
  onDeleteGoal: (goalId: string) => void;
  currentKwh: number;
  currentBillInr: number;
}

export const EnergyGoals: React.FC<EnergyGoalsProps> = ({
  goals,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  currentKwh,
  currentBillInr,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [title, setTitle] = useState("");
  
  const nextMonthDefault = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toLocaleString("en-US", { month: "long", year: "numeric" });
  })();

  const defaultKwh = currentKwh > 0 ? Math.round(currentKwh * 0.85) : 440;
  const [targetKwh, setTargetKwh] = useState<string | number>(defaultKwh);
  const [targetBill, setTargetBill] = useState<string | number>(calculateBillFromKwh(defaultKwh));
  const [targetMonth, setTargetMonth] = useState(nextMonthDefault);

  // Two-way synchronization handlers
  const handleKwhChange = (val: string) => {
    setTargetKwh(val);
    if (val === "") {
      setTargetBill("");
      return;
    }
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setTargetBill(calculateBillFromKwh(num));
    }
  };

  const handleBillChange = (val: string) => {
    setTargetBill(val);
    if (val === "") {
      setTargetKwh("");
      return;
    }
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setTargetKwh(calculateKwhFromBill(num));
    }
  };

  const openAddModal = () => {
    setEditingGoal(null);
    setTitle("");
    const initKwh = currentKwh > 0 ? Math.round(currentKwh * 0.85) : 440;
    setTargetKwh(initKwh);
    setTargetBill(calculateBillFromKwh(initKwh));
    setTargetMonth(nextMonthDefault);
    setIsModalOpen(true);
  };

  const openEditModal = (goal: Goal) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setTargetKwh(goal.targetKwh);
    setTargetBill(goal.targetBillInr);
    setTargetMonth(goal.targetMonth);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedKwh = typeof targetKwh === "number" ? targetKwh : parseFloat(targetKwh) || 0;
    const parsedBill = typeof targetBill === "number" ? targetBill : parseFloat(targetBill) || 0;

    if (editingGoal) {
      const updated: Goal = {
        ...editingGoal,
        title,
        targetKwh: parsedKwh,
        targetBillInr: parsedBill,
        targetMonth,
        achieved: currentKwh <= parsedKwh,
      };
      onUpdateGoal(updated);
    } else {
      const newGoal: Goal = {
        id: "goal-" + Date.now(),
        title,
        targetKwh: parsedKwh,
        currentKwh,
        targetBillInr: parsedBill,
        currentBillInr,
        targetMonth,
        achieved: currentKwh <= parsedKwh,
      };
      onAddGoal(newGoal);
    }

    setIsModalOpen(false);
    setEditingGoal(null);
    setTitle("");
  };

  const achievements = [
    {
      title: "October Energy Master",
      desc: "Kept consumption 12% below monthly budget.",
      date: "Oct 2026",
      icon: Trophy,
    },
    {
      title: "Slab Defender",
      desc: "Successfully stayed below the 400-unit top tier tariff.",
      date: "Sep 2026",
      icon: Award,
    },
    {
      title: "Clean Grid Champion",
      desc: "Operated Geyser during early clean morning hours for 20 days straight.",
      date: "Aug 2026",
      icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800">
              <Target className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Household Energy-Saving Goals
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Set concrete monthly kWh and financial reduction targets to keep bills within budget.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Set New Goal</span>
        </button>
      </div>

      {/* Active Goals List */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Active Monthly Targets
        </h4>

        {goals.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white border border-dashed border-slate-300 text-slate-500">
            <Target className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No active monthly targets</p>
            <p className="text-xs text-slate-400 mt-1">Click "Set New Goal" above to create an energy or budget ceiling.</p>
          </div>
        ) : (
          goals.map((g) => {
            const effectiveCurrentKwh = currentKwh > 0 ? currentKwh : g.currentKwh;
            const progressPct = Math.round((effectiveCurrentKwh / g.targetKwh) * 100);
            const isOver = effectiveCurrentKwh > g.targetKwh;
            const isAchieved = effectiveCurrentKwh <= g.targetKwh;

            return (
              <div
                key={g.id}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-3 rounded-xl ${
                        isAchieved ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isAchieved ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Target className="w-5 h-5 text-amber-600" />}
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-slate-900">{g.title}</h5>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Cycle: <strong>{g.targetMonth}</strong> • Target Bill: <strong>₹{g.targetBillInr}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2.5">
                    <div className="text-left sm:text-right mr-1">
                      <span className="text-xs font-bold text-slate-500 uppercase block">Current vs Target</span>
                      <span className="text-sm font-black text-slate-900">
                        {effectiveCurrentKwh} / {g.targetKwh} kWh
                      </span>
                    </div>

                    <button
                      onClick={() => openEditModal(g)}
                      className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                      title="Edit Target"
                      aria-label="Edit Target"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onDeleteGoal(g.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                      title="Delete Target"
                      aria-label="Delete Target"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${Math.min(100, progressPct)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>{progressPct}% of target energy threshold used</span>
                    <span className={isOver ? "text-amber-600 font-bold" : "text-emerald-700 font-bold"}>
                      {isOver
                        ? `Exceeded by +${Math.round(effectiveCurrentKwh - g.targetKwh)} kWh`
                        : `${Math.round(g.targetKwh - effectiveCurrentKwh)} kWh remaining in budget`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Badges & Achievements Section */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
        <h4 className="text-sm font-bold text-slate-900 mb-1">
          Efficiency Achievements & Badges
        </h4>
        <p className="text-xs text-slate-500 mb-5">
          Milestones unlocked through continuous household energy reduction
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {achievements.map((ach, idx) => {
            const Icon = ach.icon;
            return (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">{ach.title}</h5>
                  <p className="text-xs text-slate-500 mt-0.5">{ach.desc}</p>
                  <span className="text-[10px] font-bold text-emerald-700 mt-2 block">
                    {ach.date ? `Unlocked: ${ach.date}` : "In Progress"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Target Modal (Create or Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setIsModalOpen(false);
                setEditingGoal(null);
              }}
              className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              {editingGoal ? "Edit Energy Target" : "Set New Energy Target"}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {editingGoal
                ? "Update your monthly caps on kWh and electricity expenditure."
                : "Establish monthly caps on kWh and electricity expenditure."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Goal Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Cut AC and Geyser power in Dec"
                  className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Target Units (kWh)</label>
                  <input
                    type="number"
                    min="1"
                    max="5000"
                    step="any"
                    required
                    value={targetKwh}
                    onChange={(e) => handleKwhChange(e.target.value)}
                    placeholder="e.g. 400"
                    className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Auto-syncs bill</span>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Target Bill (₹)</label>
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    step="any"
                    required
                    value={targetBill}
                    onChange={(e) => handleBillChange(e.target.value)}
                    placeholder="e.g. 2588"
                    className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Auto-syncs units</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Target Cycle Month</label>
                <input
                  type="text"
                  value={targetMonth}
                  onChange={(e) => setTargetMonth(e.target.value)}
                  className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingGoal(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
                >
                  {editingGoal ? "Save Changes" : "Create Target"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
