export const INCREMENT_SANKEY_REFRESHCOUNT = 'INCREMENT_SANKEY_REFRESHCOUNT';
export const RESET_SANKEY_REFRESHCOUNT = 'RESET_SANKEY_REFRESHCOUNT';

export const incrementSankeyRefreshCount = () => ({
  type: INCREMENT_SANKEY_REFRESHCOUNT,
});

export const resetSankeyRefreshCount = () => ({
  type: RESET_SANKEY_REFRESHCOUNT,
});