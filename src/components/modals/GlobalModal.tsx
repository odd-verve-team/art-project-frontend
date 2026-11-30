import { useState } from 'react';
import { useAppStore, type ModalType } from '@/store/useAppStore';
import { Drawer } from '../ui/Drawer';
import { ContactUsForm } from './ContactUsForm';

export const GlobalModal = () => {
  const activeModal = useAppStore((state) => state.activeModal);
  const closeModal = useAppStore((state) => state.closeModal);

  const [cachedModal, setCachedModal] = useState<ModalType>(null);

  // Cache active modal type so content remains visible during the closing animation
  if (activeModal !== null && activeModal !== cachedModal) {
    setCachedModal(activeModal);
  }

  return (
    <Drawer isOpen={activeModal !== null} onClose={closeModal}>
      {cachedModal === 'contact-us' && <ContactUsForm />}
    </Drawer>
  );
};
