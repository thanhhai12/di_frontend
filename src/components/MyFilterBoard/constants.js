// Constants for filter options (moved from index.jsx for HMR compatibility)
/** @type {import("./index.jsx").FilterOption[]} */
export const DEFAULT_DATE_OPTIONS = [...Array(30)].map((_, idx) => ({
  value: String(idx),
  label: String(idx),
}));

/** @type {import("./index.jsx").FilterOption[]} */
export const METRIC_CLASS_OPTIONS = [
  { value: "mean", label: "Mean" },
  { value: "median", label: "Median" },
];

/** @type {import("./index.jsx").FilterOption[]} */
export const DATE_FILTER_OPTIONS = [
  { value: "activity", label: "Activity Date" },
  { value: "install", label: "Install Date" },
];

/** @type {import("./index.jsx").FilterOption[]} */
export const VALID_USERS_OPTIONS = [
  {
    value: "user_contain_first_open",
    label: "No `first_open` event",
    description: "Exclude users who don't have a recorded first_open event",
  },
  {
    value: "user_multi_ab_experiment",
    label: "Multiple AB Experiments",
    description: "Exclude users participating in multiple A/B tests",
  },
  {
    value: "user_multi_variant",
    label: "Multiple Variants",
    description:
      "Exclude users exposed to multiple variants but in same experiment",
  },
  {
    value: "user_success_config",
    label: "Load config failed",
    description: "Exclude users failed to load remote config",
  },
  {
    value: "non_multi_user_id",
    label: "Multiple User IDs",
    description: "Exclude users with 2 or more user IDs",
  },
  {
    value: "valid_country_user",
    label: "Invalid Country Users",
    description: "Exclude users with invalid country information",
  },
];
