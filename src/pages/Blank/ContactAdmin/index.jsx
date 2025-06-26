import logo from "../../../images/Logo.png";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect } from 'react';
import { Button } from 'primereact/button';

function ContactAdminPage() {
  const userProfile = useSelector((state) => state.user.userProfile);
  const navigate = useNavigate();

  const signOut = () => {
    localStorage.removeItem("userToken")
    navigate("/login")
  }

  useEffect(() => {
    if (userProfile && userProfile.role != "Guest") {
      navigate('/project-list');
    }
  }, [userProfile]);

  return (
    <div className="flex flex-col w-full items-center gap-4 p-8">
      <img src={logo} alt="Logo" className="h-30 w-auto" />
      <p className="font-bold text-xl">Successful Login</p>
      <p>Contact vinh.nguyen@inwave.vn to get Permission</p>
      <Button
        label="Sign out"
        outlined
        onClick={signOut}
      />
    </div>
  )
}

export default ContactAdminPage