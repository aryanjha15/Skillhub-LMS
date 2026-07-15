import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

const MainLayout = () => {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <main className="flex-grow pt-16">
                {/* Outlet renders the child routes like Home or Catalog */}
                <Outlet />
            </main>
            <footer className="bg-white border-t py-8 text-center text-gray-500 text-sm">
                &copy; {new Date().getFullYear()} SkillHub. All rights reserved.
            </footer>
        </div>
    );
};

export default MainLayout;
