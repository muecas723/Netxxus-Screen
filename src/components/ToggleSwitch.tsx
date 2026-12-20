interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

export function ToggleSwitch({ checked, onChange, label, description }: ToggleSwitchProps) {
  return (
    <label className="flex items-center justify-between gap-4 py-2.5 cursor-pointer select-none group">
      <div className="min-w-0">
        <div className="text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] leading-snug">
          {label}
        </div>
        {description && (
          <div className="text-[12px] text-[#6E6E73] dark:text-[#98989F] leading-snug mt-0.5">
            {description}
          </div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] ${
          checked ? 'bg-[var(--brand-accent)]' : 'bg-[#D1D1D6] dark:bg-[#3A3A3C]'
        }`}
      >
        <span
          className={`inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.22)] transition-transform duration-200 ${
            checked ? 'translate-x-[18px]' : 'translate-x-[2px]'
          }`}
        />
      </button>
    </label>
  );
}
