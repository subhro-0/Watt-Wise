import { Appliance, Goal, AlertNotification } from "../types";

export function evaluateDynamicAlerts(
  appliances: Appliance[],
  goals: Goal[],
  projectedBillInr: number,
  existingAlerts: AlertNotification[] = []
): AlertNotification[] {
  const readMap = new Map<string, boolean>();
  for (const a of existingAlerts) {
    if (a.read) {
      readMap.set(a.id, true);
    }
  }

  const alerts: AlertNotification[] = [];
  const totalKwh = Math.round(appliances.reduce((acc, curr) => acc + curr.monthlyKwh, 0));
  const primaryGoal = goals[0];

  // 1. Goal Overrun or On-Track Alert
  if (primaryGoal) {
    const targetKwh = primaryGoal.targetKwh;
    const targetBill = primaryGoal.targetBillInr;
    const goalTitle = primaryGoal.title || "Monthly Target";

    if (totalKwh > targetKwh) {
      const diffKwh = Math.round(totalKwh - targetKwh);
      const diffBill = Math.max(0, Math.round(projectedBillInr - targetBill));
      const alertId = "alert-goal-exceeded";

      alerts.push({
        id: alertId,
        type: "projection",
        severity: "high",
        title: `Target Exceeded: ${goalTitle}`,
        message: `Active appliance draw is ${totalKwh} kWh, exceeding your target of ${targetKwh} kWh by +${diffKwh} kWh (+₹${diffBill} over budget). Review your high-draw appliances to bring usage down.`,
        timestamp: "Real-time Telemetry",
        read: readMap.get(alertId) ?? false,
      });
    } else {
      const bufferKwh = Math.round(targetKwh - totalKwh);
      const alertId = "alert-goal-ontrack";

      alerts.push({
        id: alertId,
        type: "achievement",
        severity: "success",
        title: `On Track: ${goalTitle} 🎉`,
        message: `Excellent! Your household draw (${totalKwh} kWh) is within your ${targetKwh} kWh target with a ${bufferKwh} kWh buffer remaining for this billing cycle.`,
        timestamp: "Real-time Telemetry",
        read: readMap.get(alertId) ?? false,
      });
    }
  }

  // 2. High Consumption Appliance Anomaly
  if (appliances.length > 0 && totalKwh > 0) {
    const sorted = [...appliances].sort((a, b) => b.monthlyKwh - a.monthlyKwh);
    const top = sorted[0];
    const pct = Math.round((top.monthlyKwh / totalKwh) * 100);

    if (pct >= 30) {
      const alertId = "alert-top-consumer";
      alerts.push({
        id: alertId,
        type: "appliance",
        severity: "medium",
        title: `Dominant Consumer: ${top.name}`,
        message: `${top.name} accounts for ${pct}% of your household electricity (${top.monthlyKwh} kWh/mo, ~₹${top.monthlyCostInr}/mo). Optimizing its daily run schedule has the highest potential for bill reduction.`,
        timestamp: "Active Inventory Analysis",
        read: readMap.get(alertId) ?? false,
      });
    }
  }

  // 3. Water Geyser / Extended Runtime Warning
  const geyser = appliances.find(
    (a) => a.name.toLowerCase().includes("geyser") || a.category === "utility"
  );
  if (geyser && geyser.dailyHours > 1.2) {
    const alertId = "alert-geyser-runtime";
    const extraUnits = Math.round((geyser.watts * (geyser.dailyHours - 1.0) * 30) / 1000);
    alerts.push({
      id: alertId,
      type: "appliance",
      severity: "medium",
      title: "Water Geyser Runtime Warning",
      message: `${geyser.name} is set to ${geyser.dailyHours} hrs/day. Reducing runtime to 45 mins - 1 hour avoids ~${extraUnits} kWh (~₹${Math.round(extraUnits * 6.2)}) in unnecessary water reheating.`,
      timestamp: "Telemetry Scan",
      read: readMap.get(alertId) ?? false,
    });
  }

  return alerts;
}
