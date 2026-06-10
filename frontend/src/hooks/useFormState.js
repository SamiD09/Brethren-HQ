import { useState } from 'react';

export function useFormState(initialValues) {
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const reset = () => {
    setForm(initialValues);
    setErrors({});
    setTouched({});
  };

  const validate = (validators) => {
    const newErrors = {};
    Object.entries(validators).forEach(([field, validator]) => {
      const error = validator(form[field]);
      if (error) newErrors[field] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return { form, setForm, errors, touched, handleChange, handleBlur, reset, validate };
}
