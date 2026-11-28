from typing import List, Dict, Any, Optional

def evaluate_anomalies(
    total_kwh: float,
    projected_bill: float,
    primary_goal: Optional[Dict[str, Any]] = None,
    appliances: Optional[List[Dict[str, Any]]] = None
) -> List[Dict[str, Any]]:
    """
    Dynamically evaluates household anomalies and alerts based on:
    - Live appliance monthly electricity draw vs active saving goal target
    - Projected electricity bill vs target budget
    - High-consumption appliance loads (>35% of total household draw)
    """
    alerts = []

    # 1. Primary Saving Goal Threshold Check
    if primary_goal and primary_goal.get("target_kwh"):
        target_kwh = float(primary_goal["target_kwh"])
        target_bill = float(primary_goal.get("target_bill_inr", 3000.0))
        goal_title = primary_goal.get("title", "Active Goal")

        if total_kwh > target_kwh:
            diff_kwh = round(total_kwh - target_kwh, 1)
            diff_bill = max(0, round(projected_bill - target_bill))
            alerts.append({
                "id": "alert-goal-exceeded",
                "type": "projection",
                "severity": "high",
                "title": f"Target Exceeded: {goal_title}",
                "message": (
                    f"Active appliance draw is {total_kwh} kWh, exceeding your target of {target_kwh} kWh "
                    f"by +{diff_kwh} kWh (+₹{diff_bill} over budget). Review your high-draw appliances to bring usage down."
                ),
                "timestamp": "Real-time Telemetry",
                "read": False
            })
        else:
            buffer_kwh = round(target_kwh - total_kwh, 1)
            alerts.append({
                "id": "alert-goal-ontrack",
                "type": "achievement",
                "severity": "success",
                "title": f"On Track: {goal_title} 🎉",
                "message": (
                    f"Excellent! Your household draw ({total_kwh} kWh) is currently within your {target_kwh} kWh target "
                    f"with a {buffer_kwh} kWh buffer remaining for this billing cycle."
                ),
                "timestamp": "Real-time Telemetry",
                "read": False
            })

    # 2. Heavy Load / High-Consumption Appliance Anomaly Check
    if appliances and len(appliances) > 0 and total_kwh > 0:
        sorted_apps = sorted(appliances, key=lambda a: a.get("monthly_kwh", 0), reverse=True)
        top = sorted_apps[0]
        top_kwh = top.get("monthly_kwh", 0)
        pct = round((top_kwh / total_kwh) * 100)

        if pct >= 35:
            alerts.append({
                "id": "alert-top-consumer",
                "type": "appliance",
                "severity": "medium",
                "title": f"Dominant Consumer: {top.get('name', 'Main Device')}",
                "message": (
                    f"{top.get('name')} accounts for {pct}% of your household electricity ({top_kwh} kWh/mo, ~₹{top.get('monthly_cost_inr', 0)}/mo). "
                    f"Optimizing its daily run schedule has the highest potential for bill reduction."
                ),
                "timestamp": "Active Inventory Analysis",
                "read": False
            })

    # 3. Water Geyser / Heating Efficiency Check
    geysers = [a for a in (appliances or []) if "geyser" in a.get("name", "").lower() or a.get("category") == "utility"]
    if geysers:
        g = geysers[0]
        if g.get("daily_hours", 0) > 1.2:
            extra_units = round(g.get("watts", 2000) * (g.get("daily_hours", 0) - 1.0) * 30 / 1000, 1)
            alerts.append({
                "id": "alert-geyser-runtime",
                "type": "appliance",
                "severity": "medium",
                "title": "Water Geyser Runtime Warning",
                "message": (
                    f"{g.get('name')} is set to {g.get('daily_hours')} hrs/day. Reducing runtime to 45 mins - 1 hour "
                    f"avoids ~{extra_units} kWh (~₹{round(extra_units * 6.2)}) in unnecessary water reheating."
                ),
                "timestamp": "Telemetry Scan",
                "read": False
            })

    return alerts
