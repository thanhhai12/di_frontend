/**
 * Airflow Constants
 * Centralized constants for Airflow operations
 */

export const DAG_IDS = {
  DIM_APP_INFO: 'dim_app_info',
  CUSTOM_METRIC: 'ingame_ab_test_custom_metric',
  // Add more DAG IDs as needed
};

export const DAG_STATES = {
  QUEUED: 'queued',
  RUNNING: 'running',
  SUCCESS: 'success',
  FAILED: 'failed',
  SKIPPED: 'skipped',
  UP_FOR_RETRY: 'up_for_retry',
  UP_FOR_RESCHEDULE: 'up_for_reschedule',
  UPSTREAM_FAILED: 'upstream_failed',
  SCHEDULED: 'scheduled',
};

export const FINAL_STATES = [
  DAG_STATES.SUCCESS,
  DAG_STATES.FAILED,
  DAG_STATES.SKIPPED,
];

export const ACTIVE_STATES = [
  DAG_STATES.QUEUED,
  DAG_STATES.RUNNING,
  DAG_STATES.UP_FOR_RETRY,
  DAG_STATES.UP_FOR_RESCHEDULE,
  DAG_STATES.SCHEDULED,
];

export const ERROR_STATES = [
  DAG_STATES.FAILED,
  DAG_STATES.UPSTREAM_FAILED,
];

export const POLLING_INTERVALS = {
  FAST: 2000,    // 2 seconds
  NORMAL: 5000,  // 5 seconds
  SLOW: 10000,   // 10 seconds
};
