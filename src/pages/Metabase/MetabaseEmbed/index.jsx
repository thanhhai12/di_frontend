import { useLocation, useNavigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import MetabaseEmbed from '../../../components/Metabase/MetabaseEmbed';

function MetabaseDashboardEmbedPage() {
  return (
    <div className='w-full overflow-auto'>
      <MetabaseEmbed />
    </div>
  );
}

export default MetabaseDashboardEmbedPage;