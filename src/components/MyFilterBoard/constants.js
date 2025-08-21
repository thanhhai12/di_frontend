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
    label: "Users without first_open event",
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
    label: "Users without Successful Config Load",
    description: "Exclude users who successfully loaded remote config",
  },
  {
    value: "non_multi_user_id",
    label: "Multi User ID",
    description: "Select how to handle users with duplicate or shared user IDs",
  },
  {
    value: "valid_country_user",
    label: "Invalid Country Users",
    description: "Select how to handle users with valid country information",
  },
];
