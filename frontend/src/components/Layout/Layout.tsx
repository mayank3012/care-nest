import { useContext } from "react";
import { useLocation } from "react-router-dom"; // if using react-router
import { UserContext } from "../../context/user.context";
type Props = { children: React.ReactNode };

const Layout = ({ children }: Props) => {
    const {loading, setLogout} = useContext(UserContext) || {};
    const location = useLocation();

    const noLayoutPages = ['/', '/completeProfile'];

    const handleLogout = async () => {
        setLogout && await setLogout();
        window.location.href = '/'; // Redirect to login page after logout
        
    }

    //   if (!user) return null; // or loading spinner
    if(loading) return <div>Loading...</div>
    return (
        <div className="bg-white text-gray-900 min-h-screen w-full flex justify-center items-center">
            { !noLayoutPages.includes(location.pathname) ?

                <div className="min-h-screen flex-1 flex-col">
                    {/* Top Navbar */}
                    <header className="bg-gradient-to-br from-medical-blue to-secondary text-white p-4 flex justify-between items-center">
                        <h1 className="text-lg font-bold">CareNest</h1>
                        <div className="flex items-center gap-4">
                        <button className="bg-white text-blue-600 px-3 py-1 rounded-md shadow">
                            <span onClick={handleLogout} className="cursor-pointer">Logout</span>
                        </button>
                        </div>
                    </header>

                    {/* Main Content */}
                    <main className="flex-1 bg-gray-50">{children}</main>

                    {/* Bottom Mobile Navbar */}
                    {/* <footer className="bg-white shadow-inner fixed bottom-0 left-0 w-full flex justify-around py-2 md:hidden">
                        <button className="flex flex-col items-center text-blue-600">
                            <span className="material-icons">home</span>
                            <span className="text-xs">Home</span>
                        </button>
                        <button className="flex flex-col items-center text-gray-500">
                            <span className="material-icons">person</span>
                            <span className="text-xs">Profile</span>
                        </button>
                        <button className="flex flex-col items-center text-gray-500">
                            <span className="material-icons">settings</span>
                            <span className="text-xs">Settings</span>
                        </button>
                    </footer> */}
                </div>
               : 
                    <div className="w-full">{children}</div>}
        </div>
    );
};

export default Layout;
