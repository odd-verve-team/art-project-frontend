export const getModerationStatusMeta = (status: string) => {
  switch (status.toLowerCase()) {
    case 'approved':
      return { bg: 'bg-[#22c55e]/15', label: 'APPROVED', icon: '✓' };
    case 'rejected':
      return { bg: 'bg-[#FF0000]/15', label: 'REJECTED', icon: '✕' };
    case 'pending':
    default:
      return { bg: 'bg-transparent', label: 'NEW', icon: '•' };
  }
};