import UserPathFilterBoard from "./UserPathFilterBoard"

function UserPathSelector() {
  return ( 
    <div className='flex flex-wrap justify-center mb-6'>
      <div className='bg-white ring-1 p-3'>
        Primary Cohort
        <UserPathFilterBoard />
      </div>
    </div>
  )
}


export default UserPathSelector