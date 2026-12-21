import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const STATUS_COLORS = {
  completed: "#55d6a5",
  in_progress: "#9a8cff",
  pending: "#8290a8",
};

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { value, payload: point } = payload[0];
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-label">{point.name}</span>
      <strong>{value} tasks</strong>
      <span>{point.percentage}% of all tasks</span>
    </div>
  );
}

function ChartEmptyNote({ title, description }) {
  return (
    <p className="chart-empty-note"><strong>{title}</strong> {description}</p>
  );
}

function getStatusDistribution(stats) {
  const items = [
    { key: "completed", name: "Completed", value: stats.completed },
    { key: "in_progress", name: "In Progress", value: stats.in_progress },
    { key: "pending", name: "Pending", value: stats.pending },
  ];

  if (!stats.total) {
    return items.map((item) => ({ ...item, percentage: 0 }));
  }

  const exactPercentages = items.map((item) => (item.value * 100) / stats.total);
  const percentages = exactPercentages.map(Math.floor);
  const remainingPercentage = 100 - percentages.reduce((sum, percentage) => sum + percentage, 0);
  const remainderOrder = exactPercentages
    .map((percentage, index) => ({ index, remainder: percentage - percentages[index] }))
    .sort((a, b) => b.remainder - a.remainder);

  remainderOrder.slice(0, remainingPercentage).forEach(({ index }) => {
    percentages[index] += 1;
  });

  return items.map((item, index) => ({ ...item, percentage: percentages[index] }));
}

export function TaskDistributionChart({ stats }) {
  const data = getStatusDistribution(stats);

  return (
    <section className="panel dashboard-chart-panel distribution-panel">
      <div className="panel-heading">
        <h2>Task distribution</h2>
      </div>
      <div className="distribution-content">
        <div className="donut-wrap" role="img" aria-label={`Task distribution: ${data.map(({ name, value, percentage }) => `${name} ${value}, ${percentage}%`).join("; ")}`}>
          {stats.total > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="70%"
                  outerRadius="92%"
                  paddingAngle={data.filter((item) => item.value > 0).length > 1 ? 4 : 0}
                  stroke="none"
                >
                  {data.map((entry) => <Cell key={entry.key} fill={STATUS_COLORS[entry.key]} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="donut-empty-track" aria-hidden="true" />
          )}
          <div className="donut-center" aria-hidden="true">
            <strong>{stats.total}</strong>
            <span>total tasks</span>
          </div>
        </div>
        <ul className="distribution-legend">
          {data.map((item) => (
            <li key={item.key}>
              <span className="distribution-label">
                <i style={{ backgroundColor: STATUS_COLORS[item.key] }} />
                {item.name}
              </span>
              <span className="distribution-value">{item.value}<small>{item.percentage}%</small></span>
            </li>
          ))}
        </ul>
      </div>
      {stats.total === 0 && (
        <ChartEmptyNote title="No task data yet." description="Status segments appear as tasks are added." />
      )}
    </section>
  );
}
