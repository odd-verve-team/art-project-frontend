import { cn } from '@/utils/cn';

interface ModerationFieldProps {
  label: string;
  value?: string | number | null;
  className?: string;
}

interface ModerationTextBoxProps {
  label: string;
  value?: string | null;
  className?: string;
}

// #region Constants & Styles
const FIELD_LABEL_STYLE = `
  block text-[9px]/[12px] font-[500] uppercase tracking-[1px] text-muted
  md:text-[10px]/[14px]
`;

const FIELD_VALUE_STYLE = `
  mt-[4px] pb-[6px] border-b border-primary
  text-[13px]/[18px] font-[400] text-primary break-words
  md:text-[14px]/[20px]
  lg:pb-[8px]
`;

const TEXTBOX_VALUE_STYLE = `
  mt-[6px] p-[12px] border border-primary
  text-[11px]/[16px] font-[400] uppercase tracking-[0.5px] text-primary
  whitespace-pre-line break-words
  md:p-[14px] md:text-[12px]/[18px]
`;
// #endregion

export const ModerationField = ({
  label,
  value,
  className,
}: ModerationFieldProps) => {
  const displayValue =
    value !== null && value !== undefined && value !== '' ? value : '—';

  return (
    <div className={cn('min-w-0', className)}>
      <span className={FIELD_LABEL_STYLE}>{label}</span>
      <p className={FIELD_VALUE_STYLE}>{displayValue}</p>
    </div>
  );
};

export const ModerationTextBox = ({
  label,
  value,
  className,
}: ModerationTextBoxProps) => {
  const displayValue = value && value.trim() ? value : '—';

  return (
    <div className={cn('min-w-0', className)}>
      <span className={FIELD_LABEL_STYLE}>{label}</span>
      <div className={TEXTBOX_VALUE_STYLE}>{displayValue}</div>
    </div>
  );
};
