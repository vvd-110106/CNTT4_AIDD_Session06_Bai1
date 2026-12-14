import {formatDateVN} from '../utils/date.js';

export default function DateField({id, value, onChange, prefix = '', variant = 'input', ariaLabel = 'Chọn ngày'}) {
  const openPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Trình duyệt không hỗ trợ showPicker hoặc không có tương tác trực tiếp
    }
  };

  return (
    <span className={`date-field date-field-${variant}`}>
      <span className="date-field-text" aria-hidden="true">
        {prefix ? `${prefix} ` : ''}
        {formatDateVN(value)}
      </span>
      <input
        id={id}
        type="date"
        className="date-field-native"
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => {
          if (event.target.value) onChange(event.target.value);
        }}
        onClick={openPicker}
      />
    </span>
  );
}
