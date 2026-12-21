import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/constants";
import { SearchIcon } from "./Icons";

/** Search box + status/priority dropdowns. Fully controlled by the parent. */
export default function FilterBar({ search, status, priority, onChange, onClear, hasActiveFilters }) {
  return (
    <div className="filter-bar">
      <div className="search-box">
        <SearchIcon size={16} />
        <input
          type="search"
          value={search}
          onChange={(event) => onChange("search", event.target.value)}
          placeholder="Search tasks by title…"
          aria-label="Search tasks by title"
        />
      </div>

      <select
        value={status}
        onChange={(event) => onChange("status", event.target.value)}
        aria-label="Filter by status"
      >
        <option value="">All statuses</option>
        {STATUS_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <select
        value={priority}
        onChange={(event) => onChange("priority", event.target.value)}
        aria-label="Filter by priority"
      >
        <option value="">All priorities</option>
        {PRIORITY_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      {hasActiveFilters && (
        <button type="button" className="btn btn-ghost" onClick={onClear}>
          Clear
        </button>
      )}
    </div>
  );
}
