import Footer from '@/Components/Layout/Footer';
import Navbar from '@/Components/Layout/Navbar';

export default function FrontendLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col bg-white">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}
