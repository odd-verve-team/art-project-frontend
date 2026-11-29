import { Outlet } from 'react-router-dom';
import { Header } from './Header/Header';
import { PreFooter } from './Footer/PreFooter';
import { Footer } from './Footer/Footer';
import { GlobalModal } from '../modals/GlobalModal';
import { ScrollToTop } from '@/utils/ScrollToTop';

interface MainLayoutProps {
  hideFooter?: boolean;
}

export const MainLayout = ({ hideFooter = false }: MainLayoutProps) => {
  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex flex-1 flex-col w-full">
        <Outlet />
      </main>
      {!hideFooter && (
        <>
          <PreFooter />
          <Footer />
        </>
      )}

      <GlobalModal />
    </div>
  );
};