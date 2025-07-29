import { HashLoader } from "react-spinners";

function InsetSpinner({ loading }) {

  if (!loading) return null

  return (
    <div className='absolute inset-0 bg-gray-100/50 flex items-center justify-center z-10'>
      <HashLoader color="#3B82F6" />
    </div>
  )
}

export default InsetSpinner