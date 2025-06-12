
import UserFlowDetail from '../../../components/UserFlow/UserFlowDetail';
import { useLocation, useNavigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';

function UserFlowDetailPage() {
  return (
    <div className='w-full overflow-auto'>
      <UserFlowDetail />
    </div>
  );
}

export default UserFlowDetailPage;