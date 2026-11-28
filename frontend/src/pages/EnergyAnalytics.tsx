import React from "react";
import {
  PieChart as PieChartIcon,
  Zap,
  Clock,
  TrendingDown,
  Info,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import { Appliance, DailyTelemetry, HourlyTelemetry, MonthlyTelemetry } from "../types";

interface EnergyAnalyticsProps {
  appliances: Appliance[];
  hourlyReadings?: HourlyTelemetry[];
  dailyReadings?: DailyTelemetry[];
  monthlyReadings?: MonthlyTelemetry[];
}

export const EnergyAnalytics: React.FC<EnergyAnalyticsProps> = ({
  appliances,
}) => {
  const COLORS = ["#059669", "#10b981", "#34d399", "#6ee7b7", "#0284c7", "#6366f1", "#f59e0b", "#ec4899"];

  const pieData = appliances.map((a) => {
    let label = a.name;
    if (a.name.includes("AC") || a.name.includes("Air")) label = "1.5T Split AC";
    else if (a.name.includes("Refrigerator") || a.name.includes("Fridge")) label = "Refrigerator";
    else if (a.name.includes("Fan")) label = "BLDC Fans";
    else if (a.name.includes("Geyser") || a.name.includes("Heater")) label = "Water Geyser";
    else if (a.name.includes("Light") || a.name.includes("LED")) label = "LED Lights";
    else if (a.name.includes("Washing")) label = "Washing Machine";
    else if (a.name.includes("Microwave")) label = "Microwave";
    else if (a.name.includes("TV")) label = "Smart TV";
    else if (label.length > 16) label = label.slice(0, 15) + "…";
    return {
      name: label,
      value: a.monthlyKwh,
    };
  });

  const totalMonthlyKwh = Math.round(appliances.reduce((acc, a) => acc + a.monthlyKwh, 0) * 10) / 10;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800">
              <PieChartIcon className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Household Energy Consumption Analytics
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Device-level power distribution, category load shares, and peak demand time-of-day breakdowns.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Combined Appliance Draw:</span>
          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
            {totalMonthlyKwh} kWh/mo
          </span>
        </div>
      </div>

      {/* Two Column Breakdown Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Load Distribution Donut Chart (5 Columns) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Category Load Share
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Proportional split of household power by device
            </p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => [`${val} kWh`, "Usage"]} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Peak vs Off-Peak Insights (7 Columns) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Peak vs. Off-Peak Usage Breakdown
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              Analysis of discretionary loads operating during peak utility slab hours
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Morning Demand Peak (06:30 AM – 09:30 AM)</span>
                  <span className="font-bold text-slate-900">118 kWh (22%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: "22%" }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Driven by Water Geyser and morning cooking appliances.</p>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Evening AC & Lighting Peak (07:00 PM – 11:30 PM)</span>
                  <span className="font-bold text-slate-900">232 kWh (44%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: "44%" }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Driven by 1.5 Ton Living Room Split AC & Television.</p>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">Night Off-Peak Baseline (12:00 AM – 06:00 AM)</span>
                  <span className="font-bold text-slate-900">181 kWh (34%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-teal-500 h-full rounded-full" style={{ width: "34%" }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Steady standby draw from Refrigerator and BLDC fans.</p>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 mt-6 flex items-center justify-between text-xs">
            <span className="text-emerald-900 font-semibold">
              Shifting 15% of evening AC draw to eco-timer mode saves:
            </span>
            <span className="font-bold text-emerald-800 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
              ₹210 / month
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
